import test from "node:test";
import assert from "node:assert/strict";

import {
    quantile,
    summariseDistribution
} from "../../experiments/tools/research-visualiser/DistributionData.js";
import { createChartData } from "../../experiments/tools/research-visualiser/ChartData.js";
import { createCsvContent } from "../../experiments/tools/research-visualiser/ImageExporter.js";
import { renderChart } from "../../experiments/tools/research-visualiser/ChartRenderer.js";
import { parseResearchData } from "../../experiments/tools/research-visualiser/DataParser.js";

test("quantiles use linear interpolation without modifying inputs", () => {
    const values = [7, 1, 5, 2];

    assert.equal(quantile(values, 0), 1);
    assert.equal(quantile(values, 0.25), 1.75);
    assert.equal(quantile(values, 0.5), 3.5);
    assert.equal(quantile(values, 0.75), 5.5);
    assert.equal(quantile(values, 1), 7);
    assert.deepEqual(values, [7, 1, 5, 2]);
});

test("distribution summaries use observed Tukey whiskers and retain outliers", () => {
    assert.deepEqual(summariseDistribution([30, 7, 1, 2, 3, 4, 5, 6]), {
        count: 8,
        min: 1,
        max: 30,
        q1: 2.75,
        median: 4.5,
        q3: 6.25,
        iqr: 3.5,
        lowerFence: -2.5,
        upperFence: 11.5,
        lowerWhisker: 1,
        upperWhisker: 7,
        outliers: [30]
    });
});

test("distribution summaries retain lower and repeated upper outliers", () => {
    const summary = summariseDistribution([-20, 1, 2, 2, 3, 3, 4, 4, 20, 20, 3, 3]);

    assert.deepEqual(summary.outliers, [-20, 20, 20]);
    assert.equal(summary.count, 12);
    assert.equal(summary.lowerWhisker, 1);
    assert.equal(summary.upperWhisker, 4);
});

test("singleton and constant distributions have zero IQR", () => {
    for (const values of [[4], [4, 4, 4]]) {
        const summary = summariseDistribution(values);

        assert.equal(summary.q1, 4);
        assert.equal(summary.median, 4);
        assert.equal(summary.q3, 4);
        assert.equal(summary.iqr, 0);
        assert.equal(summary.lowerWhisker, 4);
        assert.equal(summary.upperWhisker, 4);
        assert.deepEqual(summary.outliers, []);
    }
});

test("invalid samples and quantile probabilities are rejected", () => {
    for (const values of [[], null, [NaN], [Infinity], [null], ["2"], Array(2)]) {
        assert.throws(() => summariseDistribution(values), TypeError);
    }

    for (const probability of [-1, 2, NaN, Infinity, null, "0.5"]) {
        assert.throws(() => quantile([1, 2], probability), RangeError);
    }
});

function tableFixture() {
    return {
        id: "observations",
        columns: [
            { field: "batch", type: "number" },
            { field: "group", type: "string" },
            { field: "value", type: "number" }
        ],
        rows: [
            { batch: 2, group: "control", value: 7 },
            { batch: 1, group: "control", value: 1 },
            { batch: 1, group: "control", value: 3 },
            { batch: 1, group: "experimental", value: 9 },
            { batch: 1, group: "experimental", value: 11 },
            { batch: 2, group: "experimental", value: null },
            { batch: null, group: "experimental", value: 50 }
        ]
    };
}

test("box plots aggregate repeated categories independently by series", () => {
    const chart = createChartData(tableFixture(), {
        type: "box",
        xField: "batch",
        yFields: ["value"],
        groupField: "group"
    });

    assert.deepEqual(chart.categories, [1, 2]);
    assert.equal(chart.xDomain, null);
    assert.deepEqual(chart.yDomain, { min: 1, max: 11 });
    assert.deepEqual(chart.missing, { x: 1, y: 1 });
    assert.equal(chart.series.length, 2);

    const control = chart.series[0].boxes.find(box => box.x === 1);
    const experimental = chart.series[1].boxes.find(box => box.x === 1);

    assert.equal(control.count, 2);
    assert.equal(control.median, 2);
    assert.equal(experimental.count, 2);
    assert.equal(experimental.median, 10);
    assert.equal(chart.series[1].boxes.length, 1);
});

test("box charts support categorical axes and preserve individual observations in CSV", () => {
    const chart = createChartData(tableFixture(), {
        type: "box",
        xField: "group",
        yFields: ["value"]
    });

    assert.deepEqual(chart.categories, ["control", "experimental"]);
    assert.equal(chart.series[0].boxes[0].count, 3);
    assert.equal(chart.series[0].boxes[1].count, 3);
    assert.equal(chart.series[0].points.length, 7);

    const csv = createCsvContent(chart).split("\r\n");
    assert.equal(csv.length, 8);
    assert.equal(csv[0], '"series","group","field","x","y"');
    assert.ok(csv.includes('"value",,"value","control",1'));
    assert.ok(csv.includes('"value",,"value","experimental",'));
});

test("box charts reject entirely missing distributions", () => {
    const table = tableFixture();
    table.rows.forEach(row => { row.value = null; });

    assert.throws(() => createChartData(table, {
        type: "box",
        xField: "group",
        yFields: ["value"]
    }), /No valid numerical observations/);
});

function comparison(seed, controlExtinct = true, experimentalExtinct = true) {
    return {
        seed,
        control: {
            seed,
            group: "control",
            completedTicks: 600,
            completedDays: 2,
            extinct: controlExtinct,
            births: 3
        },
        experimental: {
            seed,
            group: "experimental",
            completedTicks: 900,
            completedDays: 3,
            extinct: experimentalExtinct,
            births: 5
        },
        survivalDifferenceDays: 1
    };
}

test("fully observed paired research supports lifetime distributions", () => {
    const table = parseResearchData([comparison(1), comparison(2)])
        .tables.find(item => item.id === "runs");

    const chart = createChartData(table, {
        type: "box",
        xField: "group",
        yFields: ["completedDays"]
    });

    assert.deepEqual(chart.series[0].boxes.map(box => [box.x, box.count, box.median]), [
        ["control", 2, 2],
        ["experimental", 2, 3]
    ]);
});

test("censored lifetime distributions are rejected but other metrics remain available", () => {
    const table = parseResearchData([comparison(1, true, false)])
        .tables.find(item => item.id === "runs");

    for (const field of ["completedDays", "completedTicks"]) {
        assert.throws(() => createChartData(table, {
            type: "box",
            xField: "group",
            yFields: [field]
        }), /fully observed extinctions/);
    }

    const chart = createChartData(table, {
        type: "box",
        xField: "group",
        yFields: ["births"]
    });
    assert.equal(chart.series[0].boxes.length, 2);
});

test("paired duration differences cannot be box plotted when a paired run is censored", () => {
    const table = parseResearchData([comparison(1, true, false)])
        .tables.find(item => item.id === "comparisons");

    for (const field of ["experimentalDays", "survivalDifferenceDays"]) {
        assert.throws(() => createChartData(table, {
            type: "box",
            xField: "seed",
            yFields: [field]
        }), /fully observed extinctions/);
    }

    assert.equal(createChartData(table, {
        type: "box",
        xField: "seed",
        yFields: ["controlDays"]
    }).series[0].boxes.length, 1);
});

test("box renderer draws outliers regardless of the observation marker preference", () => {
    const table = {
        columns: [
            { field: "group", type: "string" },
            { field: "value", type: "number" }
        ],
        rows: [-20, 1, 2, 2, 3, 3, 4, 4, 20, 20, 3, 3].map(value => ({
            group: "sample",
            value
        }))
    };

    const chart = createChartData(table, {
        type: "box",
        xField: "group",
        yFields: ["value"]
    });

    const arcs = [];
    const labels = [];
    const noop = () => {};
    const context = {
        setTransform: noop,
        fillRect: noop,
        strokeRect: noop,
        beginPath: noop,
        moveTo: noop,
        lineTo: noop,
        stroke: noop,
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
        arc: (x, y, radius) => arcs.push({ x, y, radius })
    };

    const canvas = { getContext: () => context };

    renderChart(canvas, chart, { markers: false, resolution: 2 });

    assert.equal(canvas.width, 2200);
    assert.equal(canvas.height, 1200);
    assert.equal(arcs.length, 2); // Three outliers at two distinct values.
    assert.ok(arcs.every(point => Number.isFinite(point.x) && Number.isFinite(point.y)));
    assert.ok(labels.includes("sample (n=12)"));
    assert.ok(labels.some(label => label.includes("1.5 × IQR")));
});
