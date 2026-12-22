import { test } from "node:test";
import assert from "node:assert/strict";

import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";
import { assertChemicalConservation } from "../../src/engine/ChemicalAccounting.js";
import { createSeededRandom } from "../helpers/random.mjs";

function createConfiguration() {
    return {
        width: 40,
        height: 40,
        cellSize: 20,
        foundingPopulation: 3,
        founderRespirationExtent: 0.25,
        initialCompounds: {
            biomass: 10,
            glucose: 5,
            oxygen: 30
        },
        energyValues: {
            glucose: 100,
            oxygen: 0,
            water: 0,
            carbonDioxide: 0,
            ammonia: 0,
            lacticAcid: 45,
            aceticAcid: 30,
            biomass: 12
        },
        metabolism: {
            respirationEfficiency: 0.8,
            biosynthesisEfficiency: 0.8,
            biosynthesisCostPerUnit: 1
        },
        genetics: {
            mutationChance: 0.1,
            mutationStrength: 0.15,
            traits: {
                size: { min: 2, max: 3 },
                speed: { min: 0.5, max: 3 },
                metabolism: { min: 0.12, max: 0.24 },
                perception: { min: 30, max: 150 },
                lifespan: { min: 3000, max: 12000 }
            }
        },
        worldOptions: {
            maintenanceCost: 0.2,
            lifespan: 6000,
            decompositionDuration: 300
        }
    };
}

test("chemical world factories establish configured founding populations", () => {
    const configuration = createConfiguration();
    const world = createChemicalWorld(configuration);

    assert.equal(world.tick, 0);
    assert.equal(world.population, 3);
    assert.equal(world.totalBirths, 3);
    assert.equal(world.totalDeaths, 0);
    assert.equal(world.environment.width, 40);
    assert.equal(world.environment.height, 40);
    assert.equal(world.environment.cellSize, 20);

    for (const organism of world.organisms) {
        assert.equal(organism.parentId, null);
        assert.equal(organism.generation, 1);
        assert.equal(
            organism.chemistry.structure.biomass,
            organism.genome.get("size")
        );

        assert.ok(organism.x >= 0 && organism.x < 40);
        assert.ok(organism.y >= 0 && organism.y < 40);
    }
});

test("chemical world factories conserve initial matter and energy", () => {
    const world = createChemicalWorld(createConfiguration());
    const observation = world.observe();

    assert.equal(world.initial.energy, 620);
    assert.equal(observation.energy.usable, 60);
    assert.equal(observation.energy.dissipated, 15);

    assertChemicalConservation(world.initial, observation);
});

test("chemical world factories reproduce identical seeded ecosystems", (t) => {
    let random = createSeededRandom(42);

    t.mock.method(Math, "random", () => random());

    const first = createChemicalWorld(createConfiguration());

    random = createSeededRandom(42);

    const second = createChemicalWorld(createConfiguration());

    assert.deepEqual(first.organisms, second.organisms);
    assert.deepEqual(first.observe(), second.observe());

    first.step();

    assert.equal(first.tick, 1);
    assert.equal(second.tick, 0);
});

test("chemical world factories reject invalid founding populations", () => {
    for (const foundingPopulation of [0, -1, 1.5, NaN, Infinity]) {
        assert.throws(() => {
            createChemicalWorld({
                ...createConfiguration(),
                foundingPopulation
            });
        }, RangeError);
    }
});

test("chemical world factories reject insufficient founding reserves", () => {
    const configuration = createConfiguration();

    configuration.initialCompounds.biomass = 1;

    assert.throws(() => {
        createChemicalWorld(configuration);
    }, RangeError);
});