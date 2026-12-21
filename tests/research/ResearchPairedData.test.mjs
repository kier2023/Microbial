import test from "node:test";
import assert from "node:assert/strict";

import { createChartData } from "../../experiments/tools/research-visualiser/ChartData.js";
import { createCsvContent } from "../../experiments/tools/research-visualiser/ImageExporter.js";
import { renderChart } from "../../experiments/tools/research-visualiser/ChartRenderer.js";
import { parseResearchData } from "../../experiments/tools/research-visualiser/DataParser.js";

function tableFixture(rows) {
    return {
        id: "runs",
        columns: [
            { field: "seed", type: "number" },
            { field: "group", type: "string" },
            { field: "completedDays", type: "number" },
            { field: "extinctionTick", type: "number" },
            { field: "births", type: "number" },
            { field: "extinct", type: "boolean" }
        ],
        rows
    };
}

function run(seed, group, births, extinct = true) {
    return { seed, group, births, completedDays: 2, extinctionTick: extinct ? 600 : null, extinct };
}

const specification = {
    type: "paired",
    xField: "seed",
    groupField: "group",
    yFields: ["births"]
};

test("paired charts sort by seed and match by condition rather than row order", () => {
    const table = tableFixture([
        run(2, "experimental", 5),
        run(1, "control", 10),
        run(2, "control", 8),
        run(1, "experimental", 30),
        run(3, "experimental", 0),
        run(3, "control", 0)
    ]);

    const data = createChartData(table, specification);

    assert.deepEqual(data.pairs, [
        { seed: 1, control: 10, experimental: 30, difference: 20, complete: true },
        { seed: 2, control: 8, experimental: 5, difference: -3, complete: true },
        { seed: 3, control: 0, experimental: 0, difference: 0, complete: true }
    ]);
    assert.equal(data.completePairCount, 3);
    assert.equal(data.incompletePairCount, 0);
    assert.deepEqual(data.categories, ["control", "experimental"]);
    assert.deepEqual(data.yDomain, { min: 0, max: 30 });
    assert.equal(data.xDomain, null);
    assert.deepEqual(table.rows.map(row => row.seed), [2, 1, 2, 1, 3, 3]);

    for (const series of data.series) {
        assert.deepEqual(series.points.map(point => point.seed), [1, 2, 3]);
    }
});

test("incomplete pairs retain their available values but are excluded from plotted points and domains", () => {
    const data = createChartData(tableFixture([
        run(2, "control", 900),
        run(1, "control", 3),
        run(1, "experimental", 7),
        run(3, "experimental", 1000),
        run(4, "control", null),
        run(4, "experimental", null)
    ]), specification);

    assert.deepEqual(data.pairs, [
        { seed: 1, control: 3, experimental: 7, difference: 4, complete: true },
        { seed: 2, control: 900, experimental: null, difference: null, complete: false },
        { seed: 3, control: null, experimental: 1000, difference: null, complete: false },
        { seed: 4, control: null, experimental: null, difference: null, complete: false }
    ]);

    assert.deepEqual(data.yDomain, { min: 3, max: 7 });
    assert.equal(data.completePairCount, 1);
    assert.equal(data.incompletePairCount, 3);
    assert.deepEqual(data.missing, { x: 0, y: 4 });
    assert.equal(data.series[0].points.length, 1);
    assert.equal(data.series[1].points.length, 1);
});

test("no complete pairs produces a clear error", () => {
    assert.throws(() => createChartData(tableFixture([
        run(1, "control", 3),
        run(2, "experimental", 7)
    ]), specification), /No complete numerical pairs/);
});

test("duplicate paired conditions are rejected even when an outcome is missing", () => {
    assert.throws(() => createChartData(tableFixture([
        run(1, "control", null),
        run(1, "control", 7),
        run(1, "experimental", 4)
    ]), specification), /Duplicate control observation for seed 1/);
});

test("unknown conditions and invalid seed identities are rejected", () => {
    assert.throws(() => createChartData(tableFixture([
        run(1, "other", 3)
    ]), specification), /Invalid paired condition/);

    for (const seed of [null, -1, 1.5, 0x100000000, "1"]) {
        assert.throws(() => createChartData(tableFixture([
            run(seed, "control", 3)
        ]), specification), /Invalid seed/);
    }
});

test("paired charts require matching run identities and one numerical outcome", () => {
    const table = tableFixture([
        run(1, "control", 1), run(1, "experimental", 2)
    ]);

    for (const invalid of [
        { xField: "births" },
        { groupField: null },
        { yFields: ["seed"] },
        { yFields: ["births", "completedDays"] }
    ]) {
        assert.throws(() => createChartData(table, {
            ...specification, ...invalid
        }), /Paired plots require/);
    }

    assert.throws(() => createChartData({
        ...table, id: "observations"
    }, specification), /Paired plots require/);
});

test("paired censored lifetimes are rejected but observed non-duration outcomes remain available", () => {
    const table = tableFixture([
        run(1, "control", 4),
        run(1, "experimental", 6, false)
    ]);

    for (const field of ["completedDays", "extinctionTick"]) {
        assert.throws(() => createChartData(table, {
            ...specification, yFields: [field]
        }), /fully observed extinctions/);
    }

    assert.equal(createChartData(table, specification).pairs[0].difference, 2);
});

test("paired CSV preserves complete and incomplete seed identities and signed differences", () => {
    const data = createChartData(tableFixture([
        run(3, "control", 0),
        run(1, "experimental", 4),
        run(2, "experimental", 1),
        run(1, "control", 1),
        run(2, "control", 6)
    ]), specification);

    assert.deepEqual(createCsvContent(data).split("\r\n"), [
        '"seed","field","control","experimental","difference","status"',
        '1,"births",1,4,3,"complete"',
        '2,"births",6,1,-5,"complete"',
        '3,"births",0,,,"incomplete"'
    ]);
});

test("paired research JSON can be plotted using the individual run table", () => {
    const comparison = {
        seed: 25,
        control: {
            seed: 25, group: "control", completedTicks: 600, completedDays: 2, extinct: true
        },
        experimental: {
            seed: 25, group: "experimental", completedTicks: 900, completedDays: 3, extinct: true
        },
        survivalDifferenceDays: 1
    };

    const table = parseResearchData([comparison]).tables.find(table => table.id === "runs");
    const data = createChartData(table, {
        ...specification,
        yFields: ["completedDays"]
    });

    assert.deepEqual(data.pairs, [
        { seed: 25, control: 2, experimental: 3, difference: 1, complete: true }
    ]);
});

test("paired renderer draws exactly one connection per complete matching seed", () => {
    const chart = createChartData(tableFixture([
        run(1, "control", 1),
        run(2, "experimental", 2),
        run(1, "experimental", 4),
        run(2, "control", 6),
        run(3, "control", 20)
    ]), specification);

    let path = [];
    const segments = [];
    const arcs = [];
    const labels = [];
    const noop = () => {};
    const context = {
        setTransform: noop,
        fillRect: noop,
        beginPath: () => { path = []; },
        moveTo: (x, y) => { path.push([x, y]); },
        lineTo: (x, y) => { path.push([x, y]); },
        stroke: () => { if (path.length === 2) segments.push(path); },
        fill: noop,
        save: noop,
        restore: noop,
        rect: noop,
        clip: noop,
        setLineDash: noop,
        translate: noop,
        rotate: noop,
        measureText: text => ({ width: String(text).length * 6 }),
        fillText: text => labels.push(text),
        arc: (x, y) => arcs.push([x, y])
    };

    const canvas = { getContext: () => context };

    renderChart(canvas, chart, { markers: false, resolution: 2 });

    assert.equal(canvas.width, 2200);
    assert.equal(canvas.height, 1200);
    assert.equal(arcs.length, 4);
    assert.ok(arcs.every(point => point.every(Number.isFinite)));

    // Each control endpoint must connect to its corresponding experimental endpoint.
    const pairLines = segments.filter(([start, end]) =>
        start[0] === arcs[0][0] && end[0] === arcs[2][0]
    );

    assert.deepEqual(pairLines, [
        [arcs[0], arcs[2]],
        [arcs[1], arcs[3]]
    ]);
    assert.ok(labels.includes("Control"));
    assert.ok(labels.includes("Experimental"));
    assert.ok(labels.some(label => label.includes("1 incomplete pair excluded")));
});
