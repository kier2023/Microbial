import { ChemicalInventory } from "../chemistry/ChemicalInventory.js";
import { EnergyBudget } from "../chemistry/EnergyBudget.js";
import { MetabolicProfile } from "../chemistry/MetabolicProfile.js";
import { REACTIONS } from "../chemistry/Reactions.js";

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