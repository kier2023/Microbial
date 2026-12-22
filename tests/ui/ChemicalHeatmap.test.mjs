import { test } from "node:test";
import assert from "node:assert/strict";

import { ChemicalEnvironment } from "../../src/engine/ChemicalEnvironment.js";
import { COMPOUND_IDS } from "../../src/chemistry/Compounds.js";
import { CHEMICAL_HEATMAP_MAXIMA, createChemicalHeatmapPixels } from "../../src/rendering/ChemicalHeatmap.js";
import { chemicalEnvironmentOptionsMarkup, chemicalEnvironmentLegendMarkup } from "../../src/ui/components/EnvironmentControls.js";

test("chemical heatmaps support every registered compound", () => {
    assert.deepEqual(
        Object.keys(CHEMICAL_HEATMAP_MAXIMA).sort(),
        [...COMPOUND_IDS].sort()
    );

    const environment = new ChemicalEnvironment(40, 40, 20);

    for (const compoundId of COMPOUND_IDS) {
        const pixels = createChemicalHeatmapPixels(
            environment,
            compoundId
        );

        assert.equal(pixels.length, 16);
    }
});

test("chemical heatmaps represent compound availability spatially", () => {
    const environment = new ChemicalEnvironment(40, 40, 20);

    environment.inventoryAt(30, 10).add("glucose", 2);
    environment.inventoryAt(10, 30).add("glucose", 4);
    environment.inventoryAt(30, 30).add("glucose", 8);

    const pixels = createChemicalHeatmapPixels(
        environment,
        "glucose"
    );

    assert.deepEqual([...pixels], [
        8, 18, 14, 255,
        121, 117, 78, 255,
        234, 215, 142, 255,
        234, 215, 142, 255
    ]);
});

test("chemical heatmaps distinguish individual compounds", () => {
    const environment = new ChemicalEnvironment(40, 40, 20);

    environment.inventoryAt(10, 10).add("glucose", 4);

    const glucose = createChemicalHeatmapPixels(
        environment,
        "glucose"
    );

    const oxygen = createChemicalHeatmapPixels(
        environment,
        "oxygen"
    );

    assert.notDeepEqual(glucose, oxygen);

    assert.deepEqual([...oxygen.slice(0, 4)], [
        8, 18, 14, 255
    ]);
});

test("chemical heatmap scales remain constant between observations", () => {
    const environment = new ChemicalEnvironment(40, 40, 20);

    environment.inventoryAt(10, 10).add("glucose", 4);

    const first = createChemicalHeatmapPixels(
        environment,
        "glucose"
    );

    environment.inventoryAt(10, 10).remove("glucose", 2);

    const second = createChemicalHeatmapPixels(
        environment,
        "glucose"
    );

    assert.ok(second[0] < first[0]);
    assert.ok(second[1] < first[1]);
    assert.ok(second[2] < first[2]);
});

test("chemical heatmaps preserve environmental matter", () => {
    const environment = new ChemicalEnvironment(40, 40, 20);

    environment.inventoryAt(10, 10).add("glucose", 4);
    environment.inventoryAt(30, 30).add("oxygen", 6);

    const before = environment.compoundTotals();

    for (const compoundId of COMPOUND_IDS) {
        createChemicalHeatmapPixels(environment, compoundId);
    }

    assert.deepEqual(environment.compoundTotals(), before);
});

test("chemical heatmaps reject unknown compounds", () => {
    const environment = new ChemicalEnvironment(40, 40, 20);

    assert.throws(() => {
        createChemicalHeatmapPixels(environment, "toxins");
    }, RangeError);
});

test("chemical environmental controls expose every registered compound", () => {
    for (const compoundId of COMPOUND_IDS) {
        assert.ok(
            chemicalEnvironmentOptionsMarkup.includes(
                `value="${compoundId}"`
            )
        );
    }
});

test("chemical environmental legends preserve fixed display scales", () => {
    const markup = chemicalEnvironmentLegendMarkup("glucose");

    assert.ok(markup.includes("Glucose"));
    assert.ok(markup.includes("<span>0</span>"));
    assert.ok(markup.includes("<span>2</span>"));
    assert.ok(markup.includes("<span>4+</span>"));
});

test("ecosystem view does not display a chemical legend", () => {
    assert.equal(
        chemicalEnvironmentLegendMarkup("ecosystem"),
        ""
    );
});