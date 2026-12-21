import { ChemicalInventory } from "./ChemicalInventory.js";
import { ChemicalReaction } from "./ChemicalReaction.js";
import { ChemicalEnergyModel } from "./ChemicalEnergyModel.js";

export class EnergyBudget {
    #usable;
    #dissipated;

    constructor(initialUsable = 0) {
        this.#validateEnergy(initialUsable);

        this.#usable = initialUsable;
        this.#dissipated = 0;
    }

    #validateEnergy(energy) {
        if (!Number.isFinite(energy) || energy < 0) {
            throw new RangeError(`Invalid energy quantity: ${energy}`);
        }
    }

    get usable() {
        return this.#usable;
    }

    get dissipated() {
        return this.#dissipated;
    }

    spend(energy) {
        this.#validateEnergy(energy);

        if (energy > this.#usable) {
            throw new RangeError("Insufficient usable energy");
        }

        const remaining = this.#usable - energy;
        const dissipated = this.#dissipated + energy;

        this.#validateEnergy(remaining);
        this.#validateEnergy(dissipated);

        if (energy > 0 && (remaining === this.#usable || dissipated === this.#dissipated)) {
            throw new RangeError("Energy expenditure exceeds numerical precision");
        }

        this.#usable = remaining;
        this.#dissipated = dissipated;
    }

    applyReaction(inventory, reaction, model, { extent = 1, efficiency } = {}) {
        if (!(inventory instanceof ChemicalInventory)) {
            throw new TypeError("Chemical inventory is required");
        }

        if (!(reaction instanceof ChemicalReaction)) {
            throw new TypeError("Chemical reaction is required");
        }

        if (!(model instanceof ChemicalEnergyModel)) {
            throw new TypeError("Chemical energy model is required");
        }

        if (!Number.isFinite(extent) || extent <= 0) {
            throw new RangeError("Invalid reaction extent");
        }

        if (!Number.isFinite(efficiency) || efficiency <= 0 || efficiency >= 1) {
            throw new RangeError("Reaction efficiency must be between zero and one");
        }

        const released = model.reactionEnergy(reaction) * extent;

        if (!Number.isFinite(released) || released === 0) {
            throw new RangeError("Invalid reaction energy difference");
        }

        const usableChange = released > 0 ? released * efficiency : released / efficiency;
        const energyLoss = released - usableChange;

        const updatedUsable = this.#usable + usableChange;
        const updatedDissipated = this.#dissipated + energyLoss;

        this.#validateEnergy(updatedUsable);
        this.#validateEnergy(updatedDissipated);

        if (!Number.isFinite(energyLoss) || energyLoss <= 0 || updatedUsable === this.#usable || updatedDissipated === this.#dissipated) {
            throw new RangeError("Invalid reaction energy expenditure");
        }

        const before = inventory.snapshot();
        const preview = new ChemicalInventory(before);

        reaction.applyMatter(preview, extent);

        const after = preview.snapshot();

        let observedRelease = 0;

        for (const compoundId of Object.keys(before)) {
            observedRelease += (before[compoundId] - after[compoundId]) * model.get(compoundId);
        }

        const discrepancy = Math.abs(observedRelease - released);
        const scale = Math.max(Math.abs(observedRelease), Math.abs(released));

        if (!Number.isFinite(observedRelease) || discrepancy / scale > 1e-10) {
            throw new RangeError("Reaction violates chemical energy accounting");
        }

        reaction.applyMatter(inventory, extent);

        this.#usable = updatedUsable;
        this.#dissipated = updatedDissipated;
    }

    snapshot() {
        return Object.freeze({
            usable: this.#usable,
            dissipated: this.#dissipated
        });
    }
}