import { test } from "node:test";
import assert from "node:assert/strict";

import { EnergyBudget } from "../src/chemistry/EnergyBudget.js";
import { ChemicalInventory } from "../src/chemistry/ChemicalInventory.js";
import { ChemicalReaction } from "../src/chemistry/ChemicalReaction.js";
import { ChemicalEnergyModel } from "../src/chemistry/ChemicalEnergyModel.js";
import { REACTIONS } from "../src/chemistry/REACTIONS.js";

test("energy budgets initialise without dissipated energy", () => {
    const budget = new EnergyBudget(100);

    assert.equal(budget.usable, 100);
    assert.equal(budget.dissipated, 0);
});

test("energy budgets permit empty initial reserves", () => {
    const budget = new EnergyBudget();

    assert.equal(budget.usable, 0);
    assert.equal(budget.dissipated, 0);
});

test("energy expenditure transfers usable energy into dissipation", () => {
    const budget = new EnergyBudget(100);

    budget.spend(25);
    budget.spend(15);

    assert.equal(budget.usable, 60);
    assert.equal(budget.dissipated, 40);

    assert.equal(budget.usable + budget.dissipated, 100);
});

test("usable energy reserves can become completely depleted", () => {
    const budget = new EnergyBudget(10);

    budget.spend(10);

    assert.equal(budget.usable, 0);
    assert.equal(budget.dissipated, 10);
});

test("dissipated energy cannot fund further expenditure", () => {
    const budget = new EnergyBudget(10);

    budget.spend(10);

    assert.throws(() => budget.spend(1), RangeError);

    assert.equal(budget.usable, 0);
    assert.equal(budget.dissipated, 10);
});

test("energy budgets reject invalid energy quantities", () => {
    const budget = new EnergyBudget(100);

    for (const quantity of [-1, Infinity, NaN, "10"]) {
        assert.throws(() => new EnergyBudget(quantity), RangeError);
        assert.throws(() => budget.spend(quantity), RangeError);
    }

    assert.equal(budget.usable, 100);
    assert.equal(budget.dissipated, 0);
});

test("energy expenditure cannot disappear through numerical precision", () => {
    const budget = new EnergyBudget(Number.MAX_VALUE);

    assert.throws(() => budget.spend(1), RangeError);

    assert.equal(budget.usable, Number.MAX_VALUE);
    assert.equal(budget.dissipated, 0);
});

test("energy budget snapshots are immutable and independent", () => {
    const budget = new EnergyBudget(100);
    const snapshot = budget.snapshot();

    budget.spend(25);

    assert.ok(Object.isFrozen(snapshot));
    assert.equal(snapshot.usable, 100);
    assert.equal(snapshot.dissipated, 0);

    assert.equal(budget.usable, 75);
});

function createEnergyModel() {
    return new ChemicalEnergyModel({
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    });
}

function createRespiration() {
    return new ChemicalReaction({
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
}

function createReverseReaction() {
    return new ChemicalReaction({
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
}

function totalEnergy(inventory, budget, model) {
    return model.inventoryEnergy(inventory) + budget.usable + budget.dissipated;
}

test("metabolic reactions conserve total accounted energy", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    const before = totalEnergy(inventory, budget, model);
    const elements = inventory.elementalTotals();

    budget.applyReaction(
        inventory,
        createRespiration(),
        model,
        { efficiency: 0.8 }
    );

    assert.equal(budget.usable, 80);
    assert.equal(budget.dissipated, 20);
    assert.equal(model.inventoryEnergy(inventory), 0);

    assert.equal(totalEnergy(inventory, budget, model), before);
    assert.deepEqual(inventory.elementalTotals(), elements);
});

test("energy-requiring reactions consume usable energy", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget(125);

    const inventory = new ChemicalInventory({
        carbonDioxide: 6,
        water: 6
    });

    const before = totalEnergy(inventory, budget, model);

    budget.applyReaction(
        inventory,
        createReverseReaction(),
        model,
        { efficiency: 0.8 }
    );

    assert.equal(budget.usable, 0);
    assert.equal(budget.dissipated, 25);
    assert.equal(model.inventoryEnergy(inventory), 100);

    assert.equal(totalEnergy(inventory, budget, model), before);
});

test("insufficient usable energy prevents chemical transformations", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget(50);

    const inventory = new ChemicalInventory({
        carbonDioxide: 6,
        water: 6
    });

    const matterBefore = inventory.snapshot();
    const energyBefore = budget.snapshot();

    assert.throws(() => {
        budget.applyReaction(
            inventory,
            createReverseReaction(),
            model,
            { efficiency: 0.8 }
        );
    }, RangeError);

    assert.deepEqual(inventory.snapshot(), matterBefore);
    assert.deepEqual(budget.snapshot(), energyBefore);
});

test("insufficient reactants cannot generate usable energy", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 1
    });

    const matterBefore = inventory.snapshot();

    assert.throws(() => {
        budget.applyReaction(
            inventory,
            createRespiration(),
            model,
            { efficiency: 0.8 }
        );
    }, RangeError);

    assert.equal(budget.usable, 0);
    assert.equal(budget.dissipated, 0);
    assert.deepEqual(inventory.snapshot(), matterBefore);
});

test("chemical energy cannot be recycled without additional expenditure", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    budget.applyReaction(
        inventory,
        createRespiration(),
        model,
        { efficiency: 0.8 }
    );

    assert.throws(() => {
        budget.applyReaction(
            inventory,
            createReverseReaction(),
            model,
            { efficiency: 0.8 }
        );
    }, RangeError);

    assert.equal(budget.usable, 80);
    assert.equal(budget.dissipated, 20);
    assert.equal(inventory.get("glucose"), 0);

    assert.equal(totalEnergy(inventory, budget, model), 100);
});

test("metabolic reactions reject invalid efficiencies", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    for (const efficiency of [0, -0.1, 1, 1.1, NaN, Infinity]) {
        assert.throws(() => {
            budget.applyReaction(
                inventory,
                createRespiration(),
                model,
                { efficiency }
            );
        }, RangeError);
    }

    assert.equal(inventory.get("glucose"), 1);
    assert.equal(budget.usable, 0);
});

test("biomass synthesis consumes usable energy without capturing additional energy", () => {
    for (const extent of [1, 0.5]) {
        const model = createEnergyModel();
        const budget = new EnergyBudget(50);

        const inventory = new ChemicalInventory({
            glucose: 7,
            ammonia: 8
        });

        const before = totalEnergy(inventory, budget, model);
        const elements = inventory.elementalTotals();

        budget.applyReaction(
            inventory,
            REACTIONS.biomassSynthesis,
            model,
            {
                extent,
                efficiency: 0.8,
                processCost: 20,
                captureEnergy: false
            }
        );

        assert.equal(inventory.get("biomass"), 40 * extent);
        assert.equal(budget.usable, 50 - 20 * extent);
        assert.equal(budget.dissipated, 240 * extent);

        assert.equal(totalEnergy(inventory, budget, model), before);
        assert.deepEqual(inventory.elementalTotals(), elements);
    }
});

test("biomass synthesis cannot occur without sufficient process energy", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget(10);

    const inventory = new ChemicalInventory({
        glucose: 7,
        ammonia: 8
    });

    const matterBefore = inventory.snapshot();
    const energyBefore = budget.snapshot();

    assert.throws(() => {
        budget.applyReaction(
            inventory,
            REACTIONS.biomassSynthesis,
            model,
            {
                efficiency: 0.8,
                processCost: 20,
                captureEnergy: false
            }
        );
    }, RangeError);

    assert.deepEqual(inventory.snapshot(), matterBefore);
    assert.deepEqual(budget.snapshot(), energyBefore);
});

test("chemical energy may be dissipated without being captured", () => {
    const model = createEnergyModel();
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    budget.applyReaction(
        inventory,
        createRespiration(),
        model,
        {
            efficiency: 0.8,
            captureEnergy: false
        }
    );

    assert.equal(budget.usable, 0);
    assert.equal(budget.dissipated, 100);
    assert.equal(totalEnergy(inventory, budget, model), 100);
});