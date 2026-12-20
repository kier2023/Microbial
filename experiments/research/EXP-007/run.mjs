import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runReactivationExperiment, verifyMatchedGenesis } from "./ReactivationRun.mjs";
import { runInstrumentedReactivationExperiment, verifyReactivationReplay } from "./ReactivationDiagnostics.mjs";

const SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);
const REQUESTED_DAYS = 220;
const REPLAY_SEEDS = [1];

const repository = fileURLToPath(
    new URL("../../../", import.meta.url)
);

function git(...args) {
    return execFileSync("git", args, {
        cwd: repository,
        encoding: "utf8"
    }).trim();
}

const output = process.argv[2];

assert.ok(
    output,
    "An output directory must be supplied."
);

assert.equal(
    git("status", "--porcelain", "--untracked-files=all"),
    "",
    "The working tree must be clean before collecting evidence."
);

const revision = git("rev-parse", "HEAD");
const outputDirectory = resolve(output);
const rawDirectory = join(outputDirectory, "raw");

mkdirSync(dirname(outputDirectory), { recursive: true });
mkdirSync(outputDirectory);
mkdirSync(rawDirectory);

const manifest = [];
const comparisons = [];

function preserve(relativePath, data) {
    const filename = join(outputDirectory, relativePath);

    writeFileSync(
        filename,
        `${JSON.stringify(data, null, 4)}\n`,
        { flag: "wx" }
    );

    const sha256 = createHash("sha256").update(readFileSync(filename)).digest("hex");

    manifest.push({
        file: relativePath,
        sha256
    });
}

preserve("metadata.json", {
    experiment: "EXP-007",
    title: "Environmental toxicity and physiological reactivation",
    revision,
    startedAt: new Date().toISOString(),
    node: process.version,
    platform: process.platform,
    architecture: process.arch,
    randomGenerator: "LCG32",
    seeds: SEEDS,
    requestedDays: REQUESTED_DAYS,
    conditions: {
        control: {
            dormancyEnabled: true,
            toxicityAwareReactivation: false
        },
        "toxicity-aware": {
            dormancyEnabled: true,
            toxicityAwareReactivation: true
        }
    },
    primaryRuns: SEEDS.length * 2,
    verificationReplays: REPLAY_SEEDS.length * 2,
    verificationReplaySeeds: REPLAY_SEEDS
});

console.log(`EXP-007 — ${revision}`);
console.log(`Matched seed pairs: ${SEEDS.length}`);
console.log(`Requested duration: ${REQUESTED_DAYS} days`);
console.log(`Evidence directory: ${outputDirectory}`);

for (const seed of SEEDS) {
    console.log(`\nSeed ${seed} of ${SEEDS.length}`);

    console.time("Control");

    const control = runInstrumentedReactivationExperiment(
        seed,
        REQUESTED_DAYS,
        { toxicityAwareReactivation: false }
    );

    console.timeEnd("Control");

    preserve(`raw/seed-${seed}-control.json`, control);

    console.time("Toxicity-aware");

    const experimental = runInstrumentedReactivationExperiment(
        seed,
        REQUESTED_DAYS,
        { toxicityAwareReactivation: true }
    );

    console.timeEnd("Toxicity-aware");

    preserve(
        `raw/seed-${seed}-toxicity-aware.json`,
        experimental
    );

    const genesis = verifyMatchedGenesis(
        control,
        experimental
    );

    const replays = [];

    if (REPLAY_SEEDS.includes(seed)) {
        for (const instrumented of [control, experimental]) {
            const condition = instrumented.summary.condition;

            console.time(`Verification replay: ${condition}`);

            const baseline = runReactivationExperiment(
                seed,
                REQUESTED_DAYS,
                {
                    toxicityAwareReactivation: condition === "toxicity-aware"
                }
            );

            console.timeEnd(`Verification replay: ${condition}`);

            const replay = verifyReactivationReplay(
                instrumented,
                baseline
            );

            preserve(
                `raw/seed-${seed}-${condition}-verification.json`,
                baseline
            );

            replays.push({
                condition,
                ...replay
            });
        }
    }

    comparisons.push({
        seed,
        genesis,
        replays,
        control: control.summary,
        experimental: experimental.summary,
        observedDurationDifferenceTicks: experimental.summary.completedTicks - control.summary.completedTicks
    });

    console.table(
        [control.summary, experimental.summary].map(summary => ({
            condition: summary.condition,
            days: Number(summary.completedDays.toFixed(2)),
            extinct: summary.extinct,
            population: summary.population,
            dormantDeaths: summary.dormantDeaths,
            reactivations: summary.reactivations,
            prevented: summary.preventedReactivations
        }))
    );

    console.log("Matched genesis:", genesis.verified);

    for (const replay of replays) {
        console.log(
            `Verification replay (${replay.condition}):`,
            replay.verified
        );
    }
}

preserve("summary.json", {
    experiment: "EXP-007",
    revision,
    completedAt: new Date().toISOString(),
    comparisons
});

writeFileSync(
    join(outputDirectory, "SHA256SUMS.json"),
    `${JSON.stringify(manifest, null, 4)}\n`,
    { flag: "wx" }
);

console.log("\nEXP-007 completed successfully.");
console.log(`Preserved ${manifest.length} evidence files.`);