import { COMPOUNDS, COMPOUND_IDS } from "./Compounds.js";
import { ELEMENT_SYMBOLS } from "./Elements.js";
import { NumericalPrecisionError } from "./NumericalPrecisionError.js";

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
        this.#validateCompound(compoundId);

        this.transferManyTo(target, {
            [compoundId]: quantity
        });
    }

    transferManyTo(target, quantities) {
        if (!(target instanceof ChemicalInventory)) {
            throw new TypeError("Target must be a ChemicalInventory");
        }

        if (target === this) {
            throw new RangeError("Cannot transfer to the same inventory");
        }

        if (!quantities || typeof quantities !== "object" || Array.isArray(quantities)) {
            throw new TypeError("Chemical quantities expected");
        }

        const sourceUpdated = { ...this.#quantities };
        const targetUpdated = { ...target.#quantities };

        for (const [compoundId, quantity] of Object.entries(quantities)) {
            this.#validateCompound(compoundId);
            this.#validateQuantity(quantity);

            if (quantity === 0) {
                continue;
            }

            const sourceQuantity = sourceUpdated[compoundId];
            const targetQuantity = targetUpdated[compoundId];

            if (quantity > sourceQuantity) {
                throw new RangeError(`Insufficient ${compoundId} in source inventory`);
            }

            const remaining = sourceQuantity - quantity;
            const received = targetQuantity + quantity;

            this.#validateQuantity(remaining);
            this.#validateQuantity(received);

            if (remaining === sourceQuantity || received === targetQuantity) {
                throw new NumericalPrecisionError(
                    `Transfer exceeds numerical precision: ${JSON.stringify({
                        compoundId,
                        quantity,
                        sourceQuantity,
                        targetQuantity,
                        remaining,
                        received,
                        actualWithdrawal: sourceQuantity - remaining,
                        actualReceipt: received - targetQuantity,
                        sourceUnchanged: remaining === sourceQuantity,
                        targetUnchanged: received === targetQuantity
                    })}`
                );
            }

            sourceUpdated[compoundId] = remaining;
            targetUpdated[compoundId] = received;
        }

        this.#quantities = sourceUpdated;
        target.#quantities = targetUpdated;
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
                throw new NumericalPrecisionError("Chemical change exceeds numerical precision");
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