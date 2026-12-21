import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { verifySpatialArchive } from "../../experiments/research/EXP-005/VerifyArchive.mjs";

const root = new URL("../../experiments/research/EXP-005/", import.meta.url);
const read = path => readFileSync(new URL(path, root));

function altered(path, change) {
    return filename => {
        const bytes = read(filename);
        return filename === path ? change(bytes) : bytes;
    };
}

test("EXP-005 archive checks original hashes, matched windows, replay and figures", () => {
    assert.deepEqual(verifySpatialArchive(), {
        runs: 20,
        observations: 3448,
        hashes: 27,
        pilotRuns: 3,
        pilotObservations: 522,
        comparableSeeds: 20,
        foragingTicks: 1065,
        figurePairs: 6
    });
});

test("EXP-005 archive rejects even byte-only changes to raw evidence", () => {
    const reader = altered("data/full/raw/seed-15.json", bytes =>
        Buffer.concat([bytes, Buffer.from(" ")])
    );
    assert.throws(() => verifySpatialArchive(reader), /checksum mismatch/);
});

test("EXP-005 archive rejects altered derived window comparisons", () => {
    const reader = altered("data/analysis.json", bytes => {
        const analysis = JSON.parse(bytes);
        analysis.results[0].change.enrichmentDifference++;
        return Buffer.from(JSON.stringify(analysis));
    });
    assert.throws(() => verifySpatialArchive(reader), /derived analysis differs/);
});

test("EXP-005 archive rejects a discontinuous diagnostic energy trace", () => {
    const reader = altered("data/seed-15-diagnostics.json", bytes => {
        const diagnostic = JSON.parse(bytes);
        diagnostic.trace[1].energy++;
        return Buffer.from(JSON.stringify(diagnostic));
    });
    assert.throws(() => verifySpatialArchive(reader), /seed-15 diagnostic/);
});

test("EXP-005 archive rejects a modified exported observation", () => {
    const reader = altered("figures/seed-15-terminal-energy-depletion.csv", bytes =>
        Buffer.from(bytes.toString("utf8").replace(/,180\.55,0$/, ",180.55,1"))
    );
    assert.throws(() => verifySpatialArchive(reader), /figure CSV differs/);
});

test("EXP-005 archive rejects incorrect figure dimensions", () => {
    const reader = altered("figures/pre-extinction-spatial-enrichment.png", bytes => {
        const image = Buffer.from(bytes);
        image.writeUInt32BE(1000, 16);
        return image;
    });
    assert.throws(() => verifySpatialArchive(reader), /pre-extinction-spatial-enrichment/);
});
