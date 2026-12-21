import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalEnergyModel } from "../../src/chemistry/ChemicalEnergyModel.js";
import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { ChemicalReaction } from "../../src/chemistry/ChemicalReaction.js";

function testEnergyValues() {
    return {
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    };
}

test("chemical energy models require explicit values for every compound", () => {
    const values = testEnergyValues();

    delete values.glucose;

    assert.throws(
        () => new ChemicalEnergyModel(values),
        RangeError
    );
});

test("chemical energy models reject unknown compounds", () => {
    const values = testEnergyValues();

    values.unknown = 10;

    assert.throws(
        () => new ChemicalEnergyModel(values),
        RangeError
    );
});

test("chemical energy models reject invalid energy values", () => {
    for (const value of [-1, Infinity, NaN, "100"]) {
        const values = testEnergyValues();

        values.glucose = value;

        assert.throws(
            () => new ChemicalEnergyModel(values),
            RangeError
        );
    }
});

test("chemical energy parameters are independent of their source definition", () => {
    const values = testEnergyValues();
    const model = new ChemicalEnergyModel(values);

    values.glucose = 500;

    assert.equal(model.get("glucose"), 100);
});

test("chemical inventories retain energy independently of elemental composition", () => {
    const model = new ChemicalEnergyModel(testEnergyValues());

    const inventory = new ChemicalInventory({
        glucose: 2,
        lacticAcid: 1,
        water: 10
    });

    assert.equal(model.inventoryEnergy(inventory), 245);
});

test("chemical reactions can release recoverable energy", () => {
    const model = new ChemicalEnergyModel(testEnergyValues());

    const reaction = new ChemicalReaction({
        id: "respiration",
        reactants: {
            glucose: 1,
            oxygen: 6
        },
        products: {
            carbonDioxide: 6,
            water: 6
        }
    });

    assert.equal(model.reactionEnergy(reaction), 100);
});

test("chemical byproducts can retain recoverable energy", () => {
    const model = new ChemicalEnergyModel(testEnergyValues());

    const reaction = new ChemicalReaction({
        id: "fermentation",
        reactants: {
            glucose: 1
        },
        products: {
            lacticAcid: 2
        }
    });

    assert.equal(model.reactionEnergy(reaction), 10);
});

test("reverse chemical transformations require an energy input", () => {
    const model = new ChemicalEnergyModel(testEnergyValues());

    const reaction = new ChemicalReaction({
        id: "reverseRespiration",
        reactants: {
            carbonDioxide: 6,
            water: 6
        },
        products: {
            glucose: 1,
            oxygen: 6
        }
    });

    assert.equal(model.reactionEnergy(reaction), -100);
});

test("chemical energy accounting rejects numerical overflow", () => {
    const model = new ChemicalEnergyModel(testEnergyValues());

    const inventory = new ChemicalInventory({
        glucose: Number.MAX_VALUE
    });

    assert.throws(
        () => model.inventoryEnergy(inventory),
        RangeError
    );
});