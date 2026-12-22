import { COMPOUND_IDS } from "./Compounds.js";
import { ELEMENT_SYMBOLS } from "./Elements.js";
import { ChemicalInventory } from "./ChemicalInventory.js";
import { NumericalPrecisionError } from "./NumericalPrecisionError.js";
import { assertRepresentableChange } from "./ReactionPrecision.js";

const BALANCE_TOLERANCE = 1e-12;

export class ChemicalReaction {
    constructor({ id, reactants, products }) {
        if (typeof id !== "string" || id.trim().length === 0) {
            throw new TypeError("Reaction requires an identifier");
        }

        this.id = id;
        this.reactants = this.#validateSide(reactants);
        this.products = this.#validateSide(products);

        this.#validateBalance();
        this.#validateTransformation();

        Object.freeze(this);
    }

    applyMatter(inventory, extent = 1) {
        if (!(inventory instanceof ChemicalInventory)) {
            throw new TypeError("Reaction requires a chemical inventory");
        }

        if (!Number.isFinite(extent) || extent <= 0) {
            throw new RangeError("Invalid reaction extent");
        }

        for (const [compoundId, coefficient] of Object.entries(this.reactants)) {
            const required = coefficient * extent;

            if (!Number.isFinite(required)) {
                throw new RangeError("Invalid reactant quantity");
            }

            if (required === 0) {
                throw new NumericalPrecisionError("Reactant quantity underflows numerical precision");
            }

            if (inventory.get(compoundId) < required) {
                throw new RangeError(`Insufficient ${compoundId}`);
            }
        }

        const changes = {};

        for (const compoundId of COMPOUND_IDS) {
            const reactant = this.reactants[compoundId] ?? 0;
            const product = this.products[compoundId] ?? 0;

            const coefficient = product - reactant;

            if (coefficient === 0) {
                continue;
            }

            const change = coefficient * extent;

            if (!Number.isFinite(change)) {
                throw new RangeError("Invalid reaction quantity");
            }

            if (change === 0) {
                throw new NumericalPrecisionError("Reaction quantity underflows numerical precision");
            }

            const before = inventory.get(compoundId);
            const after = before + change;

            if (!Number.isFinite(after) || after < 0) {
                throw new RangeError("Invalid reaction product quantity");
            }

            assertRepresentableChange(before, after, change, compoundId);
            changes[compoundId] = change;
        }

        inventory.applyChanges(changes);
    }

    #validateSide(compounds) {
        if (!compounds || typeof compounds !== "object" || Array.isArray(compounds)) {
            throw new TypeError("Invalid reaction composition");
        }

        const entries = Object.entries(compounds);

        if (entries.length === 0) {
            throw new RangeError("Reaction composition cannot be empty");
        }

        for (const [compoundId, coefficient] of entries) {
            if (!COMPOUND_IDS.includes(compoundId)) {
                throw new RangeError(`Unknown chemical compound: ${compoundId}`);
            }

            if (!Number.isFinite(coefficient) || coefficient <= 0) {
                throw new RangeError(`Invalid reaction coefficient: ${coefficient}`);
            }
        }

        return Object.freeze(Object.fromEntries(entries));
    }

    #validateBalance() {
        const reactants = new ChemicalInventory(this.reactants);
        const products = new ChemicalInventory(this.products);

        const inputElements = reactants.elementalTotals();
        const outputElements = products.elementalTotals();

        for (const element of ELEMENT_SYMBOLS) {
            const input = inputElements[element];
            const output = outputElements[element];

            if (input === output) {
                continue;
            }

            const difference = Math.abs(input - output);
            const scale = Math.max(input, output);

            if (difference / scale > BALANCE_TOLERANCE) {
                throw new RangeError(`Reaction ${this.id} does not conserve ${element}`);
            }
        }
    }

    #validateTransformation() {
        const transformsMatter = COMPOUND_IDS.some(id =>
            (this.reactants[id] ?? 0) !== (this.products[id] ?? 0)
        );

        if (!transformsMatter) {
            throw new RangeError("Reaction must transform chemical matter");
        }
    }
}