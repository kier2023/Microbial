const MEASUREMENTS = [
    "population", "foodParticles", "harmfulCells", "foodInHarmfulCells",
    "eligibleNutrientCells", "harmfulCoveragePercent", "harmfulFoodPercent",
    "enrichmentDifference", "enrichmentRatio", "meanDamage", "damagedShare",
    "exposedShare", "nutrients", "toxins", "inheritedToxicity"
];

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const isSeed = seed => Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff;
const isCount = value => Number.isSafeInteger(value) && value >= 0;
const isMeasurement = value => value === null || Number.isFinite(value);

function requireCondition(condition, message) {
    if (!condition) {
        throw new TypeError(message);
    }
}

function equalMeasurement(actual, expected) {
    return actual === expected || (
        Number.isFinite(actual) && Number.isFinite(expected)
        && Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected))
    );
}

function validateSpatial(spatial) {
    requireCondition(isRecord(spatial), "Missing spatial observations.");
    for (const field of [
        "totalCells", "harmfulCells", "foodParticles", "foodInHarmfulCells",
        "occupiedCells", "harmfulOccupiedCells", "eligibleNutrientCells"
    ]) {
        requireCondition(isCount(spatial[field]), `Invalid spatial count: ${field}.`);
    }

    const { totalCells, harmfulCells, foodParticles, foodInHarmfulCells, occupiedCells,
        harmfulOccupiedCells, eligibleNutrientCells } = spatial;

    requireCondition(
        totalCells > 0 && harmfulCells <= totalCells
        && foodInHarmfulCells <= foodParticles && occupiedCells <= totalCells
        && occupiedCells <= foodParticles && harmfulOccupiedCells <= occupiedCells
        && harmfulOccupiedCells <= harmfulCells && harmfulOccupiedCells <= foodInHarmfulCells
        && eligibleNutrientCells <= totalCells
        && (occupiedCells === 0) === (foodParticles === 0)
        && (harmfulOccupiedCells === 0) === (foodInHarmfulCells === 0),
        "Inconsistent spatial counts."
    );

    const coverage = harmfulCells / totalCells * 100;
    const foodShare = foodParticles ? foodInHarmfulCells / foodParticles * 100 : null;
    const expected = {
        harmfulCoveragePercent: coverage,
        harmfulFoodPercent: foodShare,
        enrichmentDifference: foodShare === null ? null : foodShare - coverage,
        enrichmentRatio: foodShare === null || coverage === 0 ? null : foodShare / coverage
    };

    for (const [field, value] of Object.entries(expected)) {
        requireCondition(equalMeasurement(spatial[field], value), `Inconsistent spatial measurement: ${field}.`);
    }
}

function windowRow(window, seed, name, width, days) {
    requireCondition(isRecord(window) && isRecord(window.measurements)
        && isCount(window.startTick) && isCount(window.endTick)
        && window.endTick - window.startTick === width
        && window.observations === days, `Invalid ${name} window for seed ${seed}.`);

    const row = { seed, window: name };
    for (const field of MEASUREMENTS) {
        const entry = window.measurements[field];
        requireCondition(isRecord(entry) && isMeasurement(entry.mean)
            && isCount(entry.validObservations) && entry.validObservations <= window.observations
            && (entry.mean === null) === (entry.validObservations === 0),
            `Invalid ${name} measurement ${field} for seed ${seed}.`);
        row[field] = entry.mean;
        row[`validObservations.${field}`] = entry.validObservations;
    }

    return row;
}

function parseAnalysis(data, createTable, flattenRecord) {
    const { methodology, results, seeds } = data;
    requireCondition(data.schemaVersion === 1 && data.experiment === "EXP-005"
        && isRecord(methodology) && Number.isSafeInteger(methodology.ticksPerDay)
        && methodology.ticksPerDay > 0 && Number.isSafeInteger(methodology.windowDays)
        && methodology.windowDays > 0 && methodology.terminalObservationExcluded === true
        && methodology.primaryMeasurement === "enrichmentDifference"
        && Array.isArray(results) && results.length > 0
        && Array.isArray(seeds) && seeds.every(isSeed) && new Set(seeds).size === seeds.length,
        "Invalid spatial analysis schema.");

    const width = methodology.windowDays * methodology.ticksPerDay;
    requireCondition(Number.isSafeInteger(width), "Invalid observation-window duration.");
    const seen = new Set();
    const windows = [];
    const comparisons = [];
    const terminal = [];

    for (const result of results) {
        requireCondition(isRecord(result) && isSeed(result.seed) && !seen.has(result.seed)
            && seeds.includes(result.seed) && typeof result.extinct === "boolean"
            && Number.isFinite(result.completedDays) && result.completedDays >= 0
            && typeof result.comparable === "boolean",
            "Invalid or duplicate spatial analysis seed.");
        const { seed, extinct, completedDays } = result;
        seen.add(seed);
        validateSpatial(result.terminal);

        terminal.push({ seed, extinct, completedDays, ...flattenRecord(result.terminal) });
        const comparison = { seed, comparable: result.comparable, reason: result.reason ?? null };
        if (result.comparable) {
            requireCondition(extinct && isRecord(result.change), `Invalid comparable seed ${seed}.`);
            const earlier = windowRow(result.earlier, seed, "earlier", width, methodology.windowDays);
            const later = windowRow(result.later, seed, "later", width, methodology.windowDays);
            requireCondition(result.earlier.endTick === result.later.startTick
                && Math.abs(result.later.endTick - completedDays * methodology.ticksPerDay) < 1e-6,
                `Invalid extinction-aligned windows for seed ${seed}.`);
            windows.push(earlier, later);

            for (const field of MEASUREMENTS) {
                const expected = earlier[field] === null || later[field] === null
                    ? null : later[field] - earlier[field];
                requireCondition(equalMeasurement(result.change[field], expected),
                    `Invalid window difference ${field} for seed ${seed}.`);
                comparison[`earlier.${field}`] = earlier[field];
                comparison[`later.${field}`] = later[field];
                comparison[`change.${field}`] = result.change[field];
            }
        } else {
            requireCondition(result.change === null && typeof result.reason === "string",
                `Invalid non-comparable seed ${seed}.`);
            for (const field of MEASUREMENTS) {
                comparison[`earlier.${field}`] = null;
                comparison[`later.${field}`] = null;
                comparison[`change.${field}`] = null;
            }
        }

        comparisons.push(comparison);
    }

    requireCondition(seen.size === seeds.length, "Spatial analysis seed list does not match its results.");
    const tables = [];
    if (windows.length) {
        tables.push(createTable("spatial-windows", "Matched observation windows (comparable seeds)", windows));
        tables.push(createTable("spatial-comparisons", "Seed-level window changes", comparisons));
    }
    tables.push(createTable("spatial-terminal", "Terminal observations", terminal));

    return { type: "spatial-analysis", label: `EXP-005 — ${seeds.length} observed seeds`, tables };
}

function parseRun(data, createTable, flattenRecord) {
    const { summary, observations, verification } = data;
    requireCondition(isRecord(summary) && isSeed(summary.seed) && isCount(summary.completedTicks)
        && Number.isFinite(summary.completedDays) && summary.completedDays >= 0
        && typeof summary.extinct === "boolean" && Array.isArray(observations) && observations.length > 0
        && summary.observations === observations.length && isRecord(verification)
        && verification.seed === summary.seed && verification.verified === true
        && verification.matchingObservations === observations.length, "Invalid spatial run summary.");
    let lastTick = -1;
    let lastDay = -1;
    const rows = observations.map(observation => {
        requireCondition(isRecord(observation) && isCount(observation.tick)
            && observation.tick > lastTick && Number.isFinite(observation.elapsedDays)
            && observation.elapsedDays > lastDay
            && equalMeasurement(observation.elapsedDays, observation.tick / 300)
            && isRecord(observation.snapshot)
            && observation.snapshot.tick === observation.tick
            && isCount(observation.snapshot.population), "Invalid spatial observation sequence.");
        validateSpatial(observation.spatial);
        requireCondition(observation.snapshot.food === observation.spatial.foodParticles,
            "Spatial food count disagrees with the biological snapshot.");
        requireCondition(isRecord(observation.snapshot.environment)
            && equalMeasurement(observation.snapshot.environment.harmfulArea, observation.spatial.harmfulCoveragePercent),
            "Spatial coverage disagrees with the biological snapshot.");
        lastTick = observation.tick;
        lastDay = observation.elapsedDays;
        return { ...flattenRecord(observation), seed: summary.seed };
    });
    requireCondition(rows[0].tick === 0 && rows[0].elapsedDays === 0
        && lastTick === summary.completedTicks && lastDay === summary.completedDays
        && (observations.at(-1).snapshot.population === 0) === summary.extinct,
        "Missing or inconsistent genesis or terminal spatial observation.");

    return {
        type: "spatial-seed",
        label: `EXP-005 — Observed seed ${summary.seed}`,
        tables: [createTable("spatial-observations", "Historical spatial observations", rows)]
    };
}

function parseDiagnostic(data, createTable, flattenRecord) {
    requireCondition(isSeed(data.seed) && isCount(data.survivorId) && data.historicalReplayVerified === true
        && isRecord(data.foraging) && Array.isArray(data.trace) && data.trace.length > 0
        && data.foraging.observedTicks === data.trace.length
        && isCount(data.foraging.startTick) && isCount(data.foraging.terminalTick)
        && data.foraging.terminalTick - data.foraging.startTick === data.trace.length,
        "Invalid exploratory foraging diagnostic.");
    let previousDay = -1;
    const ticksPerDay = 300;
    const rows = data.trace.map((observation, index) => {
        requireCondition(isRecord(observation) && observation.tick === data.foraging.startTick + index
            && equalMeasurement(observation.day, observation.tick / ticksPerDay) && observation.day > previousDay
            && isCount(observation.availableFood) && isCount(observation.foodConsumedThisTick)
            && Number.isFinite(observation.energy) && observation.energy >= 0
            && Number.isFinite(observation.energyAfter) && observation.energyAfter >= 0
            && Number.isFinite(observation.perception) && observation.perception >= 0
            && isMeasurement(observation.nearestFoodDistance)
            && (observation.nearestFoodDistance === null || observation.nearestFoodDistance >= 0)
            && typeof observation.targetDetected === "boolean", "Invalid foraging trace observation.");
        previousDay = observation.day;
        return { ...flattenRecord(observation), seed: data.seed };
    });
    // Observations are pre-step states. Keep the post-step terminal energy distinct.
    const last = rows.at(-1);
    const energyRows = rows.map(row => ({ tick: row.tick, day: row.day, energy: row.energy }));
    energyRows.push({ tick: data.foraging.terminalTick, day: data.foraging.terminalTick / ticksPerDay, energy: last.energyAfter });

    return {
        type: "spatial-diagnostic",
        label: `EXP-005 — Exploratory foraging replay, seed ${data.seed}`,
        tables: [
            createTable("spatial-foraging", "Foraging trace (pre-step observations)", rows),
            createTable("spatial-energy", "Survivor energy, including terminal state", energyRows)
        ]
    };
}

export function parseObservationalData(data, createTable, flattenRecord) {
    if (!isRecord(data)) {
        return null;
    }

    if (data.type === "spatial-analysis") {
        return parseAnalysis(data, createTable, flattenRecord);
    }

    if (isRecord(data.summary) && Array.isArray(data.observations)
        && (isRecord(data.verification) || data.observations.some(observation => isRecord(observation?.spatial)))) {
        return parseRun(data, createTable, flattenRecord);
    }

    if (data.experiment === "EXP-005" && data.classification === "Exploratory post-hoc diagnostic replay") {
        return parseDiagnostic(data, createTable, flattenRecord);
    }

    return null;
}
