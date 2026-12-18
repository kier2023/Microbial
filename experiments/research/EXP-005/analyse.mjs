import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

import { analyseSpatialRun, summariseSpatialCohort } from "./SpatialAnalysis.mjs";

function read(filename) {
    return JSON.parse(
        readFileSync(
            new URL(`./data/full/${filename}`, import.meta.url),
            "utf8"
        )
    );
}

const metadata = read("metadata.json");

assert.deepEqual(
    metadata.seeds,
    Array.from({ length: 20 }, (_, index) => index + 1)
);

const ticksPerDay = metadata.configuration.world.ticksPerDay;

const results = metadata.seeds.map(seed => {
    const run = read(`raw/seed-${seed}.json`);

    assert.equal(run.summary.seed, seed);

    return analyseSpatialRun(run, ticksPerDay);
});

const cohort = summariseSpatialCohort(results);

const round = value => value === null || value === undefined ? null : Number(value.toFixed(4));

console.log("\nEXP-005 | Seed-level comparisons");

console.table(
    results.map(result => ({
        seed: result.seed,
        comparable: result.comparable,
        earlierEnrichment: round(
            result.earlier?.measurements.enrichmentDifference.mean
        ),
        laterEnrichment: round(
            result.later?.measurements.enrichmentDifference.mean
        ),
        enrichmentChange: round(
            result.change?.enrichmentDifference
        ),
        damageChange: round(
            result.change?.meanDamage
        ),
        populationChange: round(
            result.change?.population
        ),
        foodChange: round(
            result.change?.foodParticles
        )
    }))
);

console.log("\nEXP-005 | Cohort measurements");

console.table(
    Object.entries(cohort).map(([measurement, statistics]) => ({
        measurement,
        seeds: statistics.comparedSeeds,
        earlierMean: round(statistics.earlierMean),
        laterMean: round(statistics.laterMean),
        meanChange: round(statistics.meanChange),
        medianChange: round(statistics.medianChange),
        increased: statistics.increased,
        unchanged: statistics.unchanged,
        decreased: statistics.decreased
    }))
);

console.log("\nPrimary comparative outcome");

console.log(cohort.enrichmentDifference);

console.log("\nNon-comparable ecosystems");

console.table(
    results.filter(result => !result.comparable).map(({ seed, reason }) => ({ seed, reason }))
);

if (process.argv.includes("--export")) {
    const manifestBytes = readFileSync(
        new URL("./data/full/SHA256SUMS.json", import.meta.url)
    );

    const manifest = JSON.parse(manifestBytes.toString("utf8"));

    const expectedFiles = [
        "metadata.json",
        "summary.json",
        ...metadata.seeds.map(seed => `raw/seed-${seed}.json`)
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

    const analysis = {
        type: "spatial-analysis",
        schemaVersion: 1,
        experiment: "EXP-005",
        source: {
            revision: metadata.revision,
            engineRevision: metadata.engineRevision,
            manifestSHA256: createHash("sha256")
                .update(manifestBytes)
                .digest("hex")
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
    };

    writeFileSync(
        new URL("./data/analysis.json", import.meta.url),
        JSON.stringify(analysis, null, 4) + "\n",
        {
            encoding: "utf8",
            flag: "wx"
        }
    );

    console.log("\nSource evidence hashes verified.");
    console.log("Derived analysis exported to data/analysis.json");
}