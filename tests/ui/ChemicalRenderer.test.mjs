import { test } from "node:test";
import assert from "node:assert/strict";

import { drawChemicalOrganism, drawChemicalNecromass, drawChemicalWorld } from "../../src/rendering/ChemicalRenderer.js";

function createContext() {
    const calls = [];
    const stack = [];

    const ctx = {
        globalAlpha: 1,

        save() {
            stack.push(this.globalAlpha);
        },

        restore() {
            this.globalAlpha = stack.pop();
        },

        stroke() {
            calls.push([
                "stroke",
                this.strokeStyle,
                this.globalAlpha
            ]);
        }
    };

    for (const method of [
        "beginPath",
        "translate",
        "arc",
        "fill",
        "fillRect",
        "drawImage",
        "setLineDash",
        "moveTo",
        "lineTo",
        "fillText"
    ]) {
        ctx[method] = (...args) => {
            calls.push([method, ...args]);
        };
    }

    return { ctx, calls };
}

function createOrganism(dormant = false) {
    return {
        id: 1,
        x: 20,
        y: 30,
        dormant,
        genome: {
            get: trait => trait === "hue" ? 120 : undefined
        },
        chemistry: {
            structure: {
                biomass: 3
            }
        }
    };
}

test("chemical organism rendering uses structural biomass", () => {
    const { ctx, calls } = createContext();

    drawChemicalOrganism(ctx, createOrganism());

    assert.ok(calls.some(call =>
        call[0] === "arc" && call[3] === 3
    ));

    assert.ok(calls.some(call =>
        call[0] === "stroke" &&
        call[1] === "hsl(120, 65%, 60%)"
    ));
});

test("dormant chemical organisms retain their physiological indicator", () => {
    const { ctx, calls } = createContext();

    drawChemicalOrganism(ctx, createOrganism(true));

    assert.ok(calls.some(call =>
        call[0] === "stroke" && call[1] === "#d6b46c"
    ));

    assert.ok(calls.some(call =>
        call[0] === "setLineDash"
    ));
});

test("chemical necromass fades according to decomposition progress", () => {
    const { ctx, calls } = createContext();

    drawChemicalNecromass(ctx, {
        x: 20,
        y: 30,
        decompositionProgress: 0.5,
        origin: {
            organismId: 1,
            structuralBiomass: 3,
            hue: 120
        }
    });

    const stroke = calls.find(call => call[0] === "stroke");

    assert.equal(stroke[2], 0.375);
    assert.equal(ctx.globalAlpha, 1);
});

test("chemical worlds render without legacy food particles", () => {
    const { ctx, calls } = createContext();

    const world = {
        width: 1600,
        height: 1000,
        organisms: [createOrganism()],
        necromass: []
    };

    drawChemicalWorld(ctx, world, 1);

    assert.deepEqual(calls[0], [
        "fillRect", 0, 0, 1600, 1000
    ]);

    assert.ok(calls.some(call => call[0] === "fillText" && call[1] === "#1"));
});

test("chemical rendering ignores unavailable selected organisms", () => {
    const { ctx, calls } = createContext();

    drawChemicalWorld(ctx, {
        width: 1600,
        height: 1000,
        organisms: [createOrganism()],
        necromass: []
    }, 999);

    assert.equal(
        calls.some(call => call[0] === "fillText"),
        false
    );
});