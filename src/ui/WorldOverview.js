import { CONFIG } from "../config.js";
import { ChemicalWorld } from "../engine/ChemicalWorld.js";
import { chemicalWorldStatisticsMarkup } from "./components/WorldOverview.js";

const ENERGY_FIELDS = Object.freeze({
    "chemical-energy": "chemical",
    "usable-energy": "usable",
    "dissipated-energy": "dissipated",
    "total-energy": "total"
});

export function formatEnergy(value) {
    for (const [scale, suffix] of [[1e9, "b"], [1e6, "m"], [1e3, "k"]]) {
        if (value >= scale) {
            return (value / scale).toFixed(2) + suffix;
        }
    }

    return value.toLocaleString("en-GB", {
        maximumFractionDigits: 2
    });
}

export function getChemicalOverviewValues(world, observation) {
    return {
        day: Math.floor(world.tick / CONFIG.world.ticksPerDay) + 1,
        population: world.population,
        "active-population": world.activePopulation,
        "dormant-population": world.dormantPopulation,
        generation: world.highestGeneration,
        necromass: world.necromassCount,
        births: world.totalBirths,
        deaths: world.totalDeaths,
        mutations: world.totalMutations,
        tick: world.tick.toLocaleString("en-GB"),
        "chemical-energy": formatEnergy(observation.energy.chemical),
        "usable-energy": formatEnergy(observation.energy.usable),
        "dissipated-energy": formatEnergy(observation.energy.dissipated),
        "total-energy": formatEnergy(observation.energy.total)
    };
}

export class WorldOverview {
    constructor(world = null) {
        this.isChemical = world instanceof ChemicalWorld;

        if (this.isChemical) {
            document.getElementById("world-statistics").innerHTML =
                chemicalWorldStatisticsMarkup;
        }

        const ids = [
            "day",
            "population",
            "active-population",
            "dormant-population",
            "generation",
            "births",
            "deaths",
            "mutations",
            "tick"
        ];

        if (this.isChemical) {
            ids.push(
                "necromass",
                "chemical-energy",
                "usable-energy",
                "dissipated-energy",
                "total-energy"
            );
        } else {
            ids.push("food");
        }

        this.elements = Object.fromEntries(
            ids.map(id => [id, document.getElementById(id)])
        );

        this.status = document.getElementById("world-status");
    }

    update(simulation) {
        const world = simulation.world;
        const population = world.population;
        const dormantPopulation = world.dormantPopulation;

        const values = this.isChemical? getChemicalOverviewValues(world, simulation.latestObservation) : {
            day: world.day,
            population,
            "active-population": population - dormantPopulation,
            "dormant-population": dormantPopulation,
            generation: world.highestGeneration,
            food: world.food.length,
            births: world.totalBirths,
            deaths: world.totalDeaths,
            mutations: world.totalMutations,
            tick: world.tick.toLocaleString("en-GB")
        };

        for (const [key, value] of Object.entries(values)) {
            const element = this.elements[key];
            const text = this.isChemical && typeof value === "number"
                ? value.toLocaleString("en-GB")
                : String(value);

            if (this.isChemical && Object.hasOwn(ENERGY_FIELDS, key)) {
                const exact = String(simulation.latestObservation.energy[ENERGY_FIELDS[key]]);

                if (element.title !== exact) {
                    element.title = exact;
                }
            }

            if (element.textContent !== text) {
                element.textContent = text;
            }
        }

        const state = world.extinct ? "extinct" : simulation.paused || simulation.suspended ? "paused" : "active";

        const labels = {
            active: "Ecosystem active",
            paused: "Simulation paused",
            extinct: simulation.advanceAfterExtinction
                ? simulation.paused || simulation.suspended
                    ? "Extinction — simulation paused"
                    : "Extinction — environmental activity continuing"
                : "Extinction"
        };

        if (this.status.textContent !== labels[state]) {
            this.status.textContent = labels[state];
        }

        if (this.status.parentElement.dataset.state !== state) {
            this.status.parentElement.dataset.state = state;
        }
    }
}
