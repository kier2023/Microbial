import { test } from "node:test";
import assert from "node:assert/strict";

import { CHEMICAL_CONFIG } from "../../src/config.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";
import { getChemicalOverviewValues } from "../../src/ui/WorldOverview.js";

test("chemical world overviews expose biological and energetic measurements", () => {
    const world = createChemicalWorld(CHEMICAL_CONFIG);
    const values = getChemicalOverviewValues(world, world.observe());

    assert.equal(values.day, 1);
    assert.equal(values.population, 50);
    assert.equal(values["active-population"], 50);
    assert.equal(values["dormant-population"], 0);
    assert.equal(values.generation, 1);
    assert.equal(values.necromass, 0);
    assert.equal(values["chemical-energy"], "802,350");
    assert.equal(values["usable-energy"], "1,000");
    assert.equal(values["dissipated-energy"], "250");
    assert.equal(values["total-energy"], "803,600");

    assert.equal(Object.hasOwn(values, "food"), false);
});

test("chemical world overviews observe advancing biological time", () => {
    const world = createChemicalWorld({
        ...CHEMICAL_CONFIG,
        width: 40,
        height: 40,
        foundingPopulation: 3
    });

    const observation = world.step();
    const values = getChemicalOverviewValues(world, observation);

    assert.equal(values.tick, "1");
    assert.equal(values.population, world.population);
    assert.equal(values.births, world.totalBirths);
    assert.equal(values.deaths, world.totalDeaths);
});