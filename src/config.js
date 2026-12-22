export const CONFIG = {
    world: {
        width: 1600,
        height: 1000,
        ticksPerSecond: 30,
        ticksPerDay: 300
    },

    population: {
        initialCount: 50
    },

    culture: {
        initialNutrients: 10000
    },

    environment: {
        cellSize: 20,
        diffusionInterval: 10,
        nutrientDiffusionRate: 0.12,
        wasteDiffusionRate: 0.06,
        toxinDiffusionRate: 0.04,
        toxinHalfLifeDays: 3
    },

    food: {
        initialCount: 250,
        maximumCount: 500,
        spawnRate: 5,
        energyValue: 25,
        substrateMass: 1
    },

    metabolism: {
        assimilationEfficiency: 0.75,
        referenceBiomass: 1,
        fuelFraction: 0.25
    },

    decomposition: {
        duration: 900,
        recoveryEfficiency: 0.6
    },

    toxicology: {
        exposureThreshold: 0.01,
        damageRate: 0.1,
        recoveryRate: 0.0005,
        maximumDamage: 1
    },

    dormancy: {
        enabled: true,
        energyThreshold: 0.25,
        metabolicMultiplier: 0.1,
        sensingInterval: 30,
        toxicityAwareReactivation: false
    },

    organism: {
        initialEnergy: 100,
        maximumEnergy: 200,
        reproductionEnergy: 150,
        reproductionCost: 75,
        reproductionRate: 0.2,
        maturityAge: 300
    },

    genetics: {
        mutationChance: 0.1,
        mutationStrength: 0.15,

        traits: {
            speed: { min: 0.5, max: 3 },
            size: { min: 3, max: 8 },
            metabolism: { min: 0.05, max: 0.2 },
            perception: { min: 30, max: 150 },
            fertility: { min: 0.5, max: 1.5 },
            lifespan: { min: 3000, max: 12000 },
            toxicity: { min: 0, max: 1, mutationMode: "additive" },
            bodyRatio: { min: 0.65, max: 1.35 },
            eyeCount: { min: 1, max: 4, integer: true },
            spikeCount: { min: 0, max: 8, integer: true },
            tailLength: { min: 0.25, max: 2.5 }
        }
    }
};

export const CHEMICAL_CONFIG = {
    width: CONFIG.world.width,
    height: CONFIG.world.height,
    cellSize: CONFIG.environment.cellSize,
    foundingPopulation: CONFIG.population.initialCount,
    founderRespirationExtent: 0.25,

    initialCompounds: {
        glucose: 8000,
        oxygen: 50000,
        ammonia: 3200,
        biomass: 300
    },

    energyValues: {
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    },

    metabolism: {
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 1
    },

    genetics: {
        mutationChance: 0.1,
        mutationStrength: 0.15,

        traits: {
            size: { min: 2, max: 5 },
            speed: { min: 0.5, max: 3 },
            metabolism: { min: 0.12, max: 0.24 },
            perception: { min: 30, max: 150 },
            lifespan: { min: 3000, max: 12000 },
            bodyRatio: { ...CONFIG.genetics.traits.bodyRatio },
            eyeCount: { ...CONFIG.genetics.traits.eyeCount },
            spikeCount: { ...CONFIG.genetics.traits.spikeCount },
            tailLength: { ...CONFIG.genetics.traits.tailLength }
        }
    },

    worldOptions: {
        maintenanceCost: 0.2,
        lifespan: 6000,
        decompositionDuration: 300,
        respirationExtentPerTick: 0.005,
        biosynthesisExtentPerTick: 0.00025,
        excretionFraction: 1,
        biomassOxidationExtentPerTick: 0.0001,

        diffusionInterval: 10,

        diffusionRates: {
            glucose: 0.12,
            oxygen: 0.2,
            ammonia: 0.1,
            carbonDioxide: 0.1,
            water: 0.1
        },

        reproduction: {
            biomass: 2,
            energy: 8
        },

        movement: {
            speed: 1,
            energyPerDistance: 0.01
        },

        dormancy: {
            energyThreshold: 2,
            metabolicMultiplier: 0.1,
            sensingInterval: 30,
            minimumRespirationExtent: 0.0025
        }
    }
};