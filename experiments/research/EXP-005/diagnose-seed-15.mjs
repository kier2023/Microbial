import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

import { World } from "../../../src/engine/World.js";
import { CONFIG } from "../../../src/config.js";
import { createSeededRandom } from "../../../tests/helpers/random.mjs";

const seed = 15;
const survivorId = 454;
const sourceFile = "raw/seed-15.json";

const sourceBytes = readFileSync(
    new URL(`./data/full/${sourceFile}`, import.meta.url)
);

const sourceSHA256 = createHash("sha256").update(sourceBytes).digest("hex");

const manifest = JSON.parse(
    readFileSync(
        new URL("./data/full/SHA256SUMS.json", import.meta.url),
        "utf8"
    )
);

const sourceEntries = manifest.filter(entry => entry.file === sourceFile);

assert.equal(sourceEntries.length, 1);
assert.equal(sourceSHA256, sourceEntries[0].sha256, "Source evidence checksum mismatch.");

const evidence = JSON.parse(sourceBytes.toString("utf8"));

assert.equal(evidence.summary.seed, seed);
assert.equal(evidence.summary.extinct, true);

const startTick = 177 * CONFIG.world.ticksPerDay;
const terminalTick = evidence.summary.completedTicks;

assert.ok(terminalTick > startTick);

const originalRandom = Math.random;
const trace = [];

let world;

try {
    Math.random = createSeededRandom(seed);

    world = new World();

    while (world.tick < terminalTick && !world.extinct) {
        if (world.tick < startTick) {
            world.step();
            continue;
        }

        const organism = world.organisms.find(
            organism => organism.id === survivorId
        );

        assert.ok(organism, `Survivor missing at tick ${world.tick}.`);

        const nearest = world.food.length ? Math.min(
            ...world.food.map(food => Math.hypot(
                food.x - organism.x,
                food.y - organism.y
            ))
        ) : null;

        const target = organism.findNearestFood(world.food, world);

        const observation = {
            tick: world.tick,
            day: world.tick / CONFIG.world.ticksPerDay,
            population: world.population,
            x: organism.x,
            y: organism.y,
            energy: organism.energy,
            perception: organism.perception,
            speed: organism.speed,
            availableFood: world.food.length,
            nearestFoodDistance: nearest,
            targetDetected: target !== null,
            foodConsumed: organism.foodConsumed
        };

        world.step();

        observation.energyAfter = organism.energy;

        observation.foodConsumedThisTick = organism.foodConsumed - observation.foodConsumed;

        trace.push(observation);
    }
} finally {
    Math.random = originalRandom;
}

assert.equal(world.tick, terminalTick);
assert.equal(world.extinct, true);
assert.equal(trace.length, terminalTick - startTick);

assert.deepEqual(
    JSON.parse(JSON.stringify(world.history.snapshots)),
    evidence.observations.map(observation => observation.snapshot)
);

assert.deepEqual(
    JSON.parse(JSON.stringify(world.chronicle.getAll())),
    evidence.chronicle
);

assert.deepEqual(
    JSON.parse(JSON.stringify(world.genealogy.getAllLineageStats())),
    evidence.lineages
);

console.log("Source evidence checksum and historical replay verified.");

const first = trace[0];
const last = trace.at(-1);

const detectedTicks = trace.filter(
    observation => observation.targetDetected
).length;

const withinPerception = trace.filter(
    observation => observation.nearestFoodDistance !== null && observation.nearestFoodDistance < observation.perception
).length;

const distances = trace.map(observation => observation.nearestFoodDistance).filter(distance => distance !== null);

const records = world.genealogy.getAll();

const finalDeaths = records.filter(record =>
    record.deathTick !== null &&
    record.deathTick >= terminalTick - 20 * CONFIG.world.ticksPerDay
);

const causes = ["starvation", "old age", "toxicity"];

const lifetimeMortality = Object.fromEntries(
    causes.map(cause => [
        cause,
        records.filter(record => record.deathCause === cause).length
    ])
);

const finalTwentyDayMortality = Object.fromEntries(
    causes.map(cause => [
        cause,
        finalDeaths.filter(record => record.deathCause === cause).length
    ])
);

assert.equal(
    Object.values(lifetimeMortality).reduce((sum, count) => sum + count, 0),
    evidence.summary.deaths
);

assert.equal(lifetimeMortality.toxicity, evidence.summary.toxicityDeaths);

const survivor = world.genealogy.get(survivorId);

assert.ok(survivor);
assert.equal(survivor.deathTick, terminalTick);
assert.equal(survivor.alive, false);

const foraging = {
    startTick,
    terminalTick,
    observedTicks: trace.length,
    soleSurvivorTicks: trace.filter(
        observation => observation.population === 1
    ).length,
    perception: first.perception,
    speed: first.speed,
    startingEnergy: first.energy,
    finalEnergy: last.energyAfter,
    foodConsumed: trace.reduce(
        (sum, observation) => sum + observation.foodConsumedThisTick,
        0
    ),
    closestFood: distances.length ? Math.min(...distances) : null,
    ticksWithinPerception: withinPerception,
    targetDetectedTicks: detectedTicks,
    noTargetTicks: trace.length - detectedTicks
};

console.log("\nLifetime causes of death");

console.table(
    causes.map(cause => ({
        cause,
        deaths: lifetimeMortality[cause]
    }))
);

console.log("\nCauses of death during the final 20 days");

console.table(
    causes.map(cause => ({
        cause,
        deaths: finalTwentyDayMortality[cause]
    }))
);

console.log("\nFinal organism");

console.table([{
    id: survivor.id,
    generation: survivor.generation,
    birthDay: survivor.birthTick / CONFIG.world.ticksPerDay,
    deathDay: survivor.deathTick / CONFIG.world.ticksPerDay,
    ageAtDeath: survivor.ageAtDeath,
    inheritedLifespan: survivor.genome.lifespan,
    deathCause: survivor.deathCause
}]);

console.log("\nForaging diagnostics");

console.table([foraging]);

console.log("\nDaily survivor observations");

console.table(
    trace.filter(observation =>
        observation.tick % CONFIG.world.ticksPerDay === 0 ||
        observation.tick === terminalTick - 1
    ).map(observation => ({
        day: observation.day.toFixed(3),
        x: observation.x.toFixed(2),
        y: observation.y.toFixed(2),
        energy: observation.energy.toFixed(2),
        food: observation.availableFood,
        nearestFood: observation.nearestFoodDistance?.toFixed(2),
        targetDetected: observation.targetDetected,
        foodConsumed: observation.foodConsumed
    }))
);

const diagnostic = {
    experiment: "EXP-005",
    classification: "Exploratory post-hoc diagnostic replay",
    seed,
    survivorId,
    sourceFile,
    sourceSHA256,
    historicalReplayVerified: true,
    lifetimeMortality,
    finalTwentyDayMortality,
    survivor,
    foraging,
    trace
};

if (process.argv.includes("--export")) {
    writeFileSync(
        new URL("./data/seed-15-diagnostics.json", import.meta.url),
        JSON.stringify(diagnostic, null, 4) + "\n",
        {
            encoding: "utf8",
            flag: "wx"
        }
    );

    console.log("\nExploratory diagnostic evidence preserved.");
}