const RUN_GROUPS = ["control", "experimental"];
const WINDOW_GROUPS = ["earlier", "later"];
const DURATION_FIELDS = new Set([
    "completedDays",
    "completedTicks",
    "extinctionTick"
]);

export function createPairedChartData(table, specification) {
    const { xField, yFields, groupField } = specification;

    const windows = table.id === "spatial-windows";
    const groups = windows ? WINDOW_GROUPS : RUN_GROUPS;
    const [firstGroup, secondGroup] = groups;

    if (
        (!windows && table.id !== "runs")
        || xField !== "seed"
        || groupField !== (windows ? "window" : "group")
        || yFields.length !== 1
        || yFields[0] === "seed"
    ) {
        throw new Error("Paired plots require individual runs or observation windows, matching seeds and one numerical outcome.");
    }

    const field = yFields[0];
    const pairsBySeed = new Map();

    for (const row of table.rows) {
        if (!Number.isInteger(row.seed) || row.seed < 0 || row.seed > 0xffffffff) {
            throw new Error("Invalid seed in paired observations.");
        }

        if (!groups.includes(row[groupField])) {
            throw new Error(`Invalid paired condition for seed ${row.seed}.`);
        }

        if (!windows && DURATION_FIELDS.has(field) && row.extinct !== true) {
            throw new Error("Paired lifetime plots require fully observed extinctions. Use the Survival curves dataset for censored runs.");
        }

        if (!pairsBySeed.has(row.seed)) {
            pairsBySeed.set(row.seed, new Map());
        }

        const pair = pairsBySeed.get(row.seed);

        if (pair.has(row[groupField])) {
            throw new Error(`Duplicate ${row[groupField]} observation for seed ${row.seed}.`);
        }

        pair.set(row[groupField], Number.isFinite(row[field]) ? row[field] : null);
    }

    // Match by identity, never by input order or measured value.
    const pairs = Array.from(pairsBySeed, ([seed, values]) => {
        const first = values.get(firstGroup) ?? null;
        const second = values.get(secondGroup) ?? null;
        const complete = first !== null && second !== null;
        const difference = complete ? second - first : null;

        if (complete && !Number.isFinite(difference)) {
            throw new RangeError(`Paired difference exceeds numerical range for seed ${seed}.`);
        }

        return { seed, [firstGroup]: first, [secondGroup]: second, difference, complete };
    }).sort((a, b) => a.seed - b.seed);

    const completePairs = pairs.filter(pair => pair.complete);

    if (!completePairs.length) {
        throw new Error("No complete numerical pairs are available.");
    }

    const series = groups.map(group => ({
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
        min = Math.min(min, pair[firstGroup], pair[secondGroup]);
        max = Math.max(max, pair[firstGroup], pair[secondGroup]);
    }

    return {
        type: "paired",
        xField,
        yFields: [field],
        groupField,
        censorField: null,
        xDomain: null,
        yDomain: { min, max },
        categories: [...groups],
        series,
        pairs,
        completePairCount: completePairs.length,
        incompletePairCount: pairs.length - completePairs.length,
        missing: {
            x: 0,
            y: pairs.reduce((count, pair) =>
                count + Number(pair[firstGroup] === null) + Number(pair[secondGroup] === null), 0
            )
        }
    };
}
