import { COMPOUND_IDS } from "./Compounds.js";
import { ChemicalInventory } from "./ChemicalInventory.js";
import { ChemicalReaction } from "./ChemicalReaction.js";

export class ChemicalEnergyModel {
    #values;

    constructor(values) {
        if (!values || typeof values !== "object" || Array.isArray(values)) {
            throw new TypeError("Chemical energy values are required");
        }

        for (const compoundId of Object.keys(values)) {
            if (!COMPOUND_IDS.includes(compoundId)) {
                throw new RangeError(`Unknown chemical compound: ${compoundId}`);
            }
        }

        for (const compoundId of COMPOUND_IDS) {
            if (!Object.hasOwn(values, compoundId)) {
                throw new RangeError(`Missing energy value for ${compoundId}`);
            }

            const value = values[compoundId];

            if (!Number.isFinite(value) || value < 0) {
                throw new RangeError(`Invalid energy value for ${compoundId}`);
            }
        }

        this.#values = Object.freeze({ ...values });
    }

    get(compoundId) {
        if (!Object.hasOwn(this.#values, compoundId)) {
            throw new RangeError(`Unknown chemical compound: ${compoundId}`);
        }

        return this.#values[compoundId];
    }

    #calculateEnergy(quantities) {
        let total = 0;

        for (const [compoundId, quantity] of Object.entries(quantities)) {
            total += quantity * this.get(compoundId);
        }

        if (!Number.isFinite(total)) {
            throw new RangeError("Chemical energy exceeds numerical capacity");
        }

        return total;
    }

    inventoryEnergy(inventory) {
        if (!(inventory instanceof ChemicalInventory)) {
            throw new TypeError("Chemical inventory is required");
        }

        return this.#calculateEnergy(inventory.snapshot());
    }

    reactionEnergy(reaction) {
        if (!(reaction instanceof ChemicalReaction)) {
            throw new TypeError("Chemical reaction is required");
        }

        const inputEnergy = this.#calculateEnergy(reaction.reactants);
        const outputEnergy = this.#calculateEnergy(reaction.products);

        return inputEnergy - outputEnergy;
    }
}