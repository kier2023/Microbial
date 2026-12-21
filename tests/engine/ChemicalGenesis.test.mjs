import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { ChemicalEnergyModel } from "../../src/chemistry/ChemicalEnergyModel.js";
import { MetabolicProfile } from "../../src/chemistry/MetabolicProfile.js";
import { OrganismChemistry } from "../../src/engine/OrganismChemistry.js";
import { createChemicalGenesis } from "../../src/engine/ChemicalGenesis.js";
import { observeChemicalSystem, assertChemicalConservation } from "../../src/engine/ChemicalAccounting.js";

function createModel() {
    return new ChemicalEnergyModel({
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    });
}

function createProfile(energyModel) {
    return new MetabolicProfile({
        energyModel,
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 1
    });
}

function createSource() {
    return new ChemicalInventory({
        biomass: 10,
        glucose: 5,
        oxygen: 30
    });
}

test("founders acquire structural biomass and energy from finite chemical reserves", () => {
    const source = createSource();
    const profile = createProfile(createModel());

    const founder = OrganismChemistry.createFounder(
        source,
        profile,
        {
            biomass: 2,
            respirationExtent: 1
        }
    );

    assert.equal(founder.structuralBiomass, 2);
    assert.equal(founder.biomassReserve, 0);
    assert.equal(founder.usableEnergy, 80);
    assert.equal(founder.dissipatedEnergy, 20);

    assert.equal(source.get("biomass"), 8);
    assert.equal(source.get("glucose"), 4);
    assert.equal(source.get("oxygen"), 24);

    const snapshot = founder.snapshot();

    assert.equal(snapshot.reserves.carbonDioxide, 6);
    assert.equal(snapshot.reserves.water, 6);
});

test("founder formation conserves elemental matter and accounted energy", () => {
    const source = createSource();
    const model = createModel();
    const profile = createProfile(model);

    const elementsBefore = source.elementalTotals();
    const energyBefore = model.inventoryEnergy(source);

    const founder = OrganismChemistry.createFounder(
        source,
        profile,
        {
            biomass: 2,
            respirationExtent: 1
        }
    );

    const snapshot = founder.snapshot();
    const combined = new ChemicalInventory(source.snapshot());

    for (const inventory of [snapshot.reserves, snapshot.structure]) {
        for (const [compoundId, quantity] of Object.entries(inventory)) {
            combined.add(compoundId, quantity);
        }
    }

    const energyAfter = model.inventoryEnergy(combined) + founder.usableEnergy + founder.dissipatedEnergy;

    assert.deepEqual(combined.elementalTotals(), elementsBefore);
    assert.equal(energyAfter, energyBefore);
});

test("insufficient chemical reserves prevent founder formation", () => {
    const profile = createProfile(createModel());

    for (const quantities of [
        { biomass: 1, glucose: 5, oxygen: 30 },
        { biomass: 10, glucose: 0, oxygen: 30 },
        { biomass: 10, glucose: 5, oxygen: 1 }
    ]) {
        const source = new ChemicalInventory(quantities);
        const before = source.snapshot();

        assert.throws(() => {
            OrganismChemistry.createFounder(
                source,
                profile,
                {
                    biomass: 2,
                    respirationExtent: 1
                }
            );
        }, RangeError);

        assert.deepEqual(source.snapshot(), before);
    }
});

test("founder formation rejects invalid initial requirements", () => {
    const source = createSource();
    const profile = createProfile(createModel());

    const before = source.snapshot();

    for (const requirements of [
        { biomass: 0, respirationExtent: 1 },
        { biomass: -1, respirationExtent: 1 },
        { biomass: 2, respirationExtent: 0 },
        { biomass: 2, respirationExtent: Infinity }
    ]) {
        assert.throws(() => {
            OrganismChemistry.createFounder(
                source,
                profile,
                requirements
            );
        }, RangeError);
    }

    assert.deepEqual(source.snapshot(), before);
});

test("founder formation rejects withdrawals lost to numerical precision", () => {
    const source = new ChemicalInventory({
        biomass: 10,
        glucose: Number.MAX_VALUE,
        oxygen: 30
    });

    const profile = createProfile(createModel());
    const before = source.snapshot();

    assert.throws(() => {
        OrganismChemistry.createFounder(
            source,
            profile,
            {
                biomass: 2,
                respirationExtent: 1
            }
        );
    }, RangeError);

    assert.deepEqual(source.snapshot(), before);
});

function createGenesisOptions() {
    return {
        width: 40,
        height: 40,
        cellSize: 20,

        initialCompounds: {
            biomass: 10,
            glucose: 5,
            oxygen: 30
        },

        profile: createProfile(createModel()),

        founders: [
            {
                x: 10,
                y: 10,
                biomass: 2,
                respirationExtent: 1
            },
            {
                x: 30,
                y: 30,
                biomass: 3,
                respirationExtent: 2
            }
        ]
    };
}

test("chemical genesis establishes a founding population and environment", () => {
    const genesis = createChemicalGenesis(createGenesisOptions());

    assert.equal(genesis.founders.length, 2);

    assert.equal(genesis.founders[0].chemistry.structuralBiomass, 2);
    assert.equal(genesis.founders[1].chemistry.structuralBiomass, 3);

    assert.equal(genesis.founders[0].chemistry.usableEnergy, 80);
    assert.equal(genesis.founders[1].chemistry.usableEnergy, 160);

    const remaining = genesis.environment.compoundTotals();

    assert.equal(remaining.biomass, 5);
    assert.equal(remaining.glucose, 2);
    assert.equal(remaining.oxygen, 12);
});

test("chemical genesis conserves ecosystem-wide matter and energy", () => {
    const options = createGenesisOptions();
    const genesis = createChemicalGenesis(options);

    const combined = new ChemicalInventory(
        genesis.environment.compoundTotals()
    );

    let usableEnergy = 0;
    let dissipatedEnergy = 0;

    for (const founder of genesis.founders) {
        const snapshot = founder.chemistry.snapshot();

        for (const inventory of [snapshot.reserves, snapshot.structure]) {
            for (const [compoundId, quantity] of Object.entries(inventory)) {
                combined.add(compoundId, quantity);
            }
        }

        usableEnergy += snapshot.energy.usable;
        dissipatedEnergy += snapshot.energy.dissipated;
    }

    const chemicalEnergy = options.profile.energyModel.inventoryEnergy(
        combined
    );

    assert.deepEqual(
        combined.elementalTotals(),
        genesis.initial.elements
    );

    assert.equal(
        chemicalEnergy + usableEnergy + dissipatedEnergy,
        genesis.initial.energy
    );
});

test("chemical genesis rejects populations exceeding finite reserves", () => {
    const options = createGenesisOptions();

    options.founders[1].biomass = 20;

    const initial = { ...options.initialCompounds };

    assert.throws(
        () => createChemicalGenesis(options),
        RangeError
    );

    assert.deepEqual(options.initialCompounds, initial);
});

test("chemical genesis rejects founders outside environmental boundaries", () => {
    const options = createGenesisOptions();

    options.founders[0].x = 100;

    assert.throws(
        () => createChemicalGenesis(options),
        RangeError
    );
});

test("chemical genesis consumes no randomness", (t) => {
    t.mock.method(Math, "random", () => {
        throw new Error("Unexpected randomness");
    });

    const first = createChemicalGenesis(createGenesisOptions());
    const second = createChemicalGenesis(createGenesisOptions());

    assert.deepEqual(first.initial, second.initial);

    assert.deepEqual(
        first.environment.compoundTotals(),
        second.environment.compoundTotals()
    );

    assert.deepEqual(
        first.founders.map(founder => founder.chemistry.snapshot()),
        second.founders.map(founder => founder.chemistry.snapshot())
    );
});

function observeGenesis(genesis, profile) {
    return observeChemicalSystem({
        environment: genesis.environment,
        organisms: genesis.founders.map(founder => founder.chemistry),
        energyModel: profile.energyModel
    });
}

test("chemical accounting observes all initial ecosystem stocks", () => {
    const options = createGenesisOptions();
    const genesis = createChemicalGenesis(options);
    const observation = observeGenesis(genesis, options.profile);

    assert.equal(observation.stocks.environment.biomass, 5);
    assert.equal(observation.stocks.structure.biomass, 5);
    assert.equal(observation.stocks.necromass.biomass, 0);
    assert.equal(observation.energy.chemical, 320);
    assert.equal(observation.energy.usable, 240);
    assert.equal(observation.energy.dissipated, 60);
    assert.equal(observation.energy.total, 620);

    assert.ok(assertChemicalConservation(genesis.initial, observation));
});

test("chemical accounting detects missing elemental matter", () => {
    const options = createGenesisOptions();
    const genesis = createChemicalGenesis(options);

    genesis.environment.inventoryAt(10, 10).remove("oxygen", 1);

    const observation = observeGenesis(genesis, options.profile);

    assert.throws(
        () => assertChemicalConservation(genesis.initial, observation),
        /O conservation violated/
    );
});

test("chemical accounting detects spontaneously introduced energy", () => {
    const options = createGenesisOptions();
    const genesis = createChemicalGenesis(options);

    const observation = observeChemicalSystem({
        environment: genesis.environment,
        organisms: genesis.founders.map(founder => founder.chemistry),
        energyModel: options.profile.energyModel,
        archivedDissipatedEnergy: 10
    });

    assert.throws(
        () => assertChemicalConservation(genesis.initial, observation),
        /Energy conservation violated/
    );
});

test("chemical accounting preserves conservation following mortality", () => {
    const options = createGenesisOptions();
    const genesis = createChemicalGenesis(options);
    const deceased = genesis.founders[0].chemistry;
    const survivor = genesis.founders[1].chemistry;
    const remains = deceased.releaseRemains();
    const observation = observeChemicalSystem({
        environment: genesis.environment,
        organisms: [survivor],
        energyModel: options.profile.energyModel,
        necromass: [remains.inventory],
        archivedDissipatedEnergy: remains.dissipatedEnergy
    });

    assert.equal(observation.stocks.necromass.biomass, 2);
    assert.equal(observation.stocks.structure.biomass, 3);
    assert.equal(observation.energy.usable, 160);
    assert.equal(observation.energy.dissipated, 140);
    assert.equal(observation.energy.total, 620);

    assert.ok(assertChemicalConservation(genesis.initial, observation));
});

test("chemical accounting rejects duplicate organism observations", () => {
    const options = createGenesisOptions();
    const genesis = createChemicalGenesis(options);
    const organism = genesis.founders[0].chemistry;

    assert.throws(() => {
        observeChemicalSystem({
            environment: genesis.environment,
            organisms: [organism, organism],
            energyModel: options.profile.energyModel
        });
    }, RangeError);
});

test("chemical accounting observations remain immutable and independent", () => {
    const options = createGenesisOptions();
    const genesis = createChemicalGenesis(options);
    const observation = observeGenesis(genesis, options.profile);
    const before = JSON.stringify(observation);

    genesis.founders[0].chemistry.spendEnergy(10);

    assert.ok(Object.isFrozen(observation));
    assert.ok(Object.isFrozen(observation.stocks));
    assert.ok(Object.isFrozen(observation.stocks.structure));
    assert.ok(Object.isFrozen(observation.elements));
    assert.ok(Object.isFrozen(observation.energy));

    assert.equal(JSON.stringify(observation), before);

    const updated = observeGenesis(genesis, options.profile);

    assert.equal(updated.energy.usable, 230);
    assert.equal(updated.energy.dissipated, 70);

    assert.ok(assertChemicalConservation(genesis.initial, updated));
});