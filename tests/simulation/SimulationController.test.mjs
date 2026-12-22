import { test } from "node:test";
import assert from "node:assert/strict";

import { SimulationController } from "../../src/simulation/SimulationController.js";
import { World } from "../../src/engine/World.js";
import { ChemicalWorld } from "../../src/engine/ChemicalWorld.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";
import { CHEMICAL_CONFIG } from "../../src/config.js";

function createSimulation(options = {}) {
    return new SimulationController({
        createWorld: () => createChemicalWorld({
            ...CHEMICAL_CONFIG,
            width: 40,
            height: 40,
            foundingPopulation: 3
        }),
        ...options
    });
}

test("simulation controllers preserve the legacy world by default", () => {
    const simulation = new SimulationController();

    assert.ok(simulation.world instanceof World);
});

test("simulation controllers support chemical worlds", () => {
    const simulation = createSimulation();

    assert.ok(simulation.world instanceof ChemicalWorld);
    assert.equal(simulation.world.tick, 0);
    assert.equal(simulation.world.population, 3);
    assert.equal(simulation.advanceInterval(), true);
    assert.equal(simulation.world.tick, 1);
});

test("simulation restarts construct independent chemical ecosystems", () => {
    const simulation = createSimulation();
    const previous = simulation.world;

    simulation.advanceInterval();
    simulation.togglePause();
    simulation.setSpeed(2);
    simulation.restart();

    assert.notEqual(simulation.world, previous);
    assert.ok(simulation.world instanceof ChemicalWorld);
    assert.equal(simulation.world.tick, 0);
    assert.equal(previous.tick, 1);
    assert.equal(simulation.paused, false);
    assert.equal(simulation.tickAccumulator, 0);
    assert.equal(simulation.speed, 2);
});

test("paused chemical simulations support individual tick advancement", () => {
    const simulation = createSimulation();

    assert.equal(simulation.advanceOneTick(), false);

    simulation.togglePause();

    assert.equal(simulation.advanceInterval(), false);
    assert.equal(simulation.advanceOneTick(), true);
    assert.equal(simulation.world.tick, 1);
    assert.equal(simulation.paused, true);
});

test("suspended chemical simulations cannot advance", () => {
    let suspended = false;

    const simulation = createSimulation({
        isSuspended: () => suspended
    });

    simulation.togglePause();

    suspended = true;

    assert.equal(simulation.advanceOneTick(), false);
    assert.equal(simulation.advanceInterval(), false);
    assert.equal(simulation.world.tick, 0);

    suspended = false;

    assert.equal(simulation.advanceOneTick(), true);
    assert.equal(simulation.world.tick, 1);
});

test("chemical simulations respect fractional simulation speeds", () => {
    const simulation = createSimulation();

    simulation.setSpeed(0.5);

    assert.equal(simulation.advanceInterval(), false);
    assert.equal(simulation.world.tick, 0);
    assert.equal(simulation.advanceInterval(), true);
    assert.equal(simulation.world.tick, 1);
});

test("simulation controllers reject invalid world factories", () => {
    assert.throws(() => {
        new SimulationController({
            createWorld: null
        });
    }, TypeError);
});

test("chemical simulations retain their latest accounting observation", () => {
    const simulation = createSimulation();

    assert.deepEqual(
        simulation.latestObservation,
        simulation.world.observe()
    );

    simulation.advanceInterval();

    assert.deepEqual(
        simulation.latestObservation,
        simulation.world.observe()
    );

    simulation.restart();

    assert.equal(simulation.world.tick, 0);

    assert.deepEqual(
        simulation.latestObservation,
        simulation.world.observe()
    );
});