import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const engineRoot = resolve(process.argv[2] ?? fileURLToPath(new URL("../../", import.meta.url)));
const output = process.argv[3];
const load = path => import(pathToFileURL(resolve(engineRoot, path)).href);
const { CONFIG } = await load("src/config.js");
const { World } = await load("src/engine/World.js");
const { createSeededRandom } = await load("tests/helpers/random.mjs");

const expected = { 1: 53134, 2: 51209, 4: 50971 };
const originalRandom = Math.random;
const ticksPerDay = CONFIG.world.ticksPerDay;
const runs = [];

try {
    for (const seed of [1, 2, 4]) {
        Math.random = createSeededRandom(seed);

        const world = new World();
        const environment = world.environment;
        const culture = world.cultureMedium;
        const requiredMass = CONFIG.food.substrateMass;

        let attempts = 0;
        let successes = 0;
        let capacityLimited = 0;

        const spawn = world.spawnFood.bind(world);

        world.spawnFood = function () {
            attempts++;

            const atCapacity = world.food.length >= CONFIG.food.maximumCount;
            const food = spawn();

            if (food) {
                successes++;
            } else if (atCapacity) {
                capacityLimited++;
            }

            return food;
        };

        const observations = [];

        while (!world.extinct && world.tick < ticksPerDay * 1000) {
            world.step();

            if (world.tick % ticksPerDay !== 0 && !world.extinct) {
                continue;
            }

            const day = world.tick / ticksPerDay;

            if (day >= 150 || world.extinct) {
                let eligibleCells = 0;
                let maximumLocal = 0;

                for (let row = 0; row < environment.rows; row++) {
                    for (let column = 0; column < environment.columns; column++) {
                        const nutrients = culture.getNutrientsAt(
                            column * environment.cellSize,
                            row * environment.cellSize
                        );

                        maximumLocal = Math.max(maximumLocal, nutrients);

                        if (nutrients >= requiredMass) {
                            eligibleCells++;
                        }
                    }
                }

                observations.push({
                    tick: world.tick,
                    day,
                    population: world.population,
                    nutrients: culture.nutrients,
                    eligibleCells,
                    eligiblePercent: eligibleCells / environment.cellCount * 100,
                    maximumLocal,
                    food: world.food.length,
                    attempts,
                    successes,
                    capacityLimited,
                    nutrientFailures: attempts - successes - capacityLimited
                });
            }

            attempts = 0;
            successes = 0;
            capacityLimited = 0;
        }

        assert.equal(world.tick, expected[seed], `Diagnostic replay diverged for seed ${seed}`);
        assert.ok(world.extinct);

        runs.push({ seed, extinctionTick: world.tick, observations });

        console.log(`\nEXP-003 | seed ${seed} | verified terminal tick ${world.tick}`);
        console.table(observations);
    }
} finally {
    Math.random = originalRandom;
}

if (output) {
    const git = args => execFileSync("git", args, {
        cwd: engineRoot,
        encoding: "utf8"
    }).trim();

    const metadata = {
        revision: git(["rev-parse", "HEAD"]),
        dirtyWorkingTree: git(["status", "--porcelain"]) !== "",
        nodeVersion: process.version,
        platform: process.platform,
        architecture: process.arch,
        generator: "LCG-32",
        configuration: CONFIG
    };

    writeFileSync(output, JSON.stringify({ metadata, runs }, null, 4) + "\n", {
        flag: "wx"
    });
}
