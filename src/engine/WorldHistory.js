import { CONFIG } from "../config.js";

const BIOLOGICAL_TRAITS = [
    "speed",
    "size",
    "metabolism",
    "perception",
    "fertility",
    "lifespan",
    "toxicity"
];

export class WorldHistory {
    constructor() {
        this.snapshots = [];
    }

    record(world) {
        const living = world.organisms;
        const population = living.length;

        const averageTraits = {};
        const lineages = new Set();

        let biomass = 0;
        let storedSubstrate = 0;
        let fuel = 0;
        let damage = 0;
        let damaged = 0;
        let exposed = 0;

        for (const trait of BIOLOGICAL_TRAITS) {
            averageTraits[trait] = 0;
        }

        for (const organism of living) {
            lineages.add(organism.lineageId);

            biomass += organism.biomass;
            storedSubstrate += organism.assimilatedSubstrate;
            fuel += organism.fuelSubstrate;

            damage += organism.cellularDamage / CONFIG.toxicology.maximumDamage;
            damaged += Number(organism.cellularDamage > 0);
            exposed += Number(
                world.environment.getToxinsAt(organism.x, organism.y)
                    > CONFIG.toxicology.exposureThreshold
            );

            for (const trait of BIOLOGICAL_TRAITS) {
                averageTraits[trait] += organism.genome.get(trait);
            }
        }

        for (const trait of BIOLOGICAL_TRAITS) {
            averageTraits[trait] = population
                ? averageTraits[trait] / population
                : null;
        }

        const environment = world.environment;
        let nutrients = 0;
        let waste = 0;
        let toxins = 0;
        let harmfulCells = 0;
        let peakToxins = 0;

        for (let row = 0; row < environment.rows; row++) {
            for (let column = 0; column < environment.columns; column++) {
                const x = column * environment.cellSize;
                const y = row * environment.cellSize;
                const concentration = environment.getToxinsAt(x, y);

                nutrients += world.cultureMedium.getNutrientsAt(x, y);
                waste += environment.getWasteAt(x, y);
                toxins += concentration;
                harmfulCells += Number(
                    concentration > CONFIG.toxicology.exposureThreshold
                );
                peakToxins = Math.max(peakToxins, concentration);
            }
        }

        const foodSubstrate = world.food.reduce(
            (sum, food) => sum + food.mass,
            0
        );

        const necromass = world.necromassSubstrate;
        const totalSubstrate = nutrients + foodSubstrate + biomass + storedSubstrate + fuel + necromass + waste + toxins;

        const dormantPopulation = world.dormantPopulation;

        const dormancy = Object.freeze({
            activePopulation: population - dormantPopulation,
            dormantPopulation,
            dormantShare: population ? dormantPopulation / population * 100 : null,
            entries: world.totalDormancyEntries,
            reactivations: world.totalReactivations,
            totalTicks: world.totalDormancyTicks,
            deaths: world.totalDormantDeaths,
            deathsByCause: Object.freeze({
                ...world.dormantDeathsByCause
            })
        });

        const snapshot = Object.freeze({
            tick: world.tick,
            day: world.day,
            population,
            ...(CONFIG.dormancy.enabled ? { dormancy } : {}),
            food: world.food.length,
            births: world.totalBirths,
            deaths: world.totalDeaths,
            toxicityDeaths: world.totalToxicityDeaths,
            mutations: world.totalMutations,
            highestGeneration: world.highestGeneration,
            lineages: lineages.size,
            averageTraits: Object.freeze(averageTraits),
            environment: Object.freeze({
                nutrients,
                foodSubstrate,
                biomass,
                storedSubstrate,
                fuel,
                necromass,
                waste,
                toxins,
                totalSubstrate,
                conservationError: Math.abs(
                    totalSubstrate - CONFIG.culture.initialNutrients
                ),
                recycled: world.totalRecycledSubstrate,
                decompositionWaste: world.totalDecompositionWaste,
                toxinsProduced: world.totalToxinsProduced,
                toxinsDegraded: world.totalToxinsDegraded,
                peakToxins,
                harmfulArea: harmfulCells / environment.cellCount * 100
            }),
            physiology: Object.freeze({
                meanDamage: population ? damage / population * 100 : null,
                damagedShare: population ? damaged / population * 100 : null,
                exposedShare: population ? exposed / population * 100 : null
            }),
            extinct: population === 0
        });

        this.snapshots.push(snapshot);

        return snapshot;
    }

    get latest() {
        return this.snapshots.at(-1) ?? null;
    }

    get length() {
        return this.snapshots.length;
    }
}
