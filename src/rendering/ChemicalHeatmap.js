export const CHEMICAL_HEATMAP_MAXIMA = Object.freeze({
    glucose: 4,
    oxygen: 25,
    water: 25,
    carbonDioxide: 25,
    ammonia: 2,
    lacticAcid: 2,
    aceticAcid: 2,
    biomass: 1
});

export function createChemicalHeatmapPixels(environment, compoundId) {
    if (!Object.hasOwn(CHEMICAL_HEATMAP_MAXIMA, compoundId)) {
        throw new RangeError(`Unknown heatmap compound: ${compoundId}`);
    }

    const maximum = CHEMICAL_HEATMAP_MAXIMA[compoundId];

    const pixels = new Uint8ClampedArray(
        environment.cellCount * 4
    );

    for (let row = 0; row < environment.rows; row++) {
        for (let column = 0; column < environment.columns; column++) {
            const x = column * environment.cellSize;
            const y = row * environment.cellSize;
            const quantity = environment.inventoryAt(x, y).get(compoundId);
            const intensity = Math.min(1, quantity / maximum);
            const index = (row * environment.columns + column) * 4;

            pixels[index] = Math.round(8 + 226 * intensity);
            pixels[index + 1] = Math.round(18 + 197 * intensity);
            pixels[index + 2] = Math.round(14 + 128 * intensity);
            pixels[index + 3] = 255;
        }
    }

    return pixels;
}

export class ChemicalHeatmap {
    constructor(canvas = document.createElement("canvas")) {
        this.canvas = canvas;
        this.ctx = this.canvas.getContext("2d");
        this.imageData = null;
        this.renderState = null;
    }

    render(world, mode) {
        if (mode === "ecosystem") {
            return null;
        }

        const environment = world.environment;
        const state = [world, world.tick, mode];

        if (this.renderState && state.every((value, index) => value === this.renderState[index])) {
            return this.canvas;
        }

        const pixels = createChemicalHeatmapPixels(environment, mode);

        if (!this.imageData || this.canvas.width !== environment.columns || this.canvas.height !== environment.rows) {
            this.canvas.width = environment.columns;
            this.canvas.height = environment.rows;
            this.imageData = this.ctx.createImageData(
                environment.columns,
                environment.rows
            );
        }

        this.imageData.data.set(pixels);
        this.ctx.putImageData(this.imageData, 0, 0);
        this.renderState = state;

        return this.canvas;
    }
}