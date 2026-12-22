import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

import { ChemicalWorld } from "../../src/engine/ChemicalWorld.js";
import { ChemicalGenetics } from "../../src/engine/ChemicalGenetics.js";
import { ChemicalEnergyModel } from "../../src/chemistry/ChemicalEnergyModel.js";
import { MetabolicProfile } from "../../src/chemistry/MetabolicProfile.js";
import { createSeededRandom } from "../../tests/helpers/random.mjs";

const WIDTH = 1600;
const HEIGHT = 1000;
const CELL_SIZE = 20;
const FOUNDERS = 50;
const TICKS_PER_DAY = 300;
const TOLERANCE = 1e-10;

const seed = Number(process.argv[2] ?? 1);
const days = Number(process.argv[3] ?? 1);

if (!Number.isSafeInteger(days) || days <= 0) {
    throw new RangeError("Invalid validation duration");
}

function createWorld() {
    const energyModel = new ChemicalEnergyModel({
        glucose: 100,
        oxygen: 0,
        water: 0,
        carbonDioxide: 0,
        ammonia: 0,
        lacticAcid: 45,
        aceticAcid: 30,
        biomass: 12
    });

    const profile = new MetabolicProfile({
        energyModel,
        respirationEfficiency: 0.8,
        biosynthesisEfficiency: 0.8,
        biosynthesisCostPerUnit: 1
    });

    const genetics = new ChemicalGenetics({
        mutationChance: 0.1,
        mutationStrength: 0.15,
        traits: {
            size: { min: 2, max: 5 },
            speed: { min: 0.5, max: 3 },
            metabolism: { min: 0.12, max: 0.24 },
            perception: { min: 30, max: 150 },
            lifespan: { min: 3000, max: 12000 }
        }
    });

    const founders = Array.from(
        { length: FOUNDERS },
        () => {
            const genome = genetics.random();

            return {
                x: Math.random() * WIDTH,
                y: Math.random() * HEIGHT,
                biomass: genome.get("size"),
                respirationExtent: 0.25,
                genome: genome.traits
            };
        }
    );

    return new ChemicalWorld({
        genesis: {
            width: WIDTH,
            height: HEIGHT,
            cellSize: CELL_SIZE,
            initialCompounds: {
                glucose: 8000,
                oxygen: 50000,
                ammonia: 3200,
                biomass: 300
            },
            profile,
            founders
        },
        genetics,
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
    });
}

function relativeError(expected, observed) {
    const scale = Math.max(
        Math.abs(expected),
        Math.abs(observed)
    );

    return scale === 0 ? 0 : Math.abs(expected - observed) / scale;
}

function assertPopulationAccounting(world) {
    assert.equal(
        world.population,
        world.totalBirths - world.totalDeaths
    );

    assert.equal(
        world.population,
        world.activePopulation + world.dormantPopulation
    );

    assert.equal(
        world.totalDormancyEntries,
        world.totalReactivations + world.totalDormantDeaths + world.dormantPopulation
    );
}

function sample(world, observation) {
    return {
        day: world.tick / TICKS_PER_DAY,
        tick: world.tick,
        population: world.population,
        active: world.activePopulation,
        dormant: world.dormantPopulation,
        births: world.totalBirths,
        deaths: world.totalDeaths,
        mutations: world.totalMutations,
        glucose: observation.stocks.environment.glucose,
        oxygen: observation.stocks.environment.oxygen,
        ammonia: observation.stocks.environment.ammonia,
        chemicalEnergy: observation.energy.chemical,
        usableEnergy: observation.energy.usable,
        dissipatedEnergy: observation.energy.dissipated
    };
}

function runValidation() {
    const originalRandom = Math.random;

    Math.random = createSeededRandom(seed);

    try {
        const started = performance.now();
        const world = createWorld();
        const requestedTicks = days * TICKS_PER_DAY;

        let observation = world.observe();

        const samples = [
            sample(world, observation)
        ];

        const maximumElementErrors = Object.fromEntries(
            Object.keys(world.initial.elements).map(element => [element, 0])
        );

        let maximumEnergyError = 0;
        let previousDissipated = observation.energy.dissipated;
        let peakPopulation = world.population;
        let extinctionTick = null;

        assertPopulationAccounting(world);

        console.log(`Running chemical validation: seed ${seed}`);
        console.log(`Requested ticks: ${requestedTicks}`);

        for (let tick = 1; tick <= requestedTicks; tick++) {
            try {
                observation = world.step();

                assertPopulationAccounting(world);

                for (const element of Object.keys(maximumElementErrors)) {
                    const error = relativeError(
                        world.initial.elements[element],
                        observation.elements[element]
                    );

                    maximumElementErrors[element] = Math.max(
                        maximumElementErrors[element],
                        error
                    );

                    assert.ok(error <= TOLERANCE);
                }

                const energyError = relativeError(
                    world.initial.energy,
                    observation.energy.total
                );

                maximumEnergyError = Math.max(
                    maximumEnergyError,
                    energyError
                );

                assert.ok(energyError <= TOLERANCE);

                const dissipated = observation.energy.dissipated;

                assert.ok(
                    dissipated >= previousDissipated || relativeError(previousDissipated, dissipated) <= TOLERANCE,
                    "Dissipated energy decreased"
                );

                previousDissipated = dissipated;

                peakPopulation = Math.max(
                    peakPopulation,
                    world.population
                );

                if (world.extinct && extinctionTick === null) {
                    extinctionTick = world.tick;
                }
            } catch (error) {
                throw new Error(
                    `Validation failed at seed ${seed}, tick ${tick}`,
                    { cause: error }
                );
            }

            if (tick % TICKS_PER_DAY === 0) {
                samples.push(sample(world, observation));
            }
        }

        const elapsed = performance.now() - started;

        console.table(samples);

        console.log("Maximum relative elemental errors:");
        console.table(maximumElementErrors);

        console.log("Validation summary:");

        console.table({
            seed,
            completedTicks: world.tick,
            population: world.population,
            peakPopulation,
            births: world.totalBirths,
            deaths: world.totalDeaths,
            mutations: world.totalMutations,
            dormancyEntries: world.totalDormancyEntries,
            reactivations: world.totalReactivations,
            dormantDeaths: world.totalDormantDeaths,
            extinctionTick,
            maximumEnergyError,
            elapsedSeconds: elapsed / 1000,
            millisecondsPerTick: elapsed / world.tick
        });

        console.log("VALIDATION PASSED");

    } finally {
        Math.random = originalRandom;
    }
}

runValidation();