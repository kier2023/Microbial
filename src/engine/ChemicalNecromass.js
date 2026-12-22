import { ChemicalInventory } from "../chemistry/ChemicalInventory.js";

export class ChemicalNecromass {
    #inventory;
    #progress = 0;

    constructor({ inventory, x, y, deathTick, duration, origin = null }) {
        if (!(inventory instanceof ChemicalInventory)) {
            throw new TypeError("Chemical inventory expected");
        }

        if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0) {
            throw new RangeError("Invalid necromass coordinates");
        }

        if (!Number.isSafeInteger(deathTick) || deathTick < 0) {
            throw new RangeError("Invalid mortality tick");
        }

        if (!Number.isSafeInteger(duration) || duration <= 0) {
            throw new RangeError("Invalid decomposition duration");
        }

        this.x = x;
        this.y = y;
        this.deathTick = deathTick;
        this.duration = duration;
        this.origin = origin === null ? null : Object.freeze({ ...origin });
        this.#inventory = new ChemicalInventory();

        inventory.transferManyTo(
            this.#inventory,
            inventory.snapshot()
        );

        Object.freeze(this);
    }

    get inventory() {
        return this.#inventory;
    }

    get decompositionProgress() {
        return this.#progress;
    }

    get decomposed() {
        return this.#progress >= 1;
    }

    snapshot() {
        return Object.freeze({
            x: this.x,
            y: this.y,
            deathTick: this.deathTick,
            duration: this.duration,
            origin: this.origin,
            decompositionProgress: this.#progress,
            compounds: this.#inventory.snapshot()
        });
    }

    decompose(target, tick) {
        if (!(target instanceof ChemicalInventory)) {
            throw new TypeError("Target chemical inventory expected");
        }

        if (!Number.isSafeInteger(tick) || tick < this.deathTick) {
            throw new RangeError("Invalid decomposition tick");
        }

        const age = tick - this.deathTick;
        const progress = Math.min(1, age / this.duration);

        if (progress <= this.#progress) {
            return null;
        }

        const fraction = (progress - this.#progress) / (1 - this.#progress);

        const quantities = Object.fromEntries(
            Object.entries(this.#inventory.snapshot()).map(
                ([compoundId, quantity]) => [
                    compoundId,
                    quantity * fraction
                ]
            )
        );

        this.#inventory.transferManyTo(target, quantities);
        this.#progress = progress;

        return Object.freeze(quantities);
    }
}