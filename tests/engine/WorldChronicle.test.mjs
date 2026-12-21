import { test } from "node:test";
import assert from "node:assert/strict";

import { CONFIG } from "../../src/config.js";
import { WorldChronicle } from "../../src/engine/WorldChronicle.js";

function createBirthRecord(id, parentId, generation, tick, mutations = []) {
    return {
        id,
        parentId,
        lineageId: 1,
        generation,
        birthTick: tick,
        alive: true,
        mutations
    };
}

function createDeathRecord(id, lineageId, generation, tick) {
    return {
        id,
        lineageId,
        generation,
        alive: false,
        deathTick: tick,
        deathCause: "old age",
        ageAtDeath: 6000
    };
}

test("chronicle events are chronological immutable and uniquely identified", () => {
    const chronicle = new WorldChronicle();

    const data = {
        founders: 50
    };

    const genesis = chronicle.record({
        type: "genesis",
        tick: 0,
        data
    });

    const event = chronicle.record({
        type: "first-reproduction",
        tick: 300
    });

    assert.equal(genesis.id, 1);
    assert.equal(event.id, 2);
    assert.equal(chronicle.length, 2);

    assert.equal(chronicle.latest, event);
    assert.equal(chronicle.get("genesis"), genesis);

    assert.ok(Object.isFrozen(genesis));
    assert.ok(Object.isFrozen(genesis.data));

    data.founders = 100;

    assert.equal(genesis.data.founders, 50);

    const duplicate = chronicle.record({
        type: "first-reproduction",
        tick: 600
    });

    assert.equal(duplicate, event);
    assert.equal(chronicle.length, 2);

    assert.throws(() => {
        chronicle.record({
            type: "another-event",
            tick: 100
        });
    }, /chronological/);

    assert.throws(() => {
        chronicle.record({
            type: "conflicting-event",
            key: "genesis",
            tick: 600
        });
    }, /key conflict/);

    assert.equal(chronicle.length, 2);
});

test("first biological events are recorded accurately and only once", () => {
    const chronicle = new WorldChronicle();

    chronicle.initialiseLineages([
        { lineageId: 1 }
    ]);

    chronicle.observeBirth(
        createBirthRecord(2, 1, 2, 300)
    );

    assert.equal(
        chronicle.get("first-reproduction").data.organismId,
        2
    );

    assert.equal(chronicle.get("first-mutation"), null);

    chronicle.observeBirth(
        createBirthRecord(3, 1, 2, 600, [{
            trait: "toxicity",
            previous: 0.5,
            current: 0.575
        }])
    );

    const mutation = chronicle.get("first-mutation");

    assert.ok(mutation);
    assert.equal(mutation.tick, 600);
    assert.equal(mutation.data.organismId, 3);
    assert.equal(mutation.data.trait, "toxicity");
    assert.equal(mutation.data.previous, 0.5);
    assert.equal(mutation.data.current, 0.575);

    chronicle.observeDeath(
        createDeathRecord(1, 1, 1, 6000)
    );

    const firstDeath = chronicle.get("first-death");

    assert.equal(firstDeath.data.organismId, 1);
    assert.equal(firstDeath.tick, 6000);

    assert.equal(
        chronicle.get("lineage-extinction:1"),
        null
    );

    chronicle.observeDeath(
        createDeathRecord(2, 1, 2, 6300)
    );

    chronicle.observeDeath(
        createDeathRecord(3, 1, 2, 6600)
    );

    const extinction = chronicle.get("lineage-extinction:1");

    assert.ok(extinction);
    assert.equal(extinction.tick, 6600);
    assert.equal(extinction.data.finalOrganismId, 3);
    assert.equal(extinction.data.survivingLineages, 0);

    assert.equal(chronicle.get("first-death"), firstDeath);
    assert.equal(chronicle.length, 4);
});

test("evolutionary milestones are recorded without duplication", () => {
    const chronicle = new WorldChronicle();

    chronicle.initialiseLineages([
        { lineageId: 1 }
    ]);

    chronicle.observeGeneration(
        createBirthRecord(9, 8, 9, 1000)
    );

    assert.equal(
        chronicle.get("generation-milestone:9"),
        null
    );

    chronicle.observeGeneration(
        createBirthRecord(10, 9, 10, 1200)
    );

    chronicle.observeGeneration(
        createBirthRecord(11, 9, 10, 1300)
    );

    const generation = chronicle.get("generation-milestone:10");

    assert.ok(generation);
    assert.equal(generation.tick, 1200);
    assert.equal(generation.data.organismId, 10);

    chronicle.observeWorld(1400, 11, 0, 0);

    const population = chronicle.get("population-record:11");

    assert.ok(population);
    assert.equal(population.data.population, 11);
    assert.equal(population.data.previousRecord, 1);

    const milestoneTick = CONFIG.world.ticksPerDay * 10;

    chronicle.observeWorld(milestoneTick, 11, 0, 0);
    chronicle.observeWorld(milestoneTick, 11, 0, 0);

    const day = chronicle.get("day-milestone:10");

    assert.ok(day);
    assert.equal(day.data.day, 10);
    assert.equal(day.tick, milestoneTick);

    assert.equal(chronicle.length, 3);
});

test("lineage bottlenecks and complete extinction are recorded correctly", () => {
    const chronicle = new WorldChronicle();

    chronicle.initialiseLineages([
        { lineageId: 1 },
        { lineageId: 2 },
        { lineageId: 3 },
        { lineageId: 4 }
    ]);

    chronicle.observeDeath(
        createDeathRecord(1, 1, 1, 6000)
    );

    chronicle.observeDeath(
        createDeathRecord(2, 2, 1, 6000)
    );

    chronicle.observeLineageMilestones(6000);

    const bottleneck = chronicle.get("great-bottleneck");

    assert.ok(bottleneck);
    assert.equal(bottleneck.data.threshold, 2);
    assert.equal(bottleneck.data.survivingLineages, 2);

    chronicle.observeDeath(
        createDeathRecord(3, 3, 1, 6300)
    );

    chronicle.observeLineageMilestones(6300);

    const lastDynasty = chronicle.get("last-dynasty");

    assert.ok(lastDynasty);
    assert.equal(lastDynasty.data.lineageId, 4);
    assert.equal(lastDynasty.data.survivingLineages, 1);

    chronicle.observeDeath(
        createDeathRecord(4, 4, 1, 6600)
    );

    chronicle.observeLineageMilestones(6600);
    chronicle.observeWorld(6600, 4, 4, 0);

    const extinction = chronicle.get("complete-extinction");

    assert.ok(extinction);
    assert.equal(extinction.data.population, 0);
    assert.equal(extinction.data.births, 4);
    assert.equal(extinction.data.deaths, 4);

    const length = chronicle.length;

    chronicle.observeWorld(6600, 4, 4, 0);

    assert.equal(chronicle.length, length);
    assert.equal(chronicle.get("complete-extinction"), extinction);
});

test("first dormancy and reactivation events are recorded only once", () => {
    const chronicle = new WorldChronicle();

    const first = {
        id: 17,
        lineageId: 4,
        generation: 2
    };

    const second = {
        id: 18,
        lineageId: 5,
        generation: 3
    };

    chronicle.observeDormancy(first, 100);
    chronicle.observeDormancy(second, 110);

    chronicle.observeReactivation(first, 130);
    chronicle.observeReactivation(second, 140);

    const dormancy = chronicle.get("first-dormancy");
    const reactivation = chronicle.get("first-reactivation");

    assert.equal(chronicle.length, 2);

    assert.equal(dormancy.tick, 100);
    assert.equal(dormancy.data.organismId, 17);
    assert.equal(dormancy.data.lineageId, 4);
    assert.equal(dormancy.data.generation, 2);

    assert.equal(reactivation.tick, 130);
    assert.equal(reactivation.data.organismId, 17);
    assert.equal(reactivation.data.lineageId, 4);

    assert.ok(Object.isFrozen(dormancy));
    assert.ok(Object.isFrozen(dormancy.data));
    assert.ok(Object.isFrozen(reactivation));
    assert.ok(Object.isFrozen(reactivation.data));
});

test("first reactivation may belong to a different organism from first dormancy", () => {
    const chronicle = new WorldChronicle();

    const first = {
        id: 1,
        lineageId: 1,
        generation: 1
    };

    const second = {
        id: 2,
        lineageId: 2,
        generation: 1
    };

    chronicle.observeDormancy(first, 100);
    chronicle.observeDormancy(second, 110);
    chronicle.observeReactivation(second, 140);

    assert.equal(
        chronicle.get("first-dormancy").data.organismId,
        1
    );

    assert.equal(
        chronicle.get("first-reactivation").data.organismId,
        2
    );

    assert.equal(chronicle.length, 2);
});