import { CONFIG } from "../config.js";
import { diffuseGrid } from "./Diffusion.js";

export class CultureMedium {
    #environment;
    #nutrients;
    #nutrientBuffer;
    #totalNutrients;

    constructor(environment) {
        this.#environment = environment;
        this.#totalNutrients = CONFIG.culture.initialNutrients;

        this.#nutrients = new Float64Array(environment.cellCount);
        this.#nutrientBuffer = new Float64Array(environment.cellCount);
        this.#nutrients.fill(this.#totalNutrients / environment.cellCount);
    }

    get nutrients() {
        return this.#totalNutrients;
    }

    get depleted() {
        return this.#totalNutrients <= 0;
    }

    getNutrientsAt(x, y) {
        return this.#nutrients[this.#environment.indexAt(x, y)];
    }

    release(x, y, amount) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new RangeError("Nutrient release must be a positive finite amount.");
        }

        const index = this.#environment.indexAt(x, y);

        if (amount > this.#nutrients[index]) {
            return false;
        }

        this.#nutrients[index] -= amount;
        this.#totalNutrients -= amount;

        return true;
    }

    recover(x, y, amount) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new RangeError("Nutrient recovery must be a positive finite amount.");
        }

        const index = this.#environment.indexAt(x, y);

        this.#nutrients[index] += amount;
        this.#totalNutrients += amount;
    }

    diffuse() {
        diffuseGrid(
            this.#nutrients,
            this.#nutrientBuffer,
            this.#environment.columns,
            this.#environment.rows,
            CONFIG.environment.nutrientDiffusionRate
        );

        const previous = this.#nutrients;

        this.#nutrients = this.#nutrientBuffer;
        this.#nutrientBuffer = previous;
    }

    findAvailablePosition(amount) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new RangeError("Required substrate must be a positive finite amount.");
        }

        const environment = this.#environment;

        for (let attempt = 0; attempt < 8; attempt++) {
            const index = Math.floor(
                Math.random() * environment.cellCount
            );

            if (this.#nutrients[index] >= amount) {
                return this.#positionAt(index);
            }
        }

        let selected = -1;
        let eligibleCount = 0;

        for (let index = 0; index < environment.cellCount; index++) {
            if (this.#nutrients[index] < amount) {
                continue;
            }

            eligibleCount++;

            if (Math.random() < 1 / eligibleCount) {
                selected = index;
            }
        }

        return selected === -1 ? null : this.#positionAt(selected);
    }

    #positionAt(index) {
        const environment = this.#environment;

        const column = index % environment.columns;
        const row = Math.floor(index / environment.columns);

        const x = column * environment.cellSize;
        const y = row * environment.cellSize;

        const width = Math.min(
            environment.cellSize,
            environment.width - x
        );

        const height = Math.min(
            environment.cellSize,
            environment.height - y
        );

        return {
            x: x + Math.random() * width,
            y: y + Math.random() * height
        };
    }
}