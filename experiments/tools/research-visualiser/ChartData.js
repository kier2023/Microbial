import { summariseDistribution } from "./DistributionData.js";
import { createPairedChartData } from "./PairedData.js";

const SUPPORTED_TYPES = new Set([
    "line",
    "bar",
    "scatter",
    "step",
    "box",
    "paired"
]);

function findColumn(table, field) {
    const column = table.columns.find(
        item => item.field === field
    );

    if (!column) {
        throw new Error(`Unknown chart field: ${field}`);
    }

    return column;
}

function isCategorical(type) {
    return type === "bar" || type === "box";
}

function isValidX(value, type) {
    if (isCategorical(type)) {
        return typeof value === "string" || typeof value === "boolean" || Number.isFinite(value);
    }

    return Number.isFinite(value);
}

export function createChartData(table, specification) {
    const {
        type,
        xField,
        yFields,
        groupField = null,
        censorField = null
    } = specification;

    if (!SUPPORTED_TYPES.has(type)) {
        throw new Error(`Unsupported chart type: ${type}`);
    }

    if (!Array.isArray(yFields) || yFields.length === 0 || new Set(yFields).size !== yFields.length) {
        throw new Error("Select at least one unique Y-axis field.");
    }

    const xColumn = findColumn(table, xField);

    if (!isCategorical(type) && xColumn.type !== "number") {
        throw new Error(
            `${type} charts require a numerical X-axis.`
        );
    }

    if (isCategorical(type) && !["number", "string", "boolean"].includes(xColumn.type)) {
        throw new Error(
            "Bar and box charts require a numerical or categorical X-axis."
        );
    }

    for (const field of yFields) {
        const column = findColumn(table, field);

        if (column.type !== "number") {
            throw new Error(
                `Y-axis field must be numerical: ${field}`
            );
        }
    }

    if (groupField) {
        const column = findColumn(table, groupField);

        if (!["number", "string", "boolean"].includes(column.type)) {
            throw new Error(
                `Invalid grouping field: ${groupField}`
            );
        }
    }

    if (censorField) {
        const column = findColumn(table, censorField);

        if (type !== "step" || yFields.length !== 1 || column.type !== "number") {
            throw new Error("Invalid censoring configuration.");
        }
    }

    if (type === "paired") {
        return createPairedChartData(table, specification);
    }

    if (type === "box") {
        // Completed observation time is not an extinction lifetime when censored.
        const censoredDuration = table.rows.some(row => {
            if (!isValidX(row[xField], type)) {
                return false;
            }

            if (["runs", "spatial-terminal"].includes(table.id) && row.extinct === false) {
                return yFields.some(field =>
                    ["completedDays", "completedTicks"].includes(field)
                    && Number.isFinite(row[field])
                );
            }

            if (table.id === "comparisons") {
                return yFields.some(field =>
                    Number.isFinite(row[field]) && (
                        (field === "controlDays" && row.controlExtinct === false)
                        || (field === "experimentalDays" && row.experimentalExtinct === false)
                        || (field === "survivalDifferenceDays" && (
                            row.controlExtinct === false || row.experimentalExtinct === false
                        ))
                    )
                );
            }

            return false;
        });

        if (censoredDuration) {
            throw new Error(table.id === "spatial-terminal"
                ? "Duration box plots require fully observed extinctions; censored observation times are not lifetimes."
                : "Duration box plots require fully observed extinctions. Use the Survival curves dataset for censored runs.");
        }
    }

    const groups = new Map();
    const categories = new Set();

    let missingX = 0;
    let missingY = 0;

    for (const row of table.rows) {
        const x = row[xField];

        if (!isValidX(x, type)) {
            missingX++;
            continue;
        }

        const group = groupField ? row[groupField] ?? null : null;

        if (!groups.has(group)) {
            groups.set(group, []);
        }

        groups.get(group).push(row);

        if (isCategorical(type)) {
            categories.add(x);
        }
    }

    const series = [];

    for (const [group, rows] of groups) {
        for (const field of yFields) {
            const points = rows.map(row => {
                const value = row[field];

                if (!Number.isFinite(value)) {
                    missingY++;
                }

                const point = {
                    x: row[xField],
                    y: Number.isFinite(value) ? value : null
                };

                if (censorField) {
                    const count = row[censorField];

                    if (!Number.isSafeInteger(count) || count < 0) {
                        throw new Error("Invalid censoring count.");
                    }

                    point.censored = count;
                }

                return point;
            });

            if (type !== "scatter" && type !== "box") {
                const seen = new Set();

                for (const point of points) {
                    if (seen.has(point.x)) {
                        throw new Error(
                            "Duplicate X-axis values within a series. " + "Choose a grouping field or aggregate " + "the observations first."
                        );
                    }

                    seen.add(point.x);
                }
            }

            if (type === "line" || type === "step") {
                points.sort((a, b) => a.x - b.x);
            }

            const groupLabel = group === null ? "Missing group" : String(group);

            let label = field;

            if (groupField) {
                label = yFields.length === 1 ? groupLabel : `${groupLabel} — ${field}`;
            }

            const item = { label, field, group, points };

            if (type === "box") {
                const samples = new Map();

                for (const point of points) {
                    if (point.y === null) {
                        continue;
                    }

                    if (!samples.has(point.x)) {
                        samples.set(point.x, []);
                    }

                    samples.get(point.x).push(point.y);
                }

                item.boxes = Array.from(samples, ([x, values]) => ({
                    x,
                    ...summariseDistribution(values)
                }));
            }

            series.push(item);
        }
    }

    const yValues = series.flatMap(
        item => item.points.filter(point => point.y !== null).map(point => point.y)
    );

    if (yValues.length === 0) {
        throw new Error(
            "No valid numerical observations are available."
        );
    }

    const xValues = series.flatMap(
        item => item.points.map(point => point.x)
    );

    const orderedCategories = [...categories];

    if (xColumn.type === "number") {
        orderedCategories.sort((a, b) => a - b);
    }

    return {
        type,
        xField,
        yFields: [...yFields],
        groupField,
        censorField,
        xDomain: isCategorical(type) ? null : {
            min: Math.min(...xValues),
            max: Math.max(...xValues)
        },
        yDomain: {
            min: Math.min(...yValues),
            max: Math.max(...yValues)
        },
        categories: orderedCategories,
        series,
        missing: {
            x: missingX,
            y: missingY
        }
    };
}
