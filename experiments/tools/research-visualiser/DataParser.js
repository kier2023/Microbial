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

export function parseResearchData(input) {
    const data = typeof input === "string" ? JSON.parse(input) : input;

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
