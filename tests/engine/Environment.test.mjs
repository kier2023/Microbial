import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { diffuseGrid } from "../../src/engine/Diffusion.js";
import { Environment } from "../../src/engine/Environment.js";
import { CultureMedium } from "../../src/engine/CultureMedium.js";

const TOLERANCE = 1e-9;

function assertApproximatelyEqual(actual, expected) {
    assert.ok(
        Math.abs(actual - expected) <= TOLERANCE,
        `Expected ${expected}, received ${actual}`
    );
}

function sum(values) {
    return values.reduce((total, value) => total + value, 0);
}

function readGrid(environment, readCell) {
    const values = [];

    for (let row = 0; row < environment.rows; row++) {
        for (let column = 0; column < environment.columns; column++) {
            const x = column * environment.cellSize;
            const y = row * environment.cellSize;

            values.push(readCell(x, y));
        }
    }

    return values;
}

test("diffusion transfers substrate to orthogonal neighbours", () => {
    const source = new Float64Array(9);
    const target = new Float64Array(9);

    source[4] = 100;

    diffuseGrid(source, target, 3, 3, 0.1);

    assert.deepEqual(Array.from(target), [
        0, 10, 0,
        10, 60, 10,
        0, 10, 0
    ]);

    assertApproximatelyEqual(sum(target), 100);
    assert.equal(source[4], 100);
});

test("diffusion conserves substrate at environmental boundaries", () => {
    const source = new Float64Array(9);
    const target = new Float64Array(9);

    source[0] = 100;

    diffuseGrid(source, target, 3, 3, 0.1);

    assert.deepEqual(Array.from(target), [
        80, 10, 0,
        10, 0, 0,
        0, 0, 0
    ]);

    assertApproximatelyEqual(sum(target), 100);
});

test("uniform environmental concentrations remain stable", () => {
    const source = new Float64Array(9).fill(10);
    const target = new Float64Array(9);

    diffuseGrid(source, target, 3, 3, 0.12);

    for (const value of target) {
        assertApproximatelyEqual(value, 10);
    }

    assertApproximatelyEqual(sum(target), 90);
});

test("nutrient withdrawal and recovery preserve local accounting", () => {
    const environment = new Environment(40, 40);
    const culture = new CultureMedium(environment);

    const initialTotal = culture.nutrients;
    const initialLocal = culture.getNutrientsAt(0, 0);

    assert.equal(culture.release(0, 0, 100), true);

    assertApproximatelyEqual(
        culture.getNutrientsAt(0, 0),
        initialLocal - 100
    );

    assertApproximatelyEqual(
        culture.nutrients,
        initialTotal - 100
    );

    assert.equal(
        culture.release(0, 0, initialLocal),
        false
    );

    assertApproximatelyEqual(
        culture.nutrients,
        initialTotal - 100
    );

    culture.recover(0, 0, 100);

    assertApproximatelyEqual(
        culture.getNutrientsAt(0, 0),
        initialLocal
    );

    assertApproximatelyEqual(
        culture.nutrients,
        initialTotal
    );
});

test("nutrient diffusion preserves independently measured substrate", () => {
    const environment = new Environment(60, 60);
    const culture = new CultureMedium(environment);

    culture.release(0, 0, 100);

    const expected = CONFIG.culture.initialNutrients - 100;

    for (let i = 0; i < 100; i++) {
        culture.diffuse();

        const values = readGrid(
            environment,
            (x, y) => culture.getNutrientsAt(x, y)
        );

        assert.ok(values.every(value => value >= 0));

        assertApproximatelyEqual(sum(values), expected);
        assertApproximatelyEqual(culture.nutrients, expected);
    }
});

test("waste and toxin diffusion conserve their respective substrate stocks", () => {
    const environment = new Environment(60, 60);

    environment.depositWaste(0, 0, 100);
    environment.depositToxins(20, 20, 50);

    for (let i = 0; i < 100; i++) {
        environment.diffuse();

        const waste = readGrid(
            environment,
            (x, y) => environment.getWasteAt(x, y)
        );

        const toxins = readGrid(
            environment,
            (x, y) => environment.getToxinsAt(x, y)
        );

        assert.ok(waste.every(value => value >= 0));
        assert.ok(toxins.every(value => value >= 0));

        assertApproximatelyEqual(sum(waste), 100);
        assertApproximatelyEqual(sum(toxins), 50);

        assertApproximatelyEqual(environment.totalWaste, 100);
        assertApproximatelyEqual(environment.totalToxins, 50);
    }
});

test("toxin degradation transfers substrate into ordinary waste", () => {
    const environment = new Environment(60, 60);

    environment.depositToxins(20, 20, 100);

    const halfLife = CONFIG.environment.toxinHalfLifeDays * CONFIG.world.ticksPerDay;

    const firstDegradation = environment.degradeToxins(halfLife);

    assertApproximatelyEqual(firstDegradation, 50);
    assertApproximatelyEqual(environment.totalToxins, 50);
    assertApproximatelyEqual(environment.totalWaste, 50);

    const secondDegradation = environment.degradeToxins(halfLife);

    assertApproximatelyEqual(secondDegradation, 25);
    assertApproximatelyEqual(environment.totalToxins, 25);
    assertApproximatelyEqual(environment.totalWaste, 75);

    assertApproximatelyEqual(
        environment.getToxinsAt(20, 20),
        25
    );

    assertApproximatelyEqual(
        environment.getWasteAt(20, 20),
        75
    );

    assertApproximatelyEqual(
        environment.totalToxins + environment.totalWaste,
        100
    );
});