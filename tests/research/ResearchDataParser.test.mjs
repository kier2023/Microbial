import test from "node:test";
import assert from "node:assert/strict";

import { flattenRecord, parseResearchData } from "../../experiments/tools/research-visualiser/DataParser.js";

function createComparison(seed = 1) {
    return {
        seed,
        historicalControlVerified: true,
        matchingObservations: 2,
        control: {
            seed,
            group: "control",
            completedTicks: 600,
            completedDays: 2,
            extinct: true,
            foodFormation: {
                firstAggregationTick: null,
                aggregationSuccesses: 0
            }
        },
        experimental: {
            seed,
            group: "experimental",
            completedTicks: 900,
            completedDays: 3,
            extinct: true,
            foodFormation: {
                firstAggregationTick: 450,
                aggregationSuccesses: 12
            }
        },
        survivalDifferenceDays: 1
    };
}

function createObservations(summary) {
    return [
        {
            tick: 0,
            elapsedDays: 0,
            snapshot: {
                tick: 0,
                population: 50,
                environment: {
                    nutrients: 9500
                },
                physiology: {
                    meanDamage: 0
                }
            }
        },
        {
            tick: summary.completedTicks,
            elapsedDays: summary.completedDays,
            snapshot: {
                tick: summary.completedTicks,
                population: 0,
                environment: {
                    nutrients: 1000
                },
                physiology: {
                    meanDamage: null
                }
            }
        }
    ];
}

function createEvidence(seed = 1) {
    const comparison = createComparison(seed);

    return {
        comparison,
        control: {
            summary: comparison.control,
            observations: createObservations(comparison.control)
        },
        experimental: {
            summary: comparison.experimental,
            observations: createObservations(
                comparison.experimental
            )
        }
    };
}

test("nested scalar fields are flattened correctly", () => {
    const result = flattenRecord({
        population: 17,
        environment: {
            nutrients: 3840.77,
            toxic: false
        },
        physiology: {
            meanDamage: null
        }
    });

    assert.deepEqual(result, {
        population: 17,
        "environment.nutrients": 3840.77,
        "environment.toxic": false,
        "physiology.meanDamage": null
    });
});

test("paired summaries produce comparison and run tables", () => {
    const data = parseResearchData([
        createComparison(1),
        createComparison(2)
    ]);

    assert.equal(data.type, "paired-summary");
    assert.equal(data.tables.length, 3);

    const comparisons = data.tables.find(
        table => table.id === "comparisons"
    );

    const runs = data.tables.find(
        table => table.id === "runs"
    );

    assert.equal(comparisons.rows.length, 2);
    assert.equal(runs.rows.length, 4);

    assert.equal(
        comparisons.rows[0].survivalDifferenceDays,
        1
    );

    assert.equal(
        runs.rows[1]["foodFormation.aggregationSuccesses"],
        12
    );
});

test("the parser accepts JSON text", () => {
    const input = JSON.stringify([
        createComparison()
    ]);

    const data = parseResearchData(input);

    assert.equal(data.type, "paired-summary");
});

test("paired evidence produces historical observation rows", () => {
    const data = parseResearchData(createEvidence());

    assert.equal(data.type, "paired-seed");

    const table = data.tables.find(
        table => table.id === "observations"
    );

    assert.equal(table.rows.length, 4);

    assert.equal(table.rows[0].group, "control");
    assert.equal(table.rows[2].group, "experimental");

    assert.equal(
        table.rows[0]["snapshot.environment.nutrients"],
        9500
    );
});

test("column discovery distinguishes numerical and categorical fields", () => {
    const data = parseResearchData(createEvidence());

    const table = data.tables.find(
        table => table.id === "observations"
    );

    assert.equal(
        table.columns.find(
            column => column.field === "elapsedDays"
        ).type,
        "number"
    );

    assert.equal(
        table.columns.find(
            column => column.field === "group"
        ).type,
        "string"
    );
});

test("missing numerical observations remain null", () => {
    const data = parseResearchData(createEvidence());

    const table = data.tables.find(
        table => table.id === "observations"
    );

    assert.equal(
        table.rows[1]["snapshot.physiology.meanDamage"],
        null
    );
});

test("duplicate experimental seeds are rejected", () => {
    assert.throws(
        () => parseResearchData([
            createComparison(1),
            createComparison(1)
        ]),
        /Duplicate experimental seed/
    );
});

test("incorrect survival differences are rejected", () => {
    const comparison = createComparison();

    comparison.survivalDifferenceDays = 50;

    assert.throws(
        () => parseResearchData([comparison]),
        /Invalid survival difference/
    );
});

test("out-of-order historical observations are rejected", () => {
    const evidence = createEvidence();

    evidence.control.observations.reverse();

    assert.throws(
        () => parseResearchData(evidence),
        /Invalid observation sequence/
    );
});

test("unsupported dataset structures are rejected", () => {
    assert.throws(
        () => parseResearchData({
            arbitrary: "data"
        }),
        /Unrecognised Microbial research dataset/
    );
});