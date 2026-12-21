import assert from "node:assert/strict";
import test from "node:test";

import { parseResearchData } from "../../experiments/tools/research-visualiser/DataParser.js";
import { createChartData } from "../../experiments/tools/research-visualiser/ChartData.js";
import { renderChart } from "../../experiments/tools/research-visualiser/ChartRenderer.js";
import { createCsvContent } from "../../experiments/tools/research-visualiser/ImageExporter.js";

const metrics = [
    "population", "foodParticles", "harmfulCells", "foodInHarmfulCells",
    "eligibleNutrientCells", "harmfulCoveragePercent", "harmfulFoodPercent",
    "enrichmentDifference", "enrichmentRatio", "meanDamage", "damagedShare",
    "exposedShare", "nutrients", "toxins", "inheritedToxicity"
];

function spatial() {
    return {
        totalCells: 100,
        harmfulCells: 10,
        foodParticles: 10,
        foodInHarmfulCells: 3,
        occupiedCells: 10,
        harmfulOccupiedCells: 3,
        eligibleNutrientCells: 20,
        harmfulCoveragePercent: 10,
        harmfulFoodPercent: 30,
        enrichmentDifference: 20,
        enrichmentRatio: 3
    };
}

function window(startTick, enrichment) {
    return {
        startTick,
        endTick: startTick + 3000,
        observations: 10,
        measurements: Object.fromEntries(metrics.map(field => [
            field, { mean: field === "enrichmentDifference" ? enrichment : 1, validObservations: 10 }
        ]))
    };
}

function result(seed, earlier, later) {
    return {
        seed,
        extinct: true,
        completedDays: 20,
        terminal: spatial(),
        comparable: true,
        reason: null,
        earlier: window(0, earlier),
        later: window(3000, later),
        change: Object.fromEntries(metrics.map(field => [
            field, field === "enrichmentDifference" ? later - earlier : 0
        ]))
    };
}

function analysis() {
    return {
        type: "spatial-analysis",
        schemaVersion: 1,
        experiment: "EXP-005",
        methodology: {
            ticksPerDay: 300,
            windowDays: 10,
            terminalObservationExcluded: true,
            primaryMeasurement: "enrichmentDifference"
        },
        seeds: [1, 2, 3],
        results: [
            result(2, 15, 5),
            result(1, 5, 15),
            {
                seed: 3, extinct: false, completedDays: 20, terminal: spatial(),
                comparable: false, reason: "Duration-limited", earlier: null, later: null, change: null
            }
        ]
    };
}

const pairedSpecification = {
    type: "paired",
    xField: "seed",
    yFields: ["enrichmentDifference"],
    groupField: "window"
};

function run() {
    return {
        summary: { seed: 1, completedTicks: 300, completedDays: 1, extinct: true, observations: 2 },
        verification: { seed: 1, verified: true, matchingObservations: 2 },
        observations: [0, 300].map(tick => ({
            tick,
            elapsedDays: tick / 300,
            snapshot: { tick, population: tick === 0 ? 1 : 0, food: 10, environment: { harmfulArea: 10 } },
            spatial: spatial()
        }))
    };
}

function diagnostic() {
    return {
        experiment: "EXP-005",
        classification: "Exploratory post-hoc diagnostic replay",
        seed: 15,
        survivorId: 454,
        historicalReplayVerified: true,
        foraging: { startTick: 300, terminalTick: 302, observedTicks: 2 },
        trace: [300, 301].map(tick => ({
            tick,
            day: tick / 300,
            energy: 302 - tick,
            energyAfter: 301 - tick,
            perception: 10,
            availableFood: 5,
            nearestFoodDistance: 12,
            targetDetected: false,
            foodConsumedThisTick: 0
        }))
    };
}

test("observational analysis exposes comparable windows, all seed changes and terminal states", () => {
    const data = parseResearchData(JSON.stringify(analysis()));
    assert.equal(data.type, "spatial-analysis");
    const [windows, comparisons, terminal] = data.tables;
    assert.equal(windows.id, "spatial-windows");
    assert.equal(windows.rows.length, 4);
    assert.equal(windows.rows[0]["validObservations.enrichmentDifference"], 10);
    assert.equal(comparisons.rows.find(row => row.seed === 1)["change.enrichmentDifference"], 10);
    assert.equal(comparisons.rows.find(row => row.seed === 3)["change.enrichmentDifference"], null);
    assert.equal(terminal.rows.length, 3);
    assert.equal(terminal.rows.find(row => row.seed === 3).extinct, false);
});

test("matched windows use earlier and later labels and signed differences in charts and CSV", () => {
    const windows = parseResearchData(analysis()).tables[0];
    const chart = createChartData(windows, pairedSpecification);
    assert.deepEqual(chart.categories, ["earlier", "later"]);
    assert.deepEqual(chart.pairs, [
        { seed: 1, earlier: 5, later: 15, difference: 10, complete: true },
        { seed: 2, earlier: 15, later: 5, difference: -10, complete: true }
    ]);
    assert.deepEqual(createCsvContent(chart).split("\r\n"), [
        '"seed","field","earlier","later","difference","status"',
        '1,"enrichmentDifference",5,15,10,"complete"',
        '2,"enrichmentDifference",15,5,-10,"complete"'
    ]);
});

test("missing window outcomes remain null and incomplete pairs are exported", () => {
    const input = analysis();
    input.results[0].later.measurements.enrichmentDifference = { mean: null, validObservations: 0 };
    input.results[0].change.enrichmentDifference = null;
    const chart = createChartData(parseResearchData(input).tables[0], pairedSpecification);
    assert.equal(chart.completePairCount, 1);
    assert.equal(chart.incompletePairCount, 1);
    assert.equal(chart.pairs[1].later, null);
    assert.ok(createCsvContent(chart).includes('2,"enrichmentDifference",15,,,"incomplete"'));
});

test("window analysis rejects duplicate seeds, invalid changes and shifted windows", () => {
    const duplicate = analysis();
    duplicate.results[1].seed = 2;
    assert.throws(() => parseResearchData(duplicate), /duplicate spatial analysis seed/);
    const change = analysis();
    change.results[0].change.enrichmentDifference = 10;
    assert.throws(() => parseResearchData(change), /Invalid window difference/);
    const shifted = analysis();
    shifted.results[0].later.startTick++;
    shifted.results[0].later.endTick++;
    assert.throws(() => parseResearchData(shifted), /extinction-aligned windows/);
});

test("censored terminal observation times cannot be plotted as lifetime distributions", () => {
    const terminal = parseResearchData(analysis()).tables.at(-1);
    assert.throws(() => createChartData(terminal, {
        type: "box", xField: "extinct", yFields: ["completedDays"]
    }), /Duration box plots require fully observed extinctions/);
});

test("raw observed runs retain time series and spatial measurements", () => {
    const [table] = parseResearchData(run()).tables;
    assert.equal(table.id, "spatial-observations");
    const chart = createChartData(table, {
        type: "line", xField: "elapsedDays",
        yFields: ["spatial.harmfulFoodPercent", "spatial.harmfulCoveragePercent"]
    });
    assert.deepEqual(chart.series[0].points, [{ x: 0, y: 30 }, { x: 1, y: 30 }]);
});

test("raw runs reject inconsistent counts, coverage, chronology and replay identity", () => {
    for (const [mutate, message] of [
        [data => data.observations[0].spatial.harmfulFoodPercent = 40, /Inconsistent spatial measurement/],
        [data => data.observations[0].spatial.foodInHarmfulCells = 11, /Inconsistent spatial counts/],
        [data => data.observations[0].snapshot.food = 11, /food count disagrees/],
        [data => data.observations[0].snapshot.environment.harmfulArea = 11, /coverage disagrees/],
        [data => data.observations.reverse(), /Invalid spatial observation sequence/],
        [data => data.verification.verified = false, /Invalid spatial run summary/]
    ]) {
        const input = run();
        mutate(input);
        assert.throws(() => parseResearchData(input), message);
    }
});

test("undefined food share and enrichment remain null", () => {
    const input = run();
    Object.assign(input.observations[1].spatial, {
        foodParticles: 0, foodInHarmfulCells: 0, occupiedCells: 0, harmfulOccupiedCells: 0,
        harmfulFoodPercent: null, enrichmentDifference: null, enrichmentRatio: null
    });
    input.observations[1].snapshot.food = 0;
    const table = parseResearchData(input).tables[0];
    const chart = createChartData(table, {
        type: "line", xField: "elapsedDays", yFields: ["spatial.harmfulFoodPercent"]
    });
    assert.equal(chart.series[0].points[1].y, null);
});

test("diagnostic trace separates pre-step observations from terminal energy", () => {
    const [foraging, energy] = parseResearchData(diagnostic()).tables;
    assert.equal(foraging.rows.length, 2);
    assert.equal(foraging.rows[1].energy, 1);
    assert.equal(energy.rows.length, 3);
    assert.deepEqual(energy.rows[2], { tick: 302, day: 302 / 300, energy: 0 });
});

test("diagnostics reject missing trace ticks and unverified historical replay", () => {
    const invalid = diagnostic();
    invalid.trace[1].tick++;
    assert.throws(() => parseResearchData(invalid), /Invalid foraging trace observation/);
    invalid.historicalReplayVerified = false;
    assert.throws(() => parseResearchData(invalid), /Invalid exploratory foraging diagnostic/);
});

test("observational paired renderer identifies windows instead of treatment conditions", () => {
    const chart = createChartData(parseResearchData(analysis()).tables[0], pairedSpecification);
    const labels = [];
    const arcs = [];
    const noop = () => {};
    const context = {
        setTransform: noop, fillRect: noop, beginPath: noop, moveTo: noop,
        lineTo: noop, stroke: noop, fill: noop, save: noop, restore: noop,
        rect: noop, clip: noop, setLineDash: noop, translate: noop, rotate: noop,
        measureText: text => ({ width: String(text).length * 6 }),
        fillText: text => labels.push(text),
        arc: (x, y) => arcs.push([x, y])
    };
    renderChart({ getContext: () => context }, chart, { markers: false, resolution: 2 });
    assert.ok(labels.includes("Earlier"));
    assert.ok(labels.includes("Later"));
    assert.ok(labels.some(label => label.includes("later − earlier")));
    assert.equal(arcs.length, 4);
    assert.ok(!labels.includes("Control"));
    assert.ok(!labels.includes("Experimental"));
});
