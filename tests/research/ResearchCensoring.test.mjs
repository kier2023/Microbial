import test from "node:test";
import assert from "node:assert/strict";

import { createChartData } from "../../experiments/tools/research-visualiser/ChartData.js";
import { createCsvContent } from "../../experiments/tools/research-visualiser/ImageExporter.js";

function createSurvivalTable() {
    return {
        id: "survival",
        label: "Survival curves",

        columns: [
            { field: "group", type: "string" },
            { field: "elapsedDays", type: "number" },
            { field: "survivalPercent", type: "number" },
            { field: "censored", type: "number" }
        ],

        rows: [
            {
                group: "Control",
                elapsedDays: 20,
                survivalPercent: 75,
                censored: 2
            },
            {
                group: "Control",
                elapsedDays: 0,
                survivalPercent: 100,
                censored: 0
            },
            {
                group: "Control",
                elapsedDays: 10,
                survivalPercent: 75,
                censored: 0
            },
            {
                group: "Control",
                elapsedDays: 40,
                survivalPercent: 0,
                censored: 0
            }
        ]
    };
}

const specification = {
    type: "step",
    xField: "elapsedDays",
    yFields: ["survivalPercent"],
    groupField: "group",
    censorField: "censored"
};

test("survival charts preserve censoring counts and chronological order", () => {
    const data = createChartData(
        createSurvivalTable(),
        specification
    );

    assert.equal(data.censorField, "censored");

    assert.deepEqual(data.series[0].points, [
        { x: 0, y: 100, censored: 0 },
        { x: 10, y: 75, censored: 0 },
        { x: 20, y: 75, censored: 2 },
        { x: 40, y: 0, censored: 0 }
    ]);
});

test("invalid censoring counts are rejected", () => {
    for (const value of [-1, 1.5, NaN, Infinity, null, undefined]) {
        const table = createSurvivalTable();

        table.rows[0].censored = value;

        assert.throws(() => {
            createChartData(table, specification);
        });
    }
});

test("censoring metadata is restricted to step charts", () => {
    assert.throws(() => {
        createChartData(createSurvivalTable(), {
            ...specification,
            type: "line"
        });
    });
});

test("survival CSV exports preserve censoring counts", () => {
    const data = createChartData(
        createSurvivalTable(),
        specification
    );

    const content = createCsvContent(data);

    assert.deepEqual(content.split("\r\n"), [
        '"series","group","field","x","y","censored"',
        '"Control","Control","survivalPercent",0,100,0',
        '"Control","Control","survivalPercent",10,75,0',
        '"Control","Control","survivalPercent",20,75,2',
        '"Control","Control","survivalPercent",40,0,0'
    ]);
});

test("ordinary CSV exports retain their original structure", () => {
    const data = createChartData(
        createSurvivalTable(),
        {
            ...specification,
            type: "line",
            censorField: null
        }
    );

    const content = createCsvContent(data);

    assert.deepEqual(content.split("\r\n"), [
        '"series","group","field","x","y"',
        '"Control","Control","survivalPercent",0,100',
        '"Control","Control","survivalPercent",10,75',
        '"Control","Control","survivalPercent",20,75',
        '"Control","Control","survivalPercent",40,0'
    ]);
});