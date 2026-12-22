import { CONFIG } from "../config.js";

const BIOLOGICAL_TRAITS = Object.freeze([
    "speed",
    "size",
    "metabolism",
    "perception",
    "lifespan",
    "bodyRatio",
    "eyeCount",
    "spikeCount",
    "tailLength"
]);

function relativeError(expected, observed) {
    const scale = Math.max(
        Math.abs(expected),
        Math.abs(observed)
    );

    return scale === 0 ? 0 : Math.abs(expected - observed) / scale;
}

export class ChemicalWorldHistory {
    #snapshots = [];

    record(world, observation) {
        const previous = this.latest;

        if (previous) {
            if (world.tick < previous.tick) {
                throw new RangeError("Historical observations must be chronological");
            }

            if (world.tick === previous.tick) {
                return previous;
            }

            const dayCompleted = world.tick % CONFIG.world.ticksPerDay === 0;
            const firstExtinction = world.extinct && !previous.extinct;

            if (!dayCompleted && !firstExtinction) {
                return null;
            }
        }

        const organisms = world.organisms;
        const population = organisms.length;
        const dormantPopulation = world.dormantPopulation;

        const lineages = new Set(
            organisms.map(organism => organism.lineageId)
        );

        const averageTraits = {};

        for (const trait of BIOLOGICAL_TRAITS) {
            let total = 0;
            let count = 0;

            for (const organism of organisms) {
                const value = organism.genome?.get(trait);

                if (Number.isFinite(value)) {
                    total += value;
                    count++;
                }
            }

            averageTraits[trait] = count > 0 ? total / count : null;
        }

        const elementalErrors = Object.fromEntries(
            Object.entries(world.initial.elements).map(
                ([element, initial]) => [
                    element,
                    relativeError(initial, observation.elements[element])
                ]
            )
        );

        const snapshot = Object.freeze({
            tick: world.tick,
            population,
            births: world.totalBirths,
            deaths: world.totalDeaths,
            mutations: world.totalMutations,
            extinct: world.extinct,
            lineages: lineages.size,
            necromassCount: world.necromassCount,
            averageTraits: Object.freeze(averageTraits),
            dormancy: Object.freeze({
                activePopulation: world.activePopulation,
                dormantPopulation,
                dormantShare: population > 0 ? dormantPopulation / population * 100 : null,
                entries: world.totalDormancyEntries,
                reactivations: world.totalReactivations,
                totalTicks: world.totalDormancyTicks,
                deaths: world.totalDormantDeaths
            }),
            chemistry: observation,
            conservation: Object.freeze({
                elements: Object.freeze(elementalErrors),
                energy: relativeError(
                    world.initial.energy,
                    observation.energy.total
                )
            })
        });

        this.#snapshots.push(snapshot);

        return snapshot;
    }

    get snapshots() {
        return Object.freeze([...this.#snapshots]);
    }

    get latest() {
        return this.#snapshots.at(-1) ?? null;
    }

    get length() {
        return this.#snapshots.length;
    }
}