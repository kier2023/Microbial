import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { execFileSync } from "node:child_process";

import { CONFIG } from "../src/config.js";
import { World } from "../src/engine/World.js";
import { createSeededRandom } from "../tests/helpers/random.mjs";

const SUBSTRATE_TOLERANCE = 1e-7;
const TOXIN_TOLERANCE = 1e-7;

const seed = Number(process.argv[2] ?? 1);
const days = Number(process.argv[3] ?? 100);
const outputPath = process.argv[4];

if (!Number.isSafeInteger(days) || days <= 0) {
    throw new RangeError("Experimental duration must be a positive integer");
}

const requestedTicks = days * CONFIG.world.ticksPerDay;

if (!Number.isSafeInteger(requestedTicks)) {
    throw new RangeError("Experimental duration exceeds the safe tick range");
}

const revision = execFileSync(
    "git",
    ["rev-parse", "HEAD"],
    { encoding: "utf8" }
).trim();

const workingTree = execFileSync(
    "git",
    ["status", "--porcelain"],
    { encoding: "utf8" }
).trim();

const originalRandom = Math.random;

let world;
let durationMs;

try {
    Math.random = createSeededRandom(seed);

    const started = performance.now();

    world = new World();

    while (world.tick < requestedTicks && !world.extinct) {
        world.step();
    }

    durationMs = performance.now() - started;
} finally {
    Math.random = originalRandom;
}

const snapshots = world.history.snapshots;

let maximumConservationError = 0;
let maximumToxinError = 0;
let minimumPopulation = Infinity;
let peakPopulation = 0;

for (const snapshot of snapshots) {
    const environment = snapshot.environment;

    const conservationError = environment.conservationError;

    const toxinError = Math.abs(
        environment.toxinsProduced - environment.toxinsDegraded - environment.toxins
    );

    maximumConservationError = Math.max(
        maximumConservationError,
        conservationError
    );

    maximumToxinError = Math.max(
        maximumToxinError,
        toxinError
    );

    minimumPopulation = Math.min(
        minimumPopulation,
        snapshot.population
    );

    peakPopulation = Math.max(
        peakPopulation,
        snapshot.population
    );

    assert.ok(
        conservationError <= SUBSTRATE_TOLERANCE,
        `Substrate conservation violated at tick ${snapshot.tick}`
    );

    assert.ok(
        toxinError <= TOXIN_TOLERANCE,
        `Toxin accounting violated at tick ${snapshot.tick}`
    );

    assert.equal(
        snapshot.population,
        snapshot.births - snapshot.deaths
    );

    assert.ok(
        snapshot.toxicityDeaths <= snapshot.deaths
    );
}

const final = world.history.latest;

assert.equal(final.tick, world.tick);

const summary = {
    seed,
    requestedDays: days,
    completedDays: world.tick / CONFIG.world.ticksPerDay,
    requestedTicks,
    completedTicks: world.tick,
    extinct: world.extinct,
    population: world.population,
    minimumSampledPopulation: minimumPopulation,
    peakSampledPopulation: peakPopulation,
    births: world.totalBirths,
    deaths: world.totalDeaths,
    toxicityDeaths: world.totalToxicityDeaths,
    mutations: world.totalMutations,
    highestGeneration: world.highestGeneration,
    survivingLineages: final.lineages,
    meanToxicity: final.averageTraits.toxicity,
    toxinsProduced: world.totalToxinsProduced,
    toxinsDegraded: world.totalToxinsDegraded,
    remainingToxins: final.environment.toxins,
    maximumConservationError,
    maximumToxinError,
    snapshots: snapshots.length,
    durationMs,
    ticksPerSecond: world.tick / (durationMs / 1000)
};

const result = {
    metadata: {
        revision,
        dirtyWorkingTree: workingTree !== "",
        nodeVersion: process.version,
        platform: process.platform,
        architecture: process.arch,
        generator: "LCG-32",
        seed,
        configuration: CONFIG
    },
    summary,
    snapshots,
    chronicle: world.chronicle.getAll(),
    lineages: world.genealogy.getAllLineageStats()
};

console.log(JSON.stringify(summary, null, 4));

if (outputPath) {
    writeFileSync(
        outputPath,
        JSON.stringify(result, null, 4),
        "utf8"
    );

    console.log(`Experimental results written to ${outputPath}`);
}