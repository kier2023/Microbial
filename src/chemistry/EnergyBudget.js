import { ChemicalInventory } from "./ChemicalInventory.js";
import { ChemicalReaction } from "./ChemicalReaction.js";
import { ChemicalEnergyModel } from "./ChemicalEnergyModel.js";
import { NumericalPrecisionError } from "./NumericalPrecisionError.js";
import { REACTION_TOLERANCE, relativeDifference, assertRepresentableChange } from "./ReactionPrecision.js";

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

    transferTo(target, energy) {
        if (!(target instanceof EnergyBudget)) {
            throw new TypeError("Target must be an EnergyBudget");
        }

        if (target === this) {
            throw new RangeError("Cannot transfer energy to the same budget");
        }

        this.#validateEnergy(energy);

        if (energy === 0) {
            return;
        }

        if (energy > this.#usable) {
            throw new RangeError("Insufficient usable energy");
        }

        const remaining = this.#usable - energy;
        const received = target.#usable + energy;

        this.#validateEnergy(remaining);
        this.#validateEnergy(received);

        if (remaining === this.#usable || received === target.#usable) {
            throw new RangeError("Energy transfer exceeds numerical precision");
        }

        this.#usable = remaining;
        target.#usable = received;
    }

    applyReaction(
        inventory,
        reaction,
        model,
        {
            extent = 1,
            efficiency,
            processCost = 0,
            captureEnergy = true
        } = {}
    ) {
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

        this.#validateEnergy(processCost);

        if (typeof captureEnergy !== "boolean") {
            throw new TypeError("Energy capture must be a boolean");
        }

        const expenditure = processCost * extent;

        this.#validateEnergy(expenditure);

        if (processCost > 0 && expenditure === 0) {
            throw new NumericalPrecisionError("Process cost exceeds numerical precision");
        }

        if (expenditure > this.#usable) {
            throw new RangeError("Insufficient energy for reaction process cost");
        }

        if (expenditure > 0 && this.#usable - expenditure === this.#usable) {
            throw new NumericalPrecisionError("Process cost exceeds numerical precision");
        }

        const releasePerExtent = model.reactionEnergy(reaction);
        const released = releasePerExtent * extent;

        if (released === 0 && releasePerExtent !== 0) {
            throw new NumericalPrecisionError("Reaction energy underflows numerical precision");
        }

        if (!Number.isFinite(released) || released === 0) {
            throw new RangeError("Invalid reaction energy difference");
        }

        const reactionEnergyChange = released > 0 ? (captureEnergy ? released * efficiency : 0) : released / efficiency;

        const usableChange = reactionEnergyChange - expenditure;
        const energyLoss = released - reactionEnergyChange + expenditure;
        const updatedUsable = this.#usable + usableChange;
        const updatedDissipated = this.#dissipated + energyLoss;

        this.#validateEnergy(updatedUsable);
        this.#validateEnergy(updatedDissipated);

        if (!Number.isFinite(energyLoss) || energyLoss <= 0) {
            throw new RangeError("Invalid reaction energy expenditure");
        }

        if ((usableChange !== 0 && updatedUsable === this.#usable) || updatedDissipated === this.#dissipated) {
            throw new NumericalPrecisionError(
                `Reaction energy expenditure exceeds numerical precision: ${JSON.stringify({
                    reaction: reaction.id,
                    extent,
                    released,
                    usableChange,
                    energyLoss,
                    previousUsable: this.#usable,
                    updatedUsable,
                    previousDissipated: this.#dissipated,
                    updatedDissipated
                })}`
            );
        }

        assertRepresentableChange(this.#usable, updatedUsable, usableChange, "usable energy");
        assertRepresentableChange(this.#dissipated, updatedDissipated, energyLoss, "dissipated energy");

        const before = inventory.snapshot();
        const preview = new ChemicalInventory(before);

        reaction.applyMatter(preview, extent);

        const after = preview.snapshot();

        let observedRelease = 0;
        let plannedRelease = 0;
        const changes = {};

        for (const compoundId of Object.keys(before)) {
            const coefficient = (reaction.products[compoundId] ?? 0)
                - (reaction.reactants[compoundId] ?? 0);
            const change = coefficient * extent;

            if (after[compoundId] !== before[compoundId] + change) {
                throw new RangeError("Reaction violates stoichiometric accounting");
            }

            if (change !== 0) {
                changes[compoundId] = change;
            }

            const value = model.get(compoundId);
            plannedRelease -= change * value;
            observedRelease += (before[compoundId] - after[compoundId]) * value;
        }

        if (!Number.isFinite(plannedRelease) || !Number.isFinite(observedRelease)
            || relativeDifference(plannedRelease, released) > REACTION_TOLERANCE) {
            throw new RangeError("Reaction violates chemical energy accounting");
        }

        // The actual rounded inventory was verified against the exact
        // reaction plan above. If its energy delta cannot meet the existing
        // accuracy requirement, leave the whole reaction uncommitted.
        if (relativeDifference(observedRelease, released) > REACTION_TOLERANCE) {
            throw new NumericalPrecisionError("Reaction energy delta exceeds numerical precision");
        }

        inventory.applyChanges(changes);

        this.#usable = updatedUsable;
        this.#dissipated = updatedDissipated;
    }

    clone() {
        const budget = new EnergyBudget(this.#usable);

        budget.#dissipated = this.#dissipated;

        return budget;
    }

    snapshot() {
        return Object.freeze({
            usable: this.#usable,
            dissipated: this.#dissipated
        });
    }
}