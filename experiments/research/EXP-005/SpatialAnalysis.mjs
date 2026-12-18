import assert from "node:assert/strict";

const MEASUREMENTS = {
    population: observation => observation.snapshot.population,
    foodParticles: observation => observation.spatial.foodParticles,
    harmfulCells: observation => observation.spatial.harmfulCells,
    foodInHarmfulCells: observation => observation.spatial.foodInHarmfulCells,
    eligibleNutrientCells: observation => observation.spatial.eligibleNutrientCells,
    harmfulCoveragePercent: observation => observation.spatial.harmfulCoveragePercent,
    harmfulFoodPercent: observation => observation.spatial.harmfulFoodPercent,
    enrichmentDifference: observation => observation.spatial.enrichmentDifference,
    enrichmentRatio: observation => observation.spatial.enrichmentRatio,
    meanDamage: observation => observation.snapshot.physiology.meanDamage,
    damagedShare: observation => observation.snapshot.physiology.damagedShare,
    exposedShare: observation => observation.snapshot.physiology.exposedShare,
    nutrients: observation => observation.snapshot.environment.nutrients,
    toxins: observation => observation.snapshot.environment.toxins,
    inheritedToxicity: observation => observation.snapshot.averageTraits.toxicity
};

function mean(values) {
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

function median(values) {
    if (!values.length) {
        return null;
    }

    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function summariseWindow(observations, startTick, endTick) {
    const selected = observations.filter(observation =>
        observation.tick >= startTick &&
        observation.tick < endTick &&
        observation.snapshot.population > 0
    );

    const measurements = {};

    for (const [field, extract] of Object.entries(MEASUREMENTS)) {
        const values = selected.map(extract);

        assert.ok(
            values.every(value => value === null || Number.isFinite(value)),
            `Invalid measurement: ${field}`
        );

        const defined = values.filter(value => value !== null);

        measurements[field] = {
            mean: mean(defined),
            validObservations: defined.length
        };
    }

    return {
        startTick,
        endTick,
        observations: selected.length,
        measurements
    };
}

export function analyseSpatialRun(run, ticksPerDay) {
    const { summary, observations } = run;

    assert.ok(Number.isSafeInteger(ticksPerDay) && ticksPerDay > 0);
    assert.equal(observations[0].tick, 0);
    assert.equal(observations.at(-1).tick, summary.completedTicks);

    for (let index = 1; index < observations.length; index++) {
        assert.ok(
            observations[index].tick > observations[index - 1].tick,
            "Observations must be strictly chronological."
        );

        if (index !== observations.length - 1) {
            assert.equal(
                observations[index].tick % ticksPerDay,
                0,
                "Non-terminal observations must fall on biological day boundaries."
            );
        }
    }

    const result = {
        seed: summary.seed,
        extinct: summary.extinct,
        completedDays: summary.completedDays,
        terminal: observations.at(-1).spatial,
        comparable: false,
        reason: null,
        earlier: null,
        later: null,
        change: null
    };

    if (!summary.extinct) {
        result.reason = "duration-limited";
        return result;
    }

    const terminalTick = summary.completedTicks;
    const windowTicks = 10 * ticksPerDay;

    if (terminalTick < 2 * windowTicks) {
        result.reason = "insufficient-history";
        return result;
    }

    result.earlier = summariseWindow(
        observations,
        terminalTick - 2 * windowTicks,
        terminalTick - windowTicks
    );

    result.later = summariseWindow(
        observations,
        terminalTick - windowTicks,
        terminalTick
    );

    if (result.earlier.observations !== 10 || result.later.observations !== 10) {
        result.reason = "incomplete-windows";
        return result;
    }

    result.change = {};

    for (const field of Object.keys(MEASUREMENTS)) {
        const earlier = result.earlier.measurements[field].mean;
        const later = result.later.measurements[field].mean;

        result.change[field] = earlier !== null && later !== null ? later - earlier : null;
    }

    result.comparable = true;

    return result;
}

export function summariseSpatialCohort(results) {
    const metrics = {};

    for (const field of Object.keys(MEASUREMENTS)) {
        const comparable = results.filter(result =>
            result.comparable &&
            result.change[field] !== null
        );

        const changes = comparable.map(result => result.change[field]);

        metrics[field] = {
            comparedSeeds: comparable.length,
            earlierMean: mean(
                comparable.map(result => result.earlier.measurements[field].mean)
            ),
            laterMean: mean(
                comparable.map(result => result.later.measurements[field].mean)
            ),
            meanChange: mean(changes),
            medianChange: median(changes),
            minimumChange: changes.length ? Math.min(...changes) : null,
            maximumChange: changes.length ? Math.max(...changes) : null,
            increased: changes.filter(value => value > 0).length,
            unchanged: changes.filter(value => value === 0).length,
            decreased: changes.filter(value => value < 0).length
        };
    }

    return metrics;
}