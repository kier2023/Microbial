function sortedObservations(values) {
    if (!Array.isArray(values) || values.length === 0) {
        throw new TypeError("Distribution summaries require finite numerical observations.");
    }

    const sorted = [...values];

    if (!sorted.every(Number.isFinite)) {
        throw new TypeError("Distribution summaries require finite numerical observations.");
    }

    return sorted.sort((a, b) => a - b);
}

function interpolateQuantile(sorted, probability) {
    const position = (sorted.length - 1) * probability;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    const fraction = position - lower;

    // Linear interpolation between adjacent ordered observations.
    return sorted[lower] * (1 - fraction) + sorted[upper] * fraction;
}

export function quantile(values, probability) {
    if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
        throw new RangeError("Quantile probability must be between zero and one.");
    }

    return interpolateQuantile(sortedObservations(values), probability);
}

export function summariseDistribution(values) {
    const sorted = sortedObservations(values);
    const q1 = interpolateQuantile(sorted, 0.25);
    const median = interpolateQuantile(sorted, 0.5);
    const q3 = interpolateQuantile(sorted, 0.75);

    const iqr = q3 - q1;
    const lowerFence = q1 - 1.5 * iqr;
    const upperFence = q3 + 1.5 * iqr;

    if (![iqr, lowerFence, upperFence].every(Number.isFinite)) {
        throw new RangeError("Distribution range is too large to summarise.");
    }

    const inliers = sorted.filter(value => value >= lowerFence && value <= upperFence);
    const outliers = sorted.filter(value => value < lowerFence || value > upperFence);

    return {
        count: sorted.length,
        min: sorted[0],
        max: sorted.at(-1),
        q1,
        median,
        q3,
        iqr,
        lowerFence,
        upperFence,
        lowerWhisker: inliers[0],
        upperWhisker: inliers.at(-1),
        outliers
    };
}
