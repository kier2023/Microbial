import { test } from "node:test";
import assert from "node:assert/strict";

import { createSeededRandom, mockSeededRandom } from "../helpers/random.mjs";

test("seeded generator produces the expected reference sequence", () => {
    const random = createSeededRandom(1);

    const expected = [
        1015568748,
        1586005467,
        2165703038,
        3027450565,
        217083232
    ];

    for (const state of expected) {
        assert.equal(random(), state / 4294967296);
    }
});

test("identical seeds reproduce identical random sequences", () => {
    const first = createSeededRandom(42);
    const second = createSeededRandom(42);

    for (let i = 0; i < 1000; i++) {
        assert.equal(first(), second());
    }
});

test("different seeds produce different random sequences", () => {
    const first = createSeededRandom(1);
    const second = createSeededRandom(2);

    assert.notEqual(first(), second());
});

test("seeded random values remain within the expected interval", () => {
    const random = createSeededRandom(0);

    for (let i = 0; i < 10000; i++) {
        const value = random();

        assert.ok(Number.isFinite(value));
        assert.ok(value >= 0 && value < 1);
    }
});

test("invalid experimental seeds are rejected", () => {
    const invalidSeeds = [
        -1,
        1.5,
        4294967296,
        NaN,
        Infinity,
        "42",
        undefined
    ];

    for (const seed of invalidSeeds) {
        assert.throws(() => {
            createSeededRandom(seed);
        }, RangeError);
    }
});

test("seeded randomness can control the existing biological engine", (t) => {
    const reference = createSeededRandom(42);

    mockSeededRandom(t, 42);

    for (let i = 0; i < 1000; i++) {
        assert.equal(Math.random(), reference());
    }
});