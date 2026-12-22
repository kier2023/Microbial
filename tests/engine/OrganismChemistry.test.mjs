import { test } from "node:test";
import assert from "node:assert/strict";

import { OrganismChemistry } from "../../src/engine/OrganismChemistry.js";
import { ChemicalEnergyModel } from "../../src/chemistry/ChemicalEnergyModel.js";
import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { MetabolicProfile } from "../../src/chemistry/MetabolicProfile.js";

function createChemistry() {
    const energyModel = new ChemicalEnergyModel({
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    });

    const profile = new MetabolicProfile({
        energyModel,
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 0.5
    });

    return new OrganismChemistry(profile);
}

test("organism chemistry does not spontaneously generate matter or energy", () => {
    const chemistry = createChemistry();

    assert.equal(chemistry.usableEnergy, 0);
    assert.equal(chemistry.structuralBiomass, 0);
    assert.equal(chemistry.biomassReserve, 0);
    assert.equal(chemistry.dissipatedEnergy, 0);

    for (const quantity of Object.values(chemistry.snapshot().reserves)) {
        assert.equal(quantity, 0);
    }
});

test("resource acquisition transfers matter without directly generating energy", () => {
    const chemistry = createChemistry();

    const source = new ChemicalInventory({
        glucose: 10
    });

    chemistry.receiveFrom(source, "glucose", 2);

    assert.equal(source.get("glucose"), 8);
    assert.equal(chemistry.snapshot().reserves.glucose, 2);
    assert.equal(chemistry.usableEnergy, 0);
});

test("organisms acquire usable energy through intracellular respiration", () => {
    const chemistry = createChemistry();

    const source = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    chemistry.receiveFrom(source, "glucose", 1);
    chemistry.receiveFrom(source, "oxygen", 6);

    chemistry.respire();

    assert.equal(chemistry.usableEnergy, 80);
    assert.equal(chemistry.dissipatedEnergy, 20);
    assert.equal(chemistry.snapshot().reserves.carbonDioxide, 6);
});

test("synthesised biomass remains separate from structural biomass", () => {
    const chemistry = createChemistry();

    const source = new ChemicalInventory({
        glucose: 8,
        oxygen: 6,
        ammonia: 8
    });

    chemistry.receiveFrom(source, "glucose", 8);
    chemistry.receiveFrom(source, "oxygen", 6);
    chemistry.receiveFrom(source, "ammonia", 8);

    chemistry.respire();
    chemistry.synthesise();

    assert.equal(chemistry.biomassReserve, 40);
    assert.equal(chemistry.structuralBiomass, 0);

    chemistry.allocateStructuralBiomass(10);

    assert.equal(chemistry.biomassReserve, 30);
    assert.equal(chemistry.structuralBiomass, 10);
    assert.equal(chemistry.usableEnergy, 60);
});

test("structural biomass cannot be allocated without sufficient reserves", () => {
    const chemistry = createChemistry();

    assert.throws(
        () => chemistry.allocateStructuralBiomass(1),
        RangeError
    );

    assert.equal(chemistry.structuralBiomass, 0);
    assert.equal(chemistry.biomassReserve, 0);
});

function createPreparedParent() {
    const chemistry = createChemistry();

    const source = new ChemicalInventory({
        glucose: 8,
        oxygen: 6,
        ammonia: 8
    });

    chemistry.receiveFrom(source, "glucose", 8);
    chemistry.receiveFrom(source, "oxygen", 6);
    chemistry.receiveFrom(source, "ammonia", 8);

    chemistry.respire();
    chemistry.synthesise();
    chemistry.allocateStructuralBiomass(10);

    return chemistry;
}

test("offspring formation transfers parental biomass and usable energy", () => {
    const parent = createPreparedParent();

    const offspring = parent.createOffspring({
        biomass: 5,
        energy: 20
    });

    assert.equal(parent.structuralBiomass, 10);
    assert.equal(parent.biomassReserve, 25);
    assert.equal(parent.usableEnergy, 40);

    assert.equal(offspring.structuralBiomass, 5);
    assert.equal(offspring.biomassReserve, 0);
    assert.equal(offspring.usableEnergy, 20);
    assert.equal(offspring.dissipatedEnergy, 0);

    assert.equal(
        parent.structuralBiomass + parent.biomassReserve + offspring.structuralBiomass + offspring.biomassReserve,
        40
    );

    assert.equal(
        parent.usableEnergy + offspring.usableEnergy,
        60
    );
});

test("insufficient parental energy prevents offspring formation", () => {
    const parent = createPreparedParent();
    const before = parent.snapshot();

    assert.throws(() => parent.createOffspring({
        biomass: 5,
        energy: 100
    }), RangeError);

    assert.deepEqual(parent.snapshot(), before);
});

test("insufficient parental biomass prevents offspring formation", () => {
    const parent = createPreparedParent();
    const before = parent.snapshot();

    assert.throws(() => parent.createOffspring({
        biomass: 35,
        energy: 20
    }), RangeError);

    assert.deepEqual(parent.snapshot(), before);
});

test("offspring cannot be formed without positive biomass and energy", () => {
    const parent = createPreparedParent();

    assert.throws(() => parent.createOffspring({
        biomass: 0,
        energy: 20
    }), RangeError);

    assert.throws(() => parent.createOffspring({
        biomass: 5,
        energy: 0
    }), RangeError);
});

test("organisms release metabolic products without destroying matter", () => {
    const chemistry = createPreparedParent();
    const environment = new ChemicalInventory();
    const before = chemistry.snapshot().reserves.carbonDioxide;

    chemistry.releaseTo(environment, {
        carbonDioxide: 2,
        water: 3
    });

    assert.equal(environment.get("carbonDioxide"), 2);
    assert.equal(environment.get("water"), 3);

    assert.equal(
        chemistry.snapshot().reserves.carbonDioxide + environment.get("carbonDioxide"),
        before
    );
});

test("mortality preserves structural biomass and intracellular compounds", () => {
    const chemistry = createPreparedParent();
    const before = chemistry.snapshot();

    const remains = chemistry.releaseRemains();

    for (const compoundId of Object.keys(before.reserves)) {
        assert.equal(
            remains.inventory.get(compoundId),
            before.reserves[compoundId] + before.structure[compoundId]
        );
    }

    assert.equal(remains.inventory.get("biomass"), 40);
    assert.equal(chemistry.structuralBiomass, 0);
    assert.equal(chemistry.biomassReserve, 0);
    assert.equal(chemistry.terminated, true);
});

test("mortality accounts for remaining usable energy", () => {
    const chemistry = createPreparedParent();
    const total = chemistry.usableEnergy + chemistry.dissipatedEnergy;
    const remains = chemistry.releaseRemains();

    assert.equal(chemistry.usableEnergy, 0);
    assert.equal(remains.dissipatedEnergy, total);
    assert.equal(chemistry.dissipatedEnergy, total);
});

test("terminated organisms cannot release their remains twice", () => {
    const chemistry = createPreparedParent();

    chemistry.releaseRemains();

    assert.throws(() => chemistry.releaseRemains());
});

test("terminated organisms cannot resume biological activity", () => {
    const chemistry = createPreparedParent();

    chemistry.releaseRemains();

    const source = new ChemicalInventory({
        glucose: 10
    });

    assert.throws(() => chemistry.receiveFrom(source, "glucose", 1));
    assert.throws(() => chemistry.respire());
    assert.throws(() => chemistry.synthesise());
    assert.throws(() => chemistry.spendEnergy(1));
    assert.throws(() => chemistry.allocateStructuralBiomass(1));

    assert.throws(() => chemistry.createOffspring({
        biomass: 1,
        energy: 1
    }));

    assert.equal(source.get("glucose"), 10);
});

test("numerically unrepresentable respiration preserves matter and energy", () => {
    const model = new ChemicalEnergyModel({
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    });

    const profile = new MetabolicProfile({
        energyModel: model,
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 1
    });

    const organism = new OrganismChemistry(profile);

    const source = new ChemicalInventory({
        glucose: 6.776263578034403e-21,
        oxygen: 3.6635148851547124
    });

    const matterBefore = source.snapshot();
    const organismBefore = organism.snapshot();
    const extent = organism.respireFrom(source, 0.005);

    assert.equal(extent, 0);
    assert.deepEqual(source.snapshot(), matterBefore);
    assert.deepEqual(organism.snapshot(), organismBefore);
});

test("respiration defers when energy dissipation cannot be represented", () => {
    const model = new ChemicalEnergyModel({
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    });

    const profile = new MetabolicProfile({
        energyModel: model,
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 1
    });

    const organism = new OrganismChemistry(profile);

    const initialSource = new ChemicalInventory({
        glucose: 10,
        oxygen: 60
    });

    organism.respireFrom(initialSource, 10);
    organism.spendEnergy(560);

    const source = new ChemicalInventory({
        glucose: 1.0353759530588892e-15,
        oxygen: 3.6635148851547124
    });

    const sourceBefore = source.snapshot();
    const organismBefore = organism.snapshot();

    assert.equal(
        organism.respireFrom(source, 0.005),
        0
    );

    assert.deepEqual(source.snapshot(), sourceBefore);
    assert.deepEqual(organism.snapshot(), organismBefore);

    const replenishment = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    assert.equal(
        organism.respireFrom(replenishment, 1),
        1
    );
});
// A pre-existing biomass reserve makes very small synthesis increments
// inaccurate, even when they are large enough to alter its stored value.
test("biosynthesis defers when a positive biomass increment is inaccurate", () => {
    const organism = createChemistry();
    const preparation = new ChemicalInventory({ glucose: 1e-12, oxygen: 6e-12, biomass: 0.3784765808774294 });
    organism.respireFrom(preparation, 1e-12);
    organism.excreteProductsTo(new ChemicalInventory());
    organism.receiveFrom(preparation, "biomass", 0.3784765808774294);

    const extent = 9.155700672760934e-17;
    const source = new ChemicalInventory({ glucose: 7 * extent, ammonia: 8 * extent });
    const matterBefore = source.snapshot();
    const organismBefore = organism.snapshot();

    assert.equal(organism.synthesiseFrom(source, extent), 0);
    assert.deepEqual(source.snapshot(), matterBefore);
    assert.deepEqual(organism.snapshot(), organismBefore);
});

test("respiration defers when a positive environmental withdrawal is inaccurate", () => {
    const organism = createChemistry();
    const source = new ChemicalInventory({ glucose: 1e-14, oxygen: 4 });
    const requestedOxygen = 6e-14;

    // A conventional nonzero-change check would allow this transfer.
    assert.notEqual(4 - requestedOxygen, 4);
    const before = source.snapshot();
    const organismBefore = organism.snapshot();

    assert.equal(organism.respireFrom(source, 1), 0);
    assert.deepEqual(source.snapshot(), before);
    assert.deepEqual(organism.snapshot(), organismBefore);
});
