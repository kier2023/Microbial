import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { Genome } from "../../src/engine/Genome.js";
import { Organism } from "../../src/engine/Organism.js";
import { Environment } from "../../src/engine/Environment.js";
import { Food } from "../../src/engine/Food.js";

const TOLERANCE = 1e-9;

function assertApproximatelyEqual(actual, expected) {
    assert.ok(
        Math.abs(actual - expected) <= TOLERANCE,
        `Expected ${expected}, received ${actual}`
    );
}

function createOrganism(energy = 100, size = 5.5) {
    const genome = new Genome({
        speed: 1.5,
        size,
        metabolism: 0.1,
        perception: 90,
        fertility: 1,
        lifespan: 6000,
        toxicity: 0.5,
        bodyRatio: 1,
        eyeCount: 2,
        spikeCount: 4,
        tailLength: 1,
        hue: 180
    });

    const organism = new Organism({
        id: 1,
        x: 100,
        y: 100,
        genome,
        energy
    });

    organism.direction = 0;

    return organism;
}

function createEnvironment() {
    return {
        width: 200,
        height: 200,
        food: [],
        environment: new Environment(200, 200),
        totalConsumedSubstrate: 0,
        totalMetabolicWaste: 0
    };
}

test("feeding conserves consumed substrate", () => {
    const organism = createOrganism();
    const world = createEnvironment();

    world.food.push(new Food(100, 100));
    world.food.push(new Food(100, 100));

    const initialFuel = organism.fuelSubstrate;

    organism.feed(world);

    assert.equal(organism.energy, 125);
    assert.equal(organism.foodConsumed, 1);
    assert.equal(world.food.length, 1);

    assertApproximatelyEqual(organism.substrateConsumed, 1);
    assertApproximatelyEqual(organism.assimilatedSubstrate, 0.5);
    assertApproximatelyEqual(organism.fuelSubstrate - initialFuel, 0.25);
    assertApproximatelyEqual(organism.substrateExcreted, 0.25);

    assertApproximatelyEqual(world.totalConsumedSubstrate, 1);
    assertApproximatelyEqual(world.environment.totalWaste, 0.25);

    const accountedSubstrate = organism.assimilatedSubstrate + organism.fuelSubstrate - initialFuel + world.environment.totalWaste;

    assertApproximatelyEqual(accountedSubstrate, 1);
});

test("feeding respects maximum energy capacity and releases unused fuel substrate", () => {
    const organism = createOrganism(195);
    const world = createEnvironment();

    world.food.push(new Food(100, 100));

    const initialFuel = organism.fuelSubstrate;

    organism.feed(world);

    assert.equal(organism.energy, 200);
    assert.equal(organism.foodConsumed, 1);
    assert.equal(world.food.length, 0);

    assertApproximatelyEqual(organism.assimilatedSubstrate, 0.5);
    assertApproximatelyEqual(organism.fuelSubstrate - initialFuel, 0.05);
    assertApproximatelyEqual(organism.substrateExcreted, 0.45);
    assertApproximatelyEqual(world.environment.totalWaste, 0.45);

    const accountedSubstrate = organism.assimilatedSubstrate + organism.fuelSubstrate - initialFuel + world.environment.totalWaste;

    assertApproximatelyEqual(accountedSubstrate, 1);
});

test("metabolism transfers consumed fuel substrate into waste", () => {
    const organism = createOrganism();
    const world = createEnvironment();

    const initialFuel = organism.fuelSubstrate;

    organism.metabolise(10, world);

    assert.equal(organism.energy, 90);
    assert.equal(organism.alive, true);

    assertApproximatelyEqual(organism.fuelSubstrate, 0.9);
    assertApproximatelyEqual(world.totalMetabolicWaste, 0.1);
    assertApproximatelyEqual(world.environment.totalWaste, 0.1);

    assertApproximatelyEqual(
        organism.fuelSubstrate + world.environment.totalWaste,
        initialFuel
    );
});

test("starvation cannot release more fuel substrate than is available", () => {
    const organism = createOrganism(3);
    const world = createEnvironment();

    const initialFuel = organism.fuelSubstrate;

    organism.metabolise(10, world);

    assert.equal(organism.energy, 0);
    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "starvation");
    assert.equal(organism.fuelSubstrate, 0);

    assertApproximatelyEqual(world.totalMetabolicWaste, initialFuel);
    assertApproximatelyEqual(world.environment.totalWaste, 0.03);
});

test("toxic exposure above the threshold causes proportional cellular damage", () => {
    const organism = createOrganism();

    organism.applyToxinExposure(0.05);

    assertApproximatelyEqual(organism.cellularDamage, 0.004);
    assert.equal(organism.lastToxinExposure, 0.05);
    assert.equal(organism.alive, true);
    assert.equal(organism.energy, 100);

    organism.applyToxinExposure(0.05);

    assertApproximatelyEqual(organism.cellularDamage, 0.008);
});

test("cellular recovery occurs at or below the exposure threshold", () => {
    const organism = createOrganism();

    organism.cellularDamage = 0.001;

    organism.applyToxinExposure(CONFIG.toxicology.exposureThreshold);

    assertApproximatelyEqual(organism.cellularDamage, 0.0005);

    organism.applyToxinExposure(0);

    assert.equal(organism.cellularDamage, 0);

    organism.applyToxinExposure(0);

    assert.equal(organism.cellularDamage, 0);
    assert.equal(organism.alive, true);
});

test("maximum cellular damage causes irreversible toxicity death", () => {
    const organism = createOrganism();

    organism.applyToxinExposure(20);

    assert.equal(
        organism.cellularDamage,
        CONFIG.toxicology.maximumDamage
    );

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "toxicity");

    organism.applyToxinExposure(0);

    assert.equal(organism.alive, false);
    assert.equal(
        organism.cellularDamage,
        CONFIG.toxicology.maximumDamage
    );
});

test("fatal toxic exposure prevents subsequent feeding and metabolism", () => {
    const organism = createOrganism();
    const world = createEnvironment();

    world.food.push(new Food(100, 100));

    world.environment.depositToxins(100, 100, 20);

    organism.update(world);

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "toxicity");
    assert.equal(organism.foodConsumed, 0);
    assert.equal(organism.energy, 100);
    assert.equal(world.food.length, 1);
    assert.equal(world.totalMetabolicWaste, 0);
    assert.equal(world.totalConsumedSubstrate, 0);
});

test("deceased organisms cannot participate in further biological updates", () => {
    const organism = createOrganism();
    const world = createEnvironment();

    world.food.push(new Food(100, 100));

    organism.die("old age");

    const initialAge = organism.age;
    const initialEnergy = organism.energy;
    const initialX = organism.x;
    const initialY = organism.y;

    for (let i = 0; i < 100; i++) {
        organism.update(world);
    }

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "old age");
    assert.equal(organism.age, initialAge);
    assert.equal(organism.energy, initialEnergy);
    assert.equal(organism.x, initialX);
    assert.equal(organism.y, initialY);
    assert.equal(organism.foodConsumed, 0);
    assert.equal(organism.canReproduce, false);
    assert.equal(world.food.length, 1);
});

test("organisms reject unreachable food in every world corner", () => {
    const world = createEnvironment();

    const corners = [
        [0.5, 0.5],
        [199.5, 0.5],
        [0.5, 199.5],
        [199.5, 199.5]
    ];

    for (const [x, y] of corners) {
        const organism = createOrganism(100, 8);

        organism.x = x < 100 ? 8 : 192;
        organism.y = y < 100 ? 8 : 192;

        const food = new Food(x, y);

        assert.equal(
            organism.findNearestFood([food], world),
            null
        );
    }
});

test("organisms select reachable food instead of nearer unreachable food", () => {
    const organism = createOrganism(100, 8);
    const world = createEnvironment();

    organism.x = 8;
    organism.y = 8;

    const unreachable = new Food(0.5, 0.5);
    const reachable = new Food(30, 30);

    assert.equal(
        organism.findNearestFood([unreachable, reachable], world),
        reachable
    );
});

test("smaller organisms can target reachable corner food", () => {
    const organism = createOrganism(100, 3);
    const world = createEnvironment();

    organism.x = 3;
    organism.y = 3;

    const food = new Food(0.5, 0.5);

    assert.equal(
        organism.findNearestFood([food], world),
        food
    );
});

test("organisms can still target reachable food along environmental boundaries", () => {
    const organism = createOrganism(100, 8);
    const world = createEnvironment();

    organism.x = 8;
    organism.y = 20;

    const food = new Food(0.5, 20);

    assert.equal(
        organism.findNearestFood([food], world),
        food
    );
});

test("food exactly at maximum feeding reach remains reachable", () => {
    const organism = createOrganism(100, 8);
    const world = createEnvironment();

    organism.x = 8;
    organism.y = 8;

    const food = new Food(2, 0);

    assert.equal(
        organism.findNearestFood([food], world),
        food
    );
});

test("reachable food outside inherited perception remains undetected", () => {
    const organism = createOrganism(100, 8);
    const world = createEnvironment();

    organism.x = 8;
    organism.y = 8;

    const food = new Food(
        organism.x + organism.perception,
        organism.y
    );

    assert.equal(
        organism.findNearestFood([food], world),
        null
    );
});

test("organisms move away from unreachable corner food and consume reachable alternatives", () => {
    const organism = createOrganism(100, 8);
    const world = createEnvironment();

    organism.x = 8;
    organism.y = 8;

    const unreachable = new Food(0.5, 0.5);
    const reachable = new Food(30, 30);

    world.food.push(unreachable, reachable);

    for (let tick = 0; tick < 50; tick++) {
        organism.move(world);
        organism.feed(world);

        if (organism.foodConsumed === 1) {
            break;
        }
    }

    assert.equal(organism.foodConsumed, 1);
    assert.equal(world.food.length, 1);
    assert.equal(world.food[0], unreachable);
    assertApproximatelyEqual(world.totalConsumedSubstrate, 1);
});