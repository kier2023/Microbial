import { createChemicalGenesis } from "./ChemicalGenesis.js";
import { ChemicalNecromass } from "./ChemicalNecromass.js";
import { observeChemicalSystem, assertChemicalConservation } from "./ChemicalAccounting.js";
import { COMPOUNDS } from "../chemistry/Compounds.js";
import { REACTIONS } from "../chemistry/Reactions.js";
import { ChemicalGenetics } from "./ChemicalGenetics.js";

export class ChemicalWorld {
    #tick = 0;
    #organisms;
    #necromass = [];
    #archivedDissipatedEnergy = 0;
    #energyModel;
    #totalDeaths = 0;
    #nextOrganismId = 1;
    #totalMutations = 0;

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
        reproduction = null,
        movement = null,
        genetics = null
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

        if (movement !== null) {
            if (typeof movement !== "object" || Array.isArray(movement)) {
                throw new TypeError("Movement parameters expected");
            }

            for (const parameter of [movement.speed, movement.energyPerDistance]) {
                if (!Number.isFinite(parameter) || parameter <= 0) {
                    throw new RangeError("Invalid movement parameter");
                }
            }
        }

        if (genetics !== null && !(genetics instanceof ChemicalGenetics)) {
            throw new TypeError("ChemicalGenetics expected");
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
        this.genetics = genetics;
        this.#organisms = established.founders.map(
            (founder, index) => {
                const genome = this.genetics === null ? null : this.genetics.createFounder(genesis.founders[index].genome);

                if (genome !== null && genome.get("size") !== founder.chemistry.structuralBiomass) {
                    throw new RangeError("Founding biomass does not match inherited size");
                }

                return Object.freeze({
                    id: index + 1,
                    parentId: null,
                    lineageId: index + 1,
                    generation: 1,
                    x: founder.x,
                    y: founder.y,
                    birthTick: 0,
                    genome,
                    mutations: Object.freeze([]),
                    chemistry: founder.chemistry
                });
            }
        );

        this.#nextOrganismId = this.#organisms.length + 1;
        this.reproduction = reproduction === null ? null : Object.freeze({biomass: reproduction.biomass, energy: reproduction.energy});
        this.movement = movement === null ? null : Object.freeze({speed: movement.speed, energyPerDistance: movement.energyPerDistance});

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

    get totalMutations() {
        return this.#totalMutations;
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

    #maintenanceFor(organism) {
        return organism.genome?.get("metabolism") ?? this.maintenanceCost;
    }

    #lifespanFor(organism) {
        return organism.genome?.get("lifespan") ?? this.lifespan;
    }

    #respirationPotential(x, y) {
        const inventory = this.environment.inventoryAt(x, y);

        let potential = Infinity;

        for (const [compoundId, coefficient] of Object.entries(REACTIONS.aerobicRespiration.reactants)) {
            potential = Math.min(
                potential,
                inventory.get(compoundId) / coefficient
            );
        }

        return potential;
    }

    #moveOrganism(organism) {
        if (this.movement === null) {
            return organism;
        }

        const chemistry = organism.chemistry;
        const perception = organism.genome?.get("perception") ?? Infinity;

        let bestPotential = this.#respirationPotential(
            organism.x,
            organism.y
        );

        let target = null;

        for (const position of this.environment.adjacentPositions(organism.x, organism.y)) {
            const sensingDistance = Math.hypot(
                position.x - organism.x,
                position.y - organism.y
            );

            if (sensingDistance > perception) {
                continue;
            }

            const potential = this.#respirationPotential(
                position.x,
                position.y
            );

            if (potential > bestPotential) {
                bestPotential = potential;
                target = position;
            }
        }

        if (target === null) {
            return organism;
        }

        const dx = target.x - organism.x;
        const dy = target.y - organism.y;

        const distance = Math.hypot(dx, dy);

        if (distance === 0) {
            return organism;
        }

        const travelled = Math.min(
            distance,
            organism.genome?.get("speed") ?? this.movement.speed
        );

        const cost = travelled * this.movement.energyPerDistance;

        if (!Number.isFinite(cost) || cost <= 0) {
            throw new RangeError("Invalid movement expenditure");
        }

        if (chemistry.usableEnergy - cost < this.#maintenanceFor(organism)) {
            return organism;
        }

        const fraction = travelled / distance;

        chemistry.spendEnergy(cost);

        return Object.freeze({
            ...organism,
            x: organism.x + dx * fraction,
            y: organism.y + dy * fraction
        });
    }

    #spawnOffspring(parent) {
        if (this.reproduction === null) {
            return null;
        }

        const energy = this.reproduction.energy;
        const chemistry = parent.chemistry;

        let biomass = parent.genome?.get("size") ?? this.reproduction.biomass;

        if (chemistry.biomassReserve < biomass) {
            return null;
        }

        if (chemistry.usableEnergy - energy < this.#maintenanceFor(parent)) {
            return null;
        }

        let genome = null;
        let mutations = Object.freeze([]);

        if (this.genetics !== null) {
            const inherited = this.genetics.reproduce(parent.genome);

            genome = inherited.genome;
            mutations = inherited.mutations;
            biomass = genome.get("size");
        }

        if (chemistry.biomassReserve < biomass) {
            return null;
        }

        const offspringChemistry = chemistry.createOffspring({
            biomass,
            energy
        });

        this.#totalMutations += mutations.length;

        return Object.freeze({
            id: this.#nextOrganismId++,
            parentId: parent.id,
            lineageId: parent.lineageId,
            generation: parent.generation + 1,
            x: parent.x,
            y: parent.y,
            birthTick: this.#tick,
            genome,
            mutations,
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

        for (let organism of this.#organisms) {
            organism = this.#moveOrganism(organism);

            const chemistry = organism.chemistry;
            const maintenanceCost = this.#maintenanceFor(organism);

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
                    maintenanceCost
                )
            );

            const age = this.#tick - organism.birthTick;

            if (chemistry.usableEnergy <= 0 || age >= this.#lifespanFor(organism)) {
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
                    maintenanceCost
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