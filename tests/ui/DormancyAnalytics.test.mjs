
import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { buildDormancyCharts, buildDormancySummary } from "../../src/ui/DormancyAnalytics.js";

function createSnapshot(tick, overrides = {}) {
    return {
        tick,
        dormancy: {
            activePopulation: 50,
            dormantPopulation: 0,
            dormantShare: 0,
            entries: 0,
            reactivations: 0,
            deaths: 0,
            deathsByCause: {
                starvation: 0,
                "old age": 0,
                toxicity: 0
            },
            ...overrides
        }
    };
}

test("dormancy charts register all four physiological datasets", () => {
    const charts = buildDormancyCharts([]);

    assert.deepEqual(Object.keys(charts), [
        "dormancy-population-chart",
        "dormancy-share-chart",
        "dormancy-transition-chart",
        "dormancy-mortality-chart"
    ]);
});

test("population activity charts preserve sampled populations and biological time", () => {
    const snapshots = [
        createSnapshot(0),
        createSnapshot(CONFIG.world.ticksPerDay, {
            activePopulation: 30,
            dormantPopulation: 20,
            dormantShare: 40
        })
    ];

    const charts = buildDormancyCharts(snapshots);
    const { series } = charts["dormancy-population-chart"];

    assert.deepEqual(series[0].points, [
        { x: 0, y: 50 },
        { x: 1, y: 30 }
    ]);

    assert.deepEqual(series[1].points, [
        { x: 0, y: 0 },
        { x: 1, y: 20 }
    ]);
});

test("dormancy share distinguishes zero from missing and undefined observations", () => {
    const snapshots = [
        createSnapshot(0),
        { tick: CONFIG.world.ticksPerDay },
        createSnapshot(CONFIG.world.ticksPerDay * 2, {
            activePopulation: 0,
            dormantPopulation: 50,
            dormantShare: 100
        }),
        createSnapshot(CONFIG.world.ticksPerDay * 3, {
            activePopulation: 0,
            dormantPopulation: 0,
            dormantShare: null
        })
    ];

    const charts = buildDormancyCharts(snapshots);
    const chart = charts["dormancy-share-chart"];

    assert.equal(chart.yMin, 0);
    assert.equal(chart.yMax, 100);

    assert.deepEqual(chart.series[0].points.map(point => point.y), [
        0,
        null,
        100,
        null
    ]);
});

test("physiological transition charts preserve cumulative counters", () => {
    const snapshots = [
        createSnapshot(0),
        createSnapshot(300, {
            entries: 20,
            reactivations: 5
        }),
        createSnapshot(600, {
            entries: 45,
            reactivations: 25
        })
    ];

    const charts = buildDormancyCharts(snapshots);
    const { series } = charts["dormancy-transition-chart"];

    assert.deepEqual(
        series[0].points.map(point => point.y),
        [0, 20, 45]
    );

    assert.deepEqual(
        series[1].points.map(point => point.y),
        [0, 5, 25]
    );
});

test("dormant mortality charts distinguish biological causes", () => {
    const snapshots = [
        createSnapshot(0),
        createSnapshot(300, {
            deaths: 6,
            deathsByCause: {
                starvation: 3,
                "old age": 2,
                toxicity: 1
            }
        })
    ];

    const charts = buildDormancyCharts(snapshots);
    const { series } = charts["dormancy-mortality-chart"];

    assert.deepEqual(
        series.map(item => item.points.at(-1).y),
        [3, 2, 1]
    );
});

test("dormancy summaries distinguish sampled peaks from latest counters", () => {
    const snapshots = [
        createSnapshot(0),
        createSnapshot(300, {
            dormantPopulation: 30,
            entries: 40,
            reactivations: 10
        }),
        createSnapshot(600, {
            dormantPopulation: 10,
            entries: 60,
            reactivations: 45,
            deaths: 5
        })
    ];

    assert.deepEqual(buildDormancySummary(snapshots), {
        peakDormantPopulation: 30,
        entries: 60,
        reactivations: 45,
        deaths: 5
    });
});

test("missing dormancy observations are not represented as zero", () => {
    const expected = {
        peakDormantPopulation: null,
        entries: null,
        reactivations: null,
        deaths: null
    };

    assert.deepEqual(buildDormancySummary([]), expected);
    assert.deepEqual(buildDormancySummary([{ tick: 0 }]), expected);

    const charts = buildDormancyCharts([{ tick: 0 }]);

    for (const chart of Object.values(charts)) {
        for (const series of chart.series) {
            assert.equal(series.points[0].y, null);
        }
    }
});

test("recorded zero dormancy values remain valid observations", () => {
    assert.deepEqual(buildDormancySummary([createSnapshot(0)]), {
        peakDormantPopulation: 0,
        entries: 0,
        reactivations: 0,
        deaths: 0
    });
});