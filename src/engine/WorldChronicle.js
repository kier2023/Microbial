import { CONFIG } from "../config.js";

export class WorldChronicle {
    #events = [];
    #eventsByKey = new Map();
    #livingByLineage = new Map();
    #foundingLineages = 0;
    #previousSurvivingLineages = null;
    #lastPopulationRecord = 0;

    get length() {
        return this.#events.length;
    }

    get latest() {
        return this.#events.at(-1) ?? null;
    }

    getAll() {
        return [...this.#events];
    }

    get(key) {
        return this.#eventsByKey.get(key) ?? null;
    }

    initialiseLineages(founders) {
        if (this.#previousSurvivingLineages !== null) {
            throw new Error("Chronicle lineages already initialised.");
        }

        for (const founder of founders) {
            this.#livingByLineage.set(founder.lineageId, 1);
        }

        this.#foundingLineages = this.#livingByLineage.size;
        this.#lastPopulationRecord = this.#foundingLineages;
        this.#previousSurvivingLineages = this.#foundingLineages;
    }

    observeBirth(record) {
        if (record.parentId === null) {
            return;
        }

        const living = this.#livingByLineage.get(record.lineageId);

        if (living === undefined) {
            throw new Error("Birth observed in an unknown or extinct lineage.");
        }

        this.#livingByLineage.set(
            record.lineageId,
            living + 1
        );

        if (!this.get("first-reproduction")) {
            this.record({
                type: "first-reproduction",
                tick: record.birthTick,
                data: {
                    organismId: record.id,
                    parentId: record.parentId,
                    lineageId: record.lineageId,
                    generation: record.generation
                }
            });
        }

        if (record.mutations.length > 0 && !this.get("first-mutation")) {
            const mutation = record.mutations[0];

            this.record({
                type: "first-mutation",
                tick: record.birthTick,
                data: {
                    organismId: record.id,
                    parentId: record.parentId,
                    lineageId: record.lineageId,
                    generation: record.generation,
                    mutationCount: record.mutations.length,
                    trait: mutation.trait,
                    previous: mutation.previous,
                    current: mutation.current
                }
            });
        }

        this.observeGeneration(record);
    }

    observeGeneration(record) {
        const generation = record.generation;

        const significant = generation === 10 || generation === 25 || generation === 50 || (generation >= 100 && generation % 100 === 0);

        if (!significant) {
            return;
        }

        const key = `generation-milestone:${generation}`;

        if (this.get(key)) {
            return;
        }

        this.record({
            type: "generation-milestone",
            key,
            tick: record.birthTick,
            data: {
                generation,
                organismId: record.id,
                parentId: record.parentId,
                lineageId: record.lineageId
            }
        });
    }

    observeDormancy(organism, tick) {
        if (this.get("first-dormancy")) {
            return;
        }

        this.record({
            type: "first-dormancy",
            tick,
            data: {
                organismId: organism.id,
                lineageId: organism.lineageId,
                generation: organism.generation
            }
        });
    }

    observeReactivation(organism, tick) {
        if (this.get("first-reactivation")) {
            return;
        }

        this.record({
            type: "first-reactivation",
            tick,
            data: {
                organismId: organism.id,
                lineageId: organism.lineageId,
                generation: organism.generation
            }
        });
    }

    observeDeath(record) {
        if (record.alive) {
            return;
        }

        const living = this.#livingByLineage.get(record.lineageId);

        if (living === undefined || living < 1) {
            throw new Error("Death observed in an unknown or extinct lineage.");
        }

        if (!this.get("first-death")) {
            this.record({
                type: "first-death",
                tick: record.deathTick,
                data: {
                    organismId: record.id,
                    lineageId: record.lineageId,
                    generation: record.generation,
                    deathCause: record.deathCause,
                    ageAtDeath: record.ageAtDeath
                }
            });
        }

        const remaining = living - 1;

        if (remaining > 0) {
            this.#livingByLineage.set(
                record.lineageId,
                remaining
            );

            return;
        }

        const firstExtinction = this.#livingByLineage.size === this.#foundingLineages;

        this.#livingByLineage.delete(record.lineageId);

        this.record({
            type: "lineage-extinction",
            key: `lineage-extinction:${record.lineageId}`,
            tick: record.deathTick,
            data: {
                lineageId: record.lineageId,
                finalOrganismId: record.id,
                finalGeneration: record.generation,
                deathCause: record.deathCause,
                survivingLineages: this.#livingByLineage.size,
                firstExtinction
            }
        });
    }

    observeLineageMilestones(tick) {
        const surviving = this.#livingByLineage.size;
        const previous = this.#previousSurvivingLineages;

        if (previous === null || surviving === previous) {
            return;
        }

        const milestones = [
            {
                key: "great-bottleneck",
                threshold: Math.floor(this.#foundingLineages / 2)
            },
            {
                key: "final-ten",
                threshold: 10
            },
            {
                key: "final-two",
                threshold: 2
            },
            {
                key: "last-dynasty",
                threshold: 1
            }
        ];

        milestones.sort(
            (a, b) => b.threshold - a.threshold
        );

        for (const milestone of milestones) {
            const crossed = previous > milestone.threshold && surviving <= milestone.threshold;

            if (!crossed) {
                continue;
            }

            if (surviving === 0 && milestone.key !== "great-bottleneck") {
                continue;
            }

            this.record({
                type: "lineage-milestone",
                key: milestone.key,
                tick,
                data: {
                    threshold: milestone.threshold,
                    foundingLineages: this.#foundingLineages,
                    survivingLineages: surviving,
                    extinctLineages: this.#foundingLineages - surviving,
                    lineageId: surviving === 1 ? this.#livingByLineage.keys().next().value : null
                }
            });
        }

        this.#previousSurvivingLineages = surviving;
    }

    observeWorld(tick, births, deaths, mutations) {
        const population = births - deaths;

        if (population >= this.#lastPopulationRecord + 10) {
            this.record({
                type: "population-record",
                key: `population-record:${population}`,
                tick,
                data: {
                    population,
                    previousRecord: this.#lastPopulationRecord
                }
            });

            this.#lastPopulationRecord = population;
        }

        const ticksPerDay = CONFIG.world.ticksPerDay;

        if (tick > 0 && tick % ticksPerDay === 0) {
            const day = tick / ticksPerDay;

            const significant = day === 10 || day === 50 || day === 100 || day === 250 || day === 500 || (day >= 1000 && day % 1000 === 0);

            if (significant) {
                this.record({
                    type: "day-milestone",
                    key: `day-milestone:${day}`,
                    tick,
                    data: {
                        day,
                        population,
                        births,
                        deaths,
                        mutations,
                        survivingLineages:
                            this.#livingByLineage.size
                    }
                });
            }
        }

        if (population === 0 && !this.get("complete-extinction")) {
            this.record({
                type: "complete-extinction",
                tick,
                data: {
                    population,
                    births,
                    deaths,
                    mutations
                }
            });
        }
    }

    record({ type, tick, key = type, data = {} }) {
        if (typeof type !== "string" || !type.trim()) {
            throw new Error("Invalid chronicle event type.");
        }

        if (typeof key !== "string" || !key.trim()) {
            throw new Error("Invalid chronicle event key.");
        }

        if (!Number.isSafeInteger(tick) || tick < 0) {
            throw new Error("Invalid chronicle event tick.");
        }

        const existing = this.get(key);

        if (existing) {
            if (existing.type !== type) {
                throw new Error("Chronicle event key conflict.");
            }

            return existing;
        }

        if (this.latest && tick < this.latest.tick) {
            throw new Error("Chronicle events must be chronological.");
        }

        if (data === null || typeof data !== "object" || Array.isArray(data)) {
            throw new Error("Invalid chronicle event data.");
        }

        const payload = Object.fromEntries(
            Object.entries(data)
        );

        for (const value of Object.values(payload)) {
            const valid = value === null || typeof value === "string" || typeof value === "boolean" || Number.isFinite(value);

            if (!valid) {
                throw new Error(
                    "Chronicle event data must contain primitive values."
                );
            }
        }

        const event = Object.freeze({
            id: this.#events.length + 1,
            key,
            type,
            tick,
            data: Object.freeze(payload)
        });

        this.#events.push(event);
        this.#eventsByKey.set(key, event);

        return event;
    }
}