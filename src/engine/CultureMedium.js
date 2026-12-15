import { CONFIG } from "../config.js";

export class CultureMedium {
    #nutrients;

    constructor() {
        this.#nutrients = CONFIG.culture.initialNutrients;
    }

    get nutrients() {
        return this.#nutrients;
    }

    get depleted() {
        return this.#nutrients <= 0;
    }

    release(amount) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new RangeError("Nutrient release must be a positive finite amount.");
        }

        if (amount > this.#nutrients) {
            return false;
        }

        this.#nutrients -= amount;

        return true;
    }

    recover(amount) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new RangeError("Nutrient recovery must be a positive finite amount.");
        }

        this.#nutrients += amount;
    }

}