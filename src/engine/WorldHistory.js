const BIOLOGICAL_TRAITS = [
    "speed",
    "size",
    "metabolism",
    "perception",
    "fertility",
    "lifespan"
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

        for (const trait of BIOLOGICAL_TRAITS) {
            averageTraits[trait] = 0;
        }

        for (const organism of living) {
            lineages.add(organism.lineageId);

            for (const trait of BIOLOGICAL_TRAITS) {
                averageTraits[trait] += organism.genome.get(trait);
            }
        }

        for (const trait of BIOLOGICAL_TRAITS) {
            averageTraits[trait] = population
                ? averageTraits[trait] / population
                : null;
        }

        const snapshot = Object.freeze({
            tick: world.tick,
            day: world.day,
            population,
            food: world.food.length,
            births: world.totalBirths,
            deaths: world.totalDeaths,
            toxicityDeaths: world.totalToxicityDeaths,
            mutations: world.totalMutations,
            highestGeneration: world.highestGeneration,
            lineages: lineages.size,
            averageTraits: Object.freeze(averageTraits),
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