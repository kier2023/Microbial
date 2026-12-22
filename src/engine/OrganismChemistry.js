import { ChemicalInventory } from "../chemistry/ChemicalInventory.js";
import { EnergyBudget } from "../chemistry/EnergyBudget.js";
import { MetabolicProfile } from "../chemistry/MetabolicProfile.js";
import { REACTIONS } from "../chemistry/Reactions.js";
import { NumericalPrecisionError } from "../chemistry/NumericalPrecisionError.js";
import { assertRepresentableChange } from "../chemistry/ReactionPrecision.js";

export class OrganismChemistry {
    #reserve;
    #structure;
    #budget;
    #profile;
    #terminated = false;

    constructor(profile) {
        if (!(profile instanceof MetabolicProfile)) {
            throw new TypeError("MetabolicProfile expected");
        }

        this.#profile = profile;
        this.#reserve = new ChemicalInventory();
        this.#structure = new ChemicalInventory();
        this.#budget = new EnergyBudget();
    }

    static createFounder(source, profile, { biomass, respirationExtent}) {
        if (!(source instanceof ChemicalInventory)) {
            throw new TypeError("Source chemical inventory expected");
        }

        if (!Number.isFinite(biomass) || biomass <= 0) {
            throw new RangeError("Founder requires positive structural biomass");
        }

        if (!Number.isFinite(respirationExtent) || respirationExtent <= 0) {
            throw new RangeError("Founder requires positive respiration extent");
        }

        const founder = new OrganismChemistry(profile);

        const withdrawals = {biomass};

        for (const [compoundId, coefficient] of Object.entries(REACTIONS.aerobicRespiration.reactants)) {
            withdrawals[compoundId] = coefficient * respirationExtent;
        }

        const preview = new ChemicalInventory(source.snapshot());

        preview.transferManyTo(founder.#reserve, withdrawals);

        founder.allocateStructuralBiomass(biomass);
        founder.respire(respirationExtent);

        const changes = Object.fromEntries(
            Object.entries(withdrawals).map(([compoundId, quantity]) => [compoundId, -quantity])
        );

        source.applyChanges(changes);

        return founder;
    }

    get terminated() {
        return this.#terminated;
    }

    #assertLiving() {
        if (this.#terminated) {
            throw new Error("Organism chemistry has terminated");
        }
    }

    get usableEnergy() {
        return this.#budget.usable;
    }

    get dissipatedEnergy() {
        return this.#budget.dissipated;
    }

    get structuralBiomass() {
        return this.#structure.get("biomass");
    }

    get biomassReserve() {
        return this.#reserve.get("biomass");
    }

    receiveFrom(source, compoundId, quantity) {
        this.#assertLiving();

        if (!(source instanceof ChemicalInventory)) {
            throw new TypeError("Source chemical inventory expected");
        }

        source.transferTo(this.#reserve, compoundId, quantity);
    }

    allocateStructuralBiomass(quantity) {
        this.#assertLiving();
        this.#reserve.transferTo(this.#structure, "biomass", quantity);
    }

    respire(extent = 1) {
        this.#assertLiving();
        this.#profile.respire(this.#reserve, this.#budget, extent);
    }

    respireFrom(source, maximumExtent) {
        return this.#reactFrom(
            source,
            maximumExtent,
            REACTIONS.aerobicRespiration,
            (inventory, budget, extent) => {
                this.#profile.respire(inventory, budget, extent);
            }
        );
    }

    synthesiseFrom(source, maximumExtent, minimumUsableEnergy = 0) {
        this.#assertLiving();

        if (!(source instanceof ChemicalInventory)) {
            throw new TypeError("Source chemical inventory expected");
        }

        if (!Number.isFinite(maximumExtent) || maximumExtent <= 0) {
            throw new RangeError("Invalid maximum biosynthesis extent");
        }

        if (!Number.isFinite(minimumUsableEnergy) || minimumUsableEnergy < 0) {
            throw new RangeError("Invalid minimum usable energy");
        }

        const availableEnergy = Math.max(
            0,
            this.usableEnergy - minimumUsableEnergy
        );

        if (availableEnergy === 0) {
            return 0;
        }

        const energyLimit = availableEnergy / this.#profile.biosynthesisEnergyCostPerExtent;

        const extent = Math.min(
            maximumExtent,
            energyLimit * (1 - Number.EPSILON * 4)
        );

        if (extent <= 0) {
            return 0;
        }

        return this.#reactFrom(
            source,
            extent,
            REACTIONS.biomassSynthesis,
            (inventory, budget, reactionExtent) => {
                this.#profile.synthesise(
                    inventory,
                    budget,
                    reactionExtent
                );
            }
        );
    }

    #reactFrom(source, maximumExtent, reaction, execute) {
        this.#assertLiving();

        if (!(source instanceof ChemicalInventory)) {
            throw new TypeError("Source chemical inventory expected");
        }

        if (!Number.isFinite(maximumExtent) || maximumExtent <= 0) {
            throw new RangeError("Invalid maximum respiration extent");
        }

        const reactants = reaction.reactants;

        let extent = maximumExtent;

        for (const [compoundId, coefficient] of Object.entries(reactants)) {
            const available = this.#reserve.get(compoundId) + source.get(compoundId);

            extent = Math.min(
                extent,
                available / coefficient
            );
        }

        if (extent <= 0) {
            return 0;
        }

        for (const [compoundId, coefficient] of Object.entries(reactants)) {
            const required = coefficient * extent;

            const needed = Math.max(
                0,
                required - this.#reserve.get(compoundId)
            );

            if (needed > source.get(compoundId)) {
                extent *= 1 - Number.EPSILON;
                break;
            }
        }

        if (extent <= 0) {
            return 0;
        }

        const previewSource = new ChemicalInventory(
            source.snapshot()
        );

        const previewReserve = new ChemicalInventory(
            this.#reserve.snapshot()
        );

        const previewBudget = this.#budget.clone();

        const withdrawals = {};

        for (const [compoundId, coefficient] of Object.entries(reactants)) {
            withdrawals[compoundId] = Math.max(
                0,
                coefficient * extent - previewReserve.get(compoundId)
            );
        }

        try {
            previewSource.transferManyTo(
                previewReserve,
                withdrawals
            );

            for (const [compoundId, quantity] of Object.entries(withdrawals)) {
                assertRepresentableChange(
                    source.get(compoundId), previewSource.get(compoundId),
                    -quantity, `environmental ${compoundId}`
                );
                assertRepresentableChange(
                    this.#reserve.get(compoundId), previewReserve.get(compoundId),
                    quantity, `intracellular ${compoundId}`
                );
            }

            execute(
                previewReserve,
                previewBudget,
                extent
            );
        } catch (error) {
            if (error instanceof NumericalPrecisionError) {
                return 0;
            }

            throw error;
        }

        source.applyChanges(
            Object.fromEntries(
                Object.entries(withdrawals).map(
                    ([compoundId, quantity]) => [compoundId, -quantity]
                )
            )
        );

        this.#reserve = previewReserve;
        this.#budget = previewBudget;

        return extent;
    }

    synthesise(extent = 1) {
        this.#assertLiving();
        this.#profile.synthesise(this.#reserve, this.#budget, extent);
    }

    spendEnergy(quantity) {
        this.#assertLiving();
        this.#budget.spend(quantity);
    }

    createOffspring({ biomass, energy }) {
        this.#assertLiving();
        if (!Number.isFinite(biomass) || biomass <= 0) {
            throw new RangeError("Offspring requires positive structural biomass");
        }

        if (!Number.isFinite(energy) || energy <= 0) {
            throw new RangeError("Offspring requires positive usable energy");
        }

        const offspring = new OrganismChemistry(this.#profile);
        const energyPreview = new EnergyBudget(this.#budget.usable);

        energyPreview.transferTo(new EnergyBudget(), energy);

        this.#reserve.transferTo(
            offspring.#structure,
            "biomass",
            biomass
        );

        this.#budget.transferTo(offspring.#budget, energy);

        return offspring;
    }

    releaseTo(target, quantities) {
        this.#assertLiving();
        this.#reserve.transferManyTo(target, quantities);
    }

    excreteProductsTo(target, fraction = 1) {
        this.#assertLiving();

        if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1) {
            throw new RangeError("Invalid metabolic excretion fraction");
        }

        const quantities = {};

        for (const compoundId of Object.keys(REACTIONS.aerobicRespiration.products)) {
            quantities[compoundId] = this.#reserve.get(compoundId) * fraction;
        }

        this.releaseTo(target, quantities);

        return Object.freeze(quantities);
    }

    releaseRemains() {
        this.#assertLiving();

        const remains = new ChemicalInventory(
            this.#reserve.snapshot()
        );

        const structuralPreview = new ChemicalInventory(
            this.#structure.snapshot()
        );

        structuralPreview.transferManyTo(
            remains,
            structuralPreview.snapshot()
        );

        const emptyReserve = new ChemicalInventory();
        const emptyStructure = new ChemicalInventory();

        this.#budget.spend(this.#budget.usable);
        this.#reserve = emptyReserve;
        this.#structure = emptyStructure;
        this.#terminated = true;

        return Object.freeze({
            inventory: remains,
            dissipatedEnergy: this.#budget.dissipated
        });
    }

    snapshot() {
        return Object.freeze({
            reserves: this.#reserve.snapshot(),
            structure: this.#structure.snapshot(),
            energy: this.#budget.snapshot(),
        });
    }
}