import { ChemicalInventory } from "../chemistry/ChemicalInventory.js";
import { MetabolicProfile } from "../chemistry/MetabolicProfile.js";
import { ChemicalEnvironment } from "./ChemicalEnvironment.js";
import { OrganismChemistry } from "./OrganismChemistry.js";
import { observeChemicalSystem, assertChemicalConservation } from "./ChemicalAccounting.js";

export function createChemicalGenesis({width, height, cellSize, initialCompounds, profile, founders}) {
    if (!(profile instanceof MetabolicProfile)) {
        throw new TypeError("MetabolicProfile expected");
    }

    if (!Array.isArray(founders)) {
        throw new TypeError("Founding population must be an array");
    }

    if (!initialCompounds || typeof initialCompounds !== "object" || Array.isArray(initialCompounds)) {
        throw new TypeError("Initial chemical compounds expected");
    }

    const source = new ChemicalInventory(initialCompounds);

    const initial = Object.freeze({
        compounds: source.snapshot(),
        elements: source.elementalTotals(),
        energy: profile.energyModel.inventoryEnergy(source)
    });

    const population = [];

    for (const specification of founders) {
        const { x, y, biomass, respirationExtent } = specification;

        const chemistry = OrganismChemistry.createFounder(
            source,
            profile,
            {
                biomass,
                respirationExtent
            }
        );

        population.push(Object.freeze({
            x,
            y,
            chemistry
        }));
    }

    const environment = ChemicalEnvironment.fromInventory(
        width,
        height,
        cellSize,
        source
    );

    for (const founder of population) {
        environment.indexAt(founder.x, founder.y);
    }

    const observation = observeChemicalSystem({
        environment,
        organisms: population.map(founder => founder.chemistry),
        energyModel: profile.energyModel
    });

    assertChemicalConservation(initial, observation);

    return Object.freeze({
        initial,
        environment,
        founders: Object.freeze(population)
    });
}