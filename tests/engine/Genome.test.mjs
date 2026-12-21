import { test } from "node:test";
import assert from "node:assert/strict";

import { Genome } from "../../src/engine/Genome.js";
import { CONFIG } from "../../src/config.js";

function createGenome(overrides = {}) {
    const traits = {};

    for (const [name, range] of Object.entries(CONFIG.genetics.traits)) {
        const midpoint = (range.min + range.max) / 2;

        traits[name] = range.integer ? Math.round(midpoint) : midpoint;
    }

    return new Genome({...traits, hue: 180, ...overrides});
}

function controlMutation(t, target, direction) {
    const draws = [];

    for (const name of Object.keys(CONFIG.genetics.traits)) {
        draws.push(name === target ? 0 : 0.5);

        if (name === target) {
            draws.push(direction);
        }
    }

    draws.push(target === "hue" ? 0 : 0.5);

    if (target === "hue") {
        draws.push(direction);
    }

    t.mock.method(Math, "random", () => {
        assert.ok(draws.length > 0, "Unexpected random draw");

        return draws.shift();
    });
}

test("offspring inherit an unchanged genome when mutation does not occur", (t) => {
    const parent = createGenome();

    t.mock.method(Math, "random", () => 0.5);

    const { genome, mutations } = parent.reproduce();

    assert.deepEqual(genome.traits, parent.traits);
    assert.notEqual(genome, parent);
    assert.equal(mutations.length, 0);
});

test("zero toxicity can acquire a positive value through mutation", (t) => {
    const parent = createGenome({ toxicity: 0 });

    controlMutation(t, "toxicity", 0.75);

    const { genome, mutations } = parent.reproduce();

    assert.ok(
        genome.get("toxicity") > 0,
        "Zero toxicity must permit positive genetic variation"
    );

    assert.equal(parent.get("toxicity"), 0);
    assert.equal(mutations.length, 1);
});

test("unchanged pigmentation is not recorded as a mutation", (t) => {
    const parent = createGenome({ hue: 180 });

    controlMutation(t, "hue", 0.5);

    const { genome, mutations } = parent.reproduce();

    assert.equal(genome.get("hue"), 180);
    assert.equal(mutations.length, 0);
});

test("inherited genome traits are immutable", () => {
    const genome = createGenome();

    assert.ok(Object.isFrozen(genome.traits));

    assert.throws(() => {
        genome.traits.toxicity = 0;
    }, TypeError);
});

test("offspring mutations do not alter the parent genome", (t) => {
    const parent = createGenome({ toxicity: 0.5 });

    controlMutation(t, "toxicity", 0.75);

    const { genome } = parent.reproduce();

    assert.equal(parent.get("toxicity"), 0.5);
    assert.notEqual(genome.get("toxicity"), 0.5);
});

test("additive mutation increases toxicity by the expected magnitude", (t) => {
    const parent = createGenome({ toxicity: 0.5 });

    controlMutation(t, "toxicity", 0.75);

    const { genome } = parent.reproduce();

    assert.ok(Math.abs(genome.get("toxicity") - 0.575) < 1e-12);
});

test("additive mutation decreases toxicity by the expected magnitude", (t) => {
    const parent = createGenome({ toxicity: 0.5 });

    controlMutation(t, "toxicity", 0.25);

    const { genome } = parent.reproduce();

    assert.ok(Math.abs(genome.get("toxicity") - 0.425) < 1e-12);
});

test("additive mutation respects the lower genetic boundary", (t) => {
    const parent = createGenome({ toxicity: 0.01 });

    controlMutation(t, "toxicity", 0.25);

    const { genome } = parent.reproduce();

    assert.equal(genome.get("toxicity"), 0);
});

test("additive mutation respects the upper genetic boundary", (t) => {
    const parent = createGenome({ toxicity: 0.99 });

    controlMutation(t, "toxicity", 0.75);

    const { genome } = parent.reproduce();

    assert.equal(genome.get("toxicity"), 1);
});

test("multiplicative mutation preserves proportional variation", (t) => {
    const parent = createGenome({ speed: 2 });

    controlMutation(t, "speed", 0.75);

    const { genome } = parent.reproduce();

    assert.ok(Math.abs(genome.get("speed") - 2.15) < 1e-12);
});

test("multiplicative mutation respects genetic boundaries", (t) => {
    const parent = createGenome({ speed: 3 });

    controlMutation(t, "speed", 0.75);

    const { genome, mutations } = parent.reproduce();

    assert.equal(genome.get("speed"), 3);
    assert.equal(mutations.length, 0);
});

test("integer traits mutate in discrete whole-number increments", (t) => {
    const parent = createGenome({ eyeCount: 2 });

    controlMutation(t, "eyeCount", 0.75);

    const { genome } = parent.reproduce();

    assert.equal(genome.get("eyeCount"), 3);
    assert.ok(Number.isInteger(genome.get("eyeCount")));
});

test("integer traits respect their minimum genetic boundary", (t) => {
    const parent = createGenome({ spikeCount: 0 });

    controlMutation(t, "spikeCount", 0.25);

    const { genome, mutations } = parent.reproduce();

    assert.equal(genome.get("spikeCount"), 0);
    assert.equal(mutations.length, 0);
});

test("pigmentation wraps across its upper circular boundary", (t) => {
    const parent = createGenome({ hue: 355 });

    controlMutation(t, "hue", 0.75);

    const { genome } = parent.reproduce();

    assert.equal(genome.get("hue"), 2.5);
});

test("pigmentation wraps across its lower circular boundary", (t) => {
    const parent = createGenome({ hue: 5 });

    controlMutation(t, "hue", 0.25);

    const { genome } = parent.reproduce();

    assert.equal(genome.get("hue"), 357.5);
});

test("mutation records accurately represent inherited genetic changes", (t) => {
    const parent = createGenome({ toxicity: 0.5 });

    controlMutation(t, "toxicity", 0.75);

    const { genome, mutations } = parent.reproduce();

    assert.equal(mutations.length, 1);

    assert.deepEqual(mutations[0], {
        trait: "toxicity",
        previous: parent.get("toxicity"),
        current: genome.get("toxicity")
    });

    assert.notEqual(mutations[0].previous, mutations[0].current);
});

test("random founding genomes respect all configured genetic boundaries", () => {
    for (let i = 0; i < 1000; i++) {
        const genome = Genome.random();

        for (const [name, range] of Object.entries(CONFIG.genetics.traits)) {
            const value = genome.get(name);

            assert.ok(Number.isFinite(value), `${name} must be finite`);

            assert.ok(
                value >= range.min && value <= range.max,
                `${name} is outside its genetic boundaries`
            );

            if (range.integer) {
                assert.ok(
                    Number.isInteger(value),
                    `${name} must be an integer`
                );
            }
        }

        assert.ok(genome.get("hue") >= 0);
        assert.ok(genome.get("hue") < 360);
    }
});

test("zero pigmentation variation preserves fractional inherited hue", (t) => {
    const parent = createGenome({ hue: 0.1 });

    controlMutation(t, "hue", 0.5);

    const { genome, mutations } = parent.reproduce();

    assert.equal(genome.get("hue"), parent.get("hue"));
    assert.equal(mutations.length, 0);
});