export function diffuseGrid(source, target, columns, rows, rate) {
    if (!Number.isFinite(rate) || rate < 0 || rate > 0.25) {
        throw new RangeError("Diffusion rate must be between 0 and 0.25.");
    }

    if (source === target) {
        throw new Error("Diffusion requires separate source and target buffers.");
    }

    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const index = row * columns + column;
            const value = source[index];

            let neighbourSum = 0;
            let neighbourCount = 0;

            if (column > 0) {
                neighbourSum += source[index - 1];
                neighbourCount++;
            }

            if (column < columns - 1) {
                neighbourSum += source[index + 1];
                neighbourCount++;
            }

            if (row > 0) {
                neighbourSum += source[index - columns];
                neighbourCount++;
            }

            if (row < rows - 1) {
                neighbourSum += source[index + columns];
                neighbourCount++;
            }

            target[index] = value * (1 - rate * neighbourCount) + rate * neighbourSum;
        }
    }
}