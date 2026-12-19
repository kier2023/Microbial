import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runDormancyExperiment, verifyMatchedGenesis } from "./DormancyRun.mjs";
import { runInstrumentedDormancyExperiment, verifyDormancyReplay } from "./DormancyDiagnostics.mjs";

const SEEDS = [1, 2, 3, 4, 5];
const REQUESTED_DAYS = 220;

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
    experiment: "EXP-006",
    title: "Physiological dormancy",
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
            dormancyEnabled: false
        },
        dormancy: {
            dormancyEnabled: true
        }
    },
    primaryRuns: SEEDS.length * 2,
    diagnosticReplays: SEEDS.length
});

console.log(`EXP-006 — ${revision}`);
console.log(`Requested duration: ${REQUESTED_DAYS} days`);
console.log(`Evidence directory: ${outputDirectory}`);

for (const seed of SEEDS) {
    console.log(`\nSeed ${seed}`);

    console.time("Control");

    const control = runDormancyExperiment(
        seed,
        REQUESTED_DAYS,
        { enabled: false }
    );

    console.timeEnd("Control");

    preserve(`raw/seed-${seed}-control.json`, control);

    console.time("Dormancy");

    const experimental = runDormancyExperiment(
        seed,
        REQUESTED_DAYS,
        { enabled: true }
    );

    console.timeEnd("Dormancy");

    preserve(
        `raw/seed-${seed}-dormancy.json`,
        experimental
    );

    const genesis = verifyMatchedGenesis(
        control,
        experimental
    );

    console.time("Diagnostic replay");

    const instrumented = runInstrumentedDormancyExperiment(
        seed,
        REQUESTED_DAYS
    );

    console.timeEnd("Diagnostic replay");

    const replay = verifyDormancyReplay(
        instrumented,
        experimental
    );

    preserve(
        `raw/seed-${seed}-diagnostics.json`,
        instrumented
    );

    comparisons.push({
        seed,
        genesis,
        replay,
        control: control.summary,
        dormancy: experimental.summary,
        observedDurationDifferenceTicks: experimental.summary.completedTicks - control.summary.completedTicks
    });

    console.table([
        control.summary,
        experimental.summary
    ]);

    console.log("Matched genesis:", genesis.verified);
    console.log("Diagnostic replay:", replay.verified);
}

preserve("summary.json", {
    experiment: "EXP-006",
    revision,
    completedAt: new Date().toISOString(),
    comparisons
});

writeFileSync(
    join(outputDirectory, "SHA256SUMS.json"),
    `${JSON.stringify(manifest, null, 4)}\n`,
    { flag: "wx" }
);

console.log("\nEXP-006 completed successfully.");
console.log(`Preserved ${manifest.length} evidence files.`);