import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { analyseSpatialRun, summariseSpatialCohort } from "./SpatialAnalysis.mjs";

const ENGINE_REVISION = "06abe26025e2af3ce5cf4193bc0637787b3aae66";
const FULL_REVISION = "f251e9ccf1cb2187913cd69ba7e09d14b73d163f";
const PILOT_REVISION = "10ade1415bbe54eb9107b92c072a712e2019dcc8";
const TOLERANCE = 1e-7;
const FULL_SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);
const PILOT_SEEDS = [1, 2, 4];
const STOCKS = [
    "nutrients", "foodSubstrate", "biomass", "storedSubstrate",
    "fuel", "necromass", "waste", "toxins"
];

const originalRead = path => readFileSync(new URL(path, import.meta.url));
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const count = value => Number.isSafeInteger(value) && value >= 0;

function verifyMeasurement(spatial, snapshot, cells, label) {
    const {
        totalCells, harmfulCells, foodParticles, foodInHarmfulCells,
        occupiedCells, harmfulOccupiedCells, eligibleNutrientCells
    } = spatial;

    assert.equal(totalCells, cells, label);
    assert.ok([harmfulCells, foodParticles, foodInHarmfulCells, occupiedCells,
        harmfulOccupiedCells, eligibleNutrientCells].every(count), label);
    assert.ok(harmfulCells <= cells && eligibleNutrientCells <= cells, label);
    assert.ok(occupiedCells <= Math.min(cells, foodParticles), label);
    assert.ok(foodInHarmfulCells <= foodParticles, label);
    assert.ok(harmfulOccupiedCells <= Math.min(harmfulCells, occupiedCells, foodInHarmfulCells), label);
    assert.equal(occupiedCells === 0, foodParticles === 0, label);
    assert.equal(harmfulOccupiedCells === 0, foodInHarmfulCells === 0, label);
    assert.equal(foodParticles, snapshot.food, label);

    const coverage = harmfulCells / cells * 100;
    const foodShare = foodParticles === 0 ? null : foodInHarmfulCells / foodParticles * 100;
    assert.equal(spatial.harmfulCoveragePercent, coverage, label);
    assert.equal(snapshot.environment.harmfulArea, coverage, label);
    assert.equal(spatial.harmfulFoodPercent, foodShare, label);
    assert.equal(spatial.enrichmentDifference, foodShare === null ? null : foodShare - coverage, label);
    assert.equal(spatial.enrichmentRatio, foodShare === null || coverage === 0 ? null : foodShare / coverage, label);
}

function verifyRun(run, archivedSummary, metadata, seed) {
    const { summary, observations, verification } = run;
    const { configuration, requestedDays, requestedTicks } = metadata;
    const { ticksPerDay, width, height } = configuration.world;
    const initialSubstrate = configuration.culture.initialNutrients;
    const cellSize = configuration.environment.cellSize;
    const cells = Math.ceil(width / cellSize) * Math.ceil(height / cellSize);
    const label = `EXP-005 seed ${seed}`;

    assert.equal(summary.seed, seed, label);
    assert.equal(summary.requestedDays, requestedDays, label);
    assert.equal(summary.requestedTicks, requestedTicks, label);
    assert.ok(count(summary.completedTicks) && summary.completedTicks <= requestedTicks, label);
    assert.equal(summary.completedDays, summary.completedTicks / ticksPerDay, label);
    assert.equal(typeof summary.extinct, "boolean", label);
    assert.ok(summary.extinct || summary.completedTicks === requestedTicks, label);
    assert.equal(summary.extinctionTick, summary.extinct ? summary.completedTicks : null, label);
    assert.equal(observations.length, summary.observations, label);
    assert.equal(observations.length, Math.ceil(summary.completedTicks / ticksPerDay) + 1, label);
    assert.deepEqual(verification, { seed, verified: true, matchingObservations: observations.length }, label);

    let maxConservationError = 0;
    let maxToxinError = 0;

    for (const [index, observation] of observations.entries()) {
        const { tick, elapsedDays, snapshot, spatial } = observation;
        const context = `${label}, tick ${tick}`;
        assert.equal(tick, Math.min(index * ticksPerDay, summary.completedTicks), context);
        assert.equal(tick, snapshot.tick, context);
        assert.equal(elapsedDays, tick / ticksPerDay, context);
        assert.equal(snapshot.extinct, summary.extinct && index === observations.length - 1, context);
        assert.ok([snapshot.population, snapshot.births, snapshot.deaths, snapshot.toxicityDeaths].every(count), context);
        assert.equal(snapshot.population, snapshot.births - snapshot.deaths, context);
        assert.ok(snapshot.toxicityDeaths <= snapshot.deaths, context);
        assert.equal(snapshot.population === 0, snapshot.extinct, context);
        const environment = snapshot.environment;
        const stocks = STOCKS.map(field => environment[field]);
        assert.ok(stocks.every(value => Number.isFinite(value) && value >= 0), context);
        assert.ok(Math.abs(stocks.reduce((sum, value) => sum + value, 0) - initialSubstrate) <= TOLERANCE, context);
        assert.ok(environment.conservationError >= 0 && environment.conservationError <= TOLERANCE, context);
        const toxinError = Math.abs(environment.toxinsProduced - environment.toxinsDegraded - environment.toxins);
        assert.ok(toxinError <= TOLERANCE, context);
        maxConservationError = Math.max(maxConservationError, environment.conservationError);
        maxToxinError = Math.max(maxToxinError, toxinError);
        verifyMeasurement(spatial, snapshot, cells, context);
    }

    const { snapshot, spatial } = observations.at(-1);
    for (const field of ["population", "births", "deaths", "toxicityDeaths", "mutations", "highestGeneration"]) {
        assert.equal(summary[field], snapshot[field], label);
    }
    assert.equal(summary.survivingLineages, snapshot.lineages, label);
    assert.equal(summary.remainingFood, snapshot.food, label);
    assert.equal(summary.remainingNutrients, snapshot.environment.nutrients, label);
    assert.equal(summary.remainingToxins, snapshot.environment.toxins, label);
    assert.equal(summary.maximumConservationError, maxConservationError, label);
    assert.equal(summary.maximumToxinError, maxToxinError, label);

    const { durationMs, ...record } = archivedSummary;
    assert.ok(Number.isFinite(durationMs) && durationMs >= 0, label);
    assert.deepEqual(record, {
        ...summary,
        replayVerification: verification,
        terminalSpatial: spatial
    }, label);
}

function readCohort(read, directory, seeds, revision) {
    const prefix = `data/${directory}/`;
    const manifestBytes = read(prefix + "SHA256SUMS.json");
    const manifest = JSON.parse(manifestBytes);
    const expectedFiles = ["metadata.json", "summary.json", ...seeds.map(seed => `raw/seed-${seed}.json`)];
    assert.deepEqual(manifest.map(entry => entry.file).sort(), expectedFiles.sort(), `EXP-005 ${directory} manifest`);

    const files = new Map();
    const hashes = new Map();

    for (const entry of manifest) {
        assert.match(entry.sha256, /^[a-f0-9]{64}$/);
        const bytes = read(prefix + entry.file);
        assert.equal(sha256(bytes), entry.sha256, `EXP-005 ${directory}/${entry.file} checksum mismatch`);
        files.set(entry.file, JSON.parse(bytes));
        hashes.set(entry.file, entry.sha256);
    }

    const metadata = files.get("metadata.json");
    assert.equal(metadata.experiment, "EXP-005");
    assert.equal(metadata.revision, revision);
    assert.equal(metadata.engineRevision, ENGINE_REVISION);
    assert.equal(metadata.engineVerified, true);
    assert.equal(metadata.dirtyWorkingTree, false);
    assert.equal(metadata.generator, "LCG-32");
    assert.equal(metadata.intervention, null);
    assert.deepEqual(metadata.seeds, seeds);
    assert.equal(metadata.requestedDays, 1000);
    assert.equal(metadata.requestedTicks, 300000);
    assert.equal(metadata.observationInterval, 300);
    assert.equal(metadata.configuration.world.ticksPerDay, 300);
    assert.equal(metadata.configuration.world.width, 1600);
    assert.equal(metadata.configuration.world.height, 1000);
    assert.equal(metadata.configuration.environment.cellSize, 20);
    assert.equal(metadata.configuration.culture.initialNutrients, 10000);
    assert.equal(metadata.configuration.toxicology.exposureThreshold, 0.01);
    assert.equal(metadata.configuration.population.initialCount, 50);

    const summaries = files.get("summary.json");
    assert.deepEqual(summaries.map(summary => summary.seed), seeds);
    const runs = seeds.map((seed, index) => {
        const run = files.get(`raw/seed-${seed}.json`);
        verifyRun(run, summaries[index], metadata, seed);
        return run;
    });

    return { metadata, runs, hashes, manifestSHA256: sha256(manifestBytes) };
}

function verifyAnalysis(analysis, full) {
    const { metadata, manifestSHA256, runs } = full;
    const ticksPerDay = metadata.configuration.world.ticksPerDay;
    const results = runs.map(run => analyseSpatialRun(run, ticksPerDay));
    const cohort = summariseSpatialCohort(results);

    assert.deepEqual(analysis, {
        type: "spatial-analysis",
        schemaVersion: 1,
        experiment: "EXP-005",
        source: {
            revision: metadata.revision,
            engineRevision: metadata.engineRevision,
            manifestSHA256
        },
        methodology: {
            ticksPerDay,
            windowDays: 10,
            terminalObservationExcluded: true,
            primaryMeasurement: "enrichmentDifference",
            aggregation: "Equal-weight seed-level comparisons",
            missingValues: "Excluded from individual measurement means"
        },
        seeds: metadata.seeds,
        results,
        cohort
    }, "EXP-005 derived analysis differs from original evidence");

    return results;
}

function verifyDiagnostic(diagnostic, full) {
    const source = full.runs.find(run => run.summary.seed === 15);
    const { summary, observations } = source;
    const ticksPerDay = full.metadata.configuration.world.ticksPerDay;
    const label = "EXP-005 seed-15 diagnostic";
    assert.equal(diagnostic.experiment, "EXP-005", label);
    assert.equal(diagnostic.classification, "Exploratory post-hoc diagnostic replay", label);
    assert.equal(diagnostic.seed, 15, label);
    assert.equal(diagnostic.survivorId, 454, label);
    assert.equal(diagnostic.sourceFile, "raw/seed-15.json", label);
    assert.equal(diagnostic.sourceSHA256, full.hashes.get(diagnostic.sourceFile), label);
    assert.equal(diagnostic.historicalReplayVerified, true, label);
    assert.equal(diagnostic.survivor.id, diagnostic.survivorId, label);
    assert.equal(diagnostic.survivor.deathTick, summary.completedTicks, label);
    assert.equal(diagnostic.survivor.ageAtDeath, diagnostic.survivor.deathTick - diagnostic.survivor.birthTick, label);
    assert.equal(diagnostic.survivor.alive, false, label);
    assert.equal(diagnostic.survivor.deathCause, "starvation", label);

    // Original daily observations retain total and toxicity deaths, not individual death records.
    const mortalityTotal = mortality => {
        assert.deepEqual(Object.keys(mortality).sort(), ["old age", "starvation", "toxicity"], label);
        assert.ok(Object.values(mortality).every(count), label);
        return Object.values(mortality).reduce((sum, value) => sum + value, 0);
    };
    assert.equal(mortalityTotal(diagnostic.lifetimeMortality), summary.deaths, label);
    assert.equal(diagnostic.lifetimeMortality.toxicity, summary.toxicityDeaths, label);
    const beforeFinalWindow = observations.filter(observation =>
        observation.tick < summary.completedTicks - 20 * ticksPerDay
    ).at(-1).snapshot;
    const afterFinalWindow = observations.find(observation =>
        observation.tick >= summary.completedTicks - 20 * ticksPerDay
    ).snapshot;
    const finalDeaths = mortalityTotal(diagnostic.finalTwentyDayMortality);
    assert.ok(finalDeaths >= summary.deaths - afterFinalWindow.deaths
        && finalDeaths <= summary.deaths - beforeFinalWindow.deaths, label);
    assert.ok(diagnostic.finalTwentyDayMortality.toxicity >= summary.toxicityDeaths - afterFinalWindow.toxicityDeaths
        && diagnostic.finalTwentyDayMortality.toxicity <= summary.toxicityDeaths - beforeFinalWindow.toxicityDeaths, label);

    const { trace, foraging } = diagnostic;
    const startTick = 177 * ticksPerDay;
    assert.equal(trace.length, summary.completedTicks - startTick, label);
    const snapshots = new Map(observations.map(observation => [observation.tick, observation.snapshot]));

    for (const [index, state] of trace.entries()) {
        assert.equal(state.tick, startTick + index, label);
        assert.equal(state.day, state.tick / ticksPerDay, label);
        assert.equal(state.population, 1, label);
        assert.equal(state.perception, diagnostic.survivor.genome.perception, label);
        assert.equal(state.speed, diagnostic.survivor.genome.speed, label);
        assert.ok([state.x, state.y, state.energy, state.energyAfter].every(Number.isFinite), label);
        assert.ok(state.energy > 0 && state.energyAfter >= 0, label);
        assert.ok(count(state.availableFood) && count(state.foodConsumedThisTick) && count(state.foodConsumed), label);
        assert.ok(state.nearestFoodDistance === null || Number.isFinite(state.nearestFoodDistance) && state.nearestFoodDistance >= 0, label);
        assert.equal(state.nearestFoodDistance === null, state.availableFood === 0, label);
        assert.equal(typeof state.targetDetected, "boolean", label);
        if (state.targetDetected) {
            assert.ok(state.nearestFoodDistance !== null && state.nearestFoodDistance < state.perception, label);
        }
        if (index > 0) {
            const previous = trace[index - 1];
            assert.equal(state.energy, previous.energyAfter, label);
            assert.equal(state.foodConsumed, previous.foodConsumed + previous.foodConsumedThisTick, label);
        }
        const snapshot = snapshots.get(state.tick);
        if (snapshot) {
            assert.equal(state.population, snapshot.population, label);
            assert.equal(state.availableFood, snapshot.food, label);
        }
    }

    const first = trace[0];
    const last = trace.at(-1);
    const distances = trace.map(state => state.nearestFoodDistance).filter(distance => distance !== null);
    const detected = trace.filter(state => state.targetDetected).length;

    assert.deepEqual(foraging, {
        startTick,
        terminalTick: summary.completedTicks,
        observedTicks: trace.length,
        soleSurvivorTicks: trace.filter(state => state.population === 1).length,
        perception: first.perception,
        speed: first.speed,
        startingEnergy: first.energy,
        finalEnergy: last.energyAfter,
        foodConsumed: trace.reduce((sum, state) => sum + state.foodConsumedThisTick, 0),
        closestFood: distances.length ? Math.min(...distances) : null,
        ticksWithinPerception: trace.filter(state => state.nearestFoodDistance !== null && state.nearestFoodDistance < state.perception).length,
        targetDetectedTicks: detected,
        noTargetTicks: trace.length - detected
    }, label);
    assert.equal(last.energyAfter, 0, label);

    return trace;
}

function verifyFigures(read, results, full, trace) {
    const csv = (name, rows) => {
        const actual = read(`figures/${name}.csv`).toString("utf8").replace(/\r\n/g, "\n");
        assert.equal(actual, rows.join("\n"), `EXP-005 figure CSV differs: ${name}`);

        const png = read(`figures/${name}.png`);
        assert.ok(png.length >= 45, `Invalid PNG: ${name}`);
        assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", name);
        assert.equal(png.readUInt32BE(8), 13, name);
        assert.equal(png.toString("ascii", 12, 16), "IHDR", name);
        assert.equal(png.readUInt32BE(16), 2200, name);
        assert.equal(png.readUInt32BE(20), 1200, name);
        assert.equal(png.subarray(-12).toString("hex"), "0000000049454e44ae426082", name);
    };

    const value = number => number === null ? "" : String(number);
    const series = (name, fields) => csv(name, [
        '"series","group","field","x","y"',
        ...fields.flatMap(([field, pairs]) => pairs.map(([x, y]) =>
            `"${field}",,"${field}",${value(x)},${value(y)}`
        ))
    ]);

    csv("pre-extinction-spatial-enrichment", [
        '"seed","field","earlier","later","difference","status"',
        ...results.map(result => {
            assert.ok(result.comparable);
            const earlier = result.earlier.measurements.enrichmentDifference.mean;
            const later = result.later.measurements.enrichmentDifference.mean;
            return `${result.seed},"enrichmentDifference",${earlier},${later},${later - earlier},"complete"`;
        })
    ]);

    series("change-in-pre-extinction-spatial-enrichment", [
        ["change.enrichmentDifference", results.map(result => [result.seed, result.change.enrichmentDifference])]
    ]);

    series("spatial-distribution-at-the-terminal-observation", [
        ...["harmfulCoveragePercent", "harmfulFoodPercent"].map(field =>
            [field, results.map(result => [result.seed, result.terminal[field]])])
    ]);

    const seed2 = full.runs.find(run => run.summary.seed === 2);
    series("seed-2-spatial-coupling", [
        ...["harmfulCoveragePercent", "harmfulFoodPercent"].map(field => [
            `spatial.${field}`, seed2.observations.map(observation => [observation.elapsedDays, observation.spatial[field]])
        ])
    ]);

    series("seed-15-terminal-resource-isolation", [
        ...["perception", "nearestFoodDistance"].map(field => [
            field, trace.map(state => [state.day, state[field]])
        ])
    ]);

    const last = trace.at(-1);
    series("seed-15-terminal-energy-depletion", [
        ["energy", [...trace.map(state => [state.day, state.energy]),
            [(last.tick + 1) / full.metadata.configuration.world.ticksPerDay, last.energyAfter]]]
    ]);
}

export function verifySpatialArchive(read = originalRead) {
    const full = readCohort(read, "full", FULL_SEEDS, FULL_REVISION);
    const pilot = readCohort(read, "pilot", PILOT_SEEDS, PILOT_REVISION);

    assert.deepEqual(pilot.metadata.configuration, full.metadata.configuration);
    for (const seed of PILOT_SEEDS) {
        const path = `raw/seed-${seed}.json`;
        assert.equal(pilot.hashes.get(path), full.hashes.get(path), `EXP-005 pilot replay differs: seed ${seed}`);
    }

    const results = verifyAnalysis(JSON.parse(read("data/analysis.json")), full);
    const trace = verifyDiagnostic(JSON.parse(read("data/seed-15-diagnostics.json")), full);
    verifyFigures(read, results, full, trace);

    const observations = cohort => cohort.runs.reduce((sum, run) => sum + run.observations.length, 0);
    const total = {
        runs: full.runs.length,
        observations: observations(full),
        hashes: full.hashes.size + pilot.hashes.size,
        pilotRuns: pilot.runs.length,
        pilotObservations: observations(pilot),
        comparableSeeds: results.filter(result => result.comparable).length,
        foragingTicks: trace.length,
        figurePairs: 6
    };
    assert.deepEqual(total, {
        runs: 20, observations: 3448, hashes: 27, pilotRuns: 3,
        pilotObservations: 522, comparableSeeds: 20, foragingTicks: 1065, figurePairs: 6
    });

    return total;
}
