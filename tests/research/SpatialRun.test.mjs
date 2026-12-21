import assert from "node:assert/strict";
import test from "node:test";

import { CONFIG } from "../../src/config.js";
import { runSpatialExperiment, verifySpatialReplay } from "../../experiments/research/EXP-005/SpatialRun.mjs";

test("spatial runs record genesis and completed biological days", () => {
    const result = runSpatialExperiment(1, 2);

    assert.equal(result.summary.completedDays, 2);
    assert.equal(result.summary.extinct, false);

    assert.deepEqual(
        result.observations.map(observation => observation.tick),
        [0, CONFIG.world.ticksPerDay, CONFIG.world.ticksPerDay * 2]
    );
});

test("baseline runs do not collect spatial measurements", () => {
    const result = runSpatialExperiment(1, 1, {
        observeSpatial: false
    });

    assert.ok(
        result.observations.every(
            observation => observation.spatial === null
        )
    );
});

test("spatial replays preserve complete sampled biological trajectories", () => {
    const baseline = runSpatialExperiment(1, 10, {
        observeSpatial: false
    });

    const instrumented = runSpatialExperiment(1, 10);

    assert.deepEqual(
        verifySpatialReplay(instrumented, baseline),
        {
            seed: 1,
            verified: true,
            matchingObservations: 11
        }
    );
});

test("replay verification rejects divergent biological observations", () => {
    const baseline = runSpatialExperiment(1, 1, {
        observeSpatial: false
    });

    const instrumented = runSpatialExperiment(1, 1);

    instrumented.observations[0] = {
        ...instrumented.observations[0],
        snapshot: {
            ...instrumented.observations[0].snapshot,
            population: 999
        }
    };

    assert.throws(
        () => verifySpatialReplay(instrumented, baseline),
        /biological observations diverged/
    );
});

test("experimental runs restore the original random generator", () => {
    const originalRandom = Math.random;

    runSpatialExperiment(1, 1);

    assert.equal(Math.random, originalRandom);

    assert.throws(() => runSpatialExperiment(-1, 1));

    assert.equal(Math.random, originalRandom);
});

test("experimental runs reject invalid durations", () => {
    for (const duration of [0, -1, 1.5, NaN, Infinity]) {
        assert.throws(
            () => runSpatialExperiment(1, duration),
            RangeError
        );
    }
});