import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { verifySpatialArchive } from "./research/EXP-005/VerifyArchive.mjs";
import { verifyDormancyArchive } from "./research/EXP-006/VerifyArchive.mjs";

const revision = "b4b9f19136f704ecef2acae76e081e46d302b0dd";
const tolerance = 1e-7;
const root = new URL("./research/", import.meta.url);
const read = path => readFileSync(new URL(path, root));
const json = path => JSON.parse(read(path).toString("utf8").replace(/^\uFEFF/, ""));
const fields = [
    "nutrients", "foodSubstrate", "biomass", "storedSubstrate",
    "fuel", "necromass", "waste", "toxins"
];

let checkedSnapshots = 0;

function loadRuns(id, count, days) {
    return Array.from({ length: count }, (_, index) => {
        const seed = index + 1;
        const run = json(`${id}/data/raw/seed-${seed}.json`);
        const { metadata, summary, snapshots } = run;
        const label = `${id} seed ${seed}`;

        assert.equal(metadata.revision, revision, label);
        assert.equal(metadata.dirtyWorkingTree, false, label);
        assert.equal(metadata.seed, seed, label);
        assert.equal(summary.seed, seed, label);
        assert.equal(summary.requestedDays, days, label);
        assert.equal(snapshots.length, summary.snapshots, label);
        assert.equal(snapshots[0].tick, 0, label);
        assert.equal(snapshots.at(-1).tick, summary.completedTicks, label);
        assert.equal(snapshots.at(-1).extinct, summary.extinct, label);
        assert.ok(summary.extinct || summary.completedTicks === summary.requestedTicks, label);

        let previous = -1;

        for (const snapshot of snapshots) {
            const { environment } = snapshot;
            const stocks = fields.map(field => environment[field]);

            assert.ok(snapshot.tick > previous, label);
            previous = snapshot.tick;

            assert.ok(stocks.every(value => Number.isFinite(value) && value >= 0), label);
            assert.ok(Math.abs(stocks.reduce((sum, value) => sum + value, 0)
                - metadata.configuration.culture.initialNutrients) <= tolerance, label);
            assert.ok(Math.abs(environment.toxinsProduced
                - environment.toxinsDegraded - environment.toxins) <= tolerance, label);
            assert.equal(snapshot.population, snapshot.births - snapshot.deaths, label);
            assert.ok(snapshot.toxicityDeaths <= snapshot.deaths, label);

            checkedSnapshots++;
        }

        return run;
    });
}

const baseline = loadRuns("EXP-001", 5, 100);
const extended = loadRuns("EXP-002", 10, 1000);

for (const [index, run] of baseline.entries()) {
    assert.deepEqual(run.snapshots, extended[index].snapshots.filter(
        snapshot => snapshot.tick <= run.summary.completedTicks
    ), `Seed ${index + 1} snapshot prefix differs`);
}

const manifestPath = "EXP-001/data/raw/SHA256SUMS.csv";
const manifest = read(manifestPath).toString("utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/);
assert.equal(manifest.shift(), '"Algorithm","Hash","File"');

let hashes = 0;

for (const line of manifest) {
    const match = line.match(/^"SHA256","([a-fA-F0-9]{64})","([a-zA-Z0-9_.-]+)"$/);
    assert.ok(match, "Invalid checksum manifest row");

    const [, expected, filename] = match;
    const actual = createHash("sha256").update(read(`EXP-001/data/raw/${filename}`)).digest("hex");

    assert.equal(actual, expected.toLowerCase(), filename);
    hashes++;
}

assert.equal(hashes, 7);

const diagnostic = json("EXP-003/data/observations.json");
assert.equal(diagnostic.revision, revision);
assert.equal(diagnostic.observations.length, 72);

for (const seed of [1, 2, 4]) {
    const observations = diagnostic.observations.filter(row => row.seed === seed);
    const original = extended[seed - 1];

    for (const row of observations) {
        assert.equal(row.attempts, row.successes + row.capacityLimited + row.nutrientFailures);
        assert.ok(row.eligibleCells >= 0 && row.eligibleCells <= 4000);
    }

    const terminal = observations.at(-1);
    assert.equal(terminal.tick, original.summary.completedTicks);
    assert.equal(terminal.population, 0);
    assert.equal(terminal.nutrients.toFixed(2), original.snapshots.at(-1).environment.nutrients.toFixed(2));
}

console.log(`Verified 15 original runs, ${checkedSnapshots} snapshots, ${hashes} original hashes, five matching snapshot prefixes and 72 diagnostic observations.`);

// EXP-004 — Controlled substrate aggregation

const aggregationPath = "EXP-004/data/";

const aggregationMetadata = json(
    `${aggregationPath}full/metadata.json`
);

const aggregationSummaries = json(
    `${aggregationPath}full/summary.json`
);

const aggregationDiagnostics = json(
    `${aggregationPath}diagnostics.json`
);

const aggregationCounters = [
    "attempts",
    "originalSuccesses",
    "capacityLimited",
    "localFailures",
    "aggregationSuccesses",
    "nutrientFailures"
];

assert.equal(aggregationMetadata.experiment, "EXP-004");

assert.equal(
    aggregationMetadata.revision,
    "b7e4d8b29648490df579f172acf24377feaaad36"
);

assert.equal(aggregationMetadata.workingTree, "");
assert.equal(aggregationMetadata.generator, "LCG-32");
assert.equal(aggregationMetadata.firstSeed, 1);
assert.equal(aggregationMetadata.lastSeed, 20);
assert.equal(aggregationMetadata.requestedDays, 1000);
assert.equal(aggregationMetadata.requestedTicks, 300000);

assert.equal(aggregationMetadata.treatment.neighbourhood, "Von Neumann");
assert.equal(aggregationMetadata.treatment.radius, 1);

assert.deepEqual(
    aggregationMetadata.treatment.donorOrder,
    ["centre", "north", "east", "south", "west"]
);

assert.equal(aggregationSummaries.length, 20);
assert.equal(aggregationDiagnostics.length, 20);

const ticksPerDay =
    aggregationMetadata.configuration.world.ticksPerDay;

const initialSubstrate =
    aggregationMetadata.configuration.culture.initialNutrients;

const cellSize =
    aggregationMetadata.configuration.environment.cellSize;

const cellCount =
    Math.ceil(aggregationMetadata.configuration.world.width / cellSize) *
    Math.ceil(aggregationMetadata.configuration.world.height / cellSize);

function verifyAggregationRun(run, seed, group) {
    const { summary, observations } = run;

    const label = `EXP-004 seed ${seed} ${group}`;

    assert.equal(summary.seed, seed, label);
    assert.equal(summary.group, group, label);
    assert.equal(observations.length, summary.observations, label);
    assert.equal(observations[0].tick, 0, label);

    let previous = null;
    let maximumSubstrateError = 0;
    let maximumToxinError = 0;

    for (const observation of observations) {
        const snapshot = observation.snapshot;
        const environment = snapshot.environment;
        const formation = observation.foodFormation;

        assert.equal(observation.tick, snapshot.tick, label);

        assert.equal(
            observation.elapsedDays,
            observation.tick / ticksPerDay,
            label
        );

        if (previous) {
            assert.equal(
                observation.tick,
                Math.min(
                    previous.tick + ticksPerDay,
                    summary.completedTicks
                ),
                label
            );
        }

        const stocks = fields.map(
            field => environment[field]
        );

        assert.ok(
            stocks.every(
                value => Number.isFinite(value) && value >= 0
            ),
            label
        );

        assert.ok(
            Math.abs(
                stocks.reduce((sum, value) => sum + value, 0) -
                initialSubstrate
            ) <= tolerance,
            label
        );

        assert.ok(
            environment.conservationError >= 0 &&
            environment.conservationError <= tolerance,
            label
        );

        const toxinError = Math.abs(
            environment.toxinsProduced -
            environment.toxinsDegraded -
            environment.toxins
        );

        assert.ok(toxinError <= tolerance, label);

        maximumSubstrateError = Math.max(
            maximumSubstrateError,
            environment.conservationError
        );

        maximumToxinError = Math.max(
            maximumToxinError,
            toxinError
        );

        assert.equal(
            snapshot.population,
            snapshot.births - snapshot.deaths,
            label
        );

        assert.ok(snapshot.toxicityDeaths <= snapshot.deaths, label);

        assert.ok(
            Number.isInteger(observation.eligibleCells) &&
            observation.eligibleCells >= 0 &&
            observation.eligibleCells <= cellCount,
            label
        );

        for (const counter of aggregationCounters) {
            assert.ok(
                Number.isSafeInteger(formation[counter]) &&
                formation[counter] >= 0,
                label
            );

            if (previous) {
                assert.ok(
                    formation[counter] >= previous.foodFormation[counter],
                    label
                );
            }
        }

        assert.equal(
            formation.attempts,
            formation.originalSuccesses +
            formation.capacityLimited +
            formation.localFailures,
            label
        );

        assert.equal(
            formation.localFailures,
            formation.aggregationSuccesses +
            formation.nutrientFailures,
            label
        );

        if (group === "control") {
            assert.equal(formation.aggregationSuccesses, 0, label);
        }

        for (const [counter, event] of [
            ["localFailures", "firstLocalFailureTick"],
            ["aggregationSuccesses", "firstAggregationTick"]
        ]) {
            const eventTick = formation[event];

            if (formation[counter] === 0) {
                assert.equal(eventTick, null, label);
            } else {
                assert.ok(
                    Number.isSafeInteger(eventTick) &&
                    eventTick > 0 &&
                    eventTick <= observation.tick,
                    label
                );

                if (previous) {
                    if (previous.foodFormation[counter] > 0) {
                        assert.equal(
                            eventTick,
                            previous.foodFormation[event],
                            label
                        );
                    } else {
                        assert.ok(eventTick > previous.tick, label);
                    }
                }
            }
        }

        previous = observation;
    }

    const terminal = observations.at(-1);

    assert.equal(terminal.tick, summary.completedTicks, label);
    assert.equal(terminal.elapsedDays, summary.completedDays, label);
    assert.equal(terminal.snapshot.extinct, summary.extinct, label);

    assert.ok(
        summary.extinct ||
        summary.completedTicks === aggregationMetadata.requestedTicks,
        label
    );

    assert.equal(
        summary.extinctionTick,
        summary.extinct ? summary.completedTicks : null,
        label
    );

    for (const field of [
        "population",
        "births",
        "deaths",
        "toxicityDeaths",
        "mutations",
        "highestGeneration"
    ]) {
        assert.equal(summary[field], terminal.snapshot[field], label);
    }

    assert.equal(
        summary.survivingLineages,
        terminal.snapshot.lineages,
        label
    );

    assert.equal(
        summary.nutrients,
        terminal.snapshot.environment.nutrients,
        label
    );

    assert.equal(summary.remainingFood, terminal.snapshot.food, label);

    assert.equal(
        summary.consumedSubstrate,
        terminal.consumedSubstrate,
        label
    );

    assert.deepEqual(
        summary.foodFormation,
        terminal.foodFormation,
        label
    );

    assert.equal(
        summary.maximumConservationError,
        maximumSubstrateError,
        label
    );

    assert.equal(
        summary.maximumToxinError,
        maximumToxinError,
        label
    );

    return observations.length;
}

function verifyAggregationPair(evidence, comparison, seed) {
    const label = `EXP-004 paired seed ${seed}`;

    assert.equal(comparison.seed, seed, label);
    assert.deepEqual(evidence.comparison, comparison, label);

    let observationsChecked = 0;

    for (const group of ["control", "experimental"]) {
        assert.deepEqual(
            evidence[group].summary,
            comparison[group],
            label
        );

        observationsChecked += verifyAggregationRun(
            evidence[group],
            seed,
            group
        );
    }

    const intervention = comparison.experimental.foodFormation.firstAggregationTick;

    assert.equal(
        comparison.control.foodFormation.firstLocalFailureTick,
        comparison.experimental.foodFormation.firstLocalFailureTick,
        label
    );

    const beforeIntervention = observation => intervention === null || observation.tick < intervention;

    const controlPrefix = evidence.control.observations.filter(beforeIntervention);
    const experimentalPrefix = evidence.experimental.observations.filter(beforeIntervention);

    assert.deepEqual(controlPrefix, experimentalPrefix, label);

    assert.equal(
        controlPrefix.length,
        comparison.matchingObservations,
        label
    );

    assert.equal(
        comparison.survivalDifferenceDays,
        comparison.experimental.completedDays -
        comparison.control.completedDays,
        label
    );

    const historical = extended[seed - 1];

    assert.equal(
        comparison.historicalControlVerified,
        Boolean(historical),
        label
    );

    if (historical) {
        for (const field of [
            "completedTicks",
            "extinct",
            "births",
            "deaths",
            "toxicityDeaths",
            "mutations",
            "highestGeneration"
        ]) {
            assert.equal(
                comparison.control[field],
                historical.summary[field],
                label
            );
        }
    }

    return observationsChecked;
}

function describeAggregationObservation(observation, observations) {
    if (!observation) {
        return null;
    }

    const snapshot = observation.snapshot;

    const previous = observations.find(
        item => item.tick === observation.tick - 10 * ticksPerDay
    )?.snapshot;

    return {
        day: observation.elapsedDays,
        population: snapshot.population,
        food: snapshot.food,
        lineages: snapshot.lineages,
        nutrients: snapshot.environment.nutrients,
        eligibleCells: observation.eligibleCells,
        toxicityDeaths: snapshot.toxicityDeaths,
        recentBirths: previous ? snapshot.births - previous.births : null,
        recentDeaths: previous ? snapshot.deaths - previous.deaths : null,
        recentToxicityDeaths: previous ? snapshot.toxicityDeaths - previous.toxicityDeaths : null,
        meanDamage: snapshot.physiology.meanDamage,
        exposedShare: snapshot.physiology.exposedShare,
        meanMetabolism: snapshot.averageTraits.metabolism,
        meanFertility: snapshot.averageTraits.fertility,
        meanSpeed: snapshot.averageTraits.speed,
        meanPerception: snapshot.averageTraits.perception,
        meanToxicity: snapshot.averageTraits.toxicity
    };
}

let aggregationObservationsChecked = 0;
let matchingAggregationObservations = 0;
let historicalControlsChecked = 0;

let firstFullPair = null;

for (let seed = 1; seed <= 20; seed++) {
    const evidence = json(
        `${aggregationPath}full/seed-${seed}.json`
    );

    const comparison = aggregationSummaries[seed - 1];

    aggregationObservationsChecked += verifyAggregationPair(
        evidence,
        comparison,
        seed
    );

    matchingAggregationObservations += comparison.matchingObservations;

    if (comparison.historicalControlVerified) {
        historicalControlsChecked++;
    }

    const intervention = comparison.experimental.foodFormation.firstAggregationTick;

    const observations = evidence.control.observations;

    const landmark = observations.find(
        observation => observation.tick === 160 * ticksPerDay
    );

    assert.ok(landmark, `Missing day 160 observation, seed ${seed}`);

    if (intervention !== null) {
        assert.ok(landmark.tick < intervention);
    }

    const beforeIntervention = intervention === null ? null : observations.filter(
        observation => observation.tick < intervention
    ).at(-1);

    const outcome = intervention === null ? "No intervention" : comparison.survivalDifferenceDays >= 70 ? "Substantial gain" : "Limited or negative gain";

    const expected = {
        seed,
        outcome,
        controlSurvival: comparison.control.completedDays,
        experimentalSurvival: comparison.experimental.completedDays,
        survivalDifferenceDays: comparison.survivalDifferenceDays,
        firstInterventionDay: intervention === null ? null : intervention / ticksPerDay,
        aggregationSuccesses: comparison.experimental.foodFormation.aggregationSuccesses,

        day160: describeAggregationObservation(
            landmark,
            observations
        ),

        beforeIntervention: describeAggregationObservation(
            beforeIntervention,
            observations
        )
    };

    assert.deepEqual(
        aggregationDiagnostics[seed - 1],
        expected,
        `EXP-004 diagnostic mismatch, seed ${seed}`
    );

    if (seed === 1) {
        firstFullPair = evidence;
    }
}

assert.equal(aggregationObservationsChecked, 7732);
assert.equal(matchingAggregationObservations, 3341);
assert.equal(historicalControlsChecked, 10);

const pilotMetadata = json(
    `${aggregationPath}pilot/metadata.json`
);

const pilotSummaries = json(
    `${aggregationPath}pilot/summary.json`
);

const pilotEvidence = json(
    `${aggregationPath}pilot/seed-1.json`
);

assert.equal(pilotMetadata.experiment, "EXP-004");

assert.equal(
    pilotMetadata.revision,
    "b754556699b543916adcb3edfed84e33e1ad2787"
);

assert.equal(pilotMetadata.firstSeed, 1);
assert.equal(pilotMetadata.lastSeed, 1);

assert.deepEqual(
    pilotMetadata.configuration,
    aggregationMetadata.configuration
);

assert.deepEqual(
    pilotMetadata.treatment,
    aggregationMetadata.treatment
);

assert.notEqual(pilotMetadata.workingTree, "");

assert.equal(pilotSummaries.length, 1);

const pilotObservationsChecked = verifyAggregationPair(
    pilotEvidence,
    pilotSummaries[0],
    1
);

for (const group of ["control", "experimental"]) {
    assert.deepEqual(
        pilotEvidence[group].observations,
        firstFullPair[group].observations,
        `EXP-004 pilot replay mismatch: ${group}`
    );

    const { durationMs: pilotDuration, ...pilotSummary } = pilotEvidence[group].summary;

    const {
        durationMs: fullDuration,
        ...fullSummary
    } = firstFullPair[group].summary;

    assert.deepEqual(
        pilotSummary,
        fullSummary,
        `EXP-004 pilot summary mismatch: ${group}`
    );
}

assert.equal(pilotObservationsChecked, 452);

console.log(
    `Verified 40 EXP-004 ecosystem runs, ` +
    `${aggregationObservationsChecked} observations, ` +
    `${matchingAggregationObservations} matching pre-intervention observations, ` +
    `${historicalControlsChecked} historical control replays, ` +
    `${aggregationDiagnostics.length} diagnostic records and ` +
    `${pilotObservationsChecked} matching pilot observations.`
);

// EXP-005 — Spatial coupling of resource availability and environmental toxicity
const spatial = verifySpatialArchive();

console.log(
    `Verified ${spatial.runs} EXP-005 ecosystem runs, ` +
    `${spatial.observations} observations, ${spatial.hashes} original hashes, ` +
    `${spatial.pilotRuns} byte-identical pilot replays (${spatial.pilotObservations} observations), ` +
    `${spatial.comparableSeeds} matched seed comparisons, ` +
    `${spatial.foragingTicks} foraging ticks and ${spatial.figurePairs} figure/CSV pairs.`
);

// EXP-006 — Physiological dormancy and ecosystem persistence
const dormancy = verifyDormancyArchive();

console.log(
    `Verified ${dormancy.runs} EXP-006 ecosystem runs, ` +
    `${dormancy.observations} observations, ` +
    `${dormancy.hashes} original hashes, ` +
    `${dormancy.replays} matching diagnostic replays ` +
    `(${dormancy.replayObservations} observations), ` +
    `${dormancy.dormantEpisodes} dormant episodes, ` +
    `${dormancy.activeEpisodes} reactivation episodes, ` +
    `${dormancy.censoredRuns} censored runs and ` +
    `${dormancy.figurePairs} figure/CSV pairs.`
);