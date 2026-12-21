import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { World } from "../../src/engine/World.js";
import { Organism } from "../../src/engine/Organism.js";
import { createSeededRandom } from "../helpers/random.mjs";

const TOLERANCE = 1e-9;

function assertApproximatelyEqual(actual, expected) {
    assert.ok(
        Math.abs(actual - expected) <= TOLERANCE,
        `Expected ${expected}, received ${actual}`
    );
}

function organismSubstrate(organism) {
    return organism.biomass + organism.assimilatedSubstrate + organism.fuelSubstrate;
}

function createExperiment(t) {
    let random = createSeededRandom(1);

    t.mock.method(Math, "random", () => random());

    const world = new World();

    const parent = world.organisms.find(
        organism => organism.size >= 5.5 && organism.size <= 7
    );

    assert.ok(parent, "A suitable experimental parent is required");

    for (let i = 0; i < 3; i++) {
        const food = world.food[0];

        parent.x = food.x;
        parent.y = food.y;

        parent.feed(world);
    }

    parent.age = CONFIG.organism.maturityAge;

    assert.equal(parent.energy, 175);
    assertApproximatelyEqual(parent.assimilatedSubstrate, 1.5);
    assert.equal(parent.canReproduce, true);

    random = () => 0.5;

    return {
        world,
        parent,

        setRandom(generator) {
            random = generator;
        }
    };
}

function forceSizeMutation(experiment) {
    const draws = [];

    for (const name of Object.keys(CONFIG.genetics.traits)) {
        draws.push(name === "size" ? 0 : 0.5);

        if (name === "size") {
            draws.push(0.75);
        }
    }

    draws.push(0.5);

    experiment.setRandom(() => draws.shift() ?? 0.5);
}

test("reproduction requires every biological eligibility condition", (t) => {
    const { world, parent } = createExperiment(t);

    const initialBirths = world.totalBirths;
    const initialPopulation = world.population;

    parent.age = CONFIG.organism.maturityAge - 1;

    assert.equal(parent.canReproduce, false);
    assert.equal(world.spawnOffspring(parent), null);

    parent.age = CONFIG.organism.maturityAge;

    const energy = parent.energy;

    parent.energy = CONFIG.organism.reproductionEnergy - 1;

    assert.equal(parent.canReproduce, false);
    assert.equal(world.spawnOffspring(parent), null);

    parent.energy = energy;

    const substrate = parent.assimilatedSubstrate;

    parent.assimilatedSubstrate = 0;

    assert.equal(parent.canReproduce, false);
    assert.equal(world.spawnOffspring(parent), null);

    parent.assimilatedSubstrate = substrate;

    assert.equal(parent.canReproduce, true);

    parent.die("old age");

    assert.equal(parent.canReproduce, false);
    assert.equal(world.spawnOffspring(parent), null);

    assert.equal(world.totalBirths, initialBirths);
    assert.equal(world.population, initialPopulation);
    assert.equal(parent.offspringCount, 0);
});

test("successful reproduction transfers substrate without creating matter", (t) => {
    const { world, parent } = createExperiment(t);

    const initialSubstrate = organismSubstrate(parent);
    const initialEnergy = parent.energy;
    const initialStored = parent.assimilatedSubstrate;
    const initialBirths = world.totalBirths;
    const initialPopulation = world.population;

    const offspring = world.spawnOffspring(parent);

    assert.ok(offspring);

    assert.equal(parent.alive, true);
    assert.equal(offspring.alive, true);
    assert.equal(offspring.age, 0);

    assert.equal(
        parent.energy,
        initialEnergy - CONFIG.organism.reproductionCost
    );

    assert.equal(
        offspring.energy,
        CONFIG.organism.reproductionCost
    );

    assertApproximatelyEqual(
        parent.assimilatedSubstrate,
        initialStored - offspring.biomass
    );

    assertApproximatelyEqual(
        organismSubstrate(parent) + organismSubstrate(offspring),
        initialSubstrate
    );

    assert.equal(parent.offspringCount, 1);
    assert.equal(world.totalBirths, initialBirths + 1);
    assert.equal(world.population, initialPopulation + 1);
    assert.equal(world.totalMutations, 0);

    assert.notEqual(offspring.id, parent.id);
    assert.equal(offspring.parentId, parent.id);
    assert.equal(offspring.lineageId, parent.lineageId);
    assert.equal(offspring.generation, parent.generation + 1);

    assert.deepEqual(
        offspring.genome.traits,
        parent.genome.traits
    );

    const record = world.genealogy.get(offspring.id);

    assert.ok(record);
    assert.equal(record.parentId, parent.id);
    assert.equal(record.lineageId, parent.lineageId);
    assert.equal(record.generation, offspring.generation);

    const snapshot = world.history.record(world);

    assertApproximatelyEqual(
        snapshot.environment.totalSubstrate,
        CONFIG.culture.initialNutrients
    );
});

test("offspring size mutations cannot exceed available parental substrate", (t) => {
    const experiment = createExperiment(t);
    const { world, parent } = experiment;

    const available = parent.biomass;

    const excess = parent.assimilatedSubstrate - available;

    parent.assimilatedSubstrate = available;

    world.cultureMedium.recover(
        parent.x,
        parent.y,
        excess
    );

    assert.equal(parent.canReproduce, true);

    const initialEnergy = parent.energy;
    const initialBirths = world.totalBirths;
    const initialMutations = world.totalMutations;
    const initialPopulation = world.population;
    const initialRecords = world.genealogy.size;
    const initialNextId = world.nextOrganismId;

    forceSizeMutation(experiment);

    const offspring = world.spawnOffspring(parent);

    assert.equal(offspring, null);

    assert.equal(parent.energy, initialEnergy);
    assert.equal(parent.assimilatedSubstrate, available);
    assert.equal(parent.offspringCount, 0);

    assert.equal(world.totalBirths, initialBirths);
    assert.equal(world.totalMutations, initialMutations);
    assert.equal(world.population, initialPopulation);
    assert.equal(world.genealogy.size, initialRecords);
    assert.equal(world.nextOrganismId, initialNextId);

    const snapshot = world.history.record(world);

    assertApproximatelyEqual(
        snapshot.environment.totalSubstrate,
        CONFIG.culture.initialNutrients
    );
});

test("successful mutated offspring receive biomass based on their inherited size", (t) => {
    const experiment = createExperiment(t);
    const { world, parent } = experiment;

    const initialSubstrate = organismSubstrate(parent);
    const initialStored = parent.assimilatedSubstrate;
    const initialSize = parent.size;

    forceSizeMutation(experiment);

    const offspring = world.spawnOffspring(parent);

    assert.ok(offspring);

    const expectedSize = initialSize * 1.075;

    const expectedBiomass = Organism.biomassForSize(
        expectedSize
    );

    assertApproximatelyEqual(offspring.size, expectedSize);
    assertApproximatelyEqual(offspring.biomass, expectedBiomass);

    assert.equal(parent.size, initialSize);

    assertApproximatelyEqual(
        parent.assimilatedSubstrate,
        initialStored - expectedBiomass
    );

    assertApproximatelyEqual(
        organismSubstrate(parent) + organismSubstrate(offspring),
        initialSubstrate
    );

    assert.equal(world.totalMutations, 1);

    const record = world.genealogy.get(offspring.id);

    assert.equal(record.mutations.length, 1);

    assert.deepEqual(record.mutations[0], {
        trait: "size",
        previous: parent.size,
        current: offspring.size
    });

    assert.equal(record.genome.size, offspring.size);

    const snapshot = world.history.record(world);

    assertApproximatelyEqual(
        snapshot.environment.totalSubstrate,
        CONFIG.culture.initialNutrients
    );
});