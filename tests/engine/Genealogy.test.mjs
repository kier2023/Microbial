import { test } from "node:test";
import assert from "node:assert/strict";

import { Genome } from "../../src/engine/Genome.js";
import { Organism } from "../../src/engine/Organism.js";
import { Genealogy } from "../../src/engine/Genealogy.js";

function createOrganism(id, parent = null, overrides = {}) {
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
        hue: 180,
        ...overrides
    });

    return new Organism({
        id,
        x: 100,
        y: 100,
        genome,
        parentId: parent?.id ?? null,
        generation: parent ? parent.generation + 1 : 1,
        lineageId: parent?.lineageId ?? id
    });
}

function createFamily() {
    const genealogy = new Genealogy();

    const founder = createOrganism(1);
    const firstChild = createOrganism(2, founder);
    const secondChild = createOrganism(3, founder);
    const grandchild = createOrganism(4, firstChild);
    const unrelatedFounder = createOrganism(5);

    genealogy.recordBirth(founder, 0);
    genealogy.recordBirth(unrelatedFounder, 0);
    genealogy.recordBirth(firstChild, 300);
    genealogy.recordBirth(secondChild, 600);
    genealogy.recordBirth(grandchild, 900);

    return {
        genealogy,
        founder,
        firstChild,
        secondChild,
        grandchild,
        unrelatedFounder
    };
}

function recordDeath(genealogy, organism, tick) {
    organism.die("old age");

    return genealogy.recordDeath(organism, tick);
}

function getIds(records) {
    return records.map(record => record.id);
}

test("genealogical relationships remain accurate across generations", () => {
    const { genealogy } = createFamily();

    assert.equal(genealogy.size, 5);

    assert.equal(genealogy.getParent(1), null);
    assert.equal(genealogy.getParent(2).id, 1);
    assert.equal(genealogy.getParent(4).id, 2);

    assert.deepEqual(
        getIds(genealogy.getChildren(1)),
        [2, 3]
    );

    assert.deepEqual(
        getIds(genealogy.getSiblings(2)),
        [3]
    );

    assert.deepEqual(
        getIds(genealogy.getAncestors(4)),
        [2, 1]
    );

    assert.deepEqual(
        getIds(genealogy.getDescendants(1)),
        [2, 3, 4]
    );

    assert.equal(genealogy.getFounder(4).id, 1);
    assert.equal(genealogy.getFounder(5).id, 5);

    assert.deepEqual(genealogy.getDescendants(5), []);
});

test("archived genomes and mutation records remain immutable", () => {
    const genealogy = new Genealogy();

    const parent = createOrganism(1);

    const offspring = createOrganism(2, parent, {
        toxicity: 0.575
    });

    const mutations = [{
        trait: "toxicity",
        previous: 0.5,
        current: 0.575
    }];

    genealogy.recordBirth(parent, 0);

    const birthRecord = genealogy.recordBirth(
        offspring,
        300,
        mutations
    );

    assert.ok(Object.isFrozen(birthRecord));
    assert.ok(Object.isFrozen(birthRecord.genome));
    assert.ok(Object.isFrozen(birthRecord.mutations));
    assert.ok(Object.isFrozen(birthRecord.mutations[0]));

    mutations[0].current = 0.9;

    assert.equal(birthRecord.mutations[0].current, 0.575);

    assert.throws(() => {
        birthRecord.genome.toxicity = 0;
    }, TypeError);

    const deathRecord = recordDeath(
        genealogy,
        offspring,
        1200
    );

    assert.equal(birthRecord.alive, true);
    assert.equal(deathRecord.alive, false);
    assert.equal(deathRecord.deathTick, 1200);

    assert.deepEqual(deathRecord.genome, birthRecord.genome);
    assert.deepEqual(deathRecord.mutations, birthRecord.mutations);

    assert.equal(genealogy.size, 2);
});

test("lineage extinction occurs only after its final living member dies", () => {
    const {genealogy, founder, firstChild, secondChild, grandchild} = createFamily();

    const initial = genealogy.getLineageStats(1);

    assert.equal(initial.totalBorn, 4);
    assert.equal(initial.totalDescendants, 3);
    assert.equal(initial.directOffspring, 2);
    assert.equal(initial.livingDescendants, 3);
    assert.equal(initial.highestGeneration, 3);
    assert.equal(initial.living, 4);
    assert.equal(initial.extinct, false);

    recordDeath(genealogy, founder, 1200);

    const afterFounderDeath = genealogy.getLineageStats(1);

    assert.equal(afterFounderDeath.founderAlive, false);
    assert.equal(afterFounderDeath.living, 3);
    assert.equal(afterFounderDeath.deceased, 1);
    assert.equal(afterFounderDeath.extinct, false);
    assert.equal(afterFounderDeath.extinctionTick, null);

    recordDeath(genealogy, firstChild, 1500);
    recordDeath(genealogy, secondChild, 1800);
    recordDeath(genealogy, grandchild, 2100);

    const final = genealogy.getLineageStats(1);

    assert.equal(final.living, 0);
    assert.equal(final.deceased, 4);
    assert.equal(final.livingDescendants, 0);
    assert.equal(final.totalBorn, 4);
    assert.equal(final.highestGeneration, 3);
    assert.equal(final.extinct, true);
    assert.equal(final.extinctionTick, 2100);

    assert.equal(genealogy.getLineageStats(5).living, 1);
    assert.equal(genealogy.getLineageStats(5).extinct, false);

    assert.equal(initial.living, 4);
    assert.ok(Object.isFrozen(final));

    assert.deepEqual(
        getIds(genealogy.getDescendants(1)),
        [2, 3, 4]
    );
});

test("invalid genealogical births are rejected without altering the archive", () => {
    const genealogy = new Genealogy();
    const founder = createOrganism(1);

    genealogy.recordBirth(founder, 0);

    const initial = genealogy.getLineageStats(1);

    assert.throws(() => {
        genealogy.recordBirth(createOrganism(1), 300);
    }, /Duplicate organism/);

    const unknownParent = createOrganism(99);

    assert.throws(() => {
        genealogy.recordBirth(
            createOrganism(2, unknownParent),
            300
        );
    }, /Unknown parent/);

    const invalidGeneration = createOrganism(2, founder);

    invalidGeneration.generation = 5;

    assert.throws(() => {
        genealogy.recordBirth(invalidGeneration, 300);
    }, /Invalid generation/);

    const invalidLineage = createOrganism(2, founder);

    invalidLineage.lineageId = 99;

    assert.throws(() => {
        genealogy.recordBirth(invalidLineage, 300);
    }, /Invalid inherited lineage/);

    assert.equal(genealogy.size, 1);

    assert.deepEqual(
        genealogy.getLineageStats(1),
        initial
    );

    assert.deepEqual(genealogy.getChildren(1), []);
});

test("deceased parents cannot reproduce or be recorded as dying twice", () => {
    const genealogy = new Genealogy();
    const founder = createOrganism(1);

    genealogy.recordBirth(founder, 0);

    assert.throws(() => {
        genealogy.recordDeath(founder, 300);
    }, /living organism/);

    recordDeath(genealogy, founder, 600);

    assert.throws(() => {
        genealogy.recordDeath(founder, 900);
    }, /Death already recorded/);

    const offspring = createOrganism(2, founder);

    assert.throws(() => {
        genealogy.recordBirth(offspring, 900);
    }, /Invalid parental history/);

    assert.equal(genealogy.size, 1);

    const lineage = genealogy.getLineageStats(1);

    assert.equal(lineage.extinct, true);
    assert.equal(lineage.extinctionTick, 600);
    assert.equal(lineage.living, 0);
    assert.equal(lineage.deceased, 1);

    assert.deepEqual(genealogy.getChildren(1), []);
});