import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalEnvironment } from "../../src/engine/ChemicalEnvironment.js";
import { ChemicalInventory } from "../../src/chemistry/ChemicalInventory.js";
import { EnergyBudget } from "../../src/chemistry/EnergyBudget.js";
import { ChemicalEnergyModel } from "../../src/chemistry/ChemicalEnergyModel.js";

test("chemical environments define a spatial grid", () => {
    const environment = new ChemicalEnvironment(100, 60, 20);

    assert.equal(environment.columns, 5);
    assert.equal(environment.rows, 3);
    assert.equal(environment.cellCount, 15);
});

test("environmental cells initially contain no chemical matter", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    assert.deepEqual(
        environment.inventoryAt(0, 0).snapshot(),
        new ChemicalInventory().snapshot()
    );
});

test("environmental cells contain independent chemical inventories", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    environment.inventoryAt(10, 10).add("glucose", 5);

    assert.equal(environment.inventoryAt(10, 10).get("glucose"), 5);
    assert.equal(environment.inventoryAt(30, 10).get("glucose"), 0);
});

test("positions within the same cell share a chemical inventory", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    assert.strictEqual(
        environment.inventoryAt(1, 1),
        environment.inventoryAt(19, 19)
    );
});

test("chemical environments support partial boundary cells", () => {
    const environment = new ChemicalEnvironment(95, 65, 20);

    assert.equal(environment.columns, 5);
    assert.equal(environment.rows, 4);
    assert.equal(environment.indexAt(95, 65), 19);
});

test("chemical environments reject invalid coordinates", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    for (const [x, y] of [
        [-1, 0],
        [0, -1],
        [101, 0],
        [0, 101],
        [NaN, 0],
        [0, Infinity]
    ]) {
        assert.throws(
            () => environment.inventoryAt(x, y),
            RangeError
        );
    }
});

test("chemical environments reject invalid dimensions", () => {
    for (const dimensions of [
        [0, 100, 20],
        [100, -1, 20],
        [100, 100, 0],
        [Infinity, 100, 20]
    ]) {
        assert.throws(
            () => new ChemicalEnvironment(...dimensions),
            RangeError
        );
    }
});

test("environmental compound totals aggregate independent cells", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    environment.inventoryAt(10, 10).add("glucose", 2);
    environment.inventoryAt(30, 10).add("glucose", 3.5);
    environment.inventoryAt(50, 10).add("oxygen", 4);

    const totals = environment.compoundTotals();

    assert.equal(totals.glucose, 5.5);
    assert.equal(totals.oxygen, 4);
    assert.equal(totals.biomass, 0);
});

test("environmental elemental totals account for chemically distinct compounds", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    environment.inventoryAt(10, 10).add("glucose", 2.5);
    environment.inventoryAt(30, 10).add("water", 3);
    environment.inventoryAt(50, 10).add("oxygen", 4);
    environment.inventoryAt(70, 10).add("ammonia", 2);

    assert.deepEqual(environment.elementalTotals(), {
        C: 15,
        H: 42,
        O: 26,
        N: 2
    });
});

test("environmental transfers conserve compounds and elements", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    const source = environment.inventoryAt(10, 10);
    const target = environment.inventoryAt(30, 10);

    source.add("glucose", 10);
    source.add("ammonia", 5);

    const compoundsBefore = environment.compoundTotals();
    const elementsBefore = environment.elementalTotals();

    source.transferManyTo(target, {
        glucose: 4,
        ammonia: 2
    });

    assert.deepEqual(environment.compoundTotals(), compoundsBefore);
    assert.deepEqual(environment.elementalTotals(), elementsBefore);
});

test("environmental totals are immutable independent snapshots", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    const cell = environment.inventoryAt(10, 10);

    cell.add("glucose", 1);

    const compounds = environment.compoundTotals();
    const elements = environment.elementalTotals();

    cell.add("glucose", 2);

    assert.ok(Object.isFrozen(compounds));
    assert.ok(Object.isFrozen(elements));

    assert.equal(compounds.glucose, 1);
    assert.equal(elements.C, 6);

    assert.equal(environment.compoundTotals().glucose, 3);
    assert.equal(environment.elementalTotals().C, 18);
});

test("environmental compound accounting rejects numerical overflow", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    environment.inventoryAt(10, 10).add("glucose", Number.MAX_VALUE);
    environment.inventoryAt(30, 10).add("glucose", Number.MAX_VALUE);

    assert.throws(() => environment.compoundTotals(), RangeError);
});

test("chemical compounds diffuse to orthogonal neighbours", () => {
    const environment = new ChemicalEnvironment(60, 60, 20);

    environment.inventoryAt(30, 30).add("glucose", 8);

    environment.diffuseCompound("glucose", 0.25);

    assert.equal(environment.inventoryAt(30, 30).get("glucose"), 0);

    for (const [x, y] of [
        [10, 30],
        [50, 30],
        [30, 10],
        [30, 50]
    ]) {
        assert.equal(
            environment.inventoryAt(x, y).get("glucose"),
            2
        );
    }

    assert.equal(environment.inventoryAt(10, 10).get("glucose"), 0);
});

test("chemical diffusion conserves compounds at environmental boundaries", () => {
    const environment = new ChemicalEnvironment(60, 60, 20);

    environment.inventoryAt(10, 10).add("glucose", 8);

    environment.diffuseCompound("glucose", 0.25);

    assert.equal(environment.inventoryAt(10, 10).get("glucose"), 4);
    assert.equal(environment.inventoryAt(30, 10).get("glucose"), 2);
    assert.equal(environment.inventoryAt(10, 30).get("glucose"), 2);

    assert.equal(environment.compoundTotals().glucose, 8);
});

test("chemical compounds diffuse independently", () => {
    const environment = new ChemicalEnvironment(60, 60, 20);

    const cell = environment.inventoryAt(30, 30);

    cell.add("glucose", 8);
    cell.add("oxygen", 12);

    environment.diffuseCompound("glucose", 0.25);

    assert.equal(cell.get("glucose"), 0);
    assert.equal(cell.get("oxygen"), 12);
    assert.equal(environment.compoundTotals().oxygen, 12);
});

test("repeated chemical diffusion conserves elemental matter", () => {
    const environment = new ChemicalEnvironment(100, 100, 20);

    const cell = environment.inventoryAt(50, 50);

    cell.add("glucose", 25);
    cell.add("ammonia", 10);
    cell.add("oxygen", 40);

    const before = environment.elementalTotals();

    for (let iteration = 0; iteration < 100; iteration++) {
        environment.diffuseCompound("glucose", 0.15);
        environment.diffuseCompound("ammonia", 0.1);
        environment.diffuseCompound("oxygen", 0.2);
    }

    const after = environment.elementalTotals();

    for (const element of Object.keys(before)) {
        assert.ok(
            Math.abs(before[element] - after[element]) <= 1e-10
        );
    }
});

test("zero-rate chemical diffusion preserves inventories", () => {
    const environment = new ChemicalEnvironment(60, 60, 20);

    const cell = environment.inventoryAt(30, 30);

    cell.add("glucose", 8);

    const before = cell.snapshot();

    environment.diffuseCompound("glucose", 0);

    assert.deepEqual(cell.snapshot(), before);
});

test("chemical diffusion rejects invalid rates and compounds", () => {
    const environment = new ChemicalEnvironment(60, 60, 20);

    for (const rate of [-0.1, 0.26, NaN, Infinity]) {
        assert.throws(
            () => environment.diffuseCompound("glucose", rate),
            RangeError
        );
    }

    assert.throws(
        () => environment.diffuseCompound("unknown", 0.1),
        RangeError
    );
});

test("failed chemical diffusion leaves inventories unchanged", () => {
    const environment = new ChemicalEnvironment(60, 60, 20);

    const cell = environment.inventoryAt(30, 30);

    cell.add("glucose", Number.MIN_VALUE);

    const before = environment.compoundTotals();

    assert.throws(
        () => environment.diffuseCompound("glucose", 0.25),
        RangeError
    );

    assert.deepEqual(environment.compoundTotals(), before);
    assert.equal(cell.get("glucose"), Number.MIN_VALUE);
});

test("environmental genesis distributes finite compound reserves", () => {
    const source = new ChemicalInventory({
        glucose: 100,
        oxygen: 200
    });

    const environment = ChemicalEnvironment.fromInventory(
        40,
        40,
        20,
        source
    );

    for (const [x, y] of [
        [10, 10],
        [30, 10],
        [10, 30],
        [30, 30]
    ]) {
        const cell = environment.inventoryAt(x, y);

        assert.equal(cell.get("glucose"), 25);
        assert.equal(cell.get("oxygen"), 50);
    }

    assert.equal(source.get("glucose"), 0);
    assert.equal(source.get("oxygen"), 0);
});

test("environmental genesis conserves individual elements", () => {
    const source = new ChemicalInventory({
        glucose: 100,
        oxygen: 200,
        ammonia: 80,
        water: 400
    });

    const before = source.elementalTotals();

    const environment = ChemicalEnvironment.fromInventory(
        40,
        40,
        20,
        source
    );

    assert.deepEqual(environment.elementalTotals(), before);

    assert.deepEqual(
        source.snapshot(),
        new ChemicalInventory().snapshot()
    );
});

test("environmental genesis supports fractional compound allocations", () => {
    const source = new ChemicalInventory({
        glucose: 1,
        ammonia: 0.5
    });

    const environment = ChemicalEnvironment.fromInventory(
        60,
        60,
        20,
        source
    );

    const totals = environment.compoundTotals();

    assert.ok(Math.abs(totals.glucose - 1) <= 1e-12);
    assert.ok(Math.abs(totals.ammonia - 0.5) <= 1e-12);

    assert.equal(source.get("glucose"), 0);
    assert.equal(source.get("ammonia"), 0);
});

test("failed environmental genesis leaves source reserves unchanged", () => {
    const source = new ChemicalInventory({
        glucose: 100,
        oxygen: 200
    });

    const before = source.snapshot();

    assert.throws(() => {
        ChemicalEnvironment.fromInventory(
            0,
            40,
            20,
            source
        );
    }, RangeError);

    assert.deepEqual(source.snapshot(), before);
});
test("unrepresentable biomass oxidation defers without preventing neighbouring reactions", () => {
    const environment = new ChemicalEnvironment(40, 20, 20);
    const trace = environment.inventoryAt(10, 10);
    trace.add("biomass", 1e-20);
    trace.add("oxygen", 4);
    const normal = environment.inventoryAt(30, 10);
    normal.add("biomass", 1);
    normal.add("oxygen", 4);

    const energy = new EnergyBudget();
    const model = new ChemicalEnergyModel({
        glucose: 100, oxygen: 0, water: 0, carbonDioxide: 0,
        ammonia: 0, lacticAcid: 45, aceticAcid: 30, biomass: 12
    });
    const before = trace.snapshot();

    assert.equal(environment.oxidiseBiomass(energy, model, 1), 1);
    assert.deepEqual(trace.snapshot(), before);
    assert.equal(normal.get("biomass"), 0);
    assert.equal(energy.dissipated, 12);
});
