import { test } from "node:test";
import assert from "node:assert/strict";

import { REACTIONS, REACTION_IDS } from "../../src/chemistry/Reactions.js";
import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { ChemicalReaction } from "../../src/chemistry/ChemicalReaction.js";

test("metabolic registry defines the initial biological reactions", () => {
    assert.deepEqual(REACTION_IDS, [
        "aerobicRespiration",
        "biomassSynthesis",
        "biomassOxidation"
    ]);

    for (const reaction of Object.values(REACTIONS)) {
        assert.ok(reaction instanceof ChemicalReaction);
    }
});

test("metabolic reaction registry is immutable", () => {
    assert.ok(Object.isFrozen(REACTIONS));
    assert.ok(Object.isFrozen(REACTION_IDS));
});

test("aerobic respiration conserves elemental matter", () => {
    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    const before = inventory.elementalTotals();

    REACTIONS.aerobicRespiration.applyMatter(inventory);

    assert.deepEqual(inventory.elementalTotals(), before);
});

test("biomass synthesis conserves elemental matter", () => {
    const inventory = new ChemicalInventory({
        glucose: 7,
        ammonia: 8
    });

    const before = inventory.elementalTotals();

    REACTIONS.biomassSynthesis.applyMatter(inventory);

    assert.equal(inventory.get("glucose"), 0);
    assert.equal(inventory.get("ammonia"), 0);
    assert.equal(inventory.get("biomass"), 40);
    assert.equal(inventory.get("carbonDioxide"), 2);
    assert.equal(inventory.get("water"), 18);

    assert.deepEqual(inventory.elementalTotals(), before);
});

test("biomass synthesis requires a nitrogen source", () => {
    const inventory = new ChemicalInventory({
        glucose: 7
    });

    const before = inventory.snapshot();

    assert.throws(
        () => REACTIONS.biomassSynthesis.applyMatter(inventory),
        RangeError
    );

    assert.deepEqual(inventory.snapshot(), before);
});