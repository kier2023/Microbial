import test from "node:test";
import assert from "node:assert/strict";

import { buildSurvivalRows } from "../../experiments/tools/research-visualiser/SurvivalData.js";

function run(completedDays, extinct = true, group = "control") {
    return {
        completedDays,
        extinct,
        group
    };
}

test("fully observed survival curves reach zero", () => {
    const rows = buildSurvivalRows([
        run(2),
        run(4),
        run(4)
    ]);

    assert.equal(rows.length, 3);

    assert.equal(rows[0].survivalPercent, 100);

    assert.ok(
        Math.abs(rows[1].survivalPercent - 200 / 3) < 1e-9
    );

    assert.equal(rows[2].survivalPercent, 0);
    assert.equal(rows[2].extinctions, 2);
});

test("censored observations reduce risk without reducing survival", () => {
    const rows = buildSurvivalRows([
        run(2, true),
        run(2, false),
        run(3, true),
        run(4, false)
    ]);

    assert.deepEqual(
        rows.map(row => row.survivalPercent),
        [100, 75, 37.5, 37.5]
    );

    assert.equal(rows[1].atRisk, 4);
    assert.equal(rows[1].censored, 1);
    assert.equal(rows[2].atRisk, 2);
    assert.equal(rows[3].censored, 1);
});

test("experimental groups maintain independent risk sets", () => {
    const rows = buildSurvivalRows([
        run(10, true, "control"),
        run(20, true, "control"),
        run(30, true, "experimental"),
        run(40, true, "experimental")
    ]);

    const control = rows.filter(
        row => row.group === "control"
    );

    const experimental = rows.filter(
        row => row.group === "experimental"
    );

    assert.deepEqual(
        control.map(row => row.survivalPercent),
        [100, 50, 0]
    );

    assert.deepEqual(
        experimental.map(row => row.survivalPercent),
        [100, 50, 0]
    );

    assert.equal(control.at(-1).elapsedDays, 20);
    assert.equal(experimental.at(-1).elapsedDays, 40);
});

test("duration-limited experiments are not treated as extinctions", () => {
    const rows = buildSurvivalRows([
        run(1000, false),
        run(1000, false)
    ]);

    assert.equal(rows.at(-1).survivalPercent, 100);
    assert.equal(rows.at(-1).extinctions, 0);
    assert.equal(rows.at(-1).censored, 2);
});

test("zero-duration events do not duplicate the origin", () => {
    const rows = buildSurvivalRows([
        run(0, true),
        run(10, true)
    ]);

    assert.equal(rows[0].elapsedDays, 0);
    assert.equal(rows[0].survivalPercent, 50);

    assert.equal(rows[1].elapsedDays, 10);
    assert.equal(rows[1].survivalPercent, 0);
});

test("invalid survival observations are rejected", () => {
    assert.throws(
        () => buildSurvivalRows([run(-1)]),
        /Invalid survival observation/
    );

    assert.throws(
        () => buildSurvivalRows([run(10, null)]),
        /Invalid survival observation/
    );
});