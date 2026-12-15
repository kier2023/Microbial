import { CONFIG } from "../config.js";
import { diffuseGrid } from "./Diffusion.js";

export class Environment {
    #waste;
    #wasteBuffer;
    #totalWaste = 0;

    #toxins;
    #totalToxins = 0;

    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.cellSize = CONFIG.environment.cellSize;

        this.columns = Math.ceil(width / this.cellSize);
        this.rows = Math.ceil(height / this.cellSize);
        this.cellCount = this.columns * this.rows;

        this.#waste = new Float64Array(this.cellCount);
        this.#wasteBuffer = new Float64Array(this.cellCount);

        this.#toxins = new Float64Array(this.cellCount);
    }

    indexAt(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > this.width || y > this.height) {
            throw new RangeError("Invalid environmental coordinates.");
        }

        const column = Math.min(
            this.columns - 1,
            Math.floor(x / this.cellSize)
        );

        const row = Math.min(
            this.rows - 1,
            Math.floor(y / this.cellSize)
        );

        return row * this.columns + column;
    }

    get totalWaste() {
        return this.#totalWaste;
    }

    getWasteAt(x, y) {
        return this.#waste[this.indexAt(x, y)];
    }

    depositWaste(x, y, amount) {
        if (!Number.isFinite(amount) || amount < 0) {
            throw new RangeError("Invalid waste substrate amount.");
        }

        if (amount === 0) {
            return;
        }

        const index = this.indexAt(x, y);

        this.#waste[index] += amount;
        this.#totalWaste += amount;
    }

    get totalToxins() {
        return this.#totalToxins;
    }

    getToxinsAt(x, y) {
        return this.#toxins[this.indexAt(x, y)];
    }

    depositToxins(x, y, amount) {
        if (!Number.isFinite(amount) || amount < 0) {
            throw new RangeError("Invalid toxic substrate amount.");
        }

        if (amount === 0) {
            return;
        }

        const index = this.indexAt(x, y);

        this.#toxins[index] += amount;
        this.#totalToxins += amount;
    }

    diffuse() {
        diffuseGrid(
            this.#waste,
            this.#wasteBuffer,
            this.columns,
            this.rows,
            CONFIG.environment.wasteDiffusionRate
        );

        const previous = this.#waste;

        this.#waste = this.#wasteBuffer;
        this.#wasteBuffer = previous;
    }
}