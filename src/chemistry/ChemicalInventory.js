import { COMPOUNDS, COMPOUND_IDS } from "./Compounds.js";
import { ELEMENT_SYMBOLS } from "./Elements.js";

export class ChemicalInventory {
    #quantities;

    constructor(initialQuantities = {}) {
        this.#quantities = Object.fromEntries(
            COMPOUND_IDS.map(id => [id, 0])
        );

        for (const [compoundId, quantity] of Object.entries(initialQuantities)) {
            this.add(compoundId, quantity);
        }
    }

    #validateCompound(compoundId) {
        if (typeof compoundId !== "string" || !Object.hasOwn(COMPOUNDS, compoundId)) {
            throw new RangeError(`Unknown chemical compound: ${compoundId}`);
        }
    }

    #validateQuantity(quantity) {
        if (!Number.isFinite(quantity) || quantity < 0) {
            throw new RangeError(`Invalid chemical quantity: ${quantity}`);
        }
    }

    get(compoundId) {
        this.#validateCompound(compoundId);
        return this.#quantities[compoundId];
    }

    add(compoundId, quantity) {
        this.#validateCompound(compoundId);
        this.#validateQuantity(quantity);

        const updateQuantity = this.#quantities[compoundId] + quantity;

        this.#validateQuantity(updateQuantity);

        this.#quantities[compoundId] = updateQuantity;
    }

    remove(compoundId, quantity) {
        this.#validateCompound(compoundId);
        this.#validateQuantity(quantity);

        if (quantity > this.#quantities[compoundId]) {
            throw new RangeError(`Insufficient ${compoundId}`);
        }

        this.#quantities[compoundId] -= quantity;
    }

    transferTo(target, compoundId, quantity) {
        if (!(target instanceof ChemicalInventory)) {
            throw new TypeError("Target must be a ChemicalInventory");
        }

        if (target === this) {
            throw new RangeError("Cannot transfer to the same inventory");
        }

        this.#validateCompound(compoundId);
        this.#validateQuantity(quantity);

        const sourceQuantity = this.#quantities[compoundId];
        const targetQuantity = target.#quantities[compoundId];

        if (quantity > sourceQuantity) {
            throw new RangeError(`Insufficient ${compoundId} in source inventory`);
        }

        const sourceRemaining = sourceQuantity - quantity;
        const targetUpdated = targetQuantity + quantity;

        this.#validateQuantity(sourceRemaining);
        this.#validateQuantity(targetUpdated);

        if (quantity > 0 && sourceRemaining === sourceQuantity || targetUpdated === targetQuantity) {
            throw new RangeError("Transfer exceeds numerical precision");
        }

        this.#quantities[compoundId] = sourceRemaining;
        target.#quantities[compoundId] = targetUpdated;
    }

    applyChanges(changes) {
        const updated = { ...this.#quantities };

        for (const [compoundId, change] of Object.entries(changes)) {
            this.#validateCompound(compoundId);

            if (!Number.isFinite(change)) {
                throw new RangeError(`Invalid chemical change: ${change}`);
            }

            const quantity = updated[compoundId] + change;

            this.#validateQuantity(quantity);

            if (change !== 0 && quantity === updated[compoundId]) {
                throw new RangeError("Chemical change exceeds numerical precision");
            }

            updated[compoundId] = quantity;
        }

        this.#quantities = updated;
    }

    elementalTotals() {
        const totals = Object.fromEntries(
            ELEMENT_SYMBOLS.map(symbol => [symbol, 0])
        );

        for (const compoundId of COMPOUND_IDS) {
            const quantity = this.#quantities[compoundId];
            const composition = COMPOUNDS[compoundId].composition;

            for (const [element, coefficient] of Object.entries(composition)) {
                const total = totals[element] + quantity * coefficient;

                this.#validateQuantity(total);
                totals[element] = total;
            }
        }

        return Object.freeze(totals);
    }

    snapshot() {
        return Object.freeze({ ...this.#quantities });
    }
}