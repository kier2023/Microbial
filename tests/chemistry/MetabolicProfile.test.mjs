import { test } from "node:test";
import assert from "node:assert/strict";

import { MetabolicProfile } from "../../src/chemistry/MetabolicProfile.js";
import { ChemicalEnergyModel } from "../../src/chemistry/ChemicalEnergyModel.js";
import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { EnergyBudget } from "../../src/chemistry/EnergyBudget.js";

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

function createProfile(energyModel = createEnergyModel()) {
    return new MetabolicProfile({
        energyModel,
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 0.5
    });
}

test("metabolic profiles acquire usable energy through respiration", () => {
    const profile = createProfile();
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 1,
        oxygen: 6
    });

    profile.respire(inventory, budget);

    assert.equal(budget.usable, 80);
    assert.equal(budget.dissipated, 20);
    assert.equal(inventory.get("glucose"), 0);
});

test("metabolic profiles require usable energy for biosynthesis", () => {
    const profile = createProfile();
    const budget = new EnergyBudget(50);

    const inventory = new ChemicalInventory({
        glucose: 7,
        ammonia: 8
    });

    profile.synthesise(inventory, budget);

    assert.equal(inventory.get("biomass"), 40);
    assert.equal(budget.usable, 30);
    assert.equal(budget.dissipated, 240);
});

test("metabolic profiles reject biosynthesis without usable energy", () => {
    const profile = createProfile();
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 7,
        ammonia: 8
    });

    const before = inventory.snapshot();

    assert.throws(
        () => profile.synthesise(inventory, budget),
        RangeError
    );

    assert.deepEqual(inventory.snapshot(), before);
    assert.equal(budget.usable, 0);
    assert.equal(budget.dissipated, 0);
});

test("metabolic profiles cannot define cost-free biosynthesis", () => {
    assert.throws(() => new MetabolicProfile({
        energyModel: createEnergyModel(),
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 0
    }), RangeError);
});

test("respiration and biosynthesis conserve matter and accounted energy", () => {
    const model = createEnergyModel();
    const profile = createProfile(model);
    const budget = new EnergyBudget();

    const inventory = new ChemicalInventory({
        glucose: 8,
        oxygen: 6,
        ammonia: 8
    });

    const elements = inventory.elementalTotals();
    const initialEnergy = model.inventoryEnergy(inventory);

    profile.respire(inventory, budget);
    profile.synthesise(inventory, budget);

    assert.equal(inventory.get("biomass"), 40);
    assert.equal(budget.usable, 60);
    assert.equal(budget.dissipated, 260);

    assert.deepEqual(inventory.elementalTotals(), elements);

    assert.equal(
        model.inventoryEnergy(inventory) + budget.usable + budget.dissipated,
        initialEnergy
    );
});