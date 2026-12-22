import { Genome } from "./Genome.js";

const TRAIT_IDS = Object.freeze([
    "size",
    "speed",
    "metabolism",
    "perception",
    "lifespan"
]);

const MORPHOLOGY_TRAITS = Object.freeze([
    "bodyRatio",
    "eyeCount",
    "spikeCount",
    "tailLength"
]);

const INTEGER_TRAITS = new Set(["lifespan", "eyeCount", "spikeCount"]);

export class ChemicalGenetics {
    #configuration;

    constructor({traits, mutationChance, mutationStrength}) {
        if (!Number.isFinite(mutationChance) || mutationChance < 0 || mutationChance > 1) {
            throw new RangeError("Invalid mutation chance");
        }

        if (!Number.isFinite(mutationStrength) || mutationStrength < 0 || mutationStrength > 1) {
            throw new RangeError("Invalid mutation strength");
        }

        if (!traits || typeof traits !== "object" || Array.isArray(traits)) {
            throw new TypeError("Chemical genetic traits expected");
        }

        for (const name of Object.keys(traits)) {
            if (!TRAIT_IDS.includes(name) && !MORPHOLOGY_TRAITS.includes(name)) {
                throw new RangeError(`Unknown chemical genetic trait: ${name}`);
            }
        }

        const ranges = {};

        for (const name of [...TRAIT_IDS, ...MORPHOLOGY_TRAITS.filter(name => Object.hasOwn(traits, name))]) {
            const range = traits[name];
            const minimum = name === "spikeCount" ? 0 : Number.MIN_VALUE;

            if (!range || !Number.isFinite(range.min) || !Number.isFinite(range.max) || range.min < minimum || range.max < range.min) {
                throw new RangeError(`Invalid genetic range: ${name}`);
            }

            const integer = INTEGER_TRAITS.has(name);

            if (integer && (!Number.isSafeInteger(range.min) || !Number.isSafeInteger(range.max))) {
                throw new RangeError(`Integer boundaries required for ${name}`);
            }

            ranges[name] = Object.freeze({
                min: range.min,
                max: range.max,
                integer
            });
        }

        this.#configuration = Object.freeze({
            traits: Object.freeze(ranges),
            mutationChance,
            mutationStrength
        });

        Object.freeze(this);
    }

    createFounder(traits) {
        if (!traits || typeof traits !== "object" || Array.isArray(traits)) {
            throw new TypeError("Founding genome traits expected");
        }

        for (const name of Object.keys(traits)) {
            if (name !== "hue" && !Object.hasOwn(this.#configuration.traits, name)) {
                throw new RangeError(`Unknown founding trait: ${name}`);
            }
        }

        for (const name of Object.keys(this.#configuration.traits)) {
            const value = traits[name];
            const range = this.#configuration.traits[name];

            if (!Number.isFinite(value) || value < range.min || value > range.max || (range.integer && !Number.isSafeInteger(value))) {
                throw new RangeError(`Invalid founding trait: ${name}`);
            }
        }

        if (!Number.isFinite(traits.hue) || traits.hue < 0 || traits.hue >= 360) {
            throw new RangeError("Invalid genetic pigmentation");
        }

        return Object.freeze(new Genome(traits));
    }

    random() {
        return this.createFounder(
            Genome.random(this.#configuration).traits
        );
    }

    reproduce(parent) {
        if (!(parent instanceof Genome)) {
            throw new TypeError("Parental genome expected");
        }

        const validated = this.createFounder(parent.traits);

        const { genome, mutations } = validated.reproduce(
            this.#configuration
        );

        return Object.freeze({
            genome: this.createFounder(genome.traits),
            mutations: Object.freeze(
                mutations.map(mutation => Object.freeze(mutation))
            )
        });
    }
}