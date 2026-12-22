import { test } from "node:test";
import assert from "node:assert/strict";

import { formatChronicleEvent } from "../../src/ui/ChronicleFormatter.js";

test("chemical genesis descriptions report finite reserves instead of food particles", () => {
    const event = formatChronicleEvent({
        type: "genesis",
        tick: 0,
        data: { founders: 50, chemical: true }
    });

    assert.match(event.description, /50 founding organisms/);
    assert.match(event.description, /finite chemical reserves/);
    assert.equal(event.day, "0.000");
});

test("legacy genesis descriptions preserve their food measurements", () => {
    const event = formatChronicleEvent({
        type: "genesis",
        tick: 0,
        data: { founders: 50, food: 250 }
    });

    assert.match(event.description, /250 food resources/);
});
