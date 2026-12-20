import { CONFIG } from "../config.js";
import { Genome } from "./Genome.js";

export class Organism {
    #dormant = false;

    constructor({
        id,
        x,
        y,
        genome = Genome.random(),
        parentId = null,
        generation = 1,
        lineageId = null,
        energy = CONFIG.organism.initialEnergy
    }) {
        this.id = id;
        this.x = x;
        this.y = y;

        this.genome = genome;
        this.parentId = parentId;
        this.generation = generation;
        this.lineageId = lineageId ?? id;

        this.age = 0;
        this.energy = energy;
        this.direction = Math.random() * Math.PI * 2;

        this.alive = true;
        this.deathCause = null;
        this.cellularDamage = 0;
        this.lastToxinExposure = null;

        this.dormancyTicks = 0;
        this.totalDormancyTicks = 0;
        this.dormancyEntries = 0;
        this.reactivations = 0;
        this.preventedReactivations = 0;
        this.diedDormant = false;

        this.offspringCount = 0;
        this.foodConsumed = 0;
        this.substrateConsumed = 0;
        this.assimilatedSubstrate = 0;
        this.substrateExcreted = 0;
        this.distanceTravelled = 0;
    }

    get speed() {
        return this.genome.get("speed");
    }

    get size() {
        return this.genome.get("size");
    }

    get metabolism() {
        return this.genome.get("metabolism");
    }

    get perception() {
        return this.genome.get("perception");
    }

    get fertility() {
        return this.genome.get("fertility");
    }

    get lifespan() {
        return this.genome.get("lifespan");
    }

    get toxicity() {
        return this.genome.get("toxicity");
    }

    get colour() {
        return this.genome.colour;
    }

    get maximumEnergy() {
        return CONFIG.organism.maximumEnergy * (this.size / 5.5);
    }

    get mature() {
        return this.age >= CONFIG.organism.maturityAge;
    }

    get dormant() {
        return this.alive && this.#dormant;
    }

    get active() {
        return this.alive && !this.#dormant;
    }

    get physiologicalState() {
        if (!this.alive) {
            return "deceased";
        }

        return this.dormant ? "dormant" : "active";
    }

    get canReproduce() {
        const minimumBiomass = Organism.biomassForSize(
            CONFIG.genetics.traits.size.min
        );

        return this.active && this.mature && this.energy >= CONFIG.organism.reproductionEnergy && this.assimilatedSubstrate >= minimumBiomass;
    }

    get reproductionProbability() {
        return Math.min(1, CONFIG.organism.reproductionRate * this.fertility / CONFIG.world.ticksPerSecond);
    }

    get energyRatio() {
        return this.energy / this.maximumEnergy;
    }

    get ageRatio() {
        return this.age / this.lifespan;
    }

    findNearestFood(foodSources, world) {
        let nearest = null;
        let nearestDistance = this.perception ** 2;

        for (const food of foodSources) {
            const dx = food.x - this.x;
            const dy = food.y - this.y;
            const distance = dx * dx + dy * dy;

            if (distance >= nearestDistance) {
                continue;
            }

            const closestX = Math.max(
                this.size,
                Math.min(world.width - this.size, food.x)
            );

            const closestY = Math.max(
                this.size,
                Math.min(world.height - this.size, food.y)
            );

            const minimumDistance = Math.hypot(
                food.x - closestX,
                food.y - closestY
            );

            if (minimumDistance > this.size + food.radius) {
                continue;
            }

            nearest = food;
            nearestDistance = distance;
        }

        return nearest;
    }

    move(world, target = undefined) {
        if (!this.active) {
            return;
        }

        if (target === undefined) {
            target = this.findNearestFood(world.food, world);
        }

        if (target) {
            const dx = target.x - this.x;
            const dy = target.y - this.y;

            this.direction = Math.atan2(dy, dx);
        } else {
            this.direction += (Math.random() - 0.5) * 0.3;
        }

        const previousX = this.x;
        const previousY = this.y;

        this.x += Math.cos(this.direction) * this.speed;
        this.y += Math.sin(this.direction) * this.speed;

        if (this.x < this.size || this.x > world.width - this.size) {
            this.direction = Math.PI - this.direction;
        }

        if (this.y < this.size || this.y > world.height - this.size) {
            this.direction = -this.direction;
        }

        this.x = Math.max(this.size, Math.min(world.width - this.size, this.x));
        this.y = Math.max(this.size, Math.min(world.height - this.size, this.y));

        this.distanceTravelled += Math.hypot(
            this.x - previousX,
            this.y - previousY
        );
    }

    feed(world) {
        if (!this.active || this.energy >= this.maximumEnergy) {
            return;
        }

        const x = this.x;
        const y = this.y;
        const size = this.size;

        for (let i = 0; i < world.food.length; i++) {
            const food = world.food[i];
            const reach = size + food.radius;

            const dx = food.x - x;

            if (Math.abs(dx) > reach) {
                continue;
            }

            const dy = food.y - y;

            if (Math.abs(dy) > reach) {
                continue;
            }

            if (Math.hypot(dx, dy) <= reach) {
                const previousEnergy = this.energy;

                this.eat(food.energy);
                this.assimilate(food.mass, this.energy - previousEnergy, world);

                world.food.splice(i, 1);

                return;
            }
        }
    }

    applyToxinExposure(concentration) {
        if (!this.alive) {
            return;
        }

        this.lastToxinExposure = concentration;

        const {
            exposureThreshold,
            damageRate,
            recoveryRate,
            maximumDamage
        } = CONFIG.toxicology;

        if (concentration > exposureThreshold) {
            const exposure = concentration - exposureThreshold;
            const damage = exposure * damageRate;

            this.cellularDamage = Math.min(maximumDamage, this.cellularDamage + damage);
        } else {
            this.cellularDamage = Math.max(0, this.cellularDamage - recoveryRate);
        }

        if (this.cellularDamage >= maximumDamage) {
            this.die("toxicity");
        }
    }

    #updateDormant(world, entering = false) {
        const { metabolicMultiplier, sensingInterval, toxicityAwareReactivation } = CONFIG.dormancy;

        const shouldSense = !entering && this.dormancyTicks % sensingInterval === 0;

        this.dormancyTicks++;
        this.totalDormancyTicks++;

        this.applyToxinExposure(
            world.environment.getToxinsAt(this.x, this.y)
        );

        if (!this.alive) {
            return;
        }

        const target = shouldSense ? this.findNearestFood(world.food, world) : null;

        const sizeCost = this.size / 5.5;
        const maintenanceCost = this.metabolism * sizeCost * metabolicMultiplier;
        const perceptionCost = entering || shouldSense ? this.perception * 0.0003 : 0;

        this.metabolise(maintenanceCost + perceptionCost, world);

        if (this.alive && target) {
            if (toxicityAwareReactivation) {
                const targetToxicity = world.environment.getToxinsAt(
                    target.x,
                    target.y
                );

                if (targetToxicity > CONFIG.toxicology.exposureThreshold) {
                    this.preventedReactivations++;
                    return;
                }
            }

            this.#dormant = false;
            this.dormancyTicks = 0;
            this.reactivations++;
        }
    }

    update(world) {
        if (!this.alive) {
            return;
        }

        this.age++;

        if (this.age >= this.lifespan) {
            this.die("old age");
            return;
        }

        if (this.dormant) {
            this.#updateDormant(world);
            return;
        }

        const target = this.findNearestFood(world.food, world);

        if (CONFIG.dormancy.enabled
            && this.energyRatio <= CONFIG.dormancy.energyThreshold
            && target === null) {

            this.#dormant = true;
            this.dormancyTicks = 0;
            this.dormancyEntries++;

            this.#updateDormant(world, true);
            return;
        }

        this.move(world, target);

        this.applyToxinExposure(
            world.environment.getToxinsAt(this.x, this.y)
        );

        if (!this.alive) {
            return;
        }

        this.feed(world);

        const sizeCost = this.size / 5.5;
        const movementCost = this.speed ** 2 * 0.015;
        const perceptionCost = this.perception * 0.0003;
        const energyCost = this.metabolism * sizeCost + movementCost + perceptionCost;

        this.metabolise(energyCost, world);
    }

    consumeEnergy(amount) {
        if (!this.alive) {
            return;
        }

        this.energy = Math.max(0, this.energy - amount);

        if (this.energy <= 0) {
            this.die("starvation");
        }
    }

    assimilate(mass, energyGained, world) {
        const assimilated = mass * CONFIG.metabolism.assimilationEfficiency;
        const fuel = mass * CONFIG.metabolism.fuelFraction;
        const retainedFuel = Organism.fuelSubstrateForEnergy(energyGained);

        const retained = assimilated - fuel;
        const excreted = mass - retained - retainedFuel;

        this.substrateConsumed += mass;
        this.assimilatedSubstrate += retained;
        this.substrateExcreted += excreted;

        world.totalConsumedSubstrate += mass;
        world.environment.depositWaste(this.x, this.y, excreted);
    }

    eat(amount) {
        if (!this.active) {
            return;
        }

        this.energy = Math.min(this.maximumEnergy, this.energy + amount);
        this.foodConsumed++;
    }

    die(cause) {
        if (!this.alive) {
            return;
        }

        this.diedDormant = this.dormant;
        this.#dormant = false;
        this.alive = false;
        this.deathCause = cause;
    }

    static biomassForSize(size) {
        return CONFIG.metabolism.referenceBiomass * (size / 5.5);
    }

    get biomass() {
        return Organism.biomassForSize(this.size);
    }

    static fuelSubstrateForEnergy(energy) {
        return energy / CONFIG.food.energyValue * CONFIG.food.substrateMass * CONFIG.metabolism.fuelFraction;
    }

    get fuelSubstrate() {
        return Organism.fuelSubstrateForEnergy(this.energy);
    }

    metabolise(amount, world) {
        const previousFuel = this.fuelSubstrate;

        this.consumeEnergy(amount);

        const waste = previousFuel - this.fuelSubstrate;

        world.environment.depositWaste(this.x, this.y, waste);
        world.totalMetabolicWaste += waste;
    }
}