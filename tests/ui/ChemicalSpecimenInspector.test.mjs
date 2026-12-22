import { test } from "node:test";
import assert from "node:assert/strict";

import { CHEMICAL_CONFIG } from "../../src/config.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";
import { getChemicalSpecimenValues } from "../../src/ui/ChemicalSpecimenInspector.js";
import { findOrganismAtPointer } from "../../src/ui/OrganismSelection.js";

function createWorld() {
    return createChemicalWorld({
        ...CHEMICAL_CONFIG,
        width: 40,
        height: 40,
        foundingPopulation: 1
    });
}

test("chemical specimen observations preserve biological identity", () => {
    const world = createWorld();
    const organism = world.organisms[0];
    const values = getChemicalSpecimenValues(organism, world);

    assert.equal(values.Generation, 1);
    assert.equal(values.Lineage, "#1");
    assert.equal(values.Parent, "Founder");
    assert.equal(values.Age, "0.00 days");
});

test("chemical specimen observations expose independent energy stocks", () => {
    const world = createWorld();
    const organism = world.organisms[0];
    const values = getChemicalSpecimenValues(organism, world);

    assert.equal(values["Usable energy"], "20");
    assert.equal(values["Dissipated energy"], "5");
    assert.equal(
        Number(values["Structural biomass"]),
        Number(organism.chemistry.structure.biomass.toPrecision(6))
    );

    assert.equal(Object.hasOwn(values, "Food consumed"), false);
});

test("chemical organisms can be selected through canvas coordinates", () => {
    const world = createWorld();
    const organism = world.organisms[0];
    const canvas = {
        width: 40,
        height: 40,
        getBoundingClientRect() {
            return {
                left: 0,
                top: 0,
                width: 80,
                height: 80
            };
        }
    };

    const selected = findOrganismAtPointer({
        clientX: organism.x * 2,
        clientY: organism.y * 2
    }, canvas, world);

    assert.equal(selected.id, organism.id);
});