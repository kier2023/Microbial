import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { parseResearchData } from "../../experiments/tools/research-visualiser/DataParser.js";

const source = JSON.parse(
    readFileSync(
        new URL(
            "../../experiments/research/EXP-006/data/analysis.json",
            import.meta.url
        ),
        "utf8"
    )
);

test("dormancy analysis exposes all fourteen research datasets", () => {
    const dataset = parseResearchData(source);

    assert.equal(dataset.type, "dormancy-analysis");
    assert.equal(dataset.tables.length, 14);

    assert.equal(
        dataset.tables.find(table => table.id === "runs").rows.length,
        10
    );

    assert.equal(
        dataset.tables.find(table => table.id === "comparisons").rows.length,
        5
    );
});

test("dormancy survival curves preserve right-censored observations", () => {
    const dataset = parseResearchData(source);
    const survival = dataset.tables.find(table => table.id === "survival");

    const terminal = survival.rows.find(row =>
        row.group === "experimental" && row.elapsedDays === 220
    );

    assert.ok(
        Math.abs(terminal.survivalPercent - 40) < 1e-10
    );
    assert.equal(terminal.censored, 2);
    assert.equal(terminal.extinctions, 0);
});

test("feeding datasets expose distinct outcome measurements", () => {
    const dataset = parseResearchData(source);

    const episodes = dataset.tables.find(
        table => table.id === "dormancy-episodes"
    );

    const first = episodes.rows.find(row => row.seed === 1);

    assert.equal(first.fedEpisodes, 3008);
    assert.equal(first.unfedEpisodes, 2520);

    assert.equal(
        first.meanUnfedEnergySpent,
        source.results[0].episodes.reactivation.unfed.metabolicEnergySpent.mean
    );
});

test("physiological activity preserves the final dormant survivor", () => {
    const dataset = parseResearchData(source);

    const activity = dataset.tables.find(
        table => table.id === "dormancy-activity-1"
    );

    const terminal = activity.rows.at(-1);

    assert.equal(terminal.elapsedDays, 220);
    assert.equal(terminal["snapshot.population"], 1);
    assert.equal(terminal["snapshot.dormancy.activePopulation"], 0);
    assert.equal(terminal["snapshot.dormancy.dormantPopulation"], 1);
});

test("dormancy analysis rejects duplicate seeds", () => {
    const invalid = structuredClone(source);

    invalid.results[1].seed = invalid.results[0].seed;

    assert.throws(() => parseResearchData(invalid));
});

test("dormancy analysis rejects inconsistent physiological populations", () => {
    const invalid = structuredClone(source);

    invalid.results[0].dormancy.observations[0]
        .snapshot.dormancy.dormantPopulation++;

    assert.throws(
        () => parseResearchData(invalid),
        /Invalid physiological population/
    );
});