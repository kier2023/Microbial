import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalWorld } from "../../src/engine/ChemicalWorld.js";
import { ChemicalEnergyModel } from "../../src/chemistry/ChemicalEnergyModel.js";
import { MetabolicProfile } from "../../src/chemistry/MetabolicProfile.js";
import { CHEMICAL_CONFIG } from "../../src/config.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";
import { ChemicalGenetics } from "../../src/engine/ChemicalGenetics.js";

function createWorld(overrides = {}, additionalCompounds = {}, founderGenome = null) {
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
                    genome: founderGenome,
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

test("organisms move towards greater respiratory resource availability", () => {
    const world = createWorld({
        movement: {
            speed: 20,
            energyPerDistance: 0.5
        }
    });

    const source = world.environment.inventoryAt(10, 10);
    const target = world.environment.inventoryAt(30, 10);

    source.transferManyTo(target, {
        glucose: 0.5,
        oxygen: 3
    });

    const observation = world.step();
    const organism = world.organisms[0];

    assert.equal(organism.x, 30);
    assert.equal(organism.y, 10);

    assert.equal(observation.energy.usable, 50);
    assert.equal(observation.energy.dissipated, 50);
    assert.equal(observation.energy.total, 620);
});

test("movement respects configured biological speed", () => {
    const world = createWorld({
        movement: {
            speed: 5,
            energyPerDistance: 0.5
        }
    });

    const source = world.environment.inventoryAt(10, 10);
    const target = world.environment.inventoryAt(30, 10);

    source.transferManyTo(target, {
        glucose: 0.5,
        oxygen: 3
    });

    world.step();

    assert.equal(world.organisms[0].x, 15);
    assert.equal(world.organisms[0].y, 10);
    assert.equal(world.observe().energy.usable, 57.5);
});

test("organisms cannot move without sufficient usable energy", () => {
    const world = createWorld({
        movement: {
            speed: 20,
            energyPerDistance: 10
        }
    });

    const source = world.environment.inventoryAt(10, 10);
    const target = world.environment.inventoryAt(30, 10);

    source.transferManyTo(target, {
        glucose: 0.5,
        oxygen: 3
    });

    world.step();

    assert.equal(world.organisms[0].x, 10);
    assert.equal(world.organisms[0].y, 10);
    assert.equal(world.observe().energy.usable, 60);
});

test("chemotaxis considers oxygen independently of glucose", () => {
    const world = createWorld({
        movement: {
            speed: 20,
            energyPerDistance: 0.5
        }
    });

    const candidate = world.environment.inventoryAt(30, 10);
    const distant = world.environment.inventoryAt(30, 30);

    distant.transferTo(candidate, "glucose", 1);
    candidate.transferTo(distant, "oxygen", 6);

    world.step();

    assert.equal(world.organisms[0].x, 10);
    assert.equal(world.organisms[0].y, 10);
});

test("organisms do not expend movement energy in uniform environments", () => {
    const world = createWorld({
        movement: {
            speed: 20,
            energyPerDistance: 0.5
        }
    });

    world.step();

    assert.equal(world.organisms[0].x, 10);
    assert.equal(world.organisms[0].y, 10);
    assert.equal(world.observe().energy.usable, 60);
});

test("chemical worlds reject invalid movement parameters", () => {
    for (const movement of [
        { speed: 0, energyPerDistance: 1 },
        { speed: 5, energyPerDistance: 0 },
        { speed: Infinity, energyPerDistance: 1 }
    ]) {
        assert.throws(
            () => createWorld({ movement }),
            RangeError
        );
    }
});

function createGeneticWorld(overrides = {}, traitOverrides = {}, mutationChance = 0) {
    const genetics = new ChemicalGenetics({
        mutationChance,
        mutationStrength: 0.2,
        traits: {
            size: { min: 1, max: 10 },
            speed: { min: 1, max: 20 },
            metabolism: { min: 1, max: 40 },
            perception: { min: 1, max: 100 },
            lifespan: { min: 1, max: 1000 }
        }
    });

    return createWorld({genetics, ...overrides}, {ammonia: 4}, {
        size: 2,
        speed: 5,
        metabolism: 10,
        perception: 40,
        lifespan: 100,
        hue: 120,
        ...traitOverrides
    });
}

test("chemical organisms inherit individual maintenance requirements", () => {
    const world = createGeneticWorld();

    world.step();

    assert.equal(world.observe().energy.usable, 70);
});

test("chemical organisms inherit their biological lifespan", () => {
    const world = createGeneticWorld({}, {
        lifespan: 1
    });

    world.step();

    assert.equal(world.extinct, true);
    assert.equal(world.totalDeaths, 1);
});

test("chemical offspring inherit parental genomes", () => {
    const world = createGeneticWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: {
            biomass: 2,
            energy: 10
        }
    });

    world.step();

    const [parent, offspring] = world.organisms;

    assert.deepEqual(offspring.genome.traits, parent.genome.traits);
    assert.equal(world.totalMutations, 0);
});

test("mutated offspring receive biomass matching inherited size", (t) => {
    t.mock.method(Math, "random", () => 0.75);

    const world = createGeneticWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: {
            biomass: 2,
            energy: 10
        }
    }, {}, 1);

    world.step();

    const offspring = world.organisms[1];

    assert.ok(Math.abs(offspring.genome.get("size") - 2.2) <= 1e-12);

    assert.equal(
        offspring.chemistry.structure.biomass,
        offspring.genome.get("size")
    );

    assert.equal(world.totalMutations, 6);

    assert.ok(
        Math.abs(world.observe().energy.total - world.initial.energy) <= 1e-10
    );
});

test("unaffordable offspring mutations do not consume matter or energy", (t) => {
    t.mock.method(Math, "random", () => 0.75);

    const world = createGeneticWorld({
        biosynthesisExtentPerTick: 0.05,
        reproduction: {
            biomass: 2,
            energy: 10
        }
    }, {}, 1);

    world.step();

    assert.equal(world.population, 1);
    assert.equal(world.totalBirths, 1);
    assert.equal(world.totalMutations, 0);

    assert.equal(world.organisms[0].chemistry.reserves.biomass, 2);
    assert.equal(world.organisms[0].chemistry.energy.usable, 68);
});

test("inherited perception constrains chemical resource sensing", () => {
    const world = createGeneticWorld({
        movement: {
            speed: 20,
            energyPerDistance: 0.5
        }
    }, {
        perception: 5
    });

    world.environment.inventoryAt(10, 10).transferManyTo(
        world.environment.inventoryAt(30, 10),
        {
            glucose: 0.5,
            oxygen: 3
        }
    );

    world.step();

    assert.equal(world.organisms[0].x, 10);
    assert.equal(world.organisms[0].y, 10);
});

test("founding structural biomass must match inherited size", () => {
    assert.throws(
        () => createGeneticWorld({}, { size: 5 }),
        RangeError
    );
});

function createDormantChemicalWorld(overrides = {}) {
    const world = createWorld({
        respirationExtentPerTick: 0.25,
        dormancy: {
            energyThreshold: 80,
            metabolicMultiplier: 0.1,
            sensingInterval: 2,
            minimumRespirationExtent: 0.25
        },
        ...overrides
    });

    world.environment.inventoryAt(10, 10).transferTo(
        world.environment.inventoryAt(30, 10),
        "oxygen",
        6
    );

    return world;
}

test("chemical organisms enter dormancy under respiratory substrate scarcity", () => {
    const world = createDormantChemicalWorld();
    const observation = world.step();

    assert.equal(world.population, 1);
    assert.equal(world.activePopulation, 0);
    assert.equal(world.dormantPopulation, 1);
    assert.equal(world.totalDormancyEntries, 1);
    assert.equal(world.totalDormancyTicks, 1);
    assert.equal(world.extinct, false);
    assert.equal(observation.energy.usable, 78);
    assert.equal(observation.energy.dissipated, 22);
    assert.equal(observation.energy.total, 620);
});

test("available glucose and oxygen prevent unnecessary dormancy", () => {
    const world = createWorld({
        respirationExtentPerTick: 0.25,
        dormancy: {
            energyThreshold: 80,
            metabolicMultiplier: 0.1,
            sensingInterval: 2,
            minimumRespirationExtent: 0.25
        }
    });

    world.step();

    assert.equal(world.activePopulation, 1);
    assert.equal(world.totalDormancyEntries, 0);
});

test("dormant chemical organisms cannot move or synthesise biomass", () => {
    const world = createDormantChemicalWorld({
        movement: {
            speed: 20,
            energyPerDistance: 0.5
        },
        biosynthesisExtentPerTick: 0.1
    });

    world.step();

    assert.equal(world.organisms[0].x, 10);
    assert.equal(world.organisms[0].y, 10);
    assert.equal(world.organisms[0].chemistry.reserves.biomass, 0);
    assert.equal(world.organisms[0].chemistry.energy.usable, 78);
});

test("chemical reactivation occurs only on scheduled sensing ticks", () => {
    const world = createDormantChemicalWorld();

    world.step();

    world.environment.inventoryAt(30, 10).transferTo(
        world.environment.inventoryAt(10, 10),
        "oxygen",
        6
    );

    world.step();

    assert.equal(world.dormantPopulation, 1);
    assert.equal(world.totalReactivations, 0);

    world.step();

    assert.equal(world.activePopulation, 1);
    assert.equal(world.totalReactivations, 1);
    assert.equal(world.totalDormancyTicks, 3);
    assert.equal(world.observe().energy.usable, 74);

    world.step();

    assert.equal(world.activePopulation, 1);
    assert.equal(world.observe().energy.usable, 74);
});

test("dormant chemical organisms remain subject to ageing", () => {
    const world = createDormantChemicalWorld({
        lifespan: 2
    });

    world.step();
    world.step();

    assert.equal(world.extinct, true);
    assert.equal(world.totalDormantDeaths, 1);
    assert.equal(world.totalDormancyTicks, 2);
    assert.equal(world.totalReactivations, 0);
});

test("dormant chemical organisms remain subject to starvation", () => {
    const world = createDormantChemicalWorld({
        dormancy: {
            energyThreshold: 80,
            metabolicMultiplier: 0.5,
            sensingInterval: 2,
            minimumRespirationExtent: 0.25
        }
    });

    for (let tick = 0; tick < 8; tick++) {
        world.step();
    }

    assert.equal(world.extinct, true);
    assert.equal(world.totalDormantDeaths, 1);
    assert.equal(world.observe().energy.total, 620);
});

test("environmental biomass oxidation releases chemically identifiable products", () => {
    const world = createWorld({
        biomassOxidationExtentPerTick: 1
    });

    const observation = world.step();

    assert.equal(observation.stocks.environment.biomass, 4);
    assert.equal(observation.stocks.environment.carbonDioxide, 4);
    assert.ok(Math.abs(observation.stocks.environment.water - 2.4) <= 1e-10);
    assert.ok(Math.abs(observation.stocks.environment.ammonia - 0.8) <= 1e-10);

    assert.equal(world.environmentalDissipatedEnergy, 48);
    assert.equal(observation.energy.dissipated, 88);
    assert.equal(observation.energy.total, 620);
});

test("environmental biomass oxidation consumes oxygen", () => {
    const world = createWorld({
        biomassOxidationExtentPerTick: 1
    });

    const before = world.observe().stocks.environment.oxygen;
    const observation = world.step();
    const after = observation.stocks.environment.oxygen;

    assert.ok(Math.abs(before - after - 4.2) <= 1e-10);
});

test("environmental biomass oxidation is limited by local oxygen availability", () => {
    const world = createWorld({
        biomassOxidationExtentPerTick: 1
    });

    const source = world.environment.inventoryAt(10, 10);
    const target = world.environment.inventoryAt(30, 10);

    source.transferTo(target, "oxygen", 6);

    world.step();

    assert.equal(source.get("biomass"), 2);
    assert.equal(target.get("biomass"), 1);
    assert.equal(source.get("ammonia"), 0);
});

test("environmental decomposition continues after ecosystem extinction", () => {
    const world = createWorld({
        lifespan: 1,
        biomassOxidationExtentPerTick: 1
    });

    for (let tick = 0; tick < 6; tick++) {
        world.step();
    }

    const observation = world.observe();

    assert.equal(world.extinct, true);
    assert.equal(world.necromassCount, 0);
    assert.equal(observation.stocks.environment.biomass, 0);

    assert.equal(observation.energy.usable, 0);

    assert.ok(Math.abs(observation.energy.dissipated - 220) <= 1e-10);
    assert.ok(Math.abs(observation.energy.chemical - 400) <= 1e-10);
    assert.ok(Math.abs(observation.energy.total - 620) <= 1e-10);
});

test("biomass oxidation conserves individual elements and accounted energy", () => {
    const world = createWorld({
        biomassOxidationExtentPerTick: 0.25,
        diffusionRates: {
            oxygen: 0.2,
            ammonia: 0.15,
            carbonDioxide: 0.1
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
            Math.abs(observation.energy.total - world.initial.energy)
                <= 1e-10
        );
    }
});

test("chemical worlds expose their environmental dimensions", () => {
    const world = createWorld();

    assert.equal(world.width, world.environment.width);
    assert.equal(world.height, world.environment.height);
});

test("chemical necromass preserves the identity of its originating organism", () => {
    const world = createWorld();

    const organism = world.organisms[0];

    for (let tick = 0; tick < 4; tick++) {
        world.step();
    }

    assert.equal(world.extinct, true);
    assert.equal(world.necromass.length, 1);

    const remains = world.necromass[0];

    assert.equal(remains.origin.organismId, organism.id);
    assert.equal(remains.origin.structuralBiomass, 2);
    assert.equal(remains.x, organism.x);
    assert.equal(remains.y, organism.y);
    assert.equal(remains.deathTick, 4);
    assert.equal(remains.decompositionProgress, 0);
});

test("chemical necromass observations remain immutable during decomposition", () => {
    const world = createWorld();

    for (let tick = 0; tick < 4; tick++) {
        world.step();
    }

    const snapshot = world.necromass;
    const original = JSON.stringify(snapshot);

    assert.ok(Object.isFrozen(snapshot));
    assert.ok(Object.isFrozen(snapshot[0]));
    assert.ok(Object.isFrozen(snapshot[0].origin));
    assert.ok(Object.isFrozen(snapshot[0].compounds));

    world.step();

    assert.equal(JSON.stringify(snapshot), original);
    assert.equal(world.necromass[0].decompositionProgress, 0.25);
    assert.ok(world.necromass[0].compounds.biomass < 2);
});
test("chemical genesis archives immutable founding genomes and lineage statistics", () => {
    const world = createGeneticWorld();
    const founder = world.genealogy.get(1);

    assert.equal(world.genealogy.size, world.totalBirths);
    assert.equal(founder.birthTick, 0);
    assert.equal(founder.alive, true);
    assert.deepEqual(founder.genome, world.organisms[0].genome.traits);
    assert.ok(Object.isFrozen(founder.genome));
    assert.equal(world.genealogy.getLineageStats(1).living, 1);
    assert.equal(world.highestGeneration, 1);
    assert.equal(world.chronicle.get("genesis").data.chemical, true);
});

test("chemical reproduction archives inherited genomes and actual mutations", (t) => {
    t.mock.method(Math, "random", () => 0.75);

    const world = createGeneticWorld({
        biosynthesisExtentPerTick: 0.1,
        reproduction: { biomass: 2, energy: 10 }
    }, {}, 1);

    world.step();

    const offspring = world.genealogy.get(2);

    assert.deepEqual(offspring.genome, world.organisms[1].genome.traits);
    assert.deepEqual(offspring.mutations, world.organisms[1].mutations);
    assert.equal(world.genealogy.getParent(2).id, 1);
    assert.deepEqual(world.genealogy.getChildren(1), [offspring]);
    assert.equal(world.genealogy.getLineageStats(1).totalMutations, 6);
    assert.equal(world.highestGeneration, 2);
    assert.equal(world.chronicle.get("first-reproduction").data.organismId, 2);
    assert.equal(world.chronicle.get("first-mutation").data.mutationCount, 6);
});

test("failed chemical reproduction does not create historical organisms or events", (t) => {
    t.mock.method(Math, "random", () => 0.75);

    const world = createGeneticWorld({
        biosynthesisExtentPerTick: 0.05,
        reproduction: { biomass: 2, energy: 10 }
    }, {}, 1);

    world.step();

    assert.equal(world.genealogy.size, 1);
    assert.equal(world.genealogy.getLineageStats(1).totalBorn, 1);
    assert.equal(world.chronicle.get("first-reproduction"), null);
    assert.equal(world.chronicle.get("first-mutation"), null);
});

test("chemical mortality preserves historical records as environmental time continues", () => {
    const world = createWorld();
    const living = world.genealogy.get(1);

    for (let tick = 0; tick < 4; tick++) {
        world.step();
    }

    const deceased = world.genealogy.get(1);

    assert.equal(living.alive, true);
    assert.equal(deceased.alive, false);
    assert.equal(deceased.deathCause, "starvation");
    assert.equal(deceased.ageAtDeath, 4);
    assert.equal(deceased.deathTick, 4);
    assert.equal(world.genealogy.getLineageStats(1).extinctionTick, 4);
    assert.equal(world.highestGeneration, 1);
    assert.equal(world.chronicle.get("complete-extinction").tick, 4);

    const events = world.chronicle.getAll();

    for (let tick = 4; tick < 3000; tick++) {
        world.step();
    }

    assert.equal(world.necromassCount, 0);
    assert.deepEqual(world.chronicle.getAll(), events);
    assert.equal(world.genealogy.get(1), deceased);
    assert.equal(world.history.latest.tick, 3000);
});

test("chemical dormancy records reactivation and age-related mortality", () => {
    const world = createDormantChemicalWorld({ lifespan: 5 });

    world.step();
    world.environment.inventoryAt(30, 10).transferTo(
        world.environment.inventoryAt(10, 10), "oxygen", 6
    );
    world.step();
    world.step();

    assert.equal(world.chronicle.get("first-dormancy").tick, 1);
    assert.equal(world.chronicle.get("first-reactivation").tick, 3);

    world.step();
    world.step();

    assert.equal(world.genealogy.get(1).deathCause, "old age");
    assert.equal(world.chronicle.get("first-death").data.deathCause, "old age");
});

test("chemical movement updates anatomical orientation only when movement occurs", () => {
    const world = createWorld({ movement: { speed: 20, energyPerDistance: 0.5 } });
    const source = world.environment.inventoryAt(10, 10);
    const target = world.environment.inventoryAt(10, 30);
    source.transferManyTo(target, { glucose: 0.5, oxygen: 3 });

    world.step();

    assert.equal(world.organisms[0].x, 10);
    assert.equal(world.organisms[0].y, 30);
    assert.equal(world.organisms[0].direction, Math.PI / 2);
});

test("chemical mortality retains the founder's anatomical genome and orientation", () => {
    const world = createChemicalWorld({
        ...CHEMICAL_CONFIG,
        width: 40,
        height: 40,
        foundingPopulation: 1,
        genetics: {
            ...CHEMICAL_CONFIG.genetics,
            traits: {
                ...CHEMICAL_CONFIG.genetics.traits,
                lifespan: { min: 1, max: 1 }
            }
        }
    });
    const founder = world.organisms[0];
    world.step();

    assert.equal(world.extinct, true);
    assert.deepEqual(world.necromass[0].origin.genome, founder.genome.traits);
    assert.ok(Object.isFrozen(world.necromass[0].origin.genome));
    assert.equal(world.necromass[0].origin.direction, founder.direction);
    assert.deepEqual(world.genealogy.get(1).genome, founder.genome.traits);
});
