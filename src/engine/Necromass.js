import { CONFIG } from "../config.js";

export class Necromass {
    constructor(organism, deathTick) {
        this.organismId = organism.id;

        this.x = organism.x;
        this.y = organism.y;
        this.direction = organism.direction;

        this.size = organism.size;
        this.genome = organism.genome;
        this.deathTick = deathTick;

        this.biomass = organism.biomass;
        this.assimilatedSubstrate = organism.assimilatedSubstrate;
        this.fuelSubstrate = organism.fuelSubstrate;

        this.initialMass = this.mass;
        this.decompositionProgress = 0;
    }

    get mass() {
        return this.biomass + this.assimilatedSubstrate + this.fuelSubstrate;
    }

    get colour() {
        return this.genome.colour;
    }

    get toxicity() {
        return this.genome.get("toxicity");
    }

    get decomposed() {
        return this.decompositionProgress >= 1;
    }

    decompose(tick) {
        const age = tick - this.deathTick;

        const progress = Math.min(1, Math.max(0, age / CONFIG.decomposition.duration));

        if (progress <= this.decompositionProgress) {
            return 0;
        }

        const previousMass = this.mass;

        const remainingRatio = (1 - progress) / (1 - this.decompositionProgress);

        this.biomass *= remainingRatio;
        this.assimilatedSubstrate *= remainingRatio;
        this.fuelSubstrate *= remainingRatio;

        this.decompositionProgress = progress;

        return previousMass - this.mass;
    }
}