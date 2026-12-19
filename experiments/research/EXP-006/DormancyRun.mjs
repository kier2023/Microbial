
import assert from "node:assert/strict";

import { CONFIG } from "../../../src/config.js";
import { World } from "../../../src/engine/World.js";
import { createSeededRandom } from "../../../tests/helpers/random.mjs";

const SUBSTRATE_TOLERANCE = 1e-7;
const TOXIN_TOLERANCE = 1e-7;

export function runDormancyExperiment(seed, requestedDays, {enabled} = {}) {
    if (typeof enabled !== "boolean") {
        throw new TypeError("The experimental condition must be explicitly specified.");
    }

    const requestedTicks = requestedDays * CONFIG.world.ticksPerDay;

    if (!Number.isSafeInteger(requestedDays) || requestedDays <= 0 || !Number.isSafeInteger(requestedTicks)) {
        throw new RangeError("Invalid experimental duration.");
    }

    const originalRandom = Math.random;
    const originalEnabled = CONFIG.dormancy.enabled;

    try {
        CONFIG.dormancy.enabled = enabled;
        Math.random = createSeededRandom(seed);

        const configuration = structuredClone(CONFIG);
        const world = new World();

        while (world.tick < requestedTicks && !world.extinct) {
            world.step();
        }

        const snapshots = world.history.snapshots;

        let maximumConservationError = 0;
        let maximumToxinError = 0;
        let peakPopulation = 0;
        let minimumPopulation = Infinity;
        let peakDormantPopulation = 0;

        for (const snapshot of snapshots) {
            const environment = snapshot.environment;
            const dormancy = snapshot.dormancy;

            const substrateError = environment.conservationError;

            const toxinError = Math.abs(
                environment.toxinsProduced - environment.toxinsDegraded - environment.toxins
            );

            assert.ok(
                substrateError <= SUBSTRATE_TOLERANCE,
                `Substrate conservation failed at tick ${snapshot.tick}`
            );

            assert.ok(
                toxinError <= TOXIN_TOLERANCE,
                `Toxin accounting failed at tick ${snapshot.tick}`
            );

            assert.equal(
                snapshot.population,
                snapshot.births - snapshot.deaths
            );

            assert.ok(snapshot.toxicityDeaths <= snapshot.deaths);

            if (enabled) {
                assert.ok(dormancy);

                assert.equal(
                    dormancy.activePopulation + dormancy.dormantPopulation,
                    snapshot.population
                );

                assert.equal(
                    dormancy.reactivations + dormancy.deaths + dormancy.dormantPopulation,
                    dormancy.entries
                );

                assert.equal(
                    Object.values(dormancy.deathsByCause).reduce(
                        (sum, deaths) => sum + deaths,
                        0
                    ),
                    dormancy.deaths
                );

                assert.ok(dormancy.deaths <= snapshot.deaths);

                peakDormantPopulation = Math.max(
                    peakDormantPopulation,
                    dormancy.dormantPopulation
                );
            } else {
                assert.equal(dormancy, undefined);
            }

            maximumConservationError = Math.max(
                maximumConservationError,
                substrateError
            );

            maximumToxinError = Math.max(
                maximumToxinError,
                toxinError
            );

            peakPopulation = Math.max(
                peakPopulation,
                snapshot.population
            );

            minimumPopulation = Math.min(
                minimumPopulation,
                snapshot.population
            );
        }

        const final = world.history.latest;

        assert.equal(final.tick, world.tick);
        assert.ok(world.extinct || world.tick === requestedTicks);

        assert.equal(
            world.totalDormancyEntries,
            world.totalReactivations + world.totalDormantDeaths + world.dormantPopulation
        );

        if (!enabled) {
            assert.equal(world.totalDormancyEntries, 0);
            assert.equal(world.totalReactivations, 0);
            assert.equal(world.totalDormantDeaths, 0);
            assert.equal(world.totalDormancyTicks, 0);
        }

        return {
            configuration,
            summary: {
                seed,
                condition: enabled ? "dormancy" : "control",
                requestedDays,
                requestedTicks,
                completedDays: world.tick / CONFIG.world.ticksPerDay,
                completedTicks: world.tick,
                extinct: world.extinct,
                extinctionTick: world.extinct ? world.tick : null,
                censored: !world.extinct,
                population: world.population,
                activePopulation: world.activePopulation,
                dormantPopulation: world.dormantPopulation,
                peakSampledPopulation: peakPopulation,
                minimumSampledPopulation: minimumPopulation,
                peakSampledDormantPopulation: peakDormantPopulation,
                births: world.totalBirths,
                deaths: world.totalDeaths,
                toxicityDeaths: world.totalToxicityDeaths,
                mutations: world.totalMutations,
                highestGeneration: world.highestGeneration,
                survivingLineages: final.lineages,
                dormancyEntries: world.totalDormancyEntries,
                reactivations: world.totalReactivations,
                totalDormancyTicks: world.totalDormancyTicks,
                dormantDeaths: world.totalDormantDeaths,
                dormantDeathsByCause: {
                    ...world.dormantDeathsByCause
                },
                remainingNutrients: final.environment.nutrients,
                remainingFood: final.food,
                remainingToxins: final.environment.toxins,
                maximumConservationError,
                maximumToxinError,
                observations: snapshots.length
            },
            snapshots,
            chronicle: world.chronicle.getAll(),
            lineages: world.genealogy.getAllLineageStats()
        };
    } finally {
        Math.random = originalRandom;
        CONFIG.dormancy.enabled = originalEnabled;
    }
}

export function verifyMatchedGenesis(control, experimental) {
    assert.equal(control.summary.seed, experimental.summary.seed);
    assert.equal(control.summary.requestedTicks, experimental.summary.requestedTicks);

    assert.equal(control.configuration.dormancy.enabled, false);
    assert.equal(experimental.configuration.dormancy.enabled, true);

    const normaliseConfiguration = configuration => ({
        ...configuration,
        dormancy: {
            ...configuration.dormancy,
            enabled: false
        }
    });

    assert.deepEqual(
        normaliseConfiguration(control.configuration),
        normaliseConfiguration(experimental.configuration),
        "Experimental configuration differs beyond dormancy availability."
    );

    const biologicalSnapshot = snapshot => {
        const { dormancy, ...biology } = snapshot;

        return biology;
    };

    assert.deepEqual(
        biologicalSnapshot(control.snapshots[0]),
        biologicalSnapshot(experimental.snapshots[0]),
        "Matched genesis observations differ."
    );

    assert.deepEqual(
        control.chronicle[0],
        experimental.chronicle[0],
        "Matched genesis events differ."
    );

    return {
        seed: control.summary.seed,
        verified: true
    };
}