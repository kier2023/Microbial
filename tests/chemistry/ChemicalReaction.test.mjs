import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalReaction } from "../../src/chemistry/ChemicalReaction.js";
import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { NumericalPrecisionError } from "../../src/chemistry/NumericalPrecisionError.js";

function respiration() {
    return {
        id: "aerobicRespiration",
        reactants: {
            glucose: 1,
            oxygen: 6
        },
        products: {
            carbonDioxide: 6,
            water: 6
        }
    };
}

test("balanced chemical reactions are accepted", () => {
    const reaction = new ChemicalReaction(respiration());

    assert.equal(reaction.id, "aerobicRespiration");
    assert.equal(reaction.reactants.oxygen, 6);
    assert.equal(reaction.products.water, 6);
});

test("unbalanced chemical reactions are rejected", () => {
    const definition = respiration();

    definition.products.carbonDioxide = 5;

    assert.throws(
        () => new ChemicalReaction(definition),
        /does not conserve C/
    );
});

test("reactions cannot spontaneously create elemental matter", () => {
    const definition = respiration();

    definition.products.ammonia = 1;

    assert.throws(
        () => new ChemicalReaction(definition),
        RangeError
    );
});

test("chemical reactions reject unknown compounds", () => {
    const definition = respiration();

    definition.reactants.unknown = 1;

    assert.throws(
        () => new ChemicalReaction(definition),
        RangeError
    );
});

test("chemical reactions reject invalid coefficients", () => {
    for (const coefficient of [0, -1, Infinity, NaN, "6"]) {
        const definition = respiration();

        definition.reactants.oxygen = coefficient;

        assert.throws(
            () => new ChemicalReaction(definition),
            RangeError
        );
    }
});

test("chemical reactions require reactants and products", () => {
    const definition = respiration();

    definition.products = {};

    assert.throws(
        () => new ChemicalReaction(definition),
        RangeError
    );
});

test("chemical reactions must transform matter", () => {
    assert.throws(
        () => new ChemicalReaction({
            id: "noTransformation",
            reactants: {
                glucose: 1
            },
            products: {
                glucose: 1
            }
        }),
        RangeError
    );
});

test("validated chemical reactions are immutable", () => {
    const definition = respiration();
    const reaction = new ChemicalReaction(definition);

    definition.reactants.oxygen = 10;

    assert.ok(Object.isFrozen(reaction));
    assert.ok(Object.isFrozen(reaction.reactants));
    assert.ok(Object.isFrozen(reaction.products));

    assert.equal(reaction.reactants.oxygen, 6);
});

test("chemical reactions support fractional coefficients", () => {
    const reaction = new ChemicalReaction({
        id: "scaledRespiration",
        reactants: {
            glucose: 0.5,
            oxygen: 3
        },
        products: {
            carbonDioxide: 3,
            water: 3
        }
    });

    assert.equal(reaction.reactants.glucose, 0.5);
});

test("chemical reactions transform compounds while conserving elements", () => {
    const reaction = new ChemicalReaction(respiration());

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    const before = inventory.elementalTotals();

    reaction.applyMatter(inventory);

    assert.equal(inventory.get("glucose"), 0);
    assert.equal(inventory.get("oxygen"), 0);
    assert.equal(inventory.get("carbonDioxide"), 6);
    assert.equal(inventory.get("water"), 6);

    assert.deepEqual(inventory.elementalTotals(), before);
});

test("chemical reactions support fractional reaction extents", () => {
    const reaction = new ChemicalReaction(respiration());

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    const before = inventory.elementalTotals();

    reaction.applyMatter(inventory, 0.5);

    assert.equal(inventory.get("glucose"), 0.5);
    assert.equal(inventory.get("oxygen"), 3);
    assert.equal(inventory.get("carbonDioxide"), 3);
    assert.equal(inventory.get("water"), 3);

    assert.deepEqual(inventory.elementalTotals(), before);
});

test("insufficient reactants prevent chemical transformations", () => {
    const reaction = new ChemicalReaction(respiration());

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 5
    });

    const before = inventory.snapshot();

    assert.throws(
        () => reaction.applyMatter(inventory),
        RangeError
    );

    assert.deepEqual(inventory.snapshot(), before);
});

test("failed product formation leaves all compounds unchanged", () => {
    const reaction = new ChemicalReaction(respiration());

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6,
        water: Number.MAX_VALUE
    });

    const before = inventory.snapshot();

    assert.throws(
        () => reaction.applyMatter(inventory),
        RangeError
    );

    assert.deepEqual(inventory.snapshot(), before);
});

test("chemical reactions reject invalid reaction extents", () => {
    const reaction = new ChemicalReaction(respiration());

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    const before = inventory.snapshot();

    for (const extent of [0, -1, Infinity, NaN, "1"]) {
        assert.throws(
            () => reaction.applyMatter(inventory, extent),
            RangeError
        );
    }

    assert.deepEqual(inventory.snapshot(), before);
});
test("reaction matter changes reject inaccurate positive product increments even without energy accounting", () => {
    const reaction = new ChemicalReaction(respiration());
    const extent = 1e-15;
    const inventory = new ChemicalInventory({ glucose: extent, oxygen: 6 * extent, water: 4 });
    const before = inventory.snapshot();

    assert.throws(
        () => reaction.applyMatter(inventory, extent),
        error => error instanceof NumericalPrecisionError && /water/.test(error.message)
    );
    assert.deepEqual(inventory.snapshot(), before);
});
