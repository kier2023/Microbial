import { test } from "node:test";
import assert from "node:assert/strict";
import { chemicalAnalyticsMarkup } from "../../src/ui/components/ChemicalAnalytics.js";

import { CHEMICAL_CHARTS, buildChemicalCharts, buildChemicalSummary } from "../../src/ui/ChemicalAnalytics.js";
import { CHEMICAL_CONFIG } from "../../src/config.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";

function createHistory() {
    const world = createChemicalWorld({
        ...CHEMICAL_CONFIG,
        width: 40,
        height: 40,
        foundingPopulation: 1,

        genetics: {
            ...CHEMICAL_CONFIG.genetics,
            traits: {
                ...CHEMICAL_CONFIG.genetics.traits,
                lifespan: { min: 2, max: 2 }
            }
        }
    });

    world.step();
    world.step();

    return world.history.snapshots;
}

test("chemical analytics provide every registered chart", () => {
    const charts = buildChemicalCharts(createHistory());

    assert.deepEqual(
        Object.keys(charts).sort(),
        Object.keys(CHEMICAL_CHARTS).sort()
    );
});

test("chemical analytics preserve observed energetic stocks", () => {
    const snapshots = createHistory();
    const charts = buildChemicalCharts(snapshots);

    const [chemical, total] = charts["chemical-energy-chart"].series;

    assert.deepEqual(
        chemical.points.map(point => point.y),
        snapshots.map(snapshot => snapshot.chemistry.energy.chemical)
    );

    assert.deepEqual(
        total.points.map(point => point.y),
        snapshots.map(snapshot => snapshot.chemistry.energy.total)
    );
});

test("chemical analytics support individual compound selection", () => {
    const snapshots = createHistory();
    const charts = buildChemicalCharts(snapshots, "oxygen");

    assert.deepEqual(
        charts["chemical-environment-chart"].series[0].points.map(
            point => point.y
        ),
        snapshots.map(
            snapshot => snapshot.chemistry.stocks.environment.oxygen
        )
    );
});

test("chemical genetic analytics preserve undefined extinct population traits", () => {
    const charts = buildChemicalCharts(createHistory(), "glucose", "size");

    const points = charts["chemical-genetics-chart"].series[0].points;

    assert.ok(Number.isFinite(points[0].y));
    assert.equal(points.at(-1).y, null);
});

test("chemical analytics distinguish missing measurements from zero", () => {
    const charts = buildChemicalCharts([]);
    const summary = buildChemicalSummary([]);

    assert.equal(summary.peakPopulation, null);
    assert.equal(summary.survivingLineages, null);

    for (const chart of Object.values(charts)) {
        for (const series of chart.series) {
            assert.deepEqual(series.points, []);
        }
    }
});
test("chemical analytics observe inherited morphology without inventing extinct values", () => {
    const snapshots = createHistory();
    for (const trait of ["bodyRatio", "eyeCount", "spikeCount", "tailLength"]) {
        const points = buildChemicalCharts(snapshots, "glucose", trait)["chemical-genetics-chart"].series[0].points;

        assert.ok(Number.isFinite(points[0].y));
        assert.equal(points.at(-1).y, null);
    }
});

test("chemical analytics selectors use the shared interface styling and associated labels", () => {
    for (const id of ["analytics-compound", "analytics-trait"]) {
        assert.ok(chemicalAnalyticsMarkup.includes(`<label for="${id}">`));
        assert.ok(chemicalAnalyticsMarkup.includes(`<select id="${id}" class="analysis-select">`));
    }
});
