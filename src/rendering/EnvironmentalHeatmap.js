export const HEATMAP_SCALES = Object.freeze({
    nutrients: Object.freeze({
        minimum: 1.5,
        baseline: 2.5,
        maximum: 3.5
    }),
    waste: 0.5
});

export class EnvironmentalHeatmap {
    constructor() {
        this.canvas = document.createElement("canvas");
        this.ctx = this.canvas.getContext("2d");

        this.imageData = null;
        this.renderState = null;
    }

    render(world, mode) {
        if (mode === "ecosystem") {
            return null;
        }

        const environment = world.environment;
        const culture = world.cultureMedium;

        const state = [world, world.tick, mode];

        if (this.renderState && state.every((value, index) => value === this.renderState[index])) {
            return this.canvas;
        }

        if (!this.imageData || this.canvas.width !== environment.columns || this.canvas.height !== environment.rows) {
            this.canvas.width = environment.columns;
            this.canvas.height = environment.rows;

            this.imageData = this.ctx.createImageData(
                environment.columns,
                environment.rows
            );
        }

        const pixels = this.imageData.data;

        const showNutrients = mode === "nutrients" || mode === "combined";
        const showWaste = mode === "waste" || mode === "combined";

        for (let row = 0; row < environment.rows; row++) {
            for (let column = 0; column < environment.columns; column++) {
                const x = column * environment.cellSize;
                const y = row * environment.cellSize;

                const scale = HEATMAP_SCALES.nutrients;

                const nutrients = showNutrients ? culture.getNutrientsAt(x, y) : scale.baseline;

                const depletion = Math.min(1, Math.max(0, (scale.baseline - nutrients) / (scale.baseline - scale.minimum)));

                const enrichment = Math.min(1, Math.max(0, (nutrients - scale.baseline) / (scale.maximum - scale.baseline)));

                const waste = showWaste ? Math.min(1, environment.getWasteAt(x, y) / HEATMAP_SCALES.waste) : 0;

                const index = (row * environment.columns + column) * 4;

                pixels[index] = 8 + depletion * 63 + enrichment * 93 + waste * 135;
                pixels[index + 1] = 18 + depletion * 100 + enrichment * 164 + waste * 50;
                pixels[index + 2] = 14 + depletion * 176 + enrichment * 125 + waste * 9;
                pixels[index + 3] = 255;
            }
        }

        this.ctx.putImageData(this.imageData, 0, 0);

        this.renderState = state;

        return this.canvas;
    }
}