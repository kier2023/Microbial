import { createChemicalGenesis } from "./ChemicalGenesis.js";
import { ChemicalNecromass } from "./ChemicalNecromass.js";
import { observeChemicalSystem, assertChemicalConservation } from "./ChemicalAccounting.js";
import { COMPOUNDS } from "../chemistry/Compounds.js";

export class ChemicalWorld {
    #tick = 0;
    #organisms;
    #necromass = [];
    #archivedDissipatedEnergy = 0;
    #energyModel;
    #totalDeaths = 0;
    #nextOrganismId = 1;

    constructor({
        genesis,
        maintenanceCost,
        lifespan,
        decompositionDuration,
        respirationExtentPerTick = 0,
        excretionFraction = 0,
        diffusionInterval = 1,
        diffusionRates = {},
        biosynthesisExtentPerTick = 0,
        reproduction = null
    }) {
        if (!Number.isFinite(maintenanceCost) || maintenanceCost <= 0) {
            throw new RangeError("Invalid maintenance energy cost");
        }

        if (!Number.isSafeInteger(lifespan) || lifespan <= 0) {
            throw new RangeError("Invalid biological lifespan");
        }

        if (!Number.isSafeInteger(decompositionDuration) || decompositionDuration <= 0) {
            throw new RangeError("Invalid decomposition duration");
        }

        if (!Number.isFinite(respirationExtentPerTick) || respirationExtentPerTick < 0) {
            throw new RangeError("Invalid respiration extent per tick");
        }

        if (!Number.isFinite(excretionFraction) || excretionFraction < 0 || excretionFraction > 1) {
            throw new RangeError("Invalid metabolic excretion fraction");
        }

        if (!Number.isSafeInteger(diffusionInterval) || diffusionInterval <= 0) {
            throw new RangeError("Invalid diffusion interval");
        }

        if (!diffusionRates || typeof diffusionRates !== "object" || Array.isArray(diffusionRates)) {
            throw new TypeError("Chemical diffusion rates expected");
        }

        if (!Number.isFinite(biosynthesisExtentPerTick) || biosynthesisExtentPerTick < 0) {
            throw new RangeError("Invalid biosynthesis extent per tick");
        }

        if (reproduction !== null) {
            if (typeof reproduction !== "object" || Array.isArray(reproduction)) {
                throw new TypeError("Reproduction requirements expected");
            }

            for (const requirement of [reproduction.biomass, reproduction.energy]) {
                if (!Number.isFinite(requirement) || requirement <= 0) {
                    throw new RangeError("Invalid reproduction requirements");
                }
            }
        }

        for (const [compoundId, rate] of Object.entries(diffusionRates)) {
            if (!Object.hasOwn(COMPOUNDS, compoundId)) {
                throw new RangeError(`Unknown diffusion compound: ${compoundId}`);
            }

            if (!Number.isFinite(rate) || rate < 0 || rate > 0.25) {
                throw new RangeError(`Invalid diffusion rate: ${compoundId}`);
            }
        }

        const established = createChemicalGenesis(genesis);

        this.initial = established.initial;
        this.environment = established.environment;

        this.maintenanceCost = maintenanceCost;
        this.respirationExtentPerTick = respirationExtentPerTick;
        this.excretionFraction = excretionFraction;
        this.diffusionInterval = diffusionInterval;
        this.diffusionRates = Object.freeze({ ...diffusionRates });
        this.lifespan = lifespan;
        this.decompositionDuration = decompositionDuration;
        this.biosynthesisExtentPerTick = biosynthesisExtentPerTick;
        this.#energyModel = genesis.profile.energyModel;
        this.#organisms = established.founders.map(
            (founder, index) => Object.freeze({
                id: index + 1,
                parentId: null,
                lineageId: index + 1,
                generation: 1,
                x: founder.x,
                y: founder.y,
                birthTick: 0,
                chemistry: founder.chemistry
            })
        );

        this.#nextOrganismId = this.#organisms.length + 1;
        this.reproduction = reproduction === null ? null : Object.freeze({biomass: reproduction.biomass, energy: reproduction.energy});

        Object.freeze(this);
    }

    get tick() {
        return this.#tick;
    }

    get population() {
        return this.#organisms.length;
    }

    get totalBirths() {
        return this.#nextOrganismId - 1;
    }

    get organisms() {
        return Object.freeze(
            this.#organisms.map(organism => Object.freeze({
                ...organism,
                chemistry: organism.chemistry.snapshot()
            }))
        );
    }

    get extinct() {
        return this.population === 0;
    }

    get totalDeaths() {
        return this.#totalDeaths;
    }

    get necromassCount() {
        return this.#necromass.length;
    }

    observe() {
        return observeChemicalSystem({
            environment: this.environment,
            organisms: this.#organisms.map(
                organism => organism.chemistry
            ),
            necromass: this.#necromass.map(
                remains => remains.inventory
            ),
            energyModel: this.#energyModel,
            archivedDissipatedEnergy: this.#archivedDissipatedEnergy
        });
    }

    #spawnOffspring(parent) {
        if (this.reproduction === null) {
            return null;
        }

        const { biomass, energy } = this.reproduction;
        const chemistry = parent.chemistry;

        if (chemistry.biomassReserve < biomass) {
            return null;
        }

        if (chemistry.usableEnergy - energy < this.maintenanceCost) {
            return null;
        }

        const offspringChemistry = chemistry.createOffspring({
            biomass,
            energy
        });

        return Object.freeze({
            id: this.#nextOrganismId++,
            parentId: parent.id,
            lineageId: parent.lineageId,
            generation: parent.generation + 1,
            x: parent.x,
            y: parent.y,
            birthTick: this.#tick,
            chemistry: offspringChemistry
        });
    }

    #recordDeath(organism) {
        const remains = organism.chemistry.releaseRemains();

        const necromass = new ChemicalNecromass({
            inventory: remains.inventory,
            x: organism.x,
            y: organism.y,
            deathTick: this.#tick,
            duration: this.decompositionDuration
        });

        this.#necromass.push(necromass);
        this.#archivedDissipatedEnergy += remains.dissipatedEnergy;
        this.#totalDeaths++;
    }

    step() {
        this.#tick++;

        const survivors = [];

        for (const organism of this.#organisms) {
            const chemistry = organism.chemistry;

            if (this.respirationExtentPerTick > 0) {
                const source = this.environment.inventoryAt(
                    organism.x,
                    organism.y
                );

                chemistry.respireFrom(
                    source,
                    this.respirationExtentPerTick
                );
            }

            if (this.excretionFraction > 0) {
                const target = this.environment.inventoryAt(
                    organism.x,
                    organism.y
                );

                chemistry.excreteProductsTo(
                    target,
                    this.excretionFraction
                );
            }

            chemistry.spendEnergy(
                Math.min(
                    chemistry.usableEnergy,
                    this.maintenanceCost
                )
            );

            const age = this.#tick - organism.birthTick;

            if (chemistry.usableEnergy <= 0 || age >= this.lifespan) {
                this.#recordDeath(organism);
                continue;
            }

            if (this.biosynthesisExtentPerTick > 0) {
                const source = this.environment.inventoryAt(
                    organism.x,
                    organism.y
                );

                chemistry.synthesiseFrom(
                    source,
                    this.biosynthesisExtentPerTick,
                    this.maintenanceCost
                );
            }

            survivors.push(organism);
            const offspring = this.#spawnOffspring(organism);

            if (offspring !== null) {
                survivors.push(offspring);
            }
        }

        this.#organisms = survivors;

        for (const remains of this.#necromass) {
            const target = this.environment.inventoryAt(
                remains.x,
                remains.y
            );

            remains.decompose(target, this.#tick);
        }

        this.#necromass = this.#necromass.filter(
            remains => !remains.decomposed
        );

        if (this.#tick % this.diffusionInterval === 0) {
            for (const [compoundId, rate] of Object.entries(this.diffusionRates)) {
                this.environment.diffuseCompound(compoundId, rate);
            }
        }

        const observation = this.observe();

        assertChemicalConservation(this.initial, observation);

        return observation;
    }
}