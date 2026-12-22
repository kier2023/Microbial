import { NumericalPrecisionError } from "./NumericalPrecisionError.js";

// Relative accuracy of a reaction's change, not of the surrounding stock.
// Keep the existing reaction energy-accounting tolerance.
export const REACTION_TOLERANCE = 1e-10;

export function relativeDifference(expected, actual) {
    const scale = Math.max(Math.abs(expected), Math.abs(actual));
    return scale === 0 ? 0 : Math.abs(expected - actual) / scale;
}

export function assertRepresentableChange(before, after, change, label) {
    if (![before, after, change].every(Number.isFinite)) {
        throw new RangeError(`Invalid numerical change: ${label}`);
    }

    if (relativeDifference(change, after - before) > REACTION_TOLERANCE) {
        throw new NumericalPrecisionError(
            `Reaction change exceeds numerical precision: ${JSON.stringify({
                label, before, after, change, actual: after - before
            })}`
        );
    }
}
