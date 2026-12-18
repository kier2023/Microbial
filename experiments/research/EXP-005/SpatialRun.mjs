import assert from "node:assert/strict";

import { CONFIG } from "../../../src/config.js";
import { World } from "../../../src/engine/World.js";
import { createSeededRandom } from "../../../tests/helpers/random.mjs";
import { measureSpatialCoupling } from "./SpatialDiagnostics.mjs";

const SUBSTRATE_TOLERANCE = 1e-7;
const TOXIN_TOLERANCE = 1e-7;

export function runSpatialExperiment(seed, requestedDays, { observeSpatial = true } = {}) {
    const requestedTicks = requestedDays * CONFIG.world.ticksPerDay;

    if (!Number.isSafeInteger(requestedDays) || requestedDays <= 0 || !Number.isSafeInteger(requestedTicks)) {
        throw new RangeError("Invalid experimental duration.");
    }

    const originalRandom = Math.random;

    try {
        Math.random = createSeededRandom(seed);

        const world = new World();
        const observations = [];

        let maximumConservationError = 0;
        let maximumToxinError = 0;

        function observe() {
            const snapshot = world.history.latest;
            const environment = snapshot.environment;

            assert.equal(snapshot.tick, world.tick);
            assert.equal(world.history.length, observations.length + 1);

            const substrateError = environment.conservationError;

            const toxinError = Math.abs(
                environment.toxinsProduced - environment.toxinsDegraded - environment.toxins
            );

            assert.ok(
                substrateError <= SUBSTRATE_TOLERANCE,
                `Substrate conservation failed at tick ${world.tick}`
            );

            assert.ok(
                toxinError <= TOXIN_TOLERANCE,
                `Toxin accounting failed at tick ${world.tick}`
            );

            assert.equal(snapshot.population, snapshot.births - snapshot.deaths);
            assert.ok(snapshot.toxicityDeaths <= snapshot.deaths);

            const spatial = observeSpatial ? measureSpatialCoupling(world) : null;

            if (spatial !== null) {
                assert.equal(spatial.foodParticles, snapshot.food);
                assert.equal(spatial.harmfulCoveragePercent, environment.harmfulArea);
            }

            maximumConservationError = Math.max(
                maximumConservationError,
                substrateError
            );

            maximumToxinError = Math.max(
                maximumToxinError,
                toxinError
            );

            observations.push({
                tick: world.tick,
                elapsedDays: world.tick / CONFIG.world.ticksPerDay,
                snapshot,
                spatial
            });
        }

        observe();

        while (world.tick < requestedTicks && !world.extinct) {
            world.step();

            if (world.tick % CONFIG.world.ticksPerDay === 0 || world.extinct) {
                observe();
            }
        }

        const final = world.history.latest;

        assert.equal(final.tick, world.tick);
        assert.equal(world.history.length, observations.length);

        return {
            summary: {
                seed,
                requestedDays,
                requestedTicks,
                completedTicks: world.tick,
                completedDays: world.tick / CONFIG.world.ticksPerDay,
                extinct: world.extinct,
                extinctionTick: world.extinct ? world.tick : null,
                population: world.population,
                births: world.totalBirths,
                deaths: world.totalDeaths,
                toxicityDeaths: world.totalToxicityDeaths,
                mutations: world.totalMutations,
                highestGeneration: world.highestGeneration,
                survivingLineages: final.lineages,
                remainingNutrients: final.environment.nutrients,
                remainingFood: final.food,
                remainingToxins: final.environment.toxins,
                maximumConservationError,
                maximumToxinError,
                observations: observations.length
            },
            observations,
            chronicle: world.chronicle.getAll(),
            lineages: world.genealogy.getAllLineageStats()
        };
    } finally {
        Math.random = originalRandom;
    }
}

export function verifySpatialReplay(instrumented, baseline) {
    assert.ok(instrumented.observations.every(
            observation => observation.spatial !== null && typeof observation.spatial === "object"
        ),
        "Instrumented run contains missing spatial observations."
    );

    assert.ok(baseline.observations.every(
            observation => observation.spatial === null
        ),
        "Baseline run contains spatial observations."
    );

    assert.deepEqual(
        instrumented.summary,
        baseline.summary,
        "Instrumented run summary diverged from baseline."
    );

    const biologicalObservations = observations => observations.map(({ spatial, ...observation }) => observation);

    assert.deepEqual(
        biologicalObservations(instrumented.observations),
        biologicalObservations(baseline.observations),
        "Instrumented biological observations diverged from baseline."
    );

    assert.deepEqual(
        instrumented.chronicle,
        baseline.chronicle,
        "Instrumented evolutionary chronicle diverged from baseline."
    );

    assert.deepEqual(
        instrumented.lineages,
        baseline.lineages,
        "Instrumented lineage statistics diverged from baseline."
    );

    return {
        seed: instrumented.summary.seed,
        verified: true,
        matchingObservations: instrumented.observations.length
    };
}