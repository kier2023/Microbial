import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";

import { CONFIG } from "../../../src/config.js";
import { runSpatialExperiment, verifySpatialReplay } from "./SpatialRun.mjs";

const ENGINE_REVISION = "06abe26025e2af3ce5cf4193bc0637787b3aae66";

const [seedInput, daysInput, outputInput] = process.argv.slice(2);

function parseSeeds(input) {
    let seeds;

    if (/^\d+-\d+$/.test(input ?? "")) {
        const [first, last] = input.split("-").map(Number);

        if (first < 1 || last > 20 || last < first) {
            throw new RangeError("Invalid EXP-005 seed range.");
        }

        seeds = Array.from(
            { length: last - first + 1 },
            (_, index) => first + index
        );
    } else if (/^\d+(,\d+)*$/.test(input ?? "")) {
        seeds = input.split(",").map(Number);
    } else {
        throw new Error("Provide seeds as 1, 1,2,4 or 1-20.");
    }

    if (seeds.some(seed => !Number.isInteger(seed) || seed < 1 || seed > 20)) {
        throw new RangeError("EXP-005 requires seeds between 1 and 20.");
    }

    if (new Set(seeds).size !== seeds.length) {
        throw new Error("Duplicate experimental seeds.");
    }

    return seeds;
}

const seeds = parseSeeds(seedInput);
const requestedDays = Number(daysInput);
const requestedTicks = requestedDays * CONFIG.world.ticksPerDay;

if (!Number.isSafeInteger(requestedDays) || requestedDays <= 0 || !Number.isSafeInteger(requestedTicks)) {
    throw new RangeError("Invalid experimental duration.");
}

if (!outputInput) {
    throw new Error("An output directory is required.");
}

const repositoryRoot = fileURLToPath(
    new URL("../../../", import.meta.url)
);

const git = args => execFileSync("git", args, {
    cwd: repositoryRoot,
    encoding: "utf8"
}).trim();

const revision = git(["rev-parse", "HEAD"]);
const workingTree = git(["status", "--porcelain", "--untracked-files=all"]);

assert.equal(
    workingTree,
    "",
    "Commit outstanding changes before collecting research evidence."
);

git([
    "diff",
    "--exit-code",
    ENGINE_REVISION,
    "HEAD",
    "--",
    "src",
    "tests/helpers/random.mjs"
]);

const outputDirectory = resolve(outputInput);

mkdirSync(dirname(outputDirectory), { recursive: true });
mkdirSync(outputDirectory);
mkdirSync(join(outputDirectory, "raw"));

const checksums = [];

function save(filename, data) {
    const path = join(outputDirectory, filename);

    writeFileSync(
        path,
        JSON.stringify(data, null, 4) + "\n",
        {
            encoding: "utf8",
            flag: "wx"
        }
    );

    checksums.push({
        file: filename,
        sha256: createHash("sha256").update(readFileSync(path)).digest("hex")
    });
}

save("metadata.json", {
    experiment: "EXP-005",
    revision,
    engineRevision: ENGINE_REVISION,
    engineVerified: true,
    dirtyWorkingTree: false,
    nodeVersion: process.version,
    platform: process.platform,
    architecture: process.arch,
    generator: "LCG-32",
    recordedAt: new Date().toISOString(),
    seeds,
    requestedDays,
    requestedTicks,
    observationInterval: CONFIG.world.ticksPerDay,
    intervention: null,
    configuration: CONFIG
});

const summaries = [];

for (const seed of seeds) {
    console.log(`\nEXP-005 | Seed ${seed}`);

    const started = performance.now();

    console.log("Running uninstrumented baseline...");

    const baseline = runSpatialExperiment(seed, requestedDays, {
        observeSpatial: false
    });

    console.log("Running spatial observation...");

    const instrumented = runSpatialExperiment(seed, requestedDays);

    const verification = verifySpatialReplay(
        instrumented,
        baseline
    );

    const final = instrumented.observations.at(-1);

    const summary = {
        ...instrumented.summary,
        replayVerification: verification,
        terminalSpatial: final.spatial,
        durationMs: performance.now() - started
    };

    save(`raw/seed-${seed}.json`, {
        ...instrumented,
        verification
    });

    summaries.push(summary);

    console.table([{
        seed,
        days: summary.completedDays.toFixed(2),
        extinct: summary.extinct,
        remainingFood: summary.remainingFood,
        harmfulFoodPercent: final.spatial.harmfulFoodPercent,
        enrichmentRatio: final.spatial.enrichmentRatio,
        matchingObservations: verification.matchingObservations
    }]);

    console.log("Deterministic replay verified.");
}

save("summary.json", summaries);

writeFileSync(
    join(outputDirectory, "SHA256SUMS.json"),
    JSON.stringify(checksums, null, 4) + "\n",
    {
        encoding: "utf8",
        flag: "wx"
    }
);

console.log("\nEXP-005 completed successfully.");
console.log(`Verified ecosystems: ${summaries.length}`);
console.log(`Evidence saved to ${outputDirectory}`);