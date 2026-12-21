import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { World } from "../../src/engine/World.js";
import { WorldHistory } from "../../src/engine/WorldHistory.js";
import { mockSeededRandom } from "../helpers/random.mjs";

const TOLERANCE = 1e-9;

function assertApproximatelyEqual(actual, expected) {
    assert.ok(
        Math.abs(actual - expected) <= TOLERANCE,
        `Expected ${expected}, received ${actual}`
    );
}

test("historical observations accurately distinguish damage and exposure", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();
    const population = world.population;
    const environment = world.environment;

    const position = world.cultureMedium.findAvailablePosition(0.05);

    assert.ok(position);

    const exposedCell = environment.indexAt(
        position.x,
        position.y
    );

    const cleanX = exposedCell === 0 ? environment.cellSize : 0;

    for (const organism of world.organisms) {
        organism.x = cleanX;
        organism.y = 0;
        organism.cellularDamage = 0;
    }

    const first = world.organisms[0];
    const second = world.organisms[1];

    first.x = position.x;
    first.y = position.y;

    first.cellularDamage = 0.25;
    second.cellularDamage = 0.5;

    assert.equal(
        world.cultureMedium.release(position.x, position.y, 0.05),
        true
    );

    environment.depositToxins(position.x, position.y, 0.05);

    const history = new WorldHistory();
    const snapshot = history.record(world);

    assertApproximatelyEqual(
        snapshot.physiology.meanDamage,
        0.75 / population * 100
    );

    assertApproximatelyEqual(
        snapshot.physiology.damagedShare,
        2 / population * 100
    );

    assertApproximatelyEqual(
        snapshot.physiology.exposedShare,
        1 / population * 100
    );

    assertApproximatelyEqual(
        snapshot.environment.harmfulArea,
        100 / environment.cellCount
    );

    assertApproximatelyEqual(
        snapshot.environment.peakToxins,
        0.05
    );

    assertApproximatelyEqual(
        snapshot.environment.totalSubstrate,
        CONFIG.culture.initialNutrients
    );
});

test("historical snapshots remain immutable as the ecosystem evolves", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();

    const genesis = world.history.latest;
    const original = JSON.stringify(genesis);

    assert.equal(genesis.tick, 0);
    assert.equal(world.history.length, 1);

    assert.ok(Object.isFrozen(genesis));
    assert.ok(Object.isFrozen(genesis.averageTraits));
    assert.ok(Object.isFrozen(genesis.environment));
    assert.ok(Object.isFrozen(genesis.physiology));

    assert.throws(() => {
        genesis.environment.nutrients = 0;
    }, TypeError);

    for (let i = 0; i < CONFIG.world.ticksPerDay; i++) {
        world.step();
    }

    assert.equal(world.history.length, 2);

    assert.equal(
        world.history.latest.tick,
        CONFIG.world.ticksPerDay
    );

    assert.equal(
        world.history.snapshots[0],
        genesis
    );

    assert.equal(JSON.stringify(genesis), original);

    assert.notEqual(world.history.latest, genesis);
});

test("complete extinction preserves a terminal historical observation", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();
    const initialPopulation = world.population;

    for (const organism of world.organisms) {
        organism.age = Math.ceil(organism.lifespan) - 1;
    }

    world.step();

    assert.equal(world.extinct, true);
    assert.equal(world.population, 0);
    assert.equal(world.totalDeaths, initialPopulation);

    const terminal = world.history.latest;

    assert.equal(terminal.tick, 1);
    assert.equal(terminal.population, 0);
    assert.equal(terminal.lineages, 0);
    assert.equal(terminal.extinct, true);

    for (const average of Object.values(terminal.averageTraits)) {
        assert.equal(average, null);
    }

    assert.equal(terminal.physiology.meanDamage, null);
    assert.equal(terminal.physiology.damagedShare, null);
    assert.equal(terminal.physiology.exposedShare, null);

    assertApproximatelyEqual(
        terminal.environment.totalSubstrate,
        CONFIG.culture.initialNutrients
    );

    const extinction = world.chronicle.get("complete-extinction");

    assert.ok(extinction);
    assert.equal(extinction.tick, terminal.tick);
    assert.equal(extinction.data.population, 0);

    const historyLength = world.history.length;

    world.step();

    assert.equal(world.tick, terminal.tick);
    assert.equal(world.history.length, historyLength);
    assert.equal(world.history.latest, terminal);
});