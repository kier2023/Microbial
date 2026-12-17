import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const revision = "b4b9f19136f704ecef2acae76e081e46d302b0dd";
const tolerance = 1e-7;
const root = new URL("./research/", import.meta.url);
const read = path => readFileSync(new URL(path, root));
const json = path => JSON.parse(read(path).toString("utf8").replace(/^\uFEFF/, ""));
const fields = [
    "nutrients", "foodSubstrate", "biomass", "storedSubstrate",
    "fuel", "necromass", "waste", "toxins"
];

let checkedSnapshots = 0;

function loadRuns(id, count, days) {
    return Array.from({ length: count }, (_, index) => {
        const seed = index + 1;
        const run = json(`${id}/data/raw/seed-${seed}.json`);
        const { metadata, summary, snapshots } = run;
        const label = `${id} seed ${seed}`;

        assert.equal(metadata.revision, revision, label);
        assert.equal(metadata.dirtyWorkingTree, false, label);
        assert.equal(metadata.seed, seed, label);
        assert.equal(summary.seed, seed, label);
        assert.equal(summary.requestedDays, days, label);
        assert.equal(snapshots.length, summary.snapshots, label);
        assert.equal(snapshots[0].tick, 0, label);
        assert.equal(snapshots.at(-1).tick, summary.completedTicks, label);
        assert.equal(snapshots.at(-1).extinct, summary.extinct, label);
        assert.ok(summary.extinct || summary.completedTicks === summary.requestedTicks, label);

        let previous = -1;

        for (const snapshot of snapshots) {
            const { environment } = snapshot;
            const stocks = fields.map(field => environment[field]);

            assert.ok(snapshot.tick > previous, label);
            previous = snapshot.tick;

            assert.ok(stocks.every(value => Number.isFinite(value) && value >= 0), label);
            assert.ok(Math.abs(stocks.reduce((sum, value) => sum + value, 0)
                - metadata.configuration.culture.initialNutrients) <= tolerance, label);
            assert.ok(Math.abs(environment.toxinsProduced
                - environment.toxinsDegraded - environment.toxins) <= tolerance, label);
            assert.equal(snapshot.population, snapshot.births - snapshot.deaths, label);
            assert.ok(snapshot.toxicityDeaths <= snapshot.deaths, label);

            checkedSnapshots++;
        }

        return run;
    });
}

const baseline = loadRuns("EXP-001", 5, 100);
const extended = loadRuns("EXP-002", 10, 1000);

for (const [index, run] of baseline.entries()) {
    assert.deepEqual(run.snapshots, extended[index].snapshots.filter(
        snapshot => snapshot.tick <= run.summary.completedTicks
    ), `Seed ${index + 1} snapshot prefix differs`);
}

const manifestPath = "EXP-001/data/raw/SHA256SUMS.csv";
const manifest = read(manifestPath).toString("utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/);
assert.equal(manifest.shift(), '"Algorithm","Hash","File"');

let hashes = 0;

for (const line of manifest) {
    const match = line.match(/^"SHA256","([a-fA-F0-9]{64})","([a-zA-Z0-9_.-]+)"$/);
    assert.ok(match, "Invalid checksum manifest row");

    const [, expected, filename] = match;
    const actual = createHash("sha256").update(read(`EXP-001/data/raw/${filename}`)).digest("hex");

    assert.equal(actual, expected.toLowerCase(), filename);
    hashes++;
}

assert.equal(hashes, 7);

const diagnostic = json("EXP-003/data/observations.json");
assert.equal(diagnostic.revision, revision);
assert.equal(diagnostic.observations.length, 72);

for (const seed of [1, 2, 4]) {
    const observations = diagnostic.observations.filter(row => row.seed === seed);
    const original = extended[seed - 1];

    for (const row of observations) {
        assert.equal(row.attempts, row.successes + row.capacityLimited + row.nutrientFailures);
        assert.ok(row.eligibleCells >= 0 && row.eligibleCells <= 4000);
    }

    const terminal = observations.at(-1);
    assert.equal(terminal.tick, original.summary.completedTicks);
    assert.equal(terminal.population, 0);
    assert.equal(terminal.nutrients.toFixed(2), original.snapshots.at(-1).environment.nutrients.toFixed(2));
}

console.log(`Verified 15 original runs, ${checkedSnapshots} snapshots, ${hashes} original hashes, five matching snapshot prefixes and 72 diagnostic observations.`);
