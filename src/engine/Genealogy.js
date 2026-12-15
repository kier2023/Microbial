export class Genealogy {
    #records = new Map();
    #children = new Map();
    #lineageStats = new Map();

    get size() {
        return this.#records.size;
    }

    get(id) {
        return this.#records.get(id) ?? null;
    }

    getAll() {
        return [...this.#records.values()];
    }

    getParent(id) {
        const record = this.get(id);

        if (!record || record.parentId === null) {
            return null;
        }

        return this.get(record.parentId);
    }

    getChildren(id) {
        const children = this.#children.get(id) ?? [];

        return children.map(childId => this.get(childId));
    }

    getSiblings(id) {
        const record = this.get(id);

        if (!record || record.parentId === null) {
            return [];
        }

        return this.getChildren(record.parentId)
            .filter(sibling => sibling.id !== id);
    }

    getAncestors(id) {
        const ancestors = [];

        let current = this.getParent(id);

        while (current !== null) {
            ancestors.push(current);

            current = this.getParent(current.id);
        }

        return ancestors;
    }

    getDescendants(id) {
        const descendants = this.getChildren(id);

        for (let index = 0; index < descendants.length; index++) {
            const children = this.getChildren(
                descendants[index].id
            );

            for (const child of children) {
                descendants.push(child);
            }
        }

        return descendants;
    }

    getFounder(id) {
        const record = this.get(id);

        return record ? this.get(record.lineageId) : null;
    }

    getAllLineageStats() {
        return Array.from(
            this.#lineageStats.values(),
            entry => entry.summary
        );
    }

    getLineageStats(lineageId) {
        return this.#lineageStats.get(lineageId)?.summary ?? null;
    }

    #updateLineageBirth(record) {
        if (record.parentId === null) {
            this.#lineageStats.set(record.lineageId, {
                lastDeathTick: null,

                summary: Object.freeze({
                    lineageId: record.lineageId,
                    founderAlive: true,
                    totalBorn: 1,
                    totalDescendants: 0,
                    living: 1,
                    deceased: 0,
                    livingDescendants: 0,
                    directOffspring: 0,
                    highestGeneration: 1,
                    totalMutations: record.mutations.length,
                    extinct: false,
                    extinctionTick: null
                })
            });

            return;
        }

        const entry = this.#lineageStats.get(record.lineageId);
        const previous = entry.summary;

        entry.summary = Object.freeze({
            ...previous,
            totalBorn: previous.totalBorn + 1,
            totalDescendants: previous.totalDescendants + 1,
            living: previous.living + 1,
            livingDescendants: previous.livingDescendants + 1,
            directOffspring: previous.directOffspring
                + Number(record.parentId === record.lineageId),
            highestGeneration: Math.max(
                previous.highestGeneration,
                record.generation
            ),
            totalMutations: previous.totalMutations
                + record.mutations.length,
            extinct: false,
            extinctionTick: null
        });
    }

    #updateLineageDeath(record) {
        const entry = this.#lineageStats.get(record.lineageId);
        const previous = entry.summary;

        const living = previous.living - 1;
        const extinct = living === 0;
        const isFounder = record.parentId === null;

        entry.lastDeathTick = Math.max(
            entry.lastDeathTick ?? 0,
            record.deathTick
        );

        entry.summary = Object.freeze({
            ...previous,
            founderAlive: isFounder
                ? false
                : previous.founderAlive,
            living,
            deceased: previous.deceased + 1,
            livingDescendants: previous.livingDescendants
                - Number(!isFounder),
            extinct,
            extinctionTick: extinct
                ? entry.lastDeathTick
                : null
        });
    }

    recordBirth(organism, tick, mutations = []) {
        if (!Number.isSafeInteger(organism.id) || organism.id < 1) {
            throw new Error("Invalid organism identifier.");
        }

        if (!Number.isSafeInteger(tick) || tick < 0) {
            throw new Error("Invalid birth tick.");
        }

        if (this.#records.has(organism.id)) {
            throw new Error(`Duplicate organism: ${organism.id}`);
        }

        if (!organism.alive) {
            throw new Error("Cannot record a deceased organism's birth.");
        }

        if (organism.parentId === null) {
            if (organism.generation !== 1 || organism.lineageId !== organism.id) {
                throw new Error("Invalid founding organism.");
            }
        } else {
            const parent = this.get(organism.parentId);

            if (!parent) {
                throw new Error(`Unknown parent: ${organism.parentId}`);
            }

            if (!parent.alive || tick < parent.birthTick) {
                throw new Error("Invalid parental history.");
            }

            if (organism.generation !== parent.generation + 1) {
                throw new Error("Invalid generation.");
            }

            if (organism.lineageId !== parent.lineageId) {
                throw new Error("Invalid inherited lineage.");
            }
        }

        const genome = Object.freeze({
            ...organism.genome.traits
        });

        const inheritedMutations = Object.freeze(
            mutations.map(mutation => Object.freeze({
                ...mutation
            }))
        );

        const record = Object.freeze({
            id: organism.id,
            parentId: organism.parentId,
            lineageId: organism.lineageId,
            generation: organism.generation,
            birthTick: tick,
            deathTick: null,
            deathCause: null,
            ageAtDeath: null,
            alive: true,
            genome,
            mutations: inheritedMutations
        });

        this.#records.set(record.id, record);

        if (record.parentId !== null) {
            if (!this.#children.has(record.parentId)) {
                this.#children.set(record.parentId, []);
            }

            this.#children.get(record.parentId).push(record.id);
        }

        this.#updateLineageBirth(record);

        return record;
    }

    recordDeath(organism, tick) {
        const existing = this.get(organism.id);

        if (!existing) {
            throw new Error(`Unknown organism: ${organism.id}`);
        }

        if (!existing.alive) {
            throw new Error(`Death already recorded: ${organism.id}`);
        }

        if (organism.alive) {
            throw new Error("Cannot record the death of a living organism.");
        }

        if (!Number.isSafeInteger(tick) || tick < existing.birthTick) {
            throw new Error("Invalid death tick.");
        }

        const record = Object.freeze({
            ...existing,
            deathTick: tick,
            deathCause: organism.deathCause,
            ageAtDeath: organism.age,
            alive: false
        });

        this.#records.set(record.id, record);

        this.#updateLineageDeath(record);

        return record;
    }
}