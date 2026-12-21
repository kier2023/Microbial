import test from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { Environment } from "../../src/engine/Environment.js";
import { CultureMedium } from "../../src/engine/CultureMedium.js";
import { World } from "../../src/engine/World.js";
import { createSeededRandom } from "../helpers/random.mjs";
import { measureSpatialCoupling } from "../../experiments/research/EXP-005/SpatialDiagnostics.mjs";

const cellSize = CONFIG.environment.cellSize;
const threshold = CONFIG.toxicology.exposureThreshold;
const requiredMass = CONFIG.food.substrateMass;

function createEnvironment(food = []) {
    const environment = new Environment(
        cellSize * 2,
        cellSize * 2
    );

    return {
        environment,
        cultureMedium: new CultureMedium(environment),
        food
    };
}

test("spatial diagnostics distinguish food particles from occupied cells", () => {
    const world = createEnvironment([
        { x: 1, y: 1 },
        { x: 2, y: 2 },
        { x: 3, y: 3 },
        { x: cellSize + 1, y: 1 }
    ]);

    world.environment.depositToxins(1, 1, threshold * 2);

    const result = measureSpatialCoupling(world);

    assert.equal(result.totalCells, 4);
    assert.equal(result.harmfulCells, 1);
    assert.equal(result.foodParticles, 4);
    assert.equal(result.foodInHarmfulCells, 3);
    assert.equal(result.occupiedCells, 2);
    assert.equal(result.harmfulOccupiedCells, 1);

    assert.equal(result.harmfulCoveragePercent, 25);
    assert.equal(result.harmfulFoodPercent, 75);
    assert.equal(result.enrichmentDifference, 50);
    assert.equal(result.enrichmentRatio, 3);
});

test("harmful cells respect exposure thresholds and environmental boundaries", () => {
    const world = createEnvironment([
        { x: 0, y: 0 },
        { x: cellSize, y: 0 },
        { x: cellSize * 2, y: cellSize * 2 }
    ]);

    world.environment.depositToxins(0, 0, threshold);
    world.environment.depositToxins(cellSize, 0, threshold * 2);

    world.environment.depositToxins(
        cellSize * 2,
        cellSize * 2,
        threshold * 2
    );

    const result = measureSpatialCoupling(world);

    assert.equal(result.harmfulCells, 2);
    assert.equal(result.foodInHarmfulCells, 2);
    assert.equal(result.occupiedCells, 3);
    assert.equal(result.harmfulOccupiedCells, 2);
});

test("nutrient eligibility includes cells containing exactly the required substrate", () => {
    const world = createEnvironment();

    const initial = world.cultureMedium.getNutrientsAt(0, 0);

    assert.ok(
        world.cultureMedium.release(0, 0, initial - requiredMass)
    );

    assert.ok(
        world.cultureMedium.release(cellSize, 0, initial)
    );

    const result = measureSpatialCoupling(world);

    assert.equal(result.eligibleNutrientCells, 3);
});

test("food-based measurements remain undefined when no food exists", () => {
    const world = createEnvironment();

    world.environment.depositToxins(0, 0, threshold * 2);

    const result = measureSpatialCoupling(world);

    assert.equal(result.foodParticles, 0);
    assert.equal(result.foodInHarmfulCells, 0);
    assert.equal(result.occupiedCells, 0);
    assert.equal(result.harmfulOccupiedCells, 0);

    assert.equal(result.harmfulCoveragePercent, 25);
    assert.equal(result.harmfulFoodPercent, null);
    assert.equal(result.enrichmentDifference, null);
    assert.equal(result.enrichmentRatio, null);
});

test("enrichment ratios remain undefined without harmful environmental coverage", () => {
    const world = createEnvironment([
        { x: 1, y: 1 }
    ]);

    const result = measureSpatialCoupling(world);

    assert.equal(result.harmfulCoveragePercent, 0);
    assert.equal(result.harmfulFoodPercent, 0);
    assert.equal(result.enrichmentDifference, 0);
    assert.equal(result.enrichmentRatio, null);
});

test("uniformly harmful environments produce neutral spatial enrichment", () => {
    const world = createEnvironment([
        { x: 1, y: 1 },
        { x: cellSize + 1, y: 1 }
    ]);

    for (let row = 0; row < 2; row++) {
        for (let column = 0; column < 2; column++) {
            world.environment.depositToxins(
                column * cellSize,
                row * cellSize,
                threshold * 2
            );
        }
    }

    const result = measureSpatialCoupling(world);

    assert.equal(result.harmfulCoveragePercent, 100);
    assert.equal(result.harmfulFoodPercent, 100);
    assert.equal(result.enrichmentDifference, 0);
    assert.equal(result.enrichmentRatio, 1);
});

test("spatial diagnostics preserve environmental state and consume no randomness", () => {
    const world = createEnvironment([
        { x: 1, y: 1 },
        { x: cellSize + 1, y: 1 }
    ]);

    world.environment.depositToxins(0, 0, threshold * 2);
    world.cultureMedium.release(0, 0, requiredMass);

    function captureState() {
        const cells = [];

        for (let row = 0; row < 2; row++) {
            for (let column = 0; column < 2; column++) {
                const x = column * cellSize;
                const y = row * cellSize;

                cells.push({
                    nutrients: world.cultureMedium.getNutrientsAt(x, y),
                    toxins: world.environment.getToxinsAt(x, y),
                    waste: world.environment.getWasteAt(x, y)
                });
            }
        }

        return {
            cells,
            nutrients: world.cultureMedium.nutrients,
            toxins: world.environment.totalToxins,
            waste: world.environment.totalWaste,
            food: structuredClone(world.food)
        };
    }

    const before = captureState();
    const originalRandom = Math.random;

    try {
        Math.random = () => {
            throw new Error("Spatial diagnostics consumed randomness");
        };

        const result = measureSpatialCoupling(world);

        assert.ok(Object.isFrozen(result));
        assert.deepEqual(captureState(), before);
    } finally {
        Math.random = originalRandom;
    }
});

test("spatial observations preserve deterministic ecosystem trajectories", () => {
    const originalRandom = Math.random;

    function run(observe) {
        Math.random = createSeededRandom(1);

        const world = new World();
        const ticksPerDay = CONFIG.world.ticksPerDay;
        const requestedTicks = ticksPerDay * 10;

        if (observe) {
            measureSpatialCoupling(world);
        }

        while (!world.extinct && world.tick < requestedTicks) {
            world.step();

            if (observe && (world.tick % ticksPerDay === 0 || world.extinct)) {
                measureSpatialCoupling(world);
            }
        }

        return {
            tick: world.tick,
            extinct: world.extinct,
            snapshots: world.history.snapshots,
            chronicle: world.chronicle.getAll()
        };
    }

    try {
        const baseline = run(false);
        const instrumented = run(true);

        assert.deepEqual(instrumented, baseline);
    } finally {
        Math.random = originalRandom;
    }
});