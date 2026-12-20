import { CONFIG } from "../config.js";
import { Organism } from "./Organism.js";
import { Food } from "./Food.js";
import { WorldHistory } from "./WorldHistory.js";
import { Genealogy } from "./Genealogy.js";
import { WorldChronicle } from "./WorldChronicle.js";
import { CultureMedium } from "./CultureMedium.js";
import { Necromass } from "./Necromass.js";
import { Environment } from "./Environment.js";

export class World {
    #highestGeneration = 0;

    constructor() {
        this.width = CONFIG.world.width;
        this.height = CONFIG.world.height;

        this.tick = 0;
        this.nextOrganismId = 1;

        this.organisms = [];
        this.food = [];
        this.necromass = [];
        this.environment = new Environment(this.width, this.height);
        this.cultureMedium = new CultureMedium(this.environment);

        this.totalBirths = 0;
        this.totalDeaths = 0;
        this.totalToxicityDeaths = 0;
        this.totalMutations = 0;

        this.totalDormancyEntries = 0;
        this.totalReactivations = 0;
        this.totalPreventedReactivations = 0;
        this.totalDormancyTicks = 0;
        this.totalDormantDeaths = 0;

        this.dormantDeathsByCause = {
            starvation: 0,
            "old age": 0,
            toxicity: 0
        };

        this.totalConsumedSubstrate = 0;
        this.totalMetabolicWaste = 0;

        this.totalRecycledSubstrate = 0;
        this.totalDecompositionWaste = 0;
        this.totalToxinsProduced = 0;
        this.totalToxinsDegraded = 0;
        this.totalDecomposed = 0;

        this.history = new WorldHistory();
        this.genealogy = new Genealogy();
        this.chronicle = new WorldChronicle();

        this.initialise();
        this.history.record(this);

        this.chronicle.record({
            type: "genesis",
            tick: this.tick,
            data: {
                founders: this.totalBirths,
                food: this.food.length
            }
        });

        this.chronicle.initialiseLineages(
            this.genealogy.getAll()
        );
    }

    initialise() {
        for (let i = 0; i < CONFIG.population.initialCount; i++) {
            this.spawnFounder();
        }

        for (let i = 0; i < CONFIG.food.initialCount; i++) {
            this.spawnFood();
        }
    }

    randomPosition() {
        return {
            x: Math.random() * this.width,
            y: Math.random() * this.height
        };
    }

    spawnFounder() {
        const position = this.randomPosition();

        const organism = new Organism({
            id: this.nextOrganismId++,
            x: position.x,
            y: position.y
        });

        const requiredSubstrate = organism.biomass + organism.fuelSubstrate;

        if (!this.cultureMedium.release(organism.x, organism.y, requiredSubstrate)) {
            const availablePosition = this.cultureMedium.findAvailablePosition(
                requiredSubstrate
            );

            if (!availablePosition || !this.cultureMedium.release(availablePosition.x, availablePosition.y, requiredSubstrate)) {
                throw new Error("Insufficient substrate for founding population.");
            }

            organism.x = availablePosition.x;
            organism.y = availablePosition.y;
        }

        this.genealogy.recordBirth(organism, this.tick);

        this.organisms.push(organism);
        this.totalBirths++;

        this.#highestGeneration = Math.max(
            this.#highestGeneration,
            organism.generation
        );

        return organism;
    }

    spawnOffspring(parent) {
        if (!parent.canReproduce) {
            return null;
        }

        const { genome, mutations } = parent.genome.reproduce();

        const offspringBiomass = Organism.biomassForSize(genome.get("size"));

        if (parent.assimilatedSubstrate < offspringBiomass) {
            return null;
        }

        const angle = Math.random() * Math.PI * 2;
        const size = genome.get("size");
        const distance = parent.size + size + 2;

        const x = Math.max(
            size,
            Math.min(this.width - size, parent.x + Math.cos(angle) * distance)
        );

        const y = Math.max(
            size,
            Math.min(this.height - size, parent.y + Math.sin(angle) * distance)
        );

        const offspring = new Organism({
            id: this.nextOrganismId++,
            x,
            y,
            genome,
            parentId: parent.id,
            generation: parent.generation + 1,
            lineageId: parent.lineageId,
            energy: CONFIG.organism.reproductionCost
        });

        const birthRecord = this.genealogy.recordBirth(
            offspring,
            this.tick,
            mutations
        );

        parent.consumeEnergy(CONFIG.organism.reproductionCost);
        parent.assimilatedSubstrate -= offspringBiomass;
        parent.offspringCount++;

        this.organisms.push(offspring);
        this.totalBirths++;
        this.totalMutations += mutations.length;

        this.#highestGeneration = Math.max(
            this.#highestGeneration,
            offspring.generation
        );

        this.chronicle.observeBirth(birthRecord);

        return offspring;
    }

    spawnFood() {
        if (this.food.length >= CONFIG.food.maximumCount) {
            return null;
        }

        const mass = CONFIG.food.substrateMass;

        const position = this.cultureMedium.findAvailablePosition(mass);

        if (!position) {
            return null;
        }

        if (!this.cultureMedium.release(position.x, position.y, mass)) {
            return null;
        }

        const food = new Food(position.x, position.y);

        this.food.push(food);

        return food;
    }

    updateNecromass() {
        if (this.necromass.length === 0) {
            return;
        }

        let completed = 0;

        for (const remains of this.necromass) {
            const released = remains.decompose(this.tick);

            if (released > 0) {
                const recovered = released * CONFIG.decomposition.recoveryEfficiency;

                const waste = released - recovered;
                const toxins = waste * remains.toxicity;
                const ordinaryWaste = waste - toxins;

                if (recovered > 0) {
                    this.cultureMedium.recover(remains.x, remains.y, recovered);
                }

                this.environment.depositWaste(
                    remains.x,
                    remains.y,
                    ordinaryWaste
                );

                this.environment.depositToxins(
                    remains.x,
                    remains.y,
                    toxins
                );

                this.totalRecycledSubstrate += recovered;
                this.totalDecompositionWaste += waste;
                this.totalToxinsProduced += toxins;
            }

            if (remains.decomposed) {
                completed++;
            }
        }

        if (completed > 0) {
            this.necromass = this.necromass.filter(
                remains => !remains.decomposed
            );

            this.totalDecomposed += completed;
        }
    }

    get wasteSubstrate() {
        return this.environment.totalWaste;
    }

    get toxinSubstrate() {
        return this.environment.totalToxins;
    }

    get necromassSubstrate() {
        return this.necromass.reduce(
            (sum, remains) => sum + remains.mass,
            0
        );
    }

    get day() {
        return Math.floor(this.tick / CONFIG.world.ticksPerDay) + 1;
    }

    get population() {
        return this.organisms.length;
    }

    get dormantPopulation() {
        return this.organisms.reduce(
            (count, organism) => count + Number(organism.dormant),
            0
        );
    }

    get activePopulation() {
        return this.population - this.dormantPopulation;
    }

    get extinct() {
        return this.population === 0;
    }

    get highestGeneration() {
        return this.#highestGeneration;
    }

    step() {
        if (this.extinct) {
            return;
        }

        const deathsBefore = this.totalDeaths;
        this.tick++;

        const population = [...this.organisms];

        for (let i = population.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [population[i], population[j]] = [population[j], population[i]];
        }

        for (const organism of population) {
            if (!organism.alive) {
                continue;
            }

            const previousEntries = organism.dormancyEntries;
            const previousReactivations = organism.reactivations;
            const previousPreventedReactivations = organism.preventedReactivations;
            const previousDormancyTicks = organism.totalDormancyTicks;

            organism.update(this);

            this.totalDormancyEntries += organism.dormancyEntries - previousEntries;
            this.totalReactivations += organism.reactivations - previousReactivations;
            this.totalPreventedReactivations += organism.preventedReactivations - previousPreventedReactivations;
            this.totalDormancyTicks += organism.totalDormancyTicks - previousDormancyTicks;

            if (organism.dormancyEntries > previousEntries) {
                this.chronicle.observeDormancy(organism, this.tick);
            }

            if (organism.reactivations > previousReactivations) {
                this.chronicle.observeReactivation(organism, this.tick);
            }

            if (!organism.alive) {
                this.necromass.push(new Necromass(organism, this.tick));
                organism.assimilatedSubstrate = 0;

                const deathRecord = this.genealogy.recordDeath(
                    organism,
                    this.tick
                );

                this.totalDeaths++;

                if (organism.deathCause === "toxicity") {
                    this.totalToxicityDeaths++;
                }

                if (organism.diedDormant) {
                    this.totalDormantDeaths++;
                    this.dormantDeathsByCause[organism.deathCause]++;
                }

                this.chronicle.observeDeath(deathRecord);

                continue;
            }

            if (organism.canReproduce && Math.random() < organism.reproductionProbability) {
                this.spawnOffspring(organism);
            }
        }

        if (this.totalDeaths > deathsBefore) {
            this.organisms = this.organisms.filter(
                organism => organism.alive
            );
        }

        this.updateNecromass();

        if (this.tick % CONFIG.environment.diffusionInterval === 0) {
            this.cultureMedium.diffuse();
            this.environment.diffuse();

            this.totalToxinsDegraded += this.environment.degradeToxins(
                CONFIG.environment.diffusionInterval
            );
        }

        if (this.tick % CONFIG.world.ticksPerSecond === 0) {
            for (let i = 0; i < CONFIG.food.spawnRate; i++) {
                this.spawnFood();
            }
        }

        this.chronicle.observeLineageMilestones(this.tick);

        this.chronicle.observeWorld(
            this.tick,
            this.totalBirths,
            this.totalDeaths,
            this.totalMutations
        );

        const dayCompleted = this.tick % CONFIG.world.ticksPerDay === 0;

        const becameExtinct = this.totalDeaths > deathsBefore
            && this.extinct;

        if (dayCompleted || becameExtinct) {
            this.history.record(this);
        }
    }
}