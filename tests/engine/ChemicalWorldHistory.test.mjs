import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG, CHEMICAL_CONFIG } from "../../src/config.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";

function createWorld(lifespan = 1000) {
    return createChemicalWorld({
        ...CHEMICAL_CONFIG,
        width: 40,
        height: 40,
        foundingPopulation: 1,

        genetics: {
            ...CHEMICAL_CONFIG.genetics,
            traits: {
                ...CHEMICAL_CONFIG.genetics.traits,
                metabolism: { min: 0.01, max: 0.01 },
                lifespan: { min: lifespan, max: lifespan }
            }
        },

        worldOptions: {
            maintenanceCost: 0.01,
            lifespan,
            decompositionDuration: 4
        }
    });
}

test("chemical world history preserves the genesis observation", () => {
    const world = createWorld();
    const snapshot = world.history.latest;

    assert.equal(world.history.length, 1);
    assert.equal(snapshot.tick, 0);
    assert.equal(snapshot.population, 1);
    assert.equal(snapshot.births, 1);
    assert.equal(snapshot.deaths, 0);
    assert.equal(snapshot.lineages, 1);

    assert.deepEqual(snapshot.chemistry, world.observe());
});

test("chemical world history samples completed biological days", () => {
    const world = createWorld();
    const ticksPerDay = CONFIG.world.ticksPerDay;

    for (let tick = 0; tick < ticksPerDay - 1; tick++) {
        world.step();
    }

    assert.equal(world.history.length, 1);

    world.step();

    assert.equal(world.history.length, 2);
    assert.equal(world.history.latest.tick, ticksPerDay);

    assert.deepEqual(
        world.history.latest.chemistry,
        world.observe()
    );
});

test("chemical world history preserves extinction between daily samples", () => {
    const world = createWorld(2);

    world.step();
    world.step();

    assert.equal(world.extinct, true);
    assert.equal(world.history.length, 2);

    const terminal = world.history.latest;

    assert.equal(terminal.tick, 2);
    assert.equal(terminal.population, 0);
    assert.equal(terminal.deaths, 1);
    assert.equal(terminal.extinct, true);
    assert.equal(terminal.lineages, 0);
    assert.equal(terminal.dormancy.dormantShare, null);

    for (const value of Object.values(terminal.averageTraits)) {
        assert.equal(value, null);
    }

    world.step();

    assert.equal(world.history.length, 2);
});

test("chemical historical observations remain immutable", () => {
    const world = createWorld(2);

    const snapshot = world.history.latest;
    const original = JSON.stringify(snapshot);

    world.step();
    world.step();

    assert.ok(Object.isFrozen(world.history.snapshots));
    assert.ok(Object.isFrozen(snapshot));
    assert.ok(Object.isFrozen(snapshot.chemistry));
    assert.ok(Object.isFrozen(snapshot.chemistry.energy));
    assert.ok(Object.isFrozen(snapshot.conservation.elements));

    assert.equal(JSON.stringify(snapshot), original);
});

test("chemical historical observations retain conservation measurements", () => {
    const world = createWorld(2);

    world.step();
    world.step();

    for (const snapshot of world.history.snapshots) {
        assert.ok(snapshot.conservation.energy <= 1e-10);

        for (const error of Object.values(snapshot.conservation.elements)) {
            assert.ok(error <= 1e-10);
        }
    }
});