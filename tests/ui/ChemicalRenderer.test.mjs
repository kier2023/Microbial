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
        "ellipse",
        "rotate",
        "quadraticCurveTo",
        "closePath",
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
        direction: Math.PI / 2,
        genome: {
            get: trait => ({ hue: 120, bodyRatio: 0.8, eyeCount: 3, spikeCount: 5, tailLength: 2 })[trait]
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
        call[0] === "ellipse" && call[3] === 3 * 1.5 * 1.25 && call[4] === 3 * 1.5 * 0.8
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
test("chemical anatomy renders genetically defined flagellum, spikes, body and eyes", () => {
    const { ctx, calls } = createContext();

    drawChemicalOrganism(ctx, createOrganism(), 10);

    assert.deepEqual(calls.find(call => call[0] === "rotate"), ["rotate", Math.PI / 2]);
    assert.equal(calls.filter(call => call[0] === "closePath").length, 5);
    assert.equal(calls.filter(call => call[0] === "arc").length, 6);
    assert.equal(calls.filter(call => call[0] === "ellipse").length, 2);
    const flagellum = calls.find(call => call[0] === "quadraticCurveTo");
    assert.equal(flagellum[3], -(3 * 1.5 * 1.25 + 3 * 1.5 * 2));
    assert.notEqual(flagellum[2], 0);
});

test("dormant flagella stop waving while active flagella respond to biological time", () => {
    function wave(dormant, tick) {
        const { ctx, calls } = createContext();
        drawChemicalOrganism(ctx, createOrganism(dormant), tick);
        return calls.find(call => call[0] === "quadraticCurveTo");
    }

    assert.notDeepEqual(wave(false, 1), wave(false, 2));
    assert.deepEqual(wave(true, 1), wave(true, 2));
});

test("chemical necromass preserves the original anatomy and orientation", () => {
    const { ctx, calls } = createContext();

    drawChemicalNecromass(ctx, {
        x: 20,
        y: 30,
        deathTick: 20,
        decompositionProgress: 0.5,
        origin: {
            organismId: 1,
            structuralBiomass: 3,
            direction: 2,
            genome: { hue: 120, eyeCount: 2, spikeCount: 4, tailLength: 2, bodyRatio: 0.8 }
        }
    });

    assert.deepEqual(calls.find(call => call[0] === "rotate"), ["rotate", 2]);
    assert.equal(calls.filter(call => call[0] === "arc").length, 4);
    assert.equal(calls.filter(call => call[0] === "closePath").length, 4);
});
