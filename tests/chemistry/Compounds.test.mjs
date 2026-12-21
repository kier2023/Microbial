import { test } from "node:test";
import assert from "node:assert/strict";

import { ELEMENTS } from "../../src/chemistry/Elements.js";
import { COMPOUNDS, COMPOUND_IDS } from "../../src/chemistry/Compounds.js";

test("compound registry defines the initial chemical compounds", () => {
    assert.deepEqual(COMPOUND_IDS, [
        "glucose",
        "oxygen",
        "water",
        "carbonDioxide",
        "ammonia",
        "lacticAcid",
        "aceticAcid",
        "biomass"
    ]);
});

test("compounds contain only registered chemical elements", () => {
    for (const compound of Object.values(COMPOUNDS)) {
        for (const element of Object.keys(compound.composition)) {
            assert.ok(
                Object.hasOwn(ELEMENTS, element),
                `${compound.name} contains an unknown element: ${element}`
            );
        }
    }
});

test("compound compositions contain positive finite coefficients", () => {
    for (const compound of Object.values(COMPOUNDS)) {
        const coefficients = Object.values(compound.composition);

        assert.ok(coefficients.length > 0);

        for (const coefficient of coefficients) {
            assert.ok(Number.isFinite(coefficient));
            assert.ok(coefficient > 0);
        }
    }
});

test("glucose has the expected elemental composition", () => {
    assert.deepEqual(COMPOUNDS.glucose.composition, {
        C: 6,
        H: 12,
        O: 6
    });
});

test("biomass preserves fractional elemental coefficients", () => {
    assert.deepEqual(COMPOUNDS.biomass.composition, {
        C: 1,
        H: 1.8,
        O: 0.5,
        N: 0.2
    });
});

test("compound registry is immutable", () => {
    assert.ok(Object.isFrozen(COMPOUNDS));
    assert.ok(Object.isFrozen(COMPOUND_IDS));

    for (const compound of Object.values(COMPOUNDS)) {
        assert.ok(Object.isFrozen(compound));
        assert.ok(Object.isFrozen(compound.composition));
    }
});