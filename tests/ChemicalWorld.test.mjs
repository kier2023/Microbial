import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalWorld } from "../src/engine/ChemicalWorld.js";
import { ChemicalEnergyModel } from "../src/chemistry/ChemicalEnergyModel.js";
import { MetabolicProfile } from "../src/chemistry/MetabolicProfile.js";

function createWorld(overrides = {}, additionalCompounds = {}) {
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
        biosynthesisCostPerUnit: 1
    });

    return new ChemicalWorld({
        genesis: {
            width: 40,
            height: 40,
            cellSize: 20,
            initialCompounds: {
                biomass: 10,
                glucose: 5,
                oxygen: 30,
                ...additionalCompounds
            },
            profile,
            founders: [
                {
                    x: 10,
                    y: 10,
                    biomass: 2,
                    respirationExtent: 1
                }
            ]
        },
        maintenanceCost: 20,
        lifespan: 10,
        decompositionDuration: 4,
        ...overrides
    });
}

test("chemical worlds initialise at biological tick zero", () => {
    const world = createWorld();

    assert.equal(world.tick, 0);
    assert.equal(world.population, 1);
    assert.equal(world.totalDeaths, 0);
    assert.equal(world.extinct, false);
    assert.equal(world.observe().energy.total, 620);
});

test("biological maintenance irreversibly dissipates usable energy", () => {
    const world = createWorld();

    const observation = world.step();

    assert.equal(world.tick, 1);
    assert.equal(world.population, 1);
    assert.equal(observation.energy.usable, 60);
    assert.equal(observation.energy.dissipated, 40);
    assert.equal(observation.energy.total, 620);
});

test("organisms die when usable energy becomes depleted", () => {
    const world = createWorld();

    for (let tick = 0; tick < 4; tick++) {
        world.step();
    }

    assert.equal(world.population, 0);
    assert.equal(world.extinct, true);
    assert.equal(world.totalDeaths, 1);
    assert.equal(world.necromassCount, 1);

    const observation = world.observe();

    assert.equal(observation.energy.usable, 0);
    assert.equal(observation.energy.dissipated, 100);
    assert.equal(observation.stocks.necromass.biomass, 2);
});

test("organisms remain subject to biological ageing", () => {
    const world = createWorld({
        lifespan: 2
    });

    world.step();
    world.step();

    assert.equal(world.population, 0);
    assert.equal(world.totalDeaths, 1);
    assert.equal(world.observe().energy.dissipated, 100);
});

test("necromass continues releasing compounds after ecosystem extinction", () => {
    const world = createWorld();

    for (let tick = 0; tick < 8; tick++) {
        world.step();
    }

    assert.equal(world.extinct, true);
    assert.equal(world.necromassCount, 0);

    const observation = world.observe();

    assert.equal(observation.stocks.environment.biomass, 10);
    assert.equal(observation.stocks.environment.glucose, 4);
    assert.equal(observation.energy.dissipated, 100);
    assert.equal(observation.energy.total, 620);

    assert.deepEqual(
        observation.elements,
        world.initial.elements
    );
});

test("chemical world observations are deterministic", () => {
    const first = createWorld();
    const second = createWorld();

    for (let tick = 0; tick < 10; tick++) {
        assert.deepEqual(first.step(), second.step());
    }
});

test("organisms sustain biological activity through local respiration", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.25
    });

    const observation = world.step();

    assert.equal(world.population, 1);

    assert.equal(observation.energy.usable, 80);
    assert.equal(observation.energy.dissipated, 45);
    assert.equal(observation.energy.total, 620);

    const cell = world.environment.inventoryAt(10, 10);

    assert.equal(cell.get("glucose"), 0.75);
    assert.equal(cell.get("oxygen"), 4.5);
});

test("respiration is limited by local chemical availability", () => {
    const world = createWorld({
        respirationExtentPerTick: 2
    });

    const observation = world.step();

    const cell = world.environment.inventoryAt(10, 10);

    assert.equal(cell.get("glucose"), 0);
    assert.equal(cell.get("oxygen"), 0);
    assert.equal(observation.energy.usable, 140);
    assert.equal(observation.energy.total, 620);
});

test("respiration ceases following local resource depletion", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.25
    });

    for (let tick = 0; tick < 4; tick++) {
        world.step();
    }

    assert.equal(world.observe().energy.usable, 80);

    const observation = world.step();

    assert.equal(observation.energy.usable, 60);
    assert.equal(observation.energy.total, 620);
});

test("continuous respiration preserves ecosystem-wide elemental matter", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.25
    });

    for (let tick = 0; tick < 12; tick++) {
        const observation = world.step();

        for (const element of Object.keys(world.initial.elements)) {
            assert.ok(
                Math.abs(
                    observation.elements[element] -
                    world.initial.elements[element]
                ) <= 1e-10
            );
        }

        assert.ok(
            Math.abs(observation.energy.total - world.initial.energy)
                <= 1e-10
        );
    }
});

test("organisms excrete metabolic products into the environment", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.25,
        excretionFraction: 1
    });

    const observation = world.step();

    const cell = world.environment.inventoryAt(10, 10);

    assert.equal(cell.get("carbonDioxide"), 7.5);
    assert.equal(cell.get("water"), 7.5);
    assert.equal(observation.stocks.reserves.carbonDioxide, 0);
    assert.equal(observation.stocks.reserves.water, 0);
    assert.equal(observation.energy.total, 620);
});

test("metabolic excretion supports partial product release", () => {
    const world = createWorld({
        excretionFraction: 0.5
    });

    const observation = world.step();

    assert.equal(observation.stocks.environment.carbonDioxide, 3);
    assert.equal(observation.stocks.reserves.carbonDioxide, 3);
    assert.equal(observation.stocks.environment.water, 3);
    assert.equal(observation.stocks.reserves.water, 3);
});

test("environmental diffusion replenishes locally depleted substrates", () => {
    const world = createWorld({
        respirationExtentPerTick: 2,
        diffusionRates: {
            glucose: 0.25,
            oxygen: 0.25
        }
    });

    world.step();

    const cell = world.environment.inventoryAt(10, 10);

    assert.equal(cell.get("glucose"), 0.5);
    assert.equal(cell.get("oxygen"), 3);

    const observation = world.step();

    assert.equal(observation.energy.usable, 160);
    assert.equal(observation.energy.total, 620);
});

test("environmental diffusion respects configured intervals", () => {
    const world = createWorld({
        respirationExtentPerTick: 2,
        diffusionInterval: 2,
        diffusionRates: {
            glucose: 0.25,
            oxygen: 0.25
        }
    });

    world.step();

    const cell = world.environment.inventoryAt(10, 10);

    assert.equal(cell.get("glucose"), 0);
    assert.equal(cell.get("oxygen"), 0);

    world.step();

    assert.equal(cell.get("glucose"), 0.5);
    assert.equal(cell.get("oxygen"), 3);
});

test("metabolic excretion and diffusion conserve ecosystem matter and energy", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.25,
        excretionFraction: 1,
        diffusionRates: {
            glucose: 0.15,
            oxygen: 0.2,
            carbonDioxide: 0.2,
            water: 0.1
        }
    });

    for (let tick = 0; tick < 20; tick++) {
        const observation = world.step();

        for (const element of Object.keys(world.initial.elements)) {
            assert.ok(
                Math.abs(
                    observation.elements[element] -
                    world.initial.elements[element]
                ) <= 1e-10
            );
        }

        assert.ok(
            Math.abs(observation.energy.total - world.initial.energy) <= 1e-10
        );
    }
});

test("chemical worlds reject invalid excretion and diffusion parameters", () => {
    for (const overrides of [
        { excretionFraction: -1 },
        { excretionFraction: 1.5 },
        { diffusionInterval: 0 },
        { diffusionRates: { unknown: 0.1 } },
        { diffusionRates: { glucose: 0.3 } }
    ]) {
        assert.throws(
            () => createWorld(overrides),
            RangeError
        );
    }
});

test("organisms synthesise biomass from local chemical substrates", () => {
    const world = createWorld({ biosynthesisExtentPerTick: 0.1 }, { ammonia: 4 });

    const observation = world.step();

    assert.equal(observation.stocks.reserves.biomass, 4);
    assert.equal(observation.stocks.structure.biomass, 2);
    assert.equal(observation.energy.usable, 56);

    assert.ok(Math.abs(observation.energy.total - 620) <= 1e-10);
});

test("biosynthesis requires an available nitrogen source", () => {
    const world = createWorld({ biosynthesisExtentPerTick: 0.1 });
    const observation = world.step();

    assert.equal(observation.stocks.reserves.biomass, 0);
    assert.equal(observation.energy.usable, 60);
});

test("nitrogen availability limits biomass production", () => {
    const world = createWorld({ biosynthesisExtentPerTick: 0.1 }, { ammonia: 0.4 });
    const observation = world.step();

    assert.ok(Math.abs(observation.stocks.reserves.biomass - 0.5) <= 1e-10);
});

test("biosynthesis respects reserved maintenance energy", () => {
    const world = createWorld({ maintenanceCost: 39, biosynthesisExtentPerTick: 0.1 }, { ammonia: 4 });
    const observation = world.step();

    assert.ok(observation.energy.usable >= 39);
    assert.ok(Math.abs(observation.stocks.reserves.biomass - 2) <= 1e-10);
});

test("biosynthesis conserves ecosystem-wide elemental matter and energy", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.1,
        biosynthesisExtentPerTick: 0.025,
        excretionFraction: 1
    }, {
        ammonia: 4
    });

    for (let tick = 0; tick < 12; tick++) {
        const observation = world.step();

        for (const element of Object.keys(world.initial.elements)) {
            assert.ok(
                Math.abs(
                    observation.elements[element] -
                    world.initial.elements[element]
                ) <= 1e-10
            );
        }

        assert.ok(
            Math.abs(observation.energy.total - world.initial.energy) <= 1e-10
        );
    }
});

test("chemical organisms reproduce using synthesised biomass and parental energy", () => {
    const world = createWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: {
            biomass: 2,
            energy: 10
        }
    }, {
        ammonia: 4
    });

    const observation = world.step();

    assert.equal(world.population, 2);
    assert.equal(world.totalBirths, 2);
    assert.equal(world.totalDeaths, 0);

    const [parent, offspring] = world.organisms;

    assert.equal(parent.chemistry.reserves.biomass, 2);
    assert.equal(parent.chemistry.energy.usable, 46);
    assert.equal(offspring.chemistry.structure.biomass, 2);
    assert.equal(offspring.chemistry.energy.usable, 10);

    assert.ok(
        Math.abs(observation.energy.total - 620) <= 1e-10
    );
});

test("chemical offspring preserve biological ancestry", () => {
    const world = createWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: {
            biomass: 2,
            energy: 10
        }
    }, {
        ammonia: 4
    });

    world.step();

    const [parent, offspring] = world.organisms;

    assert.equal(parent.id, 1);
    assert.equal(offspring.id, 2);

    assert.equal(offspring.parentId, parent.id);
    assert.equal(offspring.lineageId, parent.lineageId);

    assert.equal(parent.generation, 1);
    assert.equal(offspring.generation, 2);
    assert.equal(offspring.birthTick, 1);
});

test("reproduction cannot occur without sufficient biomass", () => {
    const world = createWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: {
            biomass: 2,
            energy: 10
        }
    });

    world.step();

    assert.equal(world.population, 1);
    assert.equal(world.totalBirths, 1);
});

test("reproduction requires sufficient parental usable energy", () => {
    const world = createWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: {
            biomass: 2,
            energy: 100
        }
    }, {
        ammonia: 4
    });

    world.step();

    assert.equal(world.population, 1);
    assert.equal(world.organisms[0].chemistry.reserves.biomass, 4);
});

test("newborn organisms begin biological activity on the following tick", () => {
    const world = createWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: {
            biomass: 2,
            energy: 10
        }
    }, {
        ammonia: 4
    });

    world.step();

    assert.equal(world.population, 2);
    assert.equal(world.organisms[1].chemistry.energy.usable, 10);

    world.step();

    assert.equal(world.totalDeaths, 1);

    assert.equal(
        world.population,
        world.totalBirths - world.totalDeaths
    );
});

test("reproducing chemical populations preserve conservation", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.1,
        biosynthesisExtentPerTick: 0.025,
        reproduction: {
            biomass: 1,
            energy: 10
        },
        excretionFraction: 1
    }, {
        ammonia: 4
    });

    for (let tick = 0; tick < 15; tick++) {
        const observation = world.step();

        assert.equal(
            world.population,
            world.totalBirths - world.totalDeaths
        );

        for (const element of Object.keys(world.initial.elements)) {
            assert.ok(
                Math.abs(
                    observation.elements[element] -
                    world.initial.elements[element]
                ) <= 1e-10
            );
        }

        assert.ok(
            Math.abs(observation.energy.total - world.initial.energy) <= 1e-10
        );
    }

    assert.ok(world.totalBirths > 1);
});