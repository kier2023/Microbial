import { test } from "node:test";
import assert from "node:assert/strict";

import { World } from "../src/engine/World.js";
import { CONFIG } from "../src/config.js";
import { createSeededRandom, mockSeededRandom } from "./helpers/random.mjs";

const SUBSTRATE_TOLERANCE = 1e-7;

function advanceWorld(world, ticks) {
    for (let i = 0; i < ticks && !world.extinct; i++) {
        world.step();
    }
}

function assertSubstrateConservation(snapshot) {
    const environment = snapshot.environment;

    const stocks = [
        environment.nutrients,
        environment.foodSubstrate,
        environment.biomass,
        environment.storedSubstrate,
        environment.fuel,
        environment.necromass,
        environment.waste,
        environment.toxins
    ];

    for (const stock of stocks) {
        assert.ok(Number.isFinite(stock));
        assert.ok(stock >= 0, "Substrate stock cannot be negative");
    }

    const total = stocks.reduce((sum, stock) => sum + stock, 0);

    const error = Math.abs(total - CONFIG.culture.initialNutrients);

    assert.ok(
        error <= SUBSTRATE_TOLERANCE,
        `Substrate conservation violated at tick ${snapshot.tick}: ${error}`
    );
}

test("ecosystem genesis conserves the initial substrate budget", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();

    assert.equal(world.tick, 0);
    assert.equal(world.population, CONFIG.population.initialCount);
    assert.equal(world.food.length, CONFIG.food.initialCount);
    assert.equal(world.totalDeaths, 0);
    assert.equal(world.totalMutations, 0);
    assert.equal(world.totalBirths, CONFIG.population.initialCount);

    assertSubstrateConservation(world.history.latest);
});

test("identical seeds reproduce identical ecosystem observations", (t) => {
    let random = createSeededRandom(42);

    t.mock.method(Math, "random", () => random());

    const first = new World();

    advanceWorld(first, 900);

    random = createSeededRandom(42);

    const second = new World();

    advanceWorld(second, 900);

    assert.equal(first.tick, second.tick);

    assert.deepEqual(
        first.history.snapshots,
        second.history.snapshots
    );

    assert.deepEqual(
        first.genealogy.getAll(),
        second.genealogy.getAll()
    );
});

test("ecosystem substrate remains conserved across ten biological days", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();

    const duration = CONFIG.world.ticksPerDay * 10;

    advanceWorld(world, duration);

    for (const snapshot of world.history.snapshots) {
        assertSubstrateConservation(snapshot);

        assert.equal(
            snapshot.population,
            snapshot.births - snapshot.deaths
        );

        assert.ok(snapshot.toxicityDeaths <= snapshot.deaths);
    }

    assert.ok(
        world.tick === duration || world.extinct,
        "Experiment must reach its duration or natural extinction"
    );

    assert.equal(world.history.latest.tick, world.tick);
});