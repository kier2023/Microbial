import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

import { analyseDormancyPair, summariseDormancyCohort } from "./DormancyAnalysis.mjs";

function read(filename) {
    return JSON.parse(
        readFileSync(
            new URL(`./data/full/${filename}`, import.meta.url),
            "utf8"
        )
    );
}

const metadata = read("metadata.json");

assert.equal(metadata.experiment, "EXP-006");
assert.equal(metadata.requestedDays, 220);
assert.deepEqual(metadata.seeds, [1, 2, 3, 4, 5]);

const manifestBytes = readFileSync(
    new URL("./data/full/SHA256SUMS.json", import.meta.url)
);

const manifest = JSON.parse(manifestBytes.toString("utf8"));

const expectedFiles = [
    "metadata.json",
    "summary.json",
    ...metadata.seeds.flatMap(seed => [
        `raw/seed-${seed}-control.json`,
        `raw/seed-${seed}-dormancy.json`,
        `raw/seed-${seed}-diagnostics.json`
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

assert.equal(recorded.revision, metadata.revision);
assert.equal(recorded.experiment, metadata.experiment);
assert.equal(recorded.comparisons.length, metadata.seeds.length);

const results = [];
const diagnostics = [];

for (const seed of metadata.seeds) {
    const control = read(`raw/seed-${seed}-control.json`);
    const experimental = read(`raw/seed-${seed}-dormancy.json`);
    const replay = read(`raw/seed-${seed}-diagnostics.json`);

    const comparison = recorded.comparisons.find(
        record => record.seed === seed
    );

    assert.ok(comparison);

    assert.equal(control.summary.seed, seed);
    assert.equal(experimental.summary.seed, seed);

    assert.deepEqual(control.summary, comparison.control);
    assert.deepEqual(experimental.summary, comparison.dormancy);

    assert.equal(comparison.genesis.verified, true);
    assert.equal(comparison.replay.verified, true);

    results.push(
        analyseDormancyPair(control, experimental, replay)
    );

    diagnostics.push(replay.diagnostics);
}

const cohort = summariseDormancyCohort(results, diagnostics);

const round = value => value === null ? null : Number(value.toFixed(4));

console.log("\nEXP-006 | Matched ecosystem persistence");

console.table(
    results.map(result => ({
        seed: result.seed,
        controlDays: round(result.control.summary.completedDays),
        dormancyDays: round(result.dormancy.summary.completedDays),
        difference: round(result.observedDurationDifferenceDays),
        censored: result.dormancy.summary.censored
    }))
);

console.log("\nEXP-006 | Reactivation behaviour");

console.table(
    results.map(result => {
        const reactivation = result.episodes.reactivation;

        return {
            seed: result.seed,
            completed: reactivation.completed,
            censored: reactivation.censored,
            fed: reactivation.fed.episodes,
            unfed: reactivation.unfed.episodes,
            feedingSuccessPercent: round(
                reactivation.feedingSuccessShare
            ),
            unfedRedormancy: reactivation.unfedRedormancy,
            meanUnfedEnergySpent: round(
                reactivation.unfed.metabolicEnergySpent.mean
            ),
            totalUnfedEnergySpent: round(
                reactivation.unfed.metabolicEnergySpent.total
            )
        };
    })
);

console.log("\nEXP-006 | Cohort results");

console.log(JSON.stringify(cohort, null, 4));

if (process.argv.includes("--export")) {
    const analysis = {
        type: "dormancy-analysis",
        schemaVersion: 1,
        experiment: "EXP-006",

        source: {
            revision: metadata.revision,
            manifestSHA256: createHash("sha256").update(manifestBytes).digest("hex")
        },

        methodology: {
            requestedDays: metadata.requestedDays,
            duration: "Observed duration restricted to experiment horizon",
            aggregation: "Equal-weight seed-level persistence comparisons",
            episodeAggregation: "Pooled descriptive episode measurements",
            feedingSuccess: "Food consumed during completed reactivation episode",
            censoredEpisodes: "Reported separately from completed episodes"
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