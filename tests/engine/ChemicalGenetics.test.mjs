import { test } from "node:test";
import assert from "node:assert/strict";

import { CHEMICAL_CONFIG } from "../../src/config.js";
import { ChemicalGenetics } from "../../src/engine/ChemicalGenetics.js";

function createGenetics(mutationChance = 0) {
    return new ChemicalGenetics({
        mutationChance,
        mutationStrength: 0.2,
        traits: {
            size: { min: 1, max: 10 },
            speed: { min: 1, max: 10 },
            metabolism: { min: 1, max: 20 },
            perception: { min: 10, max: 100 },
            lifespan: { min: 100, max: 1000 }
        }
    });
}

function founderTraits() {
    return {
        size: 2,
        speed: 5,
        metabolism: 10,
        perception: 40,
        lifespan: 500,
        hue: 120
    };
}

test("chemical genetics establishes validated founding genomes", () => {
    const genetics = createGenetics();
    const genome = genetics.createFounder(founderTraits());

    assert.equal(genome.get("size"), 2);
    assert.equal(genome.get("metabolism"), 10);
    assert.equal(genome.get("lifespan"), 500);
    assert.equal(genome.get("toxicity"), undefined);

    assert.ok(Object.isFrozen(genome));
    assert.ok(Object.isFrozen(genome.traits));
});

test("chemical genomes inherit traits without mutation", () => {
    const genetics = createGenetics(0);
    const parent = genetics.createFounder(founderTraits());

    const { genome, mutations } = genetics.reproduce(parent);

    assert.deepEqual(genome.traits, parent.traits);
    assert.deepEqual(mutations, []);
    assert.notStrictEqual(genome, parent);
});

test("chemical genome mutations preserve parental traits", (t) => {
    t.mock.method(Math, "random", () => 0.75);

    const genetics = createGenetics(1);
    const parent = genetics.createFounder(founderTraits());

    const { genome, mutations } = genetics.reproduce(parent);

    assert.equal(parent.get("size"), 2);
    assert.equal(parent.get("lifespan"), 500);

    assert.ok(Math.abs(genome.get("size") - 2.2) <= 1e-12);
    assert.equal(genome.get("lifespan"), 501);
    assert.equal(genome.get("hue"), 127.5);
    assert.equal(mutations.length, 6);
    assert.ok(Object.isFrozen(mutations));
    assert.ok(Object.isFrozen(mutations[0]));
});

test("chemical genome mutations respect configured trait boundaries", (t) => {
    t.mock.method(Math, "random", () => 0.99);

    const genetics = createGenetics(1);

    const parent = genetics.createFounder({
        size: 10,
        speed: 10,
        metabolism: 20,
        perception: 100,
        lifespan: 1000,
        hue: 359
    });

    const { genome } = genetics.reproduce(parent);

    assert.equal(genome.get("size"), 10);
    assert.equal(genome.get("speed"), 10);
    assert.equal(genome.get("metabolism"), 20);
    assert.equal(genome.get("perception"), 100);
    assert.equal(genome.get("lifespan"), 1000);
    assert.ok(genome.get("hue") < 360);
});

test("chemical genetics rejects invalid founding traits", () => {
    const genetics = createGenetics();

    for (const overrides of [
        { size: 0 },
        { speed: Infinity },
        { metabolism: -1 },
        { lifespan: 500.5 },
        { hue: 360 },
        { toxicity: 1 }
    ]) {
        assert.throws(
            () => genetics.createFounder({
                ...founderTraits(),
                ...overrides
            }),
            RangeError
        );
    }
});

test("random chemical genomes respect configured genetic ranges", (t) => {
    t.mock.method(Math, "random", () => 0.5);

    const genetics = createGenetics();
    const genome = genetics.random();

    assert.equal(genome.get("size"), 5.5);
    assert.equal(genome.get("speed"), 5.5);
    assert.equal(genome.get("lifespan"), 550);
    assert.equal(genome.get("hue"), 180);
});
test("chemical morphology uses inherited traits with the original anatomical ranges", (t) => {
    t.mock.method(Math, "random", () => 0.5);

    const genetics = new ChemicalGenetics({
        ...CHEMICAL_CONFIG.genetics,
        mutationChance: 0
    });

    const founder = genetics.random();
    const offspring = genetics.reproduce(founder);

    assert.equal(founder.get("bodyRatio"), 1);
    assert.equal(founder.get("eyeCount"), 3);
    assert.equal(founder.get("spikeCount"), 4);
    assert.equal(founder.get("tailLength"), 1.375);
    assert.deepEqual(offspring.genome.traits, founder.traits);
    assert.deepEqual(offspring.mutations, []);
});

test("chemical morphology mutations are recorded and preserve parental anatomy", (t) => {
    t.mock.method(Math, "random", () => 0.75);

    const genetics = new ChemicalGenetics({
        ...CHEMICAL_CONFIG.genetics,
        mutationChance: 1
    });

    const parent = genetics.createFounder({
        ...genetics.random().traits,
        bodyRatio: 1,
        eyeCount: 2,
        spikeCount: 4,
        tailLength: 1
    });
    const { genome, mutations } = genetics.reproduce(parent);

    for (const trait of ["bodyRatio", "eyeCount", "spikeCount", "tailLength"]) {
        assert.ok(mutations.some(mutation => mutation.trait === trait));
        assert.notEqual(genome.get(trait), parent.get(trait));
    }

    assert.equal(parent.get("eyeCount"), 2);
    assert.equal(parent.get("spikeCount"), 4);
    assert.equal(genome.get("eyeCount"), 3);
    assert.equal(genome.get("spikeCount"), 5);
});

test("chemical morphology validates anatomical boundaries and integer counts", (t) => {
    t.mock.method(Math, "random", () => 0);

    const genetics = new ChemicalGenetics(CHEMICAL_CONFIG.genetics);
    const traits = genetics.random().traits;

    assert.equal(traits.spikeCount, 0);
    for (const invalid of [{ eyeCount: 0 }, { eyeCount: 2.5 }, { spikeCount: -1 }, { tailLength: 0 }, { bodyRatio: Infinity }]) {
        assert.throws(() => genetics.createFounder({ ...traits, ...invalid }), RangeError);
    }
});
