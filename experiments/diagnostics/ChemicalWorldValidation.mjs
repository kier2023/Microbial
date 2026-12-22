import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

import { CONFIG, CHEMICAL_CONFIG } from "../../src/config.js";
import { createChemicalWorld } from "../../src/engine/ChemicalWorldFactory.js";
import { createSeededRandom } from "../../tests/helpers/random.mjs";

const TICKS_PER_DAY = CONFIG.world.ticksPerDay;
const TOLERANCE = 1e-10;

const seed = Number(process.argv[2] ?? 1);
const days = Number(process.argv[3] ?? 1);

if (!Number.isSafeInteger(days) || days <= 0) {
    throw new RangeError("Invalid validation duration");
}

function createWorld() {
    return createChemicalWorld(CHEMICAL_CONFIG);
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