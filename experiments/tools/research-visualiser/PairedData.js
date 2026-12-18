const GROUPS = ["control", "experimental"];
const DURATION_FIELDS = new Set([
    "completedDays",
    "completedTicks",
    "extinctionTick"
]);

export function createPairedChartData(table, specification) {
    const { xField, yFields, groupField } = specification;

    if (
        table.id !== "runs"
        || xField !== "seed"
        || groupField !== "group"
        || yFields.length !== 1
        || yFields[0] === "seed"
    ) {
        throw new Error("Paired plots require individual runs, matching seeds and one numerical outcome.");
    }

    const field = yFields[0];
    const pairsBySeed = new Map();

    for (const row of table.rows) {
        if (!Number.isInteger(row.seed) || row.seed < 0 || row.seed > 0xffffffff) {
            throw new Error("Invalid seed in paired observations.");
        }

        if (!GROUPS.includes(row.group)) {
            throw new Error(`Invalid paired condition for seed ${row.seed}.`);
        }

        if (DURATION_FIELDS.has(field) && row.extinct !== true) {
            throw new Error("Paired lifetime plots require fully observed extinctions. Use the Survival curves dataset for censored runs.");
        }

        if (!pairsBySeed.has(row.seed)) {
            pairsBySeed.set(row.seed, new Map());
        }

        const pair = pairsBySeed.get(row.seed);

        if (pair.has(row.group)) {
            throw new Error(`Duplicate ${row.group} observation for seed ${row.seed}.`);
        }

        pair.set(row.group, Number.isFinite(row[field]) ? row[field] : null);
    }

    // Match by identity, never by input order or measured value.
    const pairs = Array.from(pairsBySeed, ([seed, values]) => {
        const control = values.get("control") ?? null;
        const experimental = values.get("experimental") ?? null;
        const complete = control !== null && experimental !== null;
        const difference = complete ? experimental - control : null;

        if (complete && !Number.isFinite(difference)) {
            throw new RangeError(`Paired difference exceeds numerical range for seed ${seed}.`);
        }

        return { seed, control, experimental, difference, complete };
    }).sort((a, b) => a.seed - b.seed);

    const completePairs = pairs.filter(pair => pair.complete);

    if (!completePairs.length) {
        throw new Error("No complete numerical pairs are available.");
    }

    const series = GROUPS.map(group => ({
        label: group,
        field,
        group,
        points: completePairs.map(pair => ({
            x: group,
            y: pair[group],
            seed: pair.seed
        }))
    }));

    let min = Infinity;
    let max = -Infinity;

    for (const pair of completePairs) {
        min = Math.min(min, pair.control, pair.experimental);
        max = Math.max(max, pair.control, pair.experimental);
    }

    return {
        type: "paired",
        xField,
        yFields: [field],
        groupField,
        censorField: null,
        xDomain: null,
        yDomain: { min, max },
        categories: [...GROUPS],
        series,
        pairs,
        completePairCount: completePairs.length,
        incompletePairCount: pairs.length - completePairs.length,
        missing: {
            x: 0,
            y: pairs.reduce((count, pair) =>
                count + Number(pair.control === null) + Number(pair.experimental === null), 0
            )
        }
    };
}
