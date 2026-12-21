import test from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { World } from "../../src/engine/World.js";
import { Environment } from "../../src/engine/Environment.js";
import { CultureMedium } from "../../src/engine/CultureMedium.js";
import { createSeededRandom } from "../helpers/random.mjs";
import { findAggregationPlan } from "../../experiments/research/EXP-004/SubstrateAggregation.mjs";
import { instrumentFoodFormation } from "../../experiments/research/EXP-004/ExperimentalFood.mjs";

function createTestWorld() {
    const world = Object.create(World.prototype);

    world.environment = new Environment(60, 60);
    world.cultureMedium = new CultureMedium(world.environment);
    world.food = [];
    world.tick = 450;

    const environment = world.environment;

    for (let row = 0; row < environment.rows; row++) {
        for (let column = 0; column < environment.columns; column++) {
            const x = column * environment.cellSize;
            const y = row * environment.cellSize;

            const amount = world.cultureMedium.getNutrientsAt(x, y);

            if (amount > 0) {
                world.cultureMedium.release(x, y, amount);
            }
        }
    }

    return world;
}

test("aggregation selects an eligible neighbourhood", () => {
    const world = createTestWorld();

    world.cultureMedium.recover(20, 20, 0.5);
    world.cultureMedium.recover(20, 0, 0.5);

    const plan = findAggregationPlan(
        world.environment,
        world.cultureMedium,
        1,
        () => 0
    );

    assert.ok(plan);

    assert.equal(
        plan.withdrawals.reduce(
            (sum, item) => sum + item.amount,
            0
        ),
        1
    );
});

test("no eligible neighbourhood consumes no randomness", () => {
    const world = createTestWorld();

    const plan = findAggregationPlan(
        world.environment,
        world.cultureMedium,
        1,
        () => {
            assert.fail("Randomness should not be consumed.");
        }
    );

    assert.equal(plan, null);
});

test("control group cannot aggregate fragmented substrate", () => {
    const world = createTestWorld();

    world.cultureMedium.recover(20, 20, 0.5);
    world.cultureMedium.recover(20, 0, 0.5);

    const nutrientsBefore = world.cultureMedium.nutrients;

    const statistics = instrumentFoodFormation(world);

    const food = world.spawnFood();

    assert.equal(food, null);
    assert.equal(world.food.length, 0);
    assert.equal(world.cultureMedium.nutrients, nutrientsBefore);

    assert.equal(statistics.attempts, 1);
    assert.equal(statistics.localFailures, 1);
    assert.equal(statistics.nutrientFailures, 1);
    assert.equal(statistics.aggregationSuccesses, 0);
    assert.equal(statistics.firstLocalFailureTick, 450);
});

test("experimental aggregation forms food without creating matter", () => {
    const world = createTestWorld();

    world.cultureMedium.recover(20, 20, 0.5);
    world.cultureMedium.recover(20, 0, 0.5);

    const nutrientsBefore = world.cultureMedium.nutrients;

    const statistics = instrumentFoodFormation(
        world,
        { aggregation: true }
    );

    const food = world.spawnFood();

    assert.ok(food);
    assert.equal(world.food.length, 1);
    assert.equal(food.mass, CONFIG.food.substrateMass);
    assert.equal(food.energy, CONFIG.food.energyValue);

    const substrateAfter = world.cultureMedium.nutrients + food.mass;

    assert.ok(Math.abs(substrateAfter - nutrientsBefore) < 1e-9);

    assert.equal(statistics.attempts, 1);
    assert.equal(statistics.originalSuccesses, 0);
    assert.equal(statistics.localFailures, 1);
    assert.equal(statistics.aggregationSuccesses, 1);
    assert.equal(statistics.nutrientFailures, 0);
    assert.equal(statistics.firstAggregationTick, 450);
});

test("aggregation respects maximum food capacity", () => {
    const world = createTestWorld();

    world.food.length = CONFIG.food.maximumCount;

    world.cultureMedium.recover(20, 20, 0.5);
    world.cultureMedium.recover(20, 0, 0.5);

    const nutrientsBefore = world.cultureMedium.nutrients;

    const statistics = instrumentFoodFormation(
        world,
        { aggregation: true }
    );

    assert.equal(world.spawnFood(), null);

    assert.equal(world.food.length, CONFIG.food.maximumCount);
    assert.equal(world.cultureMedium.nutrients, nutrientsBefore);

    assert.equal(statistics.capacityLimited, 1);
    assert.equal(statistics.localFailures, 0);
    assert.equal(statistics.aggregationSuccesses, 0);
});

test("ordinary food formation takes priority over aggregation", () => {
    const world = createTestWorld();

    world.cultureMedium.recover(20, 20, 1.5);

    const statistics = instrumentFoodFormation(
        world,
        { aggregation: true }
    );

    assert.ok(world.spawnFood());

    assert.equal(world.cultureMedium.getNutrientsAt(20, 20), 0.5);

    assert.equal(statistics.originalSuccesses, 1);
    assert.equal(statistics.aggregationSuccesses, 0);
    assert.equal(statistics.firstAggregationTick, null);
});

test("experimental aggregation fails when neighbouring substrate is insufficient", () => {
    const world = createTestWorld();

    world.cultureMedium.recover(20, 20, 0.75);

    const nutrientsBefore = world.cultureMedium.nutrients;

    const statistics = instrumentFoodFormation(
        world,
        { aggregation: true }
    );

    assert.equal(world.spawnFood(), null);

    assert.equal(world.food.length, 0);
    assert.equal(world.cultureMedium.nutrients, nutrientsBefore);

    assert.equal(statistics.localFailures, 1);
    assert.equal(statistics.nutrientFailures, 1);
    assert.equal(statistics.aggregationSuccesses, 0);
});

test("instrumentation preserves deterministic behaviour before intervention", () => {
    function simulate(mode) {
        const originalRandom = Math.random;

        try {
            Math.random = createSeededRandom(1);

            const world = new World();

            const statistics = mode === "original" ? null : instrumentFoodFormation(world, {
                aggregation: mode === "experimental"
            });

            for (
                let tick = 0;
                tick < CONFIG.world.ticksPerDay * 2;
                tick++
            ) {
                world.step();
            }

            return {
                snapshots: world.history.snapshots,
                food: world.food,
                statistics,
                nextRandom: Math.random()
            };
        } finally {
            Math.random = originalRandom;
        }
    }

    const original = simulate("original");
    const control = simulate("control");
    const experimental = simulate("experimental");

    assert.deepEqual(control.snapshots, original.snapshots);
    assert.deepEqual(experimental.snapshots, original.snapshots);

    assert.deepEqual(control.food, original.food);
    assert.deepEqual(experimental.food, original.food);

    assert.equal(control.nextRandom, original.nextRandom);
    assert.equal(experimental.nextRandom, original.nextRandom);

    assert.equal(experimental.statistics.aggregationSuccesses, 0);
    assert.equal(experimental.statistics.firstLocalFailureTick, null);
});