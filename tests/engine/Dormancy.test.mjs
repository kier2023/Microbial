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

function createExperiment(t, energy = 50, enabled = true, toxicityAwareReactivation = false) {
    const previousEnabled = CONFIG.dormancy.enabled;
    const previousToxicityAwareReactivation = CONFIG.dormancy.toxicityAwareReactivation;

    CONFIG.dormancy.enabled = enabled;
    CONFIG.dormancy.toxicityAwareReactivation = toxicityAwareReactivation;

    t.after(() => {
        CONFIG.dormancy.enabled = previousEnabled;
        CONFIG.dormancy.toxicityAwareReactivation = previousToxicityAwareReactivation;
    });

    const genome = new Genome({
        speed: 1.5,
        size: 5.5,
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

    const world = {
        width: 200,
        height: 200,
        food: [],
        environment: new Environment(200, 200),
        totalConsumedSubstrate: 0,
        totalMetabolicWaste: 0
    };

    return { organism, world };
}

test("new organisms begin in an active physiological state", (t) => {
    const { organism } = createExperiment(t);

    assert.equal(organism.alive, true);
    assert.equal(organism.active, true);
    assert.equal(organism.dormant, false);
    assert.equal(organism.physiologicalState, "active");
    assert.equal(organism.dormancyTicks, 0);
    assert.equal(organism.totalDormancyTicks, 0);
    assert.equal(organism.dormancyEntries, 0);
    assert.equal(organism.reactivations, 0);
    assert.equal(organism.diedDormant, false);
});

test("disabled dormancy preserves ordinary biological activity", (t) => {
    const { organism, world } = createExperiment(t, 50, false);

    organism.update(world);

    assert.equal(organism.active, true);
    assert.equal(organism.dormancyEntries, 0);
    assert.ok(organism.distanceTravelled > 0);
    assertApproximatelyEqual(organism.energy, 49.83925);
});

test("organisms enter dormancy at the configured energy threshold without food", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    assert.equal(organism.alive, true);
    assert.equal(organism.active, false);
    assert.equal(organism.dormant, true);
    assert.equal(organism.physiologicalState, "dormant");
    assert.equal(organism.dormancyEntries, 1);
    assert.equal(organism.dormancyTicks, 1);
    assert.equal(organism.totalDormancyTicks, 1);
    assert.equal(organism.distanceTravelled, 0);
});

test("organisms above the energy threshold remain active", (t) => {
    const { organism, world } = createExperiment(t, 51);

    organism.update(world);

    assert.equal(organism.active, true);
    assert.equal(organism.dormancyEntries, 0);
    assert.ok(organism.distanceTravelled > 0);
});

test("detectable food prevents dormancy entry", (t) => {
    const { organism, world } = createExperiment(t);

    world.food.push(new Food(110, 100));

    organism.update(world);

    assert.equal(organism.active, true);
    assert.equal(organism.dormancyEntries, 0);
    assert.ok(organism.distanceTravelled > 0);
});

test("food outside inherited perception does not prevent dormancy", (t) => {
    const { organism, world } = createExperiment(t);

    world.food.push(new Food(195, 100));

    organism.update(world);

    assert.equal(organism.dormant, true);
    assert.equal(world.food.length, 1);
});

test("dormant metabolism preserves fuel substrate accounting", (t) => {
    const { organism, world } = createExperiment(t);

    const initialFuel = organism.fuelSubstrate;

    organism.update(world);

    assertApproximatelyEqual(organism.energy, 49.963);

    organism.update(world);

    assertApproximatelyEqual(organism.energy, 49.953);
    assertApproximatelyEqual(world.totalMetabolicWaste, 0.00047);
    assertApproximatelyEqual(
        organism.fuelSubstrate + world.environment.totalWaste,
        initialFuel
    );
});

test("dormant organisms cannot move or feed", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    world.food.push(new Food(100, 100));

    const energy = organism.energy;
    const direction = organism.direction;

    organism.move(world);
    organism.feed(world);
    organism.eat(25);

    assert.equal(organism.x, 100);
    assert.equal(organism.y, 100);
    assert.equal(organism.direction, direction);
    assert.equal(organism.distanceTravelled, 0);
    assert.equal(organism.foodConsumed, 0);
    assert.equal(organism.energy, energy);
    assert.equal(world.food.length, 1);
});

test("dormancy prevents reproduction independently of other eligibility conditions", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    organism.age = CONFIG.organism.maturityAge;
    organism.energy = CONFIG.organism.reproductionEnergy;
    organism.assimilatedSubstrate = 2;

    assert.equal(organism.mature, true);
    assert.equal(organism.dormant, true);
    assert.equal(organism.canReproduce, false);
});

test("dormant organisms reactivate only on scheduled sensing ticks", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    world.food.push(new Food(100, 100));

    for (let i = 1; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);

        assert.equal(organism.dormant, true);
    }

    assert.equal(organism.foodConsumed, 0);
    assert.equal(organism.dormancyTicks, 30);

    organism.update(world);

    assert.equal(organism.active, true);
    assert.equal(organism.reactivations, 1);
    assert.equal(organism.dormancyTicks, 0);
    assert.equal(organism.totalDormancyTicks, 31);
    assert.equal(organism.foodConsumed, 0);

    assertApproximatelyEqual(organism.energy, 49.636);

    organism.update(world);

    assert.equal(organism.foodConsumed, 1);
    assert.equal(world.food.length, 0);
    assert.equal(organism.totalDormancyTicks, 31);
});

test("organisms may experience multiple dormancy episodes", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    world.food.push(new Food(100, 100));

    for (let i = 0; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    assert.equal(organism.active, true);

    world.food.length = 0;

    organism.update(world);

    assert.equal(organism.dormant, true);
    assert.equal(organism.dormancyEntries, 2);
    assert.equal(organism.reactivations, 1);
    assert.equal(organism.dormancyTicks, 1);
    assert.equal(organism.totalDormancyTicks, 32);
});

test("dormancy does not suppress biological ageing", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    assert.equal(organism.age, 1);

    organism.update(world);

    assert.equal(organism.age, 2);
    assert.equal(organism.dormant, true);

    organism.age = organism.lifespan - 1;

    organism.update(world);

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "old age");
    assert.equal(organism.diedDormant, true);
    assert.equal(organism.physiologicalState, "deceased");
});

test("dormant organisms remain susceptible to starvation", (t) => {
    const { organism, world } = createExperiment(t, 0.005);

    const initialFuel = organism.fuelSubstrate;

    organism.update(world);

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "starvation");
    assert.equal(organism.diedDormant, true);
    assert.equal(organism.energy, 0);
    assertApproximatelyEqual(world.totalMetabolicWaste, initialFuel);
});

test("dormant organisms remain susceptible to toxic exposure", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    const energy = organism.energy;

    world.environment.depositToxins(100, 100, 20);

    organism.update(world);

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "toxicity");
    assert.equal(organism.diedDormant, true);
    assert.equal(organism.energy, energy);
    assert.equal(organism.reactivations, 0);
});

test("dormant environmental sensing does not consume randomness", (t) => {
    const { organism, world } = createExperiment(t);

    t.mock.method(Math, "random", () => {
        throw new Error("Unexpected random draw during dormancy");
    });

    for (let i = 0; i <= CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    assert.equal(organism.dormant, true);
    assert.equal(organism.dormancyEntries, 1);
});

test("deceased dormant organisms cannot reactivate", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);
    organism.die("old age");

    world.food.push(new Food(100, 100));

    const energy = organism.energy;
    const age = organism.age;
    const duration = organism.totalDormancyTicks;

    for (let i = 0; i < 100; i++) {
        organism.update(world);
    }

    assert.equal(organism.alive, false);
    assert.equal(organism.active, false);
    assert.equal(organism.dormant, false);
    assert.equal(organism.diedDormant, true);
    assert.equal(organism.reactivations, 0);
    assert.equal(organism.energy, energy);
    assert.equal(organism.age, age);
    assert.equal(organism.totalDormancyTicks, duration);
    assert.equal(world.food.length, 1);
});

test("disabled toxicity-aware reactivation permits reactivation towards harmful food", (t) => {
    const { organism, world } = createExperiment(t);

    organism.update(world);

    world.food.push(new Food(140, 100));
    world.environment.depositToxins(140, 100, 1);

    for (let i = 0; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    assert.equal(organism.active, true);
    assert.equal(organism.reactivations, 1);
    assert.equal(organism.preventedReactivations, 0);
});

test("toxicity-aware reactivation prevents reactivation towards harmful food", (t) => {
    const { organism, world } = createExperiment(t, 50, true, true);

    organism.update(world);

    world.food.push(new Food(140, 100));
    world.environment.depositToxins(140, 100, 1);

    for (let i = 0; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    assert.equal(organism.alive, true);
    assert.equal(organism.dormant, true);
    assert.equal(organism.reactivations, 0);
    assert.equal(organism.preventedReactivations, 1);
    assert.equal(organism.dormancyTicks, 31);
    assert.equal(organism.age, 31);
    assert.equal(organism.foodConsumed, 0);
    assert.equal(organism.distanceTravelled, 0);

    assertApproximatelyEqual(organism.energy, 49.636);
});

test("toxicity-aware reactivation permits food at or below the exposure threshold", (t) => {
    const { organism, world } = createExperiment(t, 50, true, true);

    organism.update(world);

    world.food.push(new Food(140, 100));

    t.mock.method(world.environment, "getToxinsAt", (x, y) => {
        return x === 140 && y === 100 ? CONFIG.toxicology.exposureThreshold : 0;
    });

    for (let i = 0; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    assert.equal(organism.active, true);
    assert.equal(organism.reactivations, 1);
    assert.equal(organism.preventedReactivations, 0);
});

test("prevented reactivations are counted once per scheduled sensing opportunity", (t) => {
    const { organism, world } = createExperiment(t, 50, true, true);

    organism.update(world);

    world.food.push(new Food(140, 100));
    world.environment.depositToxins(140, 100, 1);

    for (let i = 0; i < CONFIG.dormancy.sensingInterval * 3; i++) {
        organism.update(world);
    }

    assert.equal(organism.dormant, true);
    assert.equal(organism.dormancyEntries, 1);
    assert.equal(organism.reactivations, 0);
    assert.equal(organism.preventedReactivations, 3);
});

test("dormant organisms may reactivate when target toxicity subsides", (t) => {
    const { organism, world } = createExperiment(t, 50, true, true);

    organism.update(world);

    world.food.push(new Food(140, 100));

    let targetToxicity = CONFIG.toxicology.exposureThreshold * 2;

    t.mock.method(world.environment, "getToxinsAt", (x, y) => {
        return x === 140 && y === 100 ? targetToxicity : 0;
    });

    for (let i = 0; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    assert.equal(organism.dormant, true);
    assert.equal(organism.preventedReactivations, 1);

    targetToxicity = 0;

    for (let i = 0; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    assert.equal(organism.active, true);
    assert.equal(organism.reactivations, 1);
    assert.equal(organism.preventedReactivations, 1);
});

test("starvation during sensing does not count as a prevented reactivation", (t) => {
    const { organism, world } = createExperiment(t, 50, true, true);

    organism.update(world);

    world.food.push(new Food(140, 100));
    world.environment.depositToxins(140, 100, 1);

    for (let i = 1; i < CONFIG.dormancy.sensingInterval; i++) {
        organism.update(world);
    }

    organism.energy = 0.005;

    organism.update(world);

    assert.equal(organism.alive, false);
    assert.equal(organism.deathCause, "starvation");
    assert.equal(organism.diedDormant, true);
    assert.equal(organism.reactivations, 0);
    assert.equal(organism.preventedReactivations, 0);
});