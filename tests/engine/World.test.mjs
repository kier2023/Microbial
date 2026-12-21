import { test } from "node:test";
import assert from "node:assert/strict";

import { World } from "../../src/engine/World.js";
import { CONFIG } from "../../src/config.js";
import { createSeededRandom, mockSeededRandom } from "../helpers/random.mjs";

const SUBSTRATE_TOLERANCE = 1e-7;

function advanceWorld(world, ticks) {
    for (let i = 0; i < ticks && !world.extinct; i++) {
        world.step();
    }
}

function assertSubstrateConservation(snapshot) {
    const environment = snapshot.environment;

    const stocks = [
        environment.nutrients,
        environment.foodSubstrate,
        environment.biomass,
        environment.storedSubstrate,
        environment.fuel,
        environment.necromass,
        environment.waste,
        environment.toxins
    ];

    for (const stock of stocks) {
        assert.ok(Number.isFinite(stock));
        assert.ok(stock >= 0, "Substrate stock cannot be negative");
    }

    const total = stocks.reduce((sum, stock) => sum + stock, 0);

    const error = Math.abs(total - CONFIG.culture.initialNutrients);

    assert.ok(
        error <= SUBSTRATE_TOLERANCE,
        `Substrate conservation violated at tick ${snapshot.tick}: ${error}`
    );
}

test("ecosystem genesis conserves the initial substrate budget", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();

    assert.equal(world.tick, 0);
    assert.equal(world.population, CONFIG.population.initialCount);
    assert.equal(world.food.length, CONFIG.food.initialCount);
    assert.equal(world.totalDeaths, 0);
    assert.equal(world.totalMutations, 0);
    assert.equal(world.totalBirths, CONFIG.population.initialCount);

    assertSubstrateConservation(world.history.latest);
});

test("identical seeds reproduce identical ecosystem observations", (t) => {
    let random = createSeededRandom(42);

    t.mock.method(Math, "random", () => random());

    const first = new World();

    advanceWorld(first, 900);

    random = createSeededRandom(42);

    const second = new World();

    advanceWorld(second, 900);

    assert.equal(first.tick, second.tick);

    assert.deepEqual(
        first.history.snapshots,
        second.history.snapshots
    );

    assert.deepEqual(
        first.genealogy.getAll(),
        second.genealogy.getAll()
    );
});

test("ecosystem substrate remains conserved across ten biological days", (t) => {
    mockSeededRandom(t, 1);

    const world = new World();

    const duration = CONFIG.world.ticksPerDay * 10;

    advanceWorld(world, duration);

    for (const snapshot of world.history.snapshots) {
        assertSubstrateConservation(snapshot);

        assert.equal(
            snapshot.population,
            snapshot.births - snapshot.deaths
        );

        assert.ok(snapshot.toxicityDeaths <= snapshot.deaths);
    }

    assert.ok(
        world.tick === duration || world.extinct,
        "Experiment must reach its duration or natural extinction"
    );

    assert.equal(world.history.latest.tick, world.tick);
});

function enableDormancy(t) {
    const previousEnabled = CONFIG.dormancy.enabled;

    CONFIG.dormancy.enabled = true;

    t.after(() => {
        CONFIG.dormancy.enabled = previousEnabled;
    });
}

function createDormancyWorld(t, initialEnergy = 20) {
    enableDormancy(t);
    mockSeededRandom(t, 1);

    const previousPopulation = CONFIG.population.initialCount;
    const previousEnergy = CONFIG.organism.initialEnergy;
    const previousFood = CONFIG.food.initialCount;
    const previousSpawnRate = CONFIG.food.spawnRate;

    CONFIG.population.initialCount = 1;
    CONFIG.organism.initialEnergy = initialEnergy;
    CONFIG.food.initialCount = 0;
    CONFIG.food.spawnRate = 0;

    t.after(() => {
        CONFIG.population.initialCount = previousPopulation;
        CONFIG.organism.initialEnergy = previousEnergy;
        CONFIG.food.initialCount = previousFood;
        CONFIG.food.spawnRate = previousSpawnRate;
    });

    return new World();
}

function assertDormancyAccounting(snapshot) {
    const { dormancy } = snapshot;

    assert.ok(dormancy);

    assert.equal(
        dormancy.activePopulation + dormancy.dormantPopulation,
        snapshot.population
    );

    assert.equal(
        dormancy.reactivations + dormancy.deaths + dormancy.dormantPopulation,
        dormancy.entries
    );

    assert.equal(
        Object.values(dormancy.deathsByCause).reduce(
            (sum, deaths) => sum + deaths,
            0
        ),
        dormancy.deaths
    );

    assert.ok(dormancy.deaths <= snapshot.deaths);

    assertSubstrateConservation(snapshot);
}

test("an entirely dormant ecosystem continues advancing biological time", (t) => {
    const world = createDormancyWorld(t);

    world.step();

    assert.equal(world.population, 1);
    assert.equal(world.activePopulation, 0);
    assert.equal(world.dormantPopulation, 1);
    assert.equal(world.extinct, false);

    assert.equal(world.totalDormancyEntries, 1);
    assert.equal(world.totalDormancyTicks, 1);

    advanceWorld(world, 100);

    assert.equal(world.tick, 101);
    assert.equal(world.population, 1);
    assert.equal(world.dormantPopulation, 1);
    assert.equal(world.extinct, false);

    assert.equal(world.totalDormancyEntries, 1);
    assert.equal(world.totalDormancyTicks, 101);
    assert.equal(world.totalDeaths, 0);

    const snapshot = world.history.record(world);

    assert.equal(snapshot.lineages, 1);
    assert.equal(snapshot.dormancy.dormantShare, 100);
    assertDormancyAccounting(snapshot);
});

test("dormant populations can return to biological activity", (t) => {
    const world = createDormancyWorld(t);

    world.step();

    const organism = world.organisms[0];

    assert.equal(organism.dormant, true);

    const food = world.spawnFood();

    assert.ok(food);

    food.x = organism.x;
    food.y = organism.y;

    advanceWorld(world, CONFIG.dormancy.sensingInterval);

    assert.equal(world.population, 1);
    assert.equal(world.activePopulation, 1);
    assert.equal(world.dormantPopulation, 0);
    assert.equal(world.totalDormancyEntries, 1);
    assert.equal(world.totalReactivations, 1);
    assert.equal(world.totalDormancyTicks, 31);
    assert.equal(world.extinct, false);

    world.step();

    assert.equal(organism.foodConsumed, 1);

    assertDormancyAccounting(world.history.record(world));
});

test("dormancy entry and mortality in the same tick remain accounted for", (t) => {
    const world = createDormancyWorld(t, 0.005);

    world.step();

    assert.equal(world.extinct, true);
    assert.equal(world.population, 0);
    assert.equal(world.totalDeaths, 1);
    assert.equal(world.totalDormancyEntries, 1);
    assert.equal(world.totalDormantDeaths, 1);
    assert.equal(world.dormantDeathsByCause.starvation, 1);
    assert.equal(world.totalReactivations, 0);

    const terminal = world.history.latest;

    assert.equal(terminal.tick, 1);
    assert.equal(terminal.lineages, 0);
    assert.equal(terminal.dormancy.dormantShare, null);
    assertDormancyAccounting(terminal);
});

test("dormancy history remains immutable following subsequent mortality", (t) => {
    const world = createDormancyWorld(t);

    world.step();

    const snapshot = world.history.record(world);
    const original = JSON.stringify(snapshot);

    assert.ok(Object.isFrozen(snapshot.dormancy));
    assert.ok(Object.isFrozen(snapshot.dormancy.deathsByCause));

    const organism = world.organisms[0];

    organism.age = Math.ceil(organism.lifespan) - 1;

    world.step();

    assert.equal(world.extinct, true);
    assert.equal(world.totalDormantDeaths, 1);
    assert.equal(world.dormantDeathsByCause["old age"], 1);
    assert.equal(snapshot.dormancy.deaths, 0);
    assert.equal(snapshot.dormancy.deathsByCause["old age"], 0);

    assert.equal(JSON.stringify(snapshot), original);

    assertDormancyAccounting(world.history.latest);
});

test("dormancy-enabled ecosystems preserve substrate and population accounting", (t) => {
    enableDormancy(t);
    mockSeededRandom(t, 1);

    const world = new World();

    advanceWorld(world, CONFIG.world.ticksPerDay * 10);

    for (const snapshot of world.history.snapshots) {
        assertDormancyAccounting(snapshot);

        assert.equal(
            snapshot.population,
            snapshot.births - snapshot.deaths
        );
    }
});

test("identical seeds reproduce dormancy-enabled ecosystem observations", (t) => {
    enableDormancy(t);

    let random = createSeededRandom(42);

    t.mock.method(Math, "random", () => random());

    const first = new World();

    advanceWorld(first, 900);

    random = createSeededRandom(42);

    const second = new World();

    advanceWorld(second, 900);

    assert.equal(first.tick, second.tick);

    assert.deepEqual(
        first.history.snapshots,
        second.history.snapshots
    );

    assert.deepEqual(
        first.genealogy.getAll(),
        second.genealogy.getAll()
    );
});

test("prevented reactivations remain accounted for following organism mortality", (t) => {
    const world = createDormancyWorld(t);

    const previous = CONFIG.dormancy.toxicityAwareReactivation;

    CONFIG.dormancy.toxicityAwareReactivation = true;

    t.after(() => {
        CONFIG.dormancy.toxicityAwareReactivation = previous;
    });

    assert.equal(world.totalPreventedReactivations, 0);

    world.step();

    const organism = world.organisms[0];

    const food = world.spawnFood();

    assert.ok(food);

    food.x = organism.x < world.width / 2 ? organism.x + 20 : organism.x - 20;

    food.y = organism.y;

    t.mock.method(world.environment, "getToxinsAt", (x, y) => {
        return x === food.x && y === food.y ? CONFIG.toxicology.exposureThreshold * 2 : 0;
    });

    advanceWorld(world, CONFIG.dormancy.sensingInterval * 3);

    assert.equal(world.population, 1);
    assert.equal(world.dormantPopulation, 1);
    assert.equal(world.totalDormancyEntries, 1);
    assert.equal(world.totalReactivations, 0);
    assert.equal(world.totalPreventedReactivations, 3);
    assert.equal(organism.preventedReactivations, 3);

    assertDormancyAccounting(world.history.record(world));

    organism.age = Math.ceil(organism.lifespan) - 1;

    world.step();

    assert.equal(world.extinct, true);
    assert.equal(world.totalDormantDeaths, 1);
    assert.equal(world.totalPreventedReactivations, 3);
    assert.equal(world.organisms.length, 0);

    assertDormancyAccounting(world.history.latest);
});

test("toxicity-aware ecosystems preserve conservation and deterministic reproducibility", (t) => {
    enableDormancy(t);

    const previous = CONFIG.dormancy.toxicityAwareReactivation;

    CONFIG.dormancy.toxicityAwareReactivation = true;

    t.after(() => {
        CONFIG.dormancy.toxicityAwareReactivation = previous;
    });

    let random = createSeededRandom(42);

    t.mock.method(Math, "random", () => random());

    const duration = CONFIG.world.ticksPerDay * 10;

    const first = new World();

    advanceWorld(first, duration);

    random = createSeededRandom(42);

    const second = new World();

    advanceWorld(second, duration);

    assert.equal(first.tick, second.tick);

    assert.equal(
        first.totalPreventedReactivations,
        second.totalPreventedReactivations
    );

    assert.deepEqual(
        first.history.snapshots,
        second.history.snapshots
    );

    assert.deepEqual(
        first.genealogy.getAll(),
        second.genealogy.getAll()
    );

    for (const snapshot of first.history.snapshots) {
        assertDormancyAccounting(snapshot);

        assert.equal(
            snapshot.population,
            snapshot.births - snapshot.deaths
        );
    }
});