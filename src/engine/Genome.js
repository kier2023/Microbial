import { CONFIG } from "../config.js";

export class Genome {
    constructor(traits) {
        this.traits = Object.freeze({ ...traits });
    }

    static random(genetics = CONFIG.genetics) {
        const traits = {};

        for (const [name, range] of Object.entries(genetics.traits)) {
            if (range.integer) {
                traits[name] = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
            } else {
                traits[name] = range.min + Math.random() * (range.max - range.min);
            }
        }

        traits.hue = Math.random() * 360;

        return new Genome(traits);
    }

    reproduce(genetics = CONFIG.genetics) {
        const traits = { ...this.traits };
        const mutations = [];

        for (const [name, range] of Object.entries(genetics.traits)) {
            if (Math.random() >= genetics.mutationChance) {
                continue;
            }

            const previous = traits[name];
            let current;

            if (range.integer) {
                current = previous + (Math.random() < 0.5 ? -1 : 1);
            } else {
                const variation = (Math.random() * 2 - 1) * genetics.mutationStrength;

                if (range.mutationMode === "additive") {
                    current = previous + variation * (range.max - range.min);
                } else {
                    current = previous * (1 + variation);
                }
            }

            traits[name] = Math.max(range.min, Math.min(range.max, current));

            if (traits[name] !== previous) {
                mutations.push({
                    trait: name,
                    previous,
                    current: traits[name]
                });
            }
        }

        if (Math.random() < genetics.mutationChance) {
            const previous = traits.hue;
            const variation = (Math.random() * 2 - 1) * 15;

            traits.hue = variation === 0 ? previous : (previous + variation + 360) % 360;

            if (traits.hue !== previous) {
                mutations.push({
                    trait: "hue",
                    previous,
                    current: traits.hue
                });
            }
        }

        return {
            genome: new Genome(traits),
            mutations
        };
    }

    get(trait) {
        return this.traits[trait];
    }

    get colour() {
        return `hsl(${this.traits.hue}, 65%, 60%)`;
    }
}