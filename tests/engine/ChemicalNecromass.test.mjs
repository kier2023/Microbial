import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { ChemicalNecromass } from "../../src/engine/ChemicalNecromass.js";

function createNecromass(inventory) {
    return new ChemicalNecromass({
        inventory,
        x: 10,
        y: 10,
        deathTick: 100,
        duration: 100
    });
}

test("chemical necromass acquires matter without duplication", () => {
    const source = new ChemicalInventory({
        biomass: 10,
        glucose: 4
    });

    const before = source.elementalTotals();
    const remains = createNecromass(source);

    assert.equal(source.get("biomass"), 0);
    assert.equal(source.get("glucose"), 0);
    assert.equal(remains.inventory.get("biomass"), 10);
    assert.equal(remains.inventory.get("glucose"), 4);

    assert.deepEqual(remains.inventory.elementalTotals(), before);
    assert.equal(remains.decomposed, false);
});

test("chemical decomposition gradually releases existing compounds", () => {
    const remains = createNecromass(new ChemicalInventory({
        biomass: 10,
        glucose: 4
    }));

    const target = new ChemicalInventory();

    remains.decompose(target, 150);

    assert.equal(remains.decompositionProgress, 0.5);
    assert.equal(target.get("biomass"), 5);
    assert.equal(target.get("glucose"), 2);
    assert.equal(remains.inventory.get("biomass"), 5);
    assert.equal(remains.inventory.get("glucose"), 2);

    remains.decompose(target, 175);

    assert.equal(remains.decompositionProgress, 0.75);
    assert.equal(target.get("biomass"), 7.5);
    assert.equal(target.get("glucose"), 3);
});

test("complete chemical decomposition releases all remaining matter", () => {
    const remains = createNecromass(new ChemicalInventory({
        biomass: 10,
        glucose: 4,
        ammonia: 2
    }));

    const before = remains.inventory.elementalTotals();
    const target = new ChemicalInventory();

    remains.decompose(target, 150);
    remains.decompose(target, 200);

    assert.equal(remains.decomposed, true);

    assert.deepEqual(
        remains.inventory.snapshot(),
        new ChemicalInventory().snapshot()
    );

    assert.deepEqual(target.elementalTotals(), before);
});

test("chemical necromass cannot release the same matter twice", () => {
    const remains = createNecromass(new ChemicalInventory({
        biomass: 10
    }));

    const target = new ChemicalInventory();

    remains.decompose(target, 150);

    assert.equal(remains.decompose(target, 150), null);
    assert.equal(target.get("biomass"), 5);

    remains.decompose(target, 200);

    assert.equal(remains.decompose(target, 201), null);
    assert.equal(target.get("biomass"), 10);
});

test("chemical decomposition preserves individual compound identities", () => {
    const source = new ChemicalInventory({
        biomass: 10,
        glucose: 4,
        aceticAcid: 3,
        water: 6
    });

    const before = source.snapshot();

    const remains = createNecromass(source);
    const target = new ChemicalInventory();

    remains.decompose(target, 200);

    assert.deepEqual(target.snapshot(), before);
});

test("failed chemical decomposition does not advance progress", () => {
    const remains = createNecromass(new ChemicalInventory({
        biomass: 10
    }));

    const target = new ChemicalInventory({
        biomass: Number.MAX_VALUE
    });

    const before = remains.inventory.snapshot();

    assert.throws(
        () => remains.decompose(target, 150),
        RangeError
    );

    assert.equal(remains.decompositionProgress, 0);
    assert.deepEqual(remains.inventory.snapshot(), before);
    assert.equal(target.get("biomass"), Number.MAX_VALUE);
});