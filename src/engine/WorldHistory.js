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
        const living = world.organisms.filter(
            organism => organism.alive
        );

        const averageTraits = {};

        for (const trait of BIOLOGICAL_TRAITS) {
            averageTraits[trait] = living.length ? living.reduce((sum, organism) => sum + organism.genome.get(trait), 0) / living.length : null;
        }

        const snapshot = Object.freeze({
            tick: world.tick,
            day: world.day,
            population: living.length,
            food: world.food.length,
            births: world.totalBirths,
            deaths: world.totalDeaths,
            mutations: world.totalMutations,
            highestGeneration: world.highestGeneration,
            lineages: new Set(
                living.map(organism => organism.lineageId)
            ).size,
            averageTraits: Object.freeze(averageTraits),
            extinct: living.length === 0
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