import { REACTIONS } from "./Reactions.js";
import { EnergyBudget } from "./EnergyBudget.js";
import { ChemicalEnergyModel } from "./ChemicalEnergyModel.js";

export class MetabolicProfile {
    #energyModel;
    #respirationEfficiency;
    #biosynthesisEfficiency;
    #biosynthesisCost;

    constructor({
        energyModel,
        respirationEfficiency,
        biosynthesisEfficiency,
        biosynthesisCostPerUnit
    }) {
        if (!(energyModel instanceof ChemicalEnergyModel)) {
            throw new TypeError("Chemical energy model is required");
        }

        this.#validateEfficiency(respirationEfficiency);
        this.#validateEfficiency(biosynthesisEfficiency);

        if (!Number.isFinite(biosynthesisCostPerUnit) || biosynthesisCostPerUnit <= 0) {
            throw new RangeError("Invalid biosynthesis energy cost");
        }

        const synthesisCost = biosynthesisCostPerUnit * REACTIONS.biomassSynthesis.products.biomass;

        if (!Number.isFinite(synthesisCost) || synthesisCost <= 0) {
            throw new RangeError("Invalid total biosynthesis cost");
        }

        if (energyModel.reactionEnergy(REACTIONS.aerobicRespiration) <= 0) {
            throw new RangeError("Respiration must release chemical energy");
        }

        if (energyModel.reactionEnergy(REACTIONS.biomassSynthesis) === 0) {
            throw new RangeError("Energy-neutral biosynthesis is unsupported");
        }

        this.#energyModel = energyModel;
        this.#respirationEfficiency = respirationEfficiency;
        this.#biosynthesisEfficiency = biosynthesisEfficiency;
        this.#biosynthesisCost = synthesisCost;
    }

    get energyModel() {
        return this.#energyModel;
    }

    get biosynthesisEnergyCostPerExtent() {
        const released = this.#energyModel.reactionEnergy(
            REACTIONS.biomassSynthesis
        );

        const reactionCost = released < 0 ? -released / this.#biosynthesisEfficiency : 0;
        const cost = this.#biosynthesisCost + reactionCost;

        if (!Number.isFinite(cost) || cost <= 0) {
            throw new RangeError("Invalid biosynthesis energy requirement");
        }

        return cost;
    }

    #validateEfficiency(efficiency) {
        if (!Number.isFinite(efficiency) || efficiency <= 0 || efficiency >= 1) {
            throw new RangeError("Invalid metabolic efficiency");
        }
    }

    respire(inventory, budget, extent = 1) {
        if (!(budget instanceof EnergyBudget)) {
            throw new TypeError("Energy budget is required");
        }

        budget.applyReaction(
            inventory,
            REACTIONS.aerobicRespiration,
            this.#energyModel,
            {
                extent,
                efficiency: this.#respirationEfficiency
            }
        );
    }

    synthesise(inventory, budget, extent = 1) {
        if (!(budget instanceof EnergyBudget)) {
            throw new TypeError("Energy budget is required");
        }

        budget.applyReaction(
            inventory,
            REACTIONS.biomassSynthesis,
            this.#energyModel,
            {
                extent,
                efficiency: this.#biosynthesisEfficiency,
                processCost: this.#biosynthesisCost,
                captureEnergy: false
            }
        );
    }
}