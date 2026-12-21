import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { COMPOUND_IDS } from "../../src/chemistry/Compounds.js";

test("chemical inventories initialise with empty compound stocks", () => {
    const inventory = new ChemicalInventory();

    for (const compoundId of COMPOUND_IDS) {
        assert.equal(inventory.get(compoundId), 0);
    }
});

test("chemical inventories accept initial compound quantities", () => {
    const inventory = new ChemicalInventory({
        glucose: 10,
        water: 25.5
    });

    assert.equal(inventory.get("glucose"), 10);
    assert.equal(inventory.get("water"), 25.5);
    assert.equal(inventory.get("oxygen"), 0);
});

test("chemical inventories support fractional quantities", () => {
    const inventory = new ChemicalInventory();

    inventory.add("glucose", 2.5);
    inventory.remove("glucose", 0.75);

    assert.equal(inventory.get("glucose"), 1.75);
});

test("chemical inventories reject unknown compounds", () => {
    const inventory = new ChemicalInventory();

    assert.throws(() => inventory.get("unknown"), RangeError);
    assert.throws(() => inventory.add("unknown", 1), RangeError);
    assert.throws(() => inventory.remove("unknown", 1), RangeError);
});

test("chemical inventories reject invalid quantities", () => {
    const inventory = new ChemicalInventory();

    for (const quantity of [-1, Infinity, NaN, "10"]) {
        assert.throws(() => inventory.add("glucose", quantity), RangeError);
        assert.throws(() => inventory.remove("glucose", quantity), RangeError);
    }

    assert.equal(inventory.get("glucose"), 0);
});

test("chemical inventories prevent excessive withdrawal", () => {
    const inventory = new ChemicalInventory({
        glucose: 5
    });

    assert.throws(() => inventory.remove("glucose", 6), RangeError);

    assert.equal(inventory.get("glucose"), 5);
});

test("chemical inventories reject numerical overflow", () => {
    const inventory = new ChemicalInventory({
        glucose: Number.MAX_VALUE
    });

    assert.throws(
        () => inventory.add("glucose", Number.MAX_VALUE),
        RangeError
    );

    assert.equal(inventory.get("glucose"), Number.MAX_VALUE);
});

test("chemical inventory snapshots are immutable and independent", () => {
    const inventory = new ChemicalInventory({
        glucose: 5
    });

    const snapshot = inventory.snapshot();

    inventory.add("glucose", 5);

    assert.ok(Object.isFrozen(snapshot));
    assert.equal(snapshot.glucose, 5);
    assert.equal(inventory.get("glucose"), 10);
});

test("chemical transfers conserve compound quantities", () => {
    const source = new ChemicalInventory({
        glucose: 10
    });

    const target = new ChemicalInventory({
        glucose: 2
    });

    source.transferTo(target, "glucose", 4.5);

    assert.equal(source.get("glucose"), 5.5);
    assert.equal(target.get("glucose"), 6.5);

    assert.equal(
        source.get("glucose") + target.get("glucose"),
        12
    );
});

test("insufficient chemical transfers leave inventories unchanged", () => {
    const source = new ChemicalInventory({
        glucose: 5
    });

    const target = new ChemicalInventory();

    assert.throws(
        () => source.transferTo(target, "glucose", 6),
        RangeError
    );

    assert.equal(source.get("glucose"), 5);
    assert.equal(target.get("glucose"), 0);
});

test("overflowing chemical transfers leave inventories unchanged", () => {
    const source = new ChemicalInventory({
        glucose: Number.MAX_VALUE
    });

    const target = new ChemicalInventory({
        glucose: Number.MAX_VALUE
    });

    assert.throws(
        () => source.transferTo(target, "glucose", Number.MAX_VALUE),
        RangeError
    );

    assert.equal(source.get("glucose"), Number.MAX_VALUE);
    assert.equal(target.get("glucose"), Number.MAX_VALUE);
});

test("chemical inventories reject invalid transfer targets", () => {
    const inventory = new ChemicalInventory({
        glucose: 5
    });

    assert.throws(
        () => inventory.transferTo({}, "glucose", 1),
        TypeError
    );

    assert.throws(
        () => inventory.transferTo(inventory, "glucose", 1),
        RangeError
    );

    assert.equal(inventory.get("glucose"), 5);
});

test("chemical transfers reject quantities lost to numerical precision", () => {
    const source = new ChemicalInventory({
        glucose: 10
    });

    const target = new ChemicalInventory({
        glucose: Number.MAX_VALUE
    });

    assert.throws(
        () => source.transferTo(target, "glucose", 1),
        RangeError
    );

    assert.equal(source.get("glucose"), 10);
    assert.equal(target.get("glucose"), Number.MAX_VALUE);
});

test("empty inventories contain no elemental matter", () => {
    const inventory = new ChemicalInventory();

    assert.deepEqual(inventory.elementalTotals(), {
        C: 0,
        H: 0,
        O: 0,
        N: 0
    });
});

test("elemental accounting combines chemically distinct compounds", () => {
    const inventory = new ChemicalInventory({
        glucose: 2,
        ammonia: 3,
        water: 4
    });

    assert.deepEqual(inventory.elementalTotals(), {
        C: 12,
        H: 41,
        O: 16,
        N: 3
    });
});

test("elemental accounting supports empirical biomass composition", () => {
    const inventory = new ChemicalInventory({
        biomass: 2
    });

    assert.deepEqual(inventory.elementalTotals(), {
        C: 2,
        H: 3.6,
        O: 1,
        N: 0.4
    });
});

test("chemical transfers conserve individual elemental quantities", () => {
    const source = new ChemicalInventory({
        glucose: 10
    });

    const target = new ChemicalInventory();

    const before = source.elementalTotals();

    source.transferTo(target, "glucose", 4.5);

    const sourceTotals = source.elementalTotals();
    const targetTotals = target.elementalTotals();

    for (const element of Object.keys(before)) {
        assert.equal(
            sourceTotals[element] + targetTotals[element],
            before[element]
        );
    }
});

test("elemental totals are immutable independent snapshots", () => {
    const inventory = new ChemicalInventory({
        glucose: 1
    });

    const totals = inventory.elementalTotals();

    inventory.add("glucose", 1);

    assert.ok(Object.isFrozen(totals));
    assert.equal(totals.C, 6);
    assert.equal(inventory.elementalTotals().C, 12);
});

test("elemental accounting rejects numerical overflow", () => {
    const inventory = new ChemicalInventory({
        glucose: Number.MAX_VALUE
    });

    assert.throws(
        () => inventory.elementalTotals(),
        RangeError
    );
});

test("zero-quantity transfers leave inventories unchanged", () => {
    const source = new ChemicalInventory({
        glucose: 10
    });

    const target = new ChemicalInventory();

    source.transferTo(target, "glucose", 0);

    assert.equal(source.get("glucose"), 10);
    assert.equal(target.get("glucose"), 0);
});

test("compound batches can be transferred atomically", () => {
    const source = new ChemicalInventory({
        glucose: 10,
        oxygen: 20,
        ammonia: 5
    });

    const target = new ChemicalInventory();

    source.transferManyTo(target, {
        glucose: 4,
        oxygen: 12,
        ammonia: 2
    });

    assert.equal(source.get("glucose"), 6);
    assert.equal(source.get("oxygen"), 8);
    assert.equal(source.get("ammonia"), 3);

    assert.equal(target.get("glucose"), 4);
    assert.equal(target.get("oxygen"), 12);
    assert.equal(target.get("ammonia"), 2);
});

test("insufficient compound batches leave both inventories unchanged", () => {
    const source = new ChemicalInventory({
        glucose: 10,
        oxygen: 2
    });

    const target = new ChemicalInventory();

    const sourceBefore = source.snapshot();
    const targetBefore = target.snapshot();

    assert.throws(() => {
        source.transferManyTo(target, {
            glucose: 5,
            oxygen: 10
        });
    }, RangeError);

    assert.deepEqual(source.snapshot(), sourceBefore);
    assert.deepEqual(target.snapshot(), targetBefore);
});

test("numerically invalid compound batches leave both inventories unchanged", () => {
    const source = new ChemicalInventory({
        glucose: 10,
        oxygen: 5
    });

    const target = new ChemicalInventory({
        oxygen: Number.MAX_VALUE
    });

    const sourceBefore = source.snapshot();
    const targetBefore = target.snapshot();

    assert.throws(() => {
        source.transferManyTo(target, {
            glucose: 5,
            oxygen: 1
        });
    }, RangeError);

    assert.deepEqual(source.snapshot(), sourceBefore);
    assert.deepEqual(target.snapshot(), targetBefore);
});