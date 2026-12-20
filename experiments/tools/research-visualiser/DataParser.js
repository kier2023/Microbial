import { buildSurvivalRows } from "./SurvivalData.js";
import { parseObservationalData } from "./ObservationalData.js";

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireCondition(condition, message) {
    if (!condition) {
        throw new TypeError(message);
    }
}

export function flattenRecord(record, prefix = "") {
    const entries = [];

    for (const [key, value] of Object.entries(record)) {
        const path = prefix ? `${prefix}.${key}` : key;

        if (isRecord(value)) {
            entries.push(
                ...Object.entries(flattenRecord(value, path))
            );
        } else if (value === null || typeof value === "number" || typeof value === "string" || typeof value === "boolean") {
            entries.push([path, value]);
        }
    }

    return Object.fromEntries(entries);
}

function createTable(id, label, rows) {
    const fields = [
        ...new Set(rows.flatMap(row => Object.keys(row)))
    ];

    const columns = fields.map(field => {
        const values = rows.map(row => row[field]).filter(value => value !== null && value !== undefined);

        const types = new Set(
            values.map(value => typeof value)
        );

        return {
            field,
            type: types.size === 1 ? [...types][0] : types.size === 0 ? "unknown" : "mixed"
        };
    });

    return {
        id,
        label,
        columns,
        rows
    };
}

function validateSummary(summary, seed, group) {
    requireCondition(
        isRecord(summary),
        `Missing ${group} summary for seed ${seed}.`
    );

    requireCondition(
        summary.seed === seed && summary.group === group,
        `Invalid ${group} identity for seed ${seed}.`
    );

    requireCondition(
        Number.isSafeInteger(summary.completedTicks)
        && summary.completedTicks >= 0,
        `Invalid completed ticks for seed ${seed}.`
    );

    requireCondition(
        Number.isFinite(summary.completedDays)
        && summary.completedDays >= 0,
        `Invalid completed days for seed ${seed}.`
    );

    requireCondition(
        typeof summary.extinct === "boolean",
        `Missing extinction status for seed ${seed}.`
    );
}

function validateComparison(comparison) {
    requireCondition(isRecord(comparison) 
        && Number.isInteger(comparison.seed) 
        && comparison.seed >= 0 
        && comparison.seed <= 0xffffffff, 
        "Invalid experimental seed."
    );

    const seed = comparison.seed;

    validateSummary(comparison.control, seed, "control");

    validateSummary(
        comparison.experimental,
        seed,
        "experimental"
    );

    const expectedDifference = comparison.experimental.completedDays - comparison.control.completedDays;

    requireCondition(
        Number.isFinite(comparison.survivalDifferenceDays) && Math.abs(comparison.survivalDifferenceDays - expectedDifference) < 1e-8,
        `Invalid survival difference for seed ${seed}.`
    );
}

function parsePairedSummary(comparisons) {
    requireCondition(
        comparisons.length > 0,
        "The dataset contains no experimental comparisons."
    );

    const seenSeeds = new Set();
    const runRows = [];
    const comparisonRows = [];

    for (const comparison of comparisons) {
        validateComparison(comparison);

        const seed = comparison.seed;

        requireCondition(
            !seenSeeds.has(seed),
            `Duplicate experimental seed: ${seed}.`
        );

        seenSeeds.add(seed);

        runRows.push(
            flattenRecord(comparison.control),
            flattenRecord(comparison.experimental)
        );

        comparisonRows.push({
            seed,
            controlDays: comparison.control.completedDays,
            experimentalDays: comparison.experimental.completedDays,
            survivalDifferenceDays: comparison.survivalDifferenceDays,
            controlExtinct: comparison.control.extinct,
            experimentalExtinct: comparison.experimental.extinct,
            historicalControlVerified: comparison.historicalControlVerified ?? null,
            matchingObservations: comparison.matchingObservations ?? null
        });
    }

    return {
        type: "paired-summary",
        label: "Paired experimental summary",
        tables: [
            createTable(
                "comparisons",
                "Paired comparisons",
                comparisonRows
            ),
            createTable(
                "runs",
                "Individual experimental runs",
                runRows
            ),
            createTable(
                "survival",
                "Survival curves",
                buildSurvivalRows(runRows)
            )
        ]
    };
}

function parseObservations(run, seed, group) {
    validateSummary(run.summary, seed, group);

    requireCondition(
        Array.isArray(run.observations)
        && run.observations.length > 0,
        `Missing observations for seed ${seed}, ${group}.`
    );

    let previousTick = -1;
    let previousDay = -1;

    const rows = run.observations.map(observation => {
        requireCondition(
            isRecord(observation)
            && Number.isSafeInteger(observation.tick)
            && observation.tick > previousTick
            && Number.isFinite(observation.elapsedDays)
            && observation.elapsedDays > previousDay,
            `Invalid observation sequence for seed ${seed}, ${group}.`
        );

        requireCondition(
            isRecord(observation.snapshot)
            && observation.snapshot.tick === observation.tick,
            `Invalid snapshot for seed ${seed}, ${group}.`
        );

        previousTick = observation.tick;
        previousDay = observation.elapsedDays;

        return {
            ...flattenRecord(observation),
            seed,
            group
        };
    });

    requireCondition(
        rows[0].tick === 0
        && rows[0].elapsedDays === 0,
        `Missing genesis observation for seed ${seed}, ${group}.`
    );

    requireCondition(
        rows.at(-1).tick === run.summary.completedTicks,
        `Missing terminal observation for seed ${seed}, ${group}.`
    );

    return rows;
}

function parsePairedSeed(evidence) {
    const comparison = evidence.comparison;
    const dataset = parsePairedSummary([comparison]);
    const seed = comparison.seed;

    requireCondition(
        isRecord(evidence.control)
        && isRecord(evidence.experimental),
        `Missing paired evidence for seed ${seed}.`
    );

    const control = parseObservations(
        evidence.control,
        seed,
        "control"
    );

    const experimental = parseObservations(
        evidence.experimental,
        seed,
        "experimental"
    );

    for (const group of ["control", "experimental"]) {
        requireCondition(
            evidence[group].summary.completedTicks === comparison[group].completedTicks && evidence[group].summary.completedDays === comparison[group].completedDays && evidence[group].summary.extinct === comparison[group].extinct,
            `Summary and observation evidence disagree for ${group}.`
        );
    }

    dataset.type = "paired-seed";
    dataset.label = `Paired evidence — Seed ${seed}`;

    dataset.tables.push(
        createTable(
            "observations",
            "Historical observations",
            [...control, ...experimental]
        )
    );

    return dataset;
}

function parseDormancyAnalysis(data) {
    requireCondition(
        data.schemaVersion === 1
        && data.experiment === "EXP-006"
        && Array.isArray(data.seeds)
        && Array.isArray(data.results)
        && data.results.length === data.seeds.length,
        "Invalid physiological dormancy analysis."
    );

    const comparisons = [];
    const episodeRows = [];
    const observationTables = [];

    const seeds = new Set(data.seeds);

    requireCondition(
        seeds.size === data.seeds.length,
        "Duplicate dormancy analysis seeds."
    );

    for (const result of data.results) {
        const seed = result.seed;

        requireCondition(
            seeds.delete(seed),
            `Unexpected or duplicate seed: ${seed}.`
        );

        requireCondition(
            result.control?.summary?.condition === "control" && result.dormancy?.summary?.condition === "dormancy",
            `Invalid dormancy conditions for seed ${seed}.`
        );

        const control = {
            ...result.control.summary,
            group: "control"
        };

        const experimental = {
            ...result.dormancy.summary,
            group: "experimental"
        };

        comparisons.push({
            seed,
            control,
            experimental,
            survivalDifferenceDays: result.observedDurationDifferenceDays
        });

        const controlRows = parseObservations({
            summary: control,
            observations: result.control.observations
        }, seed, "control");

        const experimentalRows = parseObservations({
            summary: experimental,
            observations: result.dormancy.observations
        }, seed, "experimental");

        for (const row of experimentalRows) {
            requireCondition(
                Number.isSafeInteger(row["snapshot.dormancy.activePopulation"])
                && Number.isSafeInteger(row["snapshot.dormancy.dormantPopulation"])
                && row["snapshot.dormancy.activePopulation"] >= 0
                && row["snapshot.dormancy.dormantPopulation"] >= 0
                && row["snapshot.dormancy.activePopulation"] + row["snapshot.dormancy.dormantPopulation"] === row["snapshot.population"],
                `Invalid physiological population for seed ${seed}.`
            );
        }

        observationTables.push(
            createTable(
                `dormancy-observations-${seed}`,
                `Matched population observations — Seed ${seed}`,
                [...controlRows, ...experimentalRows]
            ),
            createTable(
                `dormancy-activity-${seed}`,
                `Physiological activity — Seed ${seed}`,
                experimentalRows
            )
        );

        requireCondition(
            isRecord(result.episodes?.dormancy)
            && isRecord(result.episodes?.reactivation),
            `Missing physiological episodes for seed ${seed}.`
        );

        episodeRows.push({
            seed,
            fedEpisodes: result.episodes.reactivation.fed.episodes,
            unfedEpisodes: result.episodes.reactivation.unfed.episodes,
            meanUnfedEnergySpent:
                result.episodes.reactivation.unfed.metabolicEnergySpent.mean,
            ...flattenRecord(result.episodes)
        });
    }

    const dataset = parsePairedSummary(comparisons);

    dataset.type = "dormancy-analysis";
    dataset.label = "EXP-006 — Physiological dormancy";

    dataset.tables.push(
        createTable(
            "dormancy-episodes",
            "Physiological episode outcomes",
            episodeRows
        ),
        ...observationTables
    );

    return dataset;
}

function parseReactivationAnalysis(data) {
    requireCondition(
        data.schemaVersion === 1
        && data.experiment === "EXP-007"
        && Array.isArray(data.seeds)
        && Array.isArray(data.results)
        && data.results.length === data.seeds.length,
        "Invalid physiological reactivation analysis."
    );

    const seeds = new Set(data.seeds);

    requireCondition(
        seeds.size === data.seeds.length,
        "Duplicate reactivation analysis seeds."
    );

    const comparisons = [];

    const deathCauses = [
        "starvation",
        "old age",
        "toxicity"
    ];

    const conditions = [
        "control",
        "experimental"
    ];

    const mortalityTotals = Object.fromEntries(
        conditions.map(group => [
            group,
            {
                dormant: Object.fromEntries(
                    deathCauses.map(cause => [cause, 0])
                ),
                "post-reactivation": Object.fromEntries(
                    deathCauses.map(cause => [cause, 0])
                )
            }
        ])
    );

    const preventedTotals = {
        reactivated: 0,
        deceased: 0,
        censored: 0
    };

    function validateCount(value, message) {
        requireCondition(
            Number.isSafeInteger(value) && value >= 0,
            message
        );
    }

    for (const result of data.results) {
        const seed = result.seed;

        requireCondition(
            seeds.delete(seed),
            `Unexpected or duplicate seed: ${seed}.`
        );

        requireCondition(
            result.control?.summary?.condition === "control"
            && result.experimental?.summary?.condition === "toxicity-aware",
            `Invalid reactivation conditions for seed ${seed}.`
        );

        const summaries = {};

        for (const group of conditions) {
            const run = result[group];

            requireCondition(
                isRecord(run.feeding)
                && isRecord(run.mortality)
                && isRecord(run.prevented),
                `Missing reactivation observations for seed ${seed}, ${group}.`
            );

            const feeding = run.feeding;

            for (const field of [
                "completedEpisodes",
                "fedEpisodes",
                "unfedEpisodes",
                "censoredEpisodes"
            ]) {
                validateCount(
                    feeding[field],
                    `Invalid ${field} for seed ${seed}, ${group}.`
                );
            }

            requireCondition(
                feeding.fedEpisodes + feeding.unfedEpisodes === feeding.completedEpisodes,
                `Invalid feeding accounting for seed ${seed}, ${group}.`
            );

            const expectedUnfedShare = feeding.completedEpisodes ? feeding.unfedEpisodes / feeding.completedEpisodes * 100 : null;

            requireCondition(
                feeding.unfedShare === expectedUnfedShare,
                `Invalid unfed share for seed ${seed}, ${group}.`
            );

            requireCondition(
                feeding.meanUnfedEnergySpent === null || (
                    Number.isFinite(feeding.meanUnfedEnergySpent) && feeding.meanUnfedEnergySpent >= 0
                ),
                `Invalid energy expenditure for seed ${seed}, ${group}.`
            );

            for (const cause of deathCauses) {
                const dormant = run.mortality.dormantDeathsByCause?.[cause];
                const active = run.mortality.activeDeathsByCause?.[cause];

                validateCount(
                    dormant,
                    `Invalid dormant mortality for seed ${seed}.`
                );

                validateCount(
                    active,
                    `Invalid post-reactivation mortality for seed ${seed}.`
                );

                mortalityTotals[group].dormant[cause] += dormant;
                mortalityTotals[group]["post-reactivation"][cause] += active;
            }

            const prevented = run.prevented;

            for (const field of [
                "opportunities",
                "affectedEpisodes",
                "reactivated",
                "deceased",
                "censored"
            ]) {
                validateCount(
                    prevented[field],
                    `Invalid prevented reactivation accounting for seed ${seed}.`
                );
            }

            requireCondition(
                prevented.affectedEpisodes === prevented.reactivated + prevented.deceased + prevented.censored,
                `Invalid affected episode outcomes for seed ${seed}.`
            );

            requireCondition(
                prevented.opportunities >= prevented.affectedEpisodes && prevented.opportunities === run.summary.preventedReactivations,
                `Invalid prevented opportunities for seed ${seed}.`
            );

            if (group === "experimental") {
                for (const outcome of Object.keys(preventedTotals)) {
                    preventedTotals[outcome] += prevented[outcome];
                }
            } else {
                requireCondition(
                    prevented.opportunities === 0,
                    `Control reactivation prevention detected for seed ${seed}.`
                );
            }

            summaries[group] = {
                ...run.summary,
                group,
                unfedShare: feeding.unfedShare,
                feedingSuccessShare: feeding.feedingSuccessShare,
                completedEpisodes: feeding.completedEpisodes,
                fedEpisodes: feeding.fedEpisodes,
                unfedEpisodes: feeding.unfedEpisodes,
                censoredEpisodes: feeding.censoredEpisodes,
                meanUnfedEnergySpent: feeding.meanUnfedEnergySpent,
                totalUnfedEnergySpent: feeding.totalUnfedEnergySpent
            };
        }

        comparisons.push({
            seed,
            control: summaries.control,
            experimental: summaries.experimental,
            survivalDifferenceDays: result.differences.observedDurationDays
        });
    }

    const dataset = parsePairedSummary(comparisons);

    dataset.type = "reactivation-analysis";
    dataset.label = "EXP-007 — Environmental toxicity and physiological reactivation";

    const mortalityRows = [];

    for (const state of ["dormant", "post-reactivation"]) {
        for (const cause of deathCauses) {
            for (const group of conditions) {
                mortalityRows.push({
                    category: `${state}: ${cause}`,
                    state,
                    cause,
                    group,
                    deaths: mortalityTotals[group][state][cause]
                });
            }
        }
    }

    dataset.tables.push(
        createTable(
            "reactivation-mortality",
            "Mortality by physiological state and cause",
            mortalityRows
        ),

        createTable(
            "reactivation-prevented-outcomes",
            "Outcomes of affected dormancy episodes",
            Object.entries(preventedTotals).map(([outcome, episodes]) => ({
                outcome,
                episodes
            }))
        )
    );

    return dataset;
}

export function parseResearchData(input) {
    const data = typeof input === "string" ? JSON.parse(input) : input;

    if (isRecord(data) && data.type === "dormancy-analysis") {
        return parseDormancyAnalysis(data);
    }

    if (isRecord(data) && data.type === "reactivation-analysis") {
        return parseReactivationAnalysis(data);
    }

    if (Array.isArray(data)) {
        return parsePairedSummary(data);
    }

    if (isRecord(data) && isRecord(data.comparison) && isRecord(data.control) && isRecord(data.experimental)) {
        return parsePairedSeed(data);
    }

    const observational = parseObservationalData(data, createTable, flattenRecord);

    if (observational) {
        return observational;
    }

    throw new TypeError(
        "Unrecognised Microbial research dataset."
    );
}
