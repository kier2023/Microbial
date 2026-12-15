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
    }

    get mass() {
        return this.biomass + this.assimilatedSubstrate + this.fuelSubstrate;
    }

    get colour() {
        return this.genome.colour;
    }
}