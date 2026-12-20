import assert from "node:assert/strict";

import { CONFIG } from "../../../src/config.js";
import { World } from "../../../src/engine/World.js";
import { createSeededRandom } from "../../../tests/helpers/random.mjs";

const SUBSTRATE_TOLERANCE = 1e-7;
const TOXIN_TOLERANCE = 1e-7;

export function runReactivationExperiment(seed, requestedDays, { toxicityAwareReactivation } = {}) {
    if (typeof toxicityAwareReactivation !== "boolean") {
        throw new TypeError("The experimental condition must be explicitly specified.");
    }

    if (!Number.isSafeInteger(seed) || seed <= 0) {
        throw new RangeError("Invalid experimental seed.");
    }

    const requestedTicks = requestedDays * CONFIG.world.ticksPerDay;

    if (!Number.isSafeInteger(requestedDays) || requestedDays <= 0 || !Number.isSafeInteger(requestedTicks)) {
        throw new RangeError("Invalid experimental duration.");
    }

    const originalRandom = Math.random;
    const originalEnabled = CONFIG.dormancy.enabled;
    const originalToxicityAwareReactivation = CONFIG.dormancy.toxicityAwareReactivation;

    try {
        CONFIG.dormancy.enabled = true;
        CONFIG.dormancy.toxicityAwareReactivation = toxicityAwareReactivation;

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

            const stocks = [
                environment.nutrients,
                environment.foodSubstrate,
                environment.biomass,
                environment.storedSubstrate,
                environment.fuel,
                environment.necromass,
                environment.waste,
                environment.toxins
            ];

            for (const stock of stocks) {
                assert.ok(Number.isFinite(stock));
                assert.ok(stock >= 0);
            }

            assert.equal(
                snapshot.population,
                snapshot.births - snapshot.deaths
            );

            assert.ok(snapshot.toxicityDeaths <= snapshot.deaths);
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

            peakDormantPopulation = Math.max(
                peakDormantPopulation,
                dormancy.dormantPopulation
            );
        }

        const final = world.history.latest;

        assert.equal(final.tick, world.tick);
        assert.ok(world.extinct || world.tick === requestedTicks);

        assert.equal(
            world.totalDormancyEntries,
            world.totalReactivations + world.totalDormantDeaths + world.dormantPopulation
        );

        assert.ok(Number.isSafeInteger(world.totalPreventedReactivations));
        assert.ok(world.totalPreventedReactivations >= 0);

        if (!toxicityAwareReactivation) {
            assert.equal(world.totalPreventedReactivations, 0);
        }

        return {
            configuration,
            summary: {
                seed,
                condition: toxicityAwareReactivation ? "toxicity-aware" : "control",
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
                preventedReactivations: world.totalPreventedReactivations,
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
        CONFIG.dormancy.toxicityAwareReactivation = originalToxicityAwareReactivation;
    }
}

export function verifyMatchedGenesis(control, experimental) {
    assert.equal(control.summary.seed, experimental.summary.seed);
    assert.equal(control.summary.requestedTicks, experimental.summary.requestedTicks);
    assert.equal(control.configuration.dormancy.enabled, true);
    assert.equal(experimental.configuration.dormancy.enabled, true);
    assert.equal(control.configuration.dormancy.toxicityAwareReactivation, false);
    assert.equal(experimental.configuration.dormancy.toxicityAwareReactivation, true);

    const normaliseConfiguration = configuration => ({
        ...configuration,
        dormancy: {
            ...configuration.dormancy,
            toxicityAwareReactivation: false
        }
    });

    assert.deepEqual(
        normaliseConfiguration(control.configuration),
        normaliseConfiguration(experimental.configuration),
        "Experimental configuration differs beyond toxicity-aware reactivation."
    );

    assert.deepEqual(
        control.snapshots[0],
        experimental.snapshots[0],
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