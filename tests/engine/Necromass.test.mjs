import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { Genome } from "../../src/engine/Genome.js";
import { Organism } from "../../src/engine/Organism.js";
import { Necromass } from "../../src/engine/Necromass.js";
import { World } from "../../src/engine/World.js";
import { mockSeededRandom } from "../helpers/random.mjs";

const TOLERANCE = 1e-9;

function assertApproximatelyEqual(actual, expected) {
    assert.ok(
        Math.abs(actual - expected) <= TOLERANCE,
        `Expected ${expected}, received ${actual}`
    );
}

function createOrganism(toxicity = 0.25) {
    const genome = new Genome({
        ...Genome.random().traits,
        size: 5.5,
        toxicity
    });

    const organism = new Organism({
        id: 1,
        x: 100,
        y: 100,
        genome,
        energy: 100
    });

    organism.assimilatedSubstrate = 2;

    return organism;
}

test("necromass preserves the substrate and identity of a deceased organism", (t) => {
    mockSeededRandom(t, 1);

    const organism = createOrganism();

    organism.die("old age");

    const remains = new Necromass(organism, 100);

    assert.equal(remains.organismId, organism.id);
    assert.equal(remains.deathTick, 100);
    assert.equal(remains.genome, organism.genome);
    assert.equal(remains.toxicity, 0.25);

    assertApproximatelyEqual(remains.biomass, 1);
    assertApproximatelyEqual(remains.assimilatedSubstrate, 2);
    assertApproximatelyEqual(remains.fuelSubstrate, 1);
    assertApproximatelyEqual(remains.mass, 4);
    assertApproximatelyEqual(remains.initialMass, 4);

    assert.equal(remains.decompositionProgress, 0);
    assert.equal(remains.decomposed, false);
});

test("necromass decomposes linearly over its configured duration", (t) => {
    mockSeededRandom(t, 1);

    const organism = createOrganism();

    organism.die("old age");

    const deathTick = 100;
    const remains = new Necromass(organism, deathTick);
    const duration = CONFIG.decomposition.duration;

    let released = 0;

    for (let elapsed = 1; elapsed <= duration; elapsed++) {
        released += remains.decompose(deathTick + elapsed);

        const expectedRemaining = 4 * (1 - elapsed / duration);

        assertApproximatelyEqual(remains.mass, expectedRemaining);
        assertApproximatelyEqual(remains.mass + released, 4);

        assert.ok(remains.mass >= 0);
    }

    assertApproximatelyEqual(released, 4);
    assert.equal(remains.mass, 0);
    assert.equal(remains.decomposed, true);
});

test("necromass cannot release the same substrate more than once", (t) => {
    mockSeededRandom(t, 1);

    const organism = createOrganism();

    organism.die("old age");

    const remains = new Necromass(organism, 100);
    const duration = CONFIG.decomposition.duration;

    assert.equal(remains.decompose(100), 0);

    const firstRelease = remains.decompose(100 + duration / 2);

    assertApproximatelyEqual(firstRelease, 2);

    assert.equal(remains.decompose(100 + duration / 2), 0);
    assert.equal(remains.decompose(100), 0);

    const finalRelease = remains.decompose(100 + duration);

    assertApproximatelyEqual(finalRelease, 2);

    assert.equal(remains.decompose(100 + duration + 1), 0);
    assert.equal(remains.mass, 0);
});

test("biological death transfers living substrate into necromass", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();
    const organism = world.organisms[0];
    const expectedMass = organism.biomass + organism.assimilatedSubstrate + organism.fuelSubstrate;
    const initialPopulation = world.population;

    organism.age = Math.ceil(organism.lifespan) - 1;

    world.step();

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "old age");
    assert.equal(world.population, initialPopulation - 1);
    assert.equal(world.totalDeaths, 1);

    assert.ok(!world.organisms.includes(organism));

    const remains = world.necromass.find(entry => entry.organismId === organism.id);

    assert.ok(remains);
    assertApproximatelyEqual(remains.mass, expectedMass);

    const snapshot = world.history.record(world);

    assertApproximatelyEqual(
        snapshot.environment.totalSubstrate,
        CONFIG.culture.initialNutrients
    );
});

test("complete decomposition distributes substrate according to inherited toxicity", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();
    const organism = world.organisms[0];

    organism.age = Math.ceil(organism.lifespan) - 1;

    world.step();

    const remains = world.necromass.find(
        entry => entry.organismId === organism.id
    );

    assert.ok(remains);

    const mass = remains.mass;
    const toxicity = remains.toxicity;

    const initialNutrients = world.cultureMedium.nutrients;
    const initialWaste = world.environment.totalWaste;
    const initialToxins = world.environment.totalToxins;

    const expectedNutrients = mass * CONFIG.decomposition.recoveryEfficiency;

    const wasteFraction = mass - expectedNutrients;

    const expectedToxins = wasteFraction * toxicity;
    const expectedWaste = wasteFraction - expectedToxins;

    world.tick += CONFIG.decomposition.duration;

    world.updateNecromass();

    assertApproximatelyEqual(
        world.cultureMedium.nutrients - initialNutrients,
        expectedNutrients
    );

    assertApproximatelyEqual(
        world.environment.totalWaste - initialWaste,
        expectedWaste
    );

    assertApproximatelyEqual(
        world.environment.totalToxins - initialToxins,
        expectedToxins
    );

    assertApproximatelyEqual(
        world.totalRecycledSubstrate,
        expectedNutrients
    );

    assertApproximatelyEqual(
        world.totalDecompositionWaste,
        wasteFraction
    );

    assertApproximatelyEqual(
        world.totalToxinsProduced,
        expectedToxins
    );

    assert.equal(world.totalDecomposed, 1);
    assert.equal(world.necromass.length, 0);

    const snapshot = world.history.record(world);

    assertApproximatelyEqual(
        snapshot.environment.totalSubstrate,
        CONFIG.culture.initialNutrients
    );
});