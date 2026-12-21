import assert from "node:assert/strict";
import test from "node:test";

import { analyseSpatialRun, summariseSpatialCohort } from "../../experiments/research/EXP-005/SpatialAnalysis.mjs";

const TICKS_PER_DAY = 300;

function createRun({
    seed = 1,
    terminalTick = 6150,
    extinct = true,
    earlier = 5,
    later = 15
} = {}) {
    const ticks = Array.from(
        { length: Math.floor(terminalTick / TICKS_PER_DAY) + 1 },
        (_, index) => index * TICKS_PER_DAY
    );

    if (ticks.at(-1) !== terminalTick) {
        ticks.push(terminalTick);
    }

    return {
        summary: {
            seed,
            extinct,
            completedTicks: terminalTick,
            completedDays: terminalTick / TICKS_PER_DAY
        },
        observations: ticks.map(tick => {
            const terminal = tick === terminalTick;
            const deceased = terminal && extinct;

            const difference = terminal ? 80 : tick < terminalTick - 3000 ? earlier : later;

            return {
                tick,
                snapshot: {
                    population: deceased ? 0 : 10,
                    physiology: {
                        meanDamage: deceased ? null : 20,
                        damagedShare: deceased ? null : 40,
                        exposedShare: deceased ? null : 10
                    },
                    environment: {
                        nutrients: 4000,
                        toxins: 25
                    },
                    averageTraits: {
                        toxicity: deceased ? null : 0.5
                    }
                },
                spatial: {
                    foodParticles: 100,
                    harmfulCells: 400,
                    foodInHarmfulCells: difference + 10,
                    eligibleNutrientCells: 500,
                    harmfulCoveragePercent: 10,
                    harmfulFoodPercent: difference + 10,
                    enrichmentDifference: difference,
                    enrichmentRatio: (difference + 10) / 10
                }
            };
        })
    };
}

test("extinction-aligned windows contain ten daily observations each", () => {
    const result = analyseSpatialRun(createRun(), TICKS_PER_DAY);

    assert.equal(result.comparable, true);
    assert.equal(result.earlier.startTick, 150);
    assert.equal(result.earlier.endTick, 3150);
    assert.equal(result.later.startTick, 3150);
    assert.equal(result.later.endTick, 6150);

    assert.equal(result.earlier.observations, 10);
    assert.equal(result.later.observations, 10);
    assert.equal(result.change.enrichmentDifference, 10);
});

test("terminal observations are excluded from both comparison windows", () => {
    const result = analyseSpatialRun(
        createRun({ terminalTick: 6000 }),
        TICKS_PER_DAY
    );

    assert.equal(result.earlier.measurements.enrichmentDifference.mean, 5);
    assert.equal(result.later.measurements.enrichmentDifference.mean, 15);
    assert.equal(result.terminal.enrichmentDifference, 80);
});

test("undefined measurements are excluded rather than replaced with zero", () => {
    const run = createRun();

    const observation = run.observations.find(
        observation => observation.tick === 300
    );

    observation.spatial.enrichmentDifference = null;

    const result = analyseSpatialRun(run, TICKS_PER_DAY);

    assert.equal(
        result.earlier.measurements.enrichmentDifference.validObservations,
        9
    );

    assert.equal(
        result.earlier.measurements.enrichmentDifference.mean,
        5
    );
});

test("entirely missing measurements remain undefined", () => {
    const run = createRun();

    for (const observation of run.observations) {
        if (observation.tick < 3150) {
            observation.spatial.enrichmentDifference = null;
        }
    }

    const result = analyseSpatialRun(run, TICKS_PER_DAY);

    assert.equal(result.earlier.measurements.enrichmentDifference.mean, null);
    assert.equal(result.change.enrichmentDifference, null);

    const cohort = summariseSpatialCohort([result]);

    assert.equal(cohort.enrichmentDifference.comparedSeeds, 0);
    assert.equal(cohort.enrichmentDifference.meanChange, null);
});

test("duration-limited and short-lived ecosystems remain non-comparable", () => {
    const durationLimited = analyseSpatialRun(
        createRun({ extinct: false }),
        TICKS_PER_DAY
    );

    const shortLived = analyseSpatialRun(
        createRun({ terminalTick: 3000 }),
        TICKS_PER_DAY
    );

    assert.equal(durationLimited.comparable, false);
    assert.equal(durationLimited.reason, "duration-limited");

    assert.equal(shortLived.comparable, false);
    assert.equal(shortLived.reason, "insufficient-history");
});

test("incomplete observation windows remain non-comparable", () => {
    const run = createRun();

    run.observations = run.observations.filter(
        observation => observation.tick !== 300
    );

    const result = analyseSpatialRun(run, TICKS_PER_DAY);

    assert.equal(result.comparable, false);
    assert.equal(result.reason, "incomplete-windows");
});

test("duplicate observations are rejected", () => {
    const run = createRun();

    run.observations.splice(2, 0, run.observations[1]);

    assert.throws(
        () => analyseSpatialRun(run, TICKS_PER_DAY),
        /strictly chronological/
    );
});

test("cohort analysis assigns equal weight to ecosystem comparisons", () => {
    const results = [
        analyseSpatialRun(
            createRun({ seed: 1, earlier: 5, later: 15 }),
            TICKS_PER_DAY
        ),
        analyseSpatialRun(
            createRun({ seed: 2, earlier: 20, later: 10 }),
            TICKS_PER_DAY
        ),
        analyseSpatialRun(
            createRun({ seed: 3, earlier: 10, later: 10 }),
            TICKS_PER_DAY
        )
    ];

    const cohort = summariseSpatialCohort(results);

    assert.equal(cohort.enrichmentDifference.comparedSeeds, 3);
    assert.equal(cohort.enrichmentDifference.meanChange, 0);
    assert.equal(cohort.enrichmentDifference.medianChange, 0);
    assert.equal(cohort.enrichmentDifference.increased, 1);
    assert.equal(cohort.enrichmentDifference.unchanged, 1);
    assert.equal(cohort.enrichmentDifference.decreased, 1);
});