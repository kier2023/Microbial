import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

import { analyseReactivationPair, summariseReactivationCohort } from "./ReactivationAnalysis.mjs";
import { verifyReactivationReplay } from "./ReactivationDiagnostics.mjs";

function read(filename) {
    return JSON.parse(
        readFileSync(
            new URL(`./data/full/${filename}`, import.meta.url),
            "utf8"
        )
    );
}

const metadata = read("metadata.json");

assert.equal(metadata.experiment, "EXP-007");
assert.equal(metadata.requestedDays, 220);
assert.equal(metadata.primaryRuns, 40);
assert.equal(metadata.verificationReplays, 2);
assert.deepEqual(metadata.verificationReplaySeeds, [1]);

assert.deepEqual(
    metadata.seeds,
    Array.from({ length: 20 }, (_, index) => index + 1)
);

const manifestBytes = readFileSync(
    new URL("./data/full/SHA256SUMS.json", import.meta.url)
);

const manifest = JSON.parse(manifestBytes.toString("utf8"));

const expectedFiles = [
    "metadata.json",
    "summary.json",

    ...metadata.seeds.flatMap(seed => [
        `raw/seed-${seed}-control.json`,
        `raw/seed-${seed}-toxicity-aware.json`
    ]),

    ...metadata.verificationReplaySeeds.flatMap(seed => [
        `raw/seed-${seed}-control-verification.json`,
        `raw/seed-${seed}-toxicity-aware-verification.json`
    ])
];

assert.deepEqual(
    manifest.map(entry => entry.file).sort(),
    expectedFiles.sort()
);

for (const entry of manifest) {
    const bytes = readFileSync(
        new URL(`./data/full/${entry.file}`, import.meta.url)
    );

    const actual = createHash("sha256").update(bytes).digest("hex");

    assert.equal(
        actual,
        entry.sha256,
        `Source evidence checksum mismatch: ${entry.file}`
    );
}

const recorded = read("summary.json");

assert.equal(recorded.experiment, metadata.experiment);
assert.equal(recorded.revision, metadata.revision);
assert.equal(recorded.comparisons.length, metadata.seeds.length);

const results = [];

for (const seed of metadata.seeds) {
    const control = read(`raw/seed-${seed}-control.json`);

    const experimental = read(
        `raw/seed-${seed}-toxicity-aware.json`
    );

    const comparison = recorded.comparisons.find(
        entry => entry.seed === seed
    );

    assert.ok(comparison);
    assert.equal(control.summary.seed, seed);
    assert.equal(experimental.summary.seed, seed);
    assert.deepEqual(control.summary, comparison.control);
    assert.deepEqual(experimental.summary, comparison.experimental);
    assert.equal(comparison.genesis.verified, true);
    assert.equal(
        comparison.observedDurationDifferenceTicks,
        experimental.summary.completedTicks - control.summary.completedTicks
    );

    if (metadata.verificationReplaySeeds.includes(seed)) {
        assert.equal(comparison.replays.length, 2);

        for (const run of [control, experimental]) {
            const condition = run.summary.condition;

            const baseline = read(
                `raw/seed-${seed}-${condition}-verification.json`
            );

            const replay = verifyReactivationReplay(run, baseline);

            const recordedReplay = comparison.replays.find(
                entry => entry.condition === condition
            );

            assert.deepEqual(
                { condition, ...replay },
                recordedReplay
            );
        }
    } else {
        assert.equal(comparison.replays.length, 0);
    }

    results.push(
        analyseReactivationPair(control, experimental)
    );
}

const cohort = summariseReactivationCohort(results);

const round = value => value === null ? null : Number(value.toFixed(4));

console.log("\nEXP-007 | Observed ecosystem persistence");

console.table(
    results.map(result => ({
        seed: result.seed,
        controlDays: round(result.control.summary.completedDays),
        experimentalDays: round(result.experimental.summary.completedDays),
        difference: round(result.differences.observedDurationDays),
        controlCensored: result.control.summary.censored,
        experimentalCensored: result.experimental.summary.censored
    }))
);

console.log("\nEXP-007 | Primary feeding outcome");

console.table(
    results.map(result => ({
        seed: result.seed,
        controlUnfedPercent: round(result.control.feeding.unfedShare),
        experimentalUnfedPercent: round(result.experimental.feeding.unfedShare),
        differencePoints: round(result.differences.unfedSharePoints)
    }))
);

console.log("\nEXP-007 | Unsuccessful reactivation expenditure");

console.table(
    results.map(result => ({
        seed: result.seed,
        controlMeanEnergy: round(result.control.feeding.meanUnfedEnergySpent),
        experimentalMeanEnergy: round(result.experimental.feeding.meanUnfedEnergySpent),
        difference: round(result.differences.meanUnfedEnergySpent),
        totalDifference: round(result.differences.totalUnfedEnergySpent)
    }))
);

console.log("\nEXP-007 | Cohort results");

console.log(JSON.stringify(cohort, null, 4));

if (process.argv.includes("--export")) {
    const analysis = {
        type: "reactivation-analysis",
        schemaVersion: 1,
        experiment: "EXP-007",
        source: {
            revision: metadata.revision,
            manifestSHA256: createHash("sha256").update(manifestBytes).digest("hex")
        },
        methodology: {
            requestedDays: metadata.requestedDays,
            primaryOutcome: "Proportion of completed reactivation episodes ending without feeding",
            primaryAggregation: "Equal-weight matched seed-level differences in percentage points",
            differenceDirection: "Experimental minus control",
            pooledEpisodes: "Descriptive measurements only",
            censoredEpisodes: "Excluded from completed feeding outcomes and reported separately",
            unavailableMeasurements: "Null values excluded only from affected comparisons",
            mortalityExposure: "Dormant deaths per million cumulative organism dormancy ticks",
            verificationReplays: "Excluded from primary cohort"
        },
        seeds: metadata.seeds,
        results,
        cohort
    };

    writeFileSync(
        new URL("./data/analysis.json", import.meta.url),
        JSON.stringify(analysis, null, 4) + "\n",
        {
            encoding: "utf8",
            flag: "wx"
        }
    );

    console.log("\nDerived analysis exported to data/analysis.json");
}

console.log("\nSource evidence hashes verified.");