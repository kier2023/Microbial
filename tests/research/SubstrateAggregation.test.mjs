import test from "node:test";
import assert from "node:assert/strict";

import { Environment } from "../../src/engine/Environment.js";
import { CultureMedium } from "../../src/engine/CultureMedium.js";
import { planAggregationAt, executeAggregation } from "../../experiments/research/EXP-004/SubstrateAggregation.mjs";

function createEmptyMedium() {
    const environment = new Environment(60, 60);
    const cultureMedium = new CultureMedium(environment);

    for (let row = 0; row < environment.rows; row++) {
        for (let column = 0; column < environment.columns; column++) {
            const x = column * environment.cellSize;
            const y = row * environment.cellSize;

            const amount = cultureMedium.getNutrientsAt(x, y);

            if (amount > 0) {
                cultureMedium.release(x, y, amount);
            }
        }
    }

    return { environment, cultureMedium };
}

test("aggregation can be satisfied by the centre cell", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(20, 20, 1.5);

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    assert.deepEqual(plan.withdrawals, [
        { x: 20, y: 20, amount: 1 }
    ]);
});

test("aggregation combines substrate from neighbouring cells", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(20, 20, 0.5);
    cultureMedium.recover(20, 0, 0.25);
    cultureMedium.recover(40, 20, 0.5);

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    assert.deepEqual(plan.withdrawals, [
        { x: 20, y: 20, amount: 0.5 },
        { x: 20, y: 0, amount: 0.25 },
        { x: 40, y: 20, amount: 0.25 }
    ]);

    const total = plan.withdrawals.reduce(
        (sum, withdrawal) => sum + withdrawal.amount,
        0
    );

    assert.equal(total, 1);
});

test("insufficient local substrate produces no aggregation plan", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(20, 20, 0.25);
    cultureMedium.recover(20, 0, 0.5);

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    assert.equal(plan, null);
});

test("aggregation planning does not modify substrate", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(20, 20, 0.5);
    cultureMedium.recover(20, 0, 0.5);

    const nutrientsBefore = cultureMedium.nutrients;

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    assert.ok(plan);

    assert.equal(cultureMedium.nutrients, nutrientsBefore);
    assert.equal(cultureMedium.getNutrientsAt(20, 20), 0.5);
    assert.equal(cultureMedium.getNutrientsAt(20, 0), 0.5);
});

test("aggregation excludes diagonal neighbours", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(0, 0, 2);

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    assert.equal(plan, null);
});

test("aggregation respects environmental boundaries", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(0, 0, 0.5);
    cultureMedium.recover(20, 0, 0.5);

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        0,
        0,
        1
    );

    assert.deepEqual(plan.withdrawals, [
        { x: 0, y: 0, amount: 0.5 },
        { x: 20, y: 0, amount: 0.5 }
    ]);
});

test("aggregation rejects invalid substrate requirements", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    for (const amount of [0, -1, NaN, Infinity]) {
        assert.throws(
            () => planAggregationAt(
                environment,
                cultureMedium,
                1,
                1,
                amount
            ),
            RangeError
        );
    }
});

test("aggregation rejects invalid cell coordinates", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    for (const [column, row] of [
        [-1, 0],
        [0, -1],
        [3, 0],
        [0, 3],
        [0.5, 1]
    ]) {
        assert.throws(
            () => planAggregationAt(
                environment,
                cultureMedium,
                column,
                row,
                1
            ),
            RangeError
        );
    }
});

test("aggregation executes the planned substrate withdrawals", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(20, 20, 0.5);
    cultureMedium.recover(20, 0, 0.25);
    cultureMedium.recover(40, 20, 0.5);

    const nutrientsBefore = cultureMedium.nutrients;

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    assert.equal(
        executeAggregation(cultureMedium, plan),
        true
    );

    assert.equal(cultureMedium.getNutrientsAt(20, 20), 0);
    assert.equal(cultureMedium.getNutrientsAt(20, 0), 0);
    assert.equal(cultureMedium.getNutrientsAt(40, 20), 0.25);

    assert.ok(
        Math.abs(
            nutrientsBefore - cultureMedium.nutrients - 1
        ) < 1e-9
    );
});

test("aggregation rejects a stale withdrawal plan", () => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(20, 20, 0.5);
    cultureMedium.recover(20, 0, 0.5);

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    cultureMedium.release(20, 0, 0.25);

    const nutrientsBefore = cultureMedium.nutrients;

    assert.equal(
        executeAggregation(cultureMedium, plan),
        false
    );

    assert.equal(cultureMedium.nutrients, nutrientsBefore);
    assert.equal(cultureMedium.getNutrientsAt(20, 20), 0.5);
    assert.equal(cultureMedium.getNutrientsAt(20, 0), 0.25);
});

test("aggregation rejects an absent withdrawal plan", () => {
    const { cultureMedium } = createEmptyMedium();

    const nutrientsBefore = cultureMedium.nutrients;

    assert.equal(
        executeAggregation(cultureMedium, null),
        false
    );

    assert.equal(cultureMedium.nutrients, nutrientsBefore);
});

test("aggregation rolls back an unexpected withdrawal failure", (t) => {
    const { environment, cultureMedium } = createEmptyMedium();

    cultureMedium.recover(20, 20, 0.5);
    cultureMedium.recover(20, 0, 0.5);

    const plan = planAggregationAt(
        environment,
        cultureMedium,
        1,
        1,
        1
    );

    const originalRelease = cultureMedium.release.bind(
        cultureMedium
    );

    let calls = 0;

    t.mock.method(cultureMedium, "release", (x, y, amount) => {
        calls++;

        if (calls === 2) {
            return false;
        }

        return originalRelease(x, y, amount);
    });

    const nutrientsBefore = cultureMedium.nutrients;

    assert.throws(
        () => executeAggregation(cultureMedium, plan),
        /Aggregation withdrawal failed/
    );

    assert.equal(cultureMedium.getNutrientsAt(20, 20), 0.5);
    assert.equal(cultureMedium.getNutrientsAt(20, 0), 0.5);
    assert.equal(cultureMedium.nutrients, nutrientsBefore);
});