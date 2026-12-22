import { test } from "node:test";
import assert from "node:assert/strict";

import { CHEMICAL_CONFIG } from "../../src/config.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";
import { formatEnergy, getChemicalOverviewValues, WorldOverview } from "../../src/ui/WorldOverview.js";

test("chemical world overviews expose biological and energetic measurements", () => {
    const world = createChemicalWorld(CHEMICAL_CONFIG);
    const values = getChemicalOverviewValues(world, world.observe());

    assert.equal(values.day, 1);
    assert.equal(values.population, 50);
    assert.equal(values["active-population"], 50);
    assert.equal(values["dormant-population"], 0);
    assert.equal(values.generation, 1);
    assert.equal(values.necromass, 0);
    assert.equal(values["chemical-energy"], "802.35k");
    assert.equal(values["usable-energy"], "1.00k");
    assert.equal(values["dissipated-energy"], "250");
    assert.equal(values["total-energy"], "803.60k");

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
test("energy statistics use compact values without changing the underlying observations", () => {
    assert.equal(formatEnergy(540041.52), "540.04k");
    assert.equal(formatEnergy(98062.68), "98.06k");
    assert.equal(formatEnergy(165495.8), "165.50k");
    assert.equal(formatEnergy(803600), "803.60k");
    assert.equal(formatEnergy(0), "0");
    assert.equal(formatEnergy(0.125), "0.13");
    assert.equal(formatEnergy(1234567), "1.23m");

    const world = createChemicalWorld(CHEMICAL_CONFIG);
    const observation = world.observe();
    const overview = Object.create(WorldOverview.prototype);
    overview.isChemical = true;
    overview.elements = Object.fromEntries(
        Object.keys(getChemicalOverviewValues(world, observation)).map(key => [key, {}])
    );
    overview.status = { parentElement: { dataset: {} } };

    overview.update({ world, latestObservation: observation });

    assert.equal(overview.elements["total-energy"].textContent, "803.60k");
    assert.equal(overview.elements["total-energy"].title, String(observation.energy.total));
    assert.equal(overview.elements["chemical-energy"].title, String(observation.energy.chemical));
});
