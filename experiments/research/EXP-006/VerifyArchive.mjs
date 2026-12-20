import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { analyseDormancyPair, summariseDormancyCohort } from "./DormancyAnalysis.mjs";

const REVISION = "143a5a1c76bbc2207bc8fed8cf6824cf99931175";
const SEEDS = [1, 2, 3, 4, 5];
const TOLERANCE = 1e-7;

const STOCKS = [
    "nutrients",
    "foodSubstrate",
    "biomass",
    "storedSubstrate",
    "fuel",
    "necromass",
    "waste",
    "toxins"
];

const originalRead = path => readFileSync(new URL(path, import.meta.url));
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const count = value => Number.isSafeInteger(value) && value >= 0;
const sum = values => values.reduce((total, value) => total + value, 0);

function verifyRun(run, seed, enabled) {
    const { configuration, summary, snapshots } = run;

    const label = `EXP-006 seed ${seed}, ${summary.condition}`;

    assert.equal(summary.seed, seed, label);
    assert.equal(configuration.dormancy.enabled, enabled, label);
    assert.equal(
        summary.condition,
        enabled ? "dormancy" : "control",
        label
    );

    assert.equal(configuration.world.ticksPerDay, 300);
    assert.equal(configuration.culture.initialNutrients, 10000);
    assert.equal(configuration.population.initialCount, 50);

    assert.equal(configuration.dormancy.energyThreshold, 0.25);
    assert.equal(configuration.dormancy.metabolicMultiplier, 0.1);
    assert.equal(configuration.dormancy.sensingInterval, 30);

    assert.equal(summary.requestedDays, 220);
    assert.equal(summary.requestedTicks, 66000);

    assert.ok(
        count(summary.completedTicks)
        && summary.completedTicks <= summary.requestedTicks,
        label
    );

    assert.equal(summary.completedDays, summary.completedTicks / 300);
    assert.equal(summary.censored, !summary.extinct);

    assert.equal(
        summary.extinctionTick,
        summary.extinct ? summary.completedTicks : null
    );

    assert.ok(
        summary.extinct || summary.completedTicks === 66000,
        label
    );

    assert.equal(
        snapshots.length,
        Math.ceil(summary.completedTicks / 300) + 1,
        label
    );

    assert.equal(snapshots.length, summary.observations, label);

    let maxConservationError = 0;
    let maxToxinError = 0;

    for (const [index, snapshot] of snapshots.entries()) {
        const context = `${label}, tick ${snapshot.tick}`;

        assert.equal(
            snapshot.tick,
            Math.min(index * 300, summary.completedTicks),
            context
        );

        assert.ok([
            snapshot.population,
            snapshot.births,
            snapshot.deaths,
            snapshot.toxicityDeaths
        ].every(count), context);

        assert.equal(
            snapshot.population,
            snapshot.births - snapshot.deaths,
            context
        );

        assert.ok(snapshot.toxicityDeaths <= snapshot.deaths, context);

        assert.equal(
            snapshot.extinct,
            snapshot.population === 0,
            context
        );

        assert.equal(
            snapshot.extinct,
            summary.extinct && index === snapshots.length - 1,
            context
        );

        const environment = snapshot.environment;
        const stocks = STOCKS.map(field => environment[field]);

        assert.ok(
            stocks.every(value => Number.isFinite(value) && value >= 0),
            context
        );

        assert.ok(
            Math.abs(sum(stocks) - configuration.culture.initialNutrients) <= TOLERANCE, context
        );

        assert.ok(
            environment.conservationError >= 0
            && environment.conservationError <= TOLERANCE,
            context
        );

        const toxinError = Math.abs(
            environment.toxinsProduced - environment.toxinsDegraded - environment.toxins
        );

        assert.ok(toxinError <= TOLERANCE, context);

        maxConservationError = Math.max(
            maxConservationError,
            environment.conservationError
        );

        maxToxinError = Math.max(maxToxinError, toxinError);

        if (enabled) {
            const state = snapshot.dormancy;

            assert.ok([
                state.activePopulation,
                state.dormantPopulation,
                state.entries,
                state.reactivations,
                state.totalTicks,
                state.deaths
            ].every(count), context);

            assert.equal(
                state.activePopulation + state.dormantPopulation,
                snapshot.population,
                context
            );

            assert.equal(
                state.entries,
                state.reactivations + state.deaths + state.dormantPopulation,
                context
            );

            assert.equal(
                state.dormantShare,
                snapshot.population ? state.dormantPopulation / snapshot.population * 100 : null,
                context
            );

            assert.ok(Object.values(state.deathsByCause).every(count));

            assert.equal(
                sum(Object.values(state.deathsByCause)),
                state.deaths,
                context
            );

            if (index > 0) {
                const previous = snapshots[index - 1].dormancy;

                for (const field of [
                    "entries", "reactivations", "totalTicks", "deaths"
                ]) {
                    assert.ok(state[field] >= previous[field], context);
                }
            }
        } else {
            assert.equal(snapshot.dormancy, undefined, context);
        }
    }

    const terminal = snapshots.at(-1);

    for (const field of [
        "population", "births", "deaths",
        "toxicityDeaths", "mutations", "highestGeneration"
    ]) {
        assert.equal(summary[field], terminal[field], label);
    }

    assert.equal(summary.survivingLineages, terminal.lineages);
    assert.equal(summary.remainingFood, terminal.food);
    assert.equal(summary.remainingNutrients, terminal.environment.nutrients);
    assert.equal(summary.remainingToxins, terminal.environment.toxins);

    assert.equal(summary.maximumConservationError, maxConservationError);
    assert.equal(summary.maximumToxinError, maxToxinError);

    if (enabled) {
        const state = terminal.dormancy;

        assert.equal(summary.activePopulation, state.activePopulation);
        assert.equal(summary.dormantPopulation, state.dormantPopulation);
        assert.equal(summary.dormancyEntries, state.entries);
        assert.equal(summary.reactivations, state.reactivations);
        assert.equal(summary.totalDormancyTicks, state.totalTicks);
        assert.equal(summary.dormantDeaths, state.deaths);

        assert.deepEqual(
            summary.dormantDeathsByCause,
            state.deathsByCause
        );
    } else {
        for (const field of [
            "dormantPopulation", "dormancyEntries",
            "reactivations", "totalDormancyTicks", "dormantDeaths"
        ]) {
            assert.equal(summary[field], 0, label);
        }
    }
}

function verifyGenesis(control, experimental) {
    const configuration = run => ({
        ...run.configuration,
        dormancy: {
            ...run.configuration.dormancy,
            enabled: false
        }
    });

    assert.deepEqual(
        configuration(control),
        configuration(experimental)
    );

    const { dormancy, ...snapshot } = experimental.snapshots[0];

    assert.deepEqual(snapshot, control.snapshots[0]);
    assert.equal(dormancy.dormantPopulation, 0);

    assert.deepEqual(
        control.chronicle[0],
        experimental.chronicle[0]
    );
}

function verifyFigures(read, results) {
    function csv(name, rows) {
        const actual = read(`figures/${name}.csv`).toString("utf8").replace(/\r\n/g, "\n");

        assert.equal(
            actual,
            rows.join("\n"),
            `EXP-006 figure CSV differs: ${name}`
        );

        const png = read(`figures/${name}.png`);

        assert.ok(png.length >= 45, name);
        assert.equal(
            png.subarray(0, 8).toString("hex"),
            "89504e470d0a1a0a",
            name
        );

        assert.equal(png.readUInt32BE(8), 13);
        assert.equal(png.toString("ascii", 12, 16), "IHDR");
        assert.equal(png.readUInt32BE(16), 2200);
        assert.equal(png.readUInt32BE(20), 1200);

        assert.equal(
            png.subarray(-12).toString("hex"),
            "0000000049454e44ae426082",
            name
        );
    }

    function series(name, fields) {
        csv(name, [
            '"series","group","field","x","y"',
            ...fields.flatMap(([field, pairs]) =>
                pairs.map(([x, y]) =>
                    `"${field}",,"${field}",${x},${y}`
                )
            )
        ]);
    }

    const seedValues = measure => results.map(result => [
        result.seed,
        measure(result)
    ]);

    series("observed-ecosystem-persistence-by-seed", [
        ["controlDays", seedValues(
            result => result.control.summary.completedDays
        )],
        ["experimentalDays", seedValues(
            result => result.dormancy.summary.completedDays
        )]
    ]);

    series("feeding-outcomes-following-reactivation", [
        ["fedEpisodes", seedValues(
            result => result.episodes.reactivation.fed.episodes
        )],
        ["unfedEpisodes", seedValues(
            result => result.episodes.reactivation.unfed.episodes
        )]
    ]);

    series("metabolic-expenditure-without-feeding", [
        ["meanUnfedEnergySpent", seedValues(
            result => result.episodes.reactivation.unfed.metabolicEnergySpent.mean
        )]
    ]);

    series("mortality-during-physiological-dormancy", [
        ...["starvation", "old age", "toxicity"].map(cause => [
            `dormancy.deathsByCause.${cause}`,
            seedValues(result => result.episodes.dormancy.deathsByCause[cause])
        ])
    ]);

    const seed1 = results.find(result => result.seed === 1);

    series("physiological-population-dynamics-seed-1", [
        ...["activePopulation", "dormantPopulation"].map(field => [
            `snapshot.dormancy.${field}`,
            seed1.dormancy.observations.map(observation => [
                observation.elapsedDays,
                observation.snapshot.dormancy[field]
            ])
        ])
    ]);

    csv("remaining-environmental-nutrient-reserves", [
        '"seed","field","control","experimental","difference","status"',
        ...results.map(result => {
            const control = result.control.summary.remainingNutrients;
            const experimental = result.dormancy.summary.remainingNutrients;

            return `${result.seed},"remainingNutrients",${control},${experimental},${experimental - control},"complete"`;
        })
    ]);

    const survivalRows = [];

    for (const group of ["control", "experimental"]) {
        const condition = group === "experimental" ? "dormancy" : group;

        const observations = results.map(
            result => result[condition].summary
        );

        const times = [...new Set(
            observations.map(summary => summary.completedDays)
        )].sort((a, b) => a - b);

        let atRisk = observations.length;
        let survival = 1;

        survivalRows.push(
            `"${group}","${group}","survivalPercent",0,100,0`
        );

        for (const time of times) {
            const events = observations.filter(
                summary => summary.completedDays === time
            );

            const deaths = events.filter(summary => summary.extinct).length;
            const censored = events.length - deaths;

            survival *= 1 - deaths / atRisk;

            survivalRows.push(
                `"${group}","${group}","survivalPercent",${time},${survival * 100},${censored}`
            );

            atRisk -= events.length;
        }
    }

    csv("ecosystem-persistence-under-physiological-dormancy", [
        '"series","group","field","x","y","censored"',
        ...survivalRows
    ]);
}

export function verifyDormancyArchive(read = originalRead) {
    const prefix = "data/full/";

    const manifestBytes = read(prefix + "SHA256SUMS.json");
    const manifest = JSON.parse(manifestBytes);

    const expectedFiles = [
        "metadata.json",
        "summary.json",
        ...SEEDS.flatMap(seed => [
            `raw/seed-${seed}-control.json`,
            `raw/seed-${seed}-dormancy.json`,
            `raw/seed-${seed}-diagnostics.json`
        ])
    ];

    assert.deepEqual(
        manifest.map(entry => entry.file).sort(),
        expectedFiles.sort()
    );

    const files = new Map();

    for (const entry of manifest) {
        assert.match(entry.sha256, /^[a-f0-9]{64}$/);

        const bytes = read(prefix + entry.file);

        assert.equal(
            sha256(bytes),
            entry.sha256,
            `EXP-006 checksum mismatch: ${entry.file}`
        );

        files.set(entry.file, JSON.parse(bytes));
    }

    const metadata = files.get("metadata.json");
    const recorded = files.get("summary.json");

    assert.equal(metadata.experiment, "EXP-006");
    assert.equal(metadata.revision, REVISION);
    assert.equal(metadata.requestedDays, 220);
    assert.equal(metadata.randomGenerator, "LCG32");
    assert.equal(metadata.primaryRuns, 10);
    assert.equal(metadata.diagnosticReplays, 5);
    assert.deepEqual(metadata.seeds, SEEDS);

    assert.equal(recorded.experiment, "EXP-006");
    assert.equal(recorded.revision, REVISION);

    assert.deepEqual(
        recorded.comparisons.map(comparison => comparison.seed),
        SEEDS
    );

    const results = [];
    const diagnostics = [];

    let observations = 0;
    let replayObservations = 0;

    for (const seed of SEEDS) {
        const control = files.get(`raw/seed-${seed}-control.json`);
        const experimental = files.get(`raw/seed-${seed}-dormancy.json`);
        const replay = files.get(`raw/seed-${seed}-diagnostics.json`);

        const comparison = recorded.comparisons.find(
            record => record.seed === seed
        );

        verifyRun(control, seed, false);
        verifyRun(experimental, seed, true);
        verifyGenesis(control, experimental);

        assert.deepEqual(comparison.control, control.summary);
        assert.deepEqual(comparison.dormancy, experimental.summary);

        assert.equal(comparison.genesis.verified, true);
        assert.equal(comparison.genesis.seed, seed);

        assert.deepEqual(comparison.replay, {
            seed,
            verified: true,
            matchingObservations: experimental.snapshots.length,
            dormantEpisodes: replay.diagnostics.dormantEpisodes.length,
            activeEpisodes: replay.diagnostics.activeEpisodes.length
        });

        assert.equal(
            comparison.observedDurationDifferenceTicks,
            experimental.summary.completedTicks - control.summary.completedTicks
        );

        results.push(
            analyseDormancyPair(control, experimental, replay)
        );

        diagnostics.push(replay.diagnostics);

        observations += control.snapshots.length + experimental.snapshots.length;

        replayObservations += replay.snapshots.length;
    }

    const cohort = summariseDormancyCohort(results, diagnostics);

    const analysis = JSON.parse(read("data/analysis.json"));

    assert.deepEqual(analysis, {
        type: "dormancy-analysis",
        schemaVersion: 1,
        experiment: "EXP-006",

        source: {
            revision: REVISION,
            manifestSHA256: sha256(manifestBytes)
        },

        methodology: {
            requestedDays: 220,
            duration: "Observed duration restricted to experiment horizon",
            aggregation: "Equal-weight seed-level persistence comparisons",
            episodeAggregation: "Pooled descriptive episode measurements",
            feedingSuccess: "Food consumed during completed reactivation episode",
            censoredEpisodes: "Reported separately from completed episodes"
        },

        seeds: SEEDS,
        results,
        cohort
    }, "EXP-006 derived analysis differs from original evidence");

    verifyFigures(read, results);

    const totals = {
        runs: SEEDS.length * 2,
        observations,
        hashes: manifest.length,
        replays: SEEDS.length,
        replayObservations,

        dormantEpisodes: cohort.episodes.dormancy.entries,
        activeEpisodes: cohort.episodes.reactivation.episodes,

        censoredRuns: cohort.dormancyCensored,
        figurePairs: 7
    };

    assert.deepEqual(totals, {
        runs: 10,
        observations: 1878,
        hashes: 17,
        replays: 5,
        replayObservations: 1011,
        dormantEpisodes: 17804,
        activeEpisodes: 16949,
        censoredRuns: 2,
        figurePairs: 7
    });

    return totals;
}