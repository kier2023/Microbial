import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { performance } from "node:perf_hooks";

import { CONFIG } from "../../../src/config.js";
import { World } from "../../../src/engine/World.js";
import { createSeededRandom } from "../../../tests/helpers/random.mjs";
import { instrumentFoodFormation } from "./ExperimentalFood.mjs";

const SUBSTRATE_TOLERANCE = 1e-7;
const TOXIN_TOLERANCE = 1e-7;

const [
    firstSeedInput,
    lastSeedInput,
    daysInput,
    outputInput
] = process.argv.slice(2);

const firstSeed = Number(firstSeedInput);
const lastSeed = Number(lastSeedInput);
const requestedDays = Number(daysInput);

if (!Number.isInteger(firstSeed) || !Number.isInteger(lastSeed) || firstSeed < 0 || lastSeed < firstSeed || lastSeed > 0xffffffff) {
    throw new RangeError("Invalid experimental seed range.");
}

if (!Number.isSafeInteger(requestedDays) || requestedDays <= 0) {
    throw new RangeError("Invalid experimental duration.");
}

if (!outputInput) {
    throw new Error("An output directory is required.");
}

const requestedTicks = requestedDays * CONFIG.world.ticksPerDay;

if (!Number.isSafeInteger(requestedTicks)) {
    throw new RangeError("Experimental tick limit exceeded.");
}

const outputDirectory = resolve(outputInput);

const git = args => execFileSync("git", args, {
    encoding: "utf8"
}).trim();

const metadata = {
    experiment: "EXP-004",
    revision: git(["rev-parse", "HEAD"]),
    workingTree: git(["status", "--porcelain"]),
    nodeVersion: process.version,
    platform: process.platform,
    architecture: process.arch,
    generator: "LCG-32",
    recordedAt: new Date().toISOString(),
    firstSeed,
    lastSeed,
    requestedDays,
    requestedTicks,
    configuration: CONFIG,
    treatment: {
        mechanism: "Local substrate aggregation fallback",
        neighbourhood: "Von Neumann",
        radius: 1,
        donorOrder: ["centre", "north", "east", "south", "west"]
    }
};

mkdirSync(dirname(outputDirectory), { recursive: true });
mkdirSync(outputDirectory);

function save(filename, data) {
    writeFileSync(
        join(outputDirectory, filename),
        JSON.stringify(data, null, 4) + "\n",
        {
            encoding: "utf8",
            flag: "wx"
        }
    );
}

save("metadata.json", metadata);

const archive = JSON.parse(
    readFileSync(
        new URL(
            "../EXP-002/data/summary.json",
            import.meta.url
        ),
        "utf8"
    )
);

function countEligibleCells(world) {
    let eligible = 0;

    const environment = world.environment;

    for (let row = 0; row < environment.rows; row++) {
        for (let column = 0; column < environment.columns; column++) {
            const nutrients = world.cultureMedium.getNutrientsAt(
                column * environment.cellSize,
                row * environment.cellSize
            );

            if (nutrients >= CONFIG.food.substrateMass) {
                eligible++;
            }
        }
    }

    return eligible;
}

function runExperiment(seed, aggregation) {
    const originalRandom = Math.random;

    try {
        Math.random = createSeededRandom(seed);

        const started = performance.now();

        const world = new World();

        const statistics = instrumentFoodFormation(
            world,
            { aggregation }
        );

        const observations = [];

        let maximumConservationError = 0;
        let maximumToxinError = 0;

        function observe() {
            const snapshot = world.history.latest;
            const environment = snapshot.environment;

            assert.equal(snapshot.tick, world.tick);

            const substrateError = environment.conservationError;

            const toxinError = Math.abs(
                environment.toxinsProduced - environment.toxinsDegraded - environment.toxins
            );

            assert.ok(
                substrateError <= SUBSTRATE_TOLERANCE,
                `Substrate conservation failed at tick ${world.tick}`
            );

            assert.ok(
                toxinError <= TOXIN_TOLERANCE,
                `Toxin accounting failed at tick ${world.tick}`
            );

            assert.equal(
                snapshot.population,
                snapshot.births - snapshot.deaths
            );

            assert.ok(snapshot.toxicityDeaths <= snapshot.deaths);

            assert.equal(
                statistics.attempts,
                statistics.originalSuccesses + statistics.capacityLimited + statistics.localFailures
            );

            assert.equal(
                statistics.localFailures,
                statistics.aggregationSuccesses + statistics.nutrientFailures
            );

            maximumConservationError = Math.max(
                maximumConservationError,
                substrateError
            );

            maximumToxinError = Math.max(
                maximumToxinError,
                toxinError
            );

            observations.push({
                tick: world.tick,
                elapsedDays: world.tick / CONFIG.world.ticksPerDay,
                snapshot,
                eligibleCells: countEligibleCells(world),
                consumedSubstrate: world.totalConsumedSubstrate,
                foodFormation: { ...statistics }
            });
        }

        observe();

        while (world.tick < requestedTicks && !world.extinct) {
            world.step();

            if (world.tick % CONFIG.world.ticksPerDay === 0 || world.extinct) {
                observe();
            }
        }

        const durationMs = performance.now() - started;

        const final = world.history.latest;

        return {
            summary: {
                seed,
                group: aggregation ? "experimental" : "control",
                completedTicks: world.tick,
                completedDays: world.tick / CONFIG.world.ticksPerDay,
                extinct: world.extinct,
                extinctionTick: world.extinct ? world.tick : null,
                population: world.population,
                births: world.totalBirths,
                deaths: world.totalDeaths,
                toxicityDeaths: world.totalToxicityDeaths,
                mutations: world.totalMutations,
                highestGeneration: world.highestGeneration,
                survivingLineages: final.lineages,
                nutrients: final.environment.nutrients,
                remainingFood: final.food,
                consumedSubstrate: world.totalConsumedSubstrate,
                maximumConservationError,
                maximumToxinError,
                observations: observations.length,
                durationMs,
                foodFormation: { ...statistics }
            },
            observations
        };

    } finally {
        Math.random = originalRandom;
    }
}

function verifyHistoricalControl(seed, control) {
    const historical = archive.runs.find(
        run => run.seed === seed
    );

    if (!historical) {
        return false;
    }

    const expectedTicks = Math.min(
        requestedTicks,
        historical.tick
    );

    assert.equal(
        control.summary.completedTicks,
        expectedTicks,
        `Historical control diverged for seed ${seed}`
    );

    assert.equal(
        control.summary.extinct,
        historical.tick <= requestedTicks
    );

    if (historical.tick <= requestedTicks) {
        for (const field of [
            "births",
            "deaths",
            "toxicityDeaths",
            "mutations",
            "highestGeneration"
        ]) {
            assert.equal(
                control.summary[field],
                historical[field],
                `Historical ${field} diverged for seed ${seed}`
            );
        }
    }

    return true;
}

function verifyPairedBehaviour(control, experimental) {
    const firstIntervention = experimental.summary.foodFormation.firstAggregationTick;

    assert.equal(
        control.summary.foodFormation.firstLocalFailureTick,
        experimental.summary.foodFormation.firstLocalFailureTick
    );

    const controlPrefix = control.observations.filter(
        observation => firstIntervention === null || observation.tick < firstIntervention
    );

    const experimentalPrefix = experimental.observations.filter(
        observation => firstIntervention === null || observation.tick < firstIntervention
    );

    assert.deepEqual(
        controlPrefix,
        experimentalPrefix,
        "Paired ecosystems diverged before intervention."
    );

    return controlPrefix.length;
}

const summaries = [];

for (let seed = firstSeed; seed <= lastSeed; seed++) {
    console.log(`\nEXP-004 | Seed ${seed}`);
    console.log("Running control...");

    const control = runExperiment(seed, false);
    const historicalControlVerified = verifyHistoricalControl(seed, control);
    
    console.log("Running experimental group...");
    
    const experimental = runExperiment(seed, true);
    const matchingObservations = verifyPairedBehaviour(control, experimental);

    const comparison = {
        seed,
        historicalControlVerified,
        matchingObservations,
        control: control.summary,
        experimental: experimental.summary,
        survivalDifferenceDays: experimental.summary.completedDays - control.summary.completedDays
    };

    save(`seed-${seed}.json`, {
        comparison,
        control,
        experimental
    });

    summaries.push(comparison);

    console.table([
        {
            group: "Control",
            days: control.summary.completedDays.toFixed(2),
            extinct: control.summary.extinct,
            nutrientFailures: control.summary.foodFormation.nutrientFailures,
            aggregation: 0
        },
        {
            group: "Experimental",
            days: experimental.summary.completedDays.toFixed(2),
            extinct: experimental.summary.extinct,
            nutrientFailures: experimental.summary.foodFormation.nutrientFailures,
            aggregation: experimental.summary.foodFormation.aggregationSuccesses
        }
    ]);

    console.log(
        `Survival difference: ${
            comparison.survivalDifferenceDays.toFixed(2)
        } biological days`
    );

    console.log(
        `Matching pre-intervention observations: ${
            matchingObservations
        }`
    );
}

save("summary.json", summaries);

console.log("\nEXP-004 completed successfully.");
console.log(`Evidence saved to ${outputDirectory}`);