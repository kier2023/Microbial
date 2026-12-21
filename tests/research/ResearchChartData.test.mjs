import test from "node:test";
import assert from "node:assert/strict";

import { createChartData } from "../../experiments/tools/research-visualiser/ChartData.js";

function createTable() {
    return {
        id: "observations",

        columns: [
            { field: "day", type: "number" },
            { field: "group", type: "string" },
            { field: "population", type: "number" },
            { field: "nutrients", type: "number" }
        ],

        rows: [
            {
                day: 2,
                group: "control",
                population: 12,
                nutrients: 800
            },
            {
                day: 0,
                group: "control",
                population: 50,
                nutrients: 1000
            },
            {
                day: 1,
                group: "control",
                population: null,
                nutrients: 900
            },
            {
                day: 0,
                group: "experimental",
                population: 50,
                nutrients: 1000
            },
            {
                day: 1,
                group: "experimental",
                population: 30,
                nutrients: 850
            },
            {
                day: 2,
                group: "experimental",
                population: 25,
                nutrients: 700
            }
        ]
    };
}

test("line charts produce independent sorted series", () => {
    const data = createChartData(createTable(), {
        type: "line",
        xField: "day",
        yFields: ["population"],
        groupField: "group"
    });

    assert.equal(data.series.length, 2);

    assert.equal(data.series[0].label, "control");
    assert.equal(data.series[1].label, "experimental");

    assert.deepEqual(
        data.series[0].points.map(point => point.x),
        [0, 1, 2]
    );

    assert.deepEqual(data.xDomain, {
        min: 0,
        max: 2
    });

    assert.deepEqual(data.yDomain, {
        min: 12,
        max: 50
    });
});

test("line charts preserve missing observations as gaps", () => {
    const data = createChartData(createTable(), {
        type: "line",
        xField: "day",
        yFields: ["population"],
        groupField: "group"
    });

    assert.deepEqual(data.series[0].points, [
        { x: 0, y: 50 },
        { x: 1, y: null },
        { x: 2, y: 12 }
    ]);

    assert.equal(data.missing.y, 1);
});

test("multiple numerical fields produce independent series", () => {
    const data = createChartData(createTable(), {
        type: "line",
        xField: "day",
        yFields: ["population", "nutrients"],
        groupField: "group"
    });

    assert.equal(data.series.length, 4);

    assert.equal(
        data.series[0].label,
        "control — population"
    );

    assert.equal(
        data.series[1].label,
        "control — nutrients"
    );
});

test("bar charts organise numerical categories in order", () => {
    const data = createChartData(createTable(), {
        type: "bar",
        xField: "day",
        yFields: ["population"],
        groupField: "group"
    });

    assert.deepEqual(data.categories, [0, 1, 2]);
    assert.equal(data.xDomain, null);
    assert.equal(data.series.length, 2);
});

test("scatter charts permit repeated X-axis values", () => {
    const data = createChartData(createTable(), {
        type: "scatter",
        xField: "day",
        yFields: ["population"]
    });

    assert.equal(data.series.length, 1);
    assert.equal(data.series[0].points.length, 6);
});

test("line and bar charts reject ambiguous duplicate observations", () => {
    for (const type of ["line", "bar"]) {
        assert.throws(
            () => createChartData(createTable(), {
                type,
                xField: "day",
                yFields: ["population"]
            }),
            /Duplicate X-axis values/
        );
    }
});

test("invalid numerical axes and unsupported types are rejected", () => {
    assert.throws(
        () => createChartData(createTable(), {
            type: "line",
            xField: "group",
            yFields: ["population"]
        }),
        /require a numerical X-axis/
    );

    assert.throws(
        () => createChartData(createTable(), {
            type: "line",
            xField: "day",
            yFields: ["group"]
        }),
        /Y-axis field must be numerical/
    );

    assert.throws(
        () => createChartData(createTable(), {
            type: "unknown",
            xField: "day",
            yFields: ["population"]
        }),
        /Unsupported chart type/
    );
});

test("datasets without valid measurements are rejected", () => {
    const table = createTable();

    for (const row of table.rows) {
        row.population = null;
    }

    assert.throws(
        () => createChartData(table, {
            type: "line",
            xField: "day",
            yFields: ["population"],
            groupField: "group"
        }),
        /No valid numerical observations/
    );
});