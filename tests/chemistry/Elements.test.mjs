import { test } from "node:test";
import assert from "node:assert/strict";

import { ELEMENTS, ELEMENT_SYMBOLS } from "../../src/chemistry/Elements.js";

test("elemental registry defines the initial chemical elements", () => {
    assert.deepEqual(ELEMENT_SYMBOLS, ["C", "H", "O", "N"]);
    assert.equal(ELEMENTS.C.atomicNumber, 6);
    assert.equal(ELEMENTS.H.atomicNumber, 1);
    assert.equal(ELEMENTS.O.atomicNumber, 8);
    assert.equal(ELEMENTS.N.atomicNumber, 7);
});

test("elemental registry is immutable", () => {
    assert.ok(Object.isFrozen(ELEMENTS));
    assert.ok(Object.isFrozen(ELEMENT_SYMBOLS));

    for (const element of Object.values(ELEMENTS)) {
        assert.ok(Object.isFrozen(element));
    }
});

test("registered elements have unique atomic numbers", () => {
    const atomicNumbers = Object.values(ELEMENTS)
        .map(element => element.atomicNumber);

    assert.equal(
        new Set(atomicNumbers).size,
        atomicNumbers.length
    );
});