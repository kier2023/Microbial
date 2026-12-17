export function createSeededRandom(seed) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
        throw new RangeError("Seed must be an unsigned 32-bit integer");
    }

    let state = seed;

    return function random() {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;

        return state / 4294967296;
    };
}

export function mockSeededRandom(t, seed) {
    const random = createSeededRandom(seed);

    t.mock.method(Math, "random", random);

    return random;
}