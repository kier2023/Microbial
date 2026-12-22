import { ChemicalWorld } from "./ChemicalWorld.js";
import { ChemicalGenetics } from "./ChemicalGenetics.js";
import { ChemicalEnergyModel } from "../chemistry/ChemicalEnergyModel.js";
import { MetabolicProfile } from "../chemistry/MetabolicProfile.js";

export function createChemicalWorld({
    width,
    height,
    cellSize,
    foundingPopulation,
    initialCompounds,
    energyValues,
    metabolism,
    genetics,
    founderRespirationExtent,
    worldOptions
}) {
    if (!Number.isSafeInteger(foundingPopulation) || foundingPopulation <= 0) {
        throw new RangeError("Invalid founding population");
    }

    const energyModel = new ChemicalEnergyModel(energyValues);

    const profile = new MetabolicProfile({
        ...metabolism,
        energyModel
    });

    const geneticModel = new ChemicalGenetics(genetics);

    const founders = Array.from(
        { length: foundingPopulation },
        () => {
            const genome = geneticModel.random();

            return {
                x: Math.random() * width,
                y: Math.random() * height,
                biomass: genome.get("size"),
                respirationExtent: founderRespirationExtent,
                genome: genome.traits
            };
        }
    );

    return new ChemicalWorld({
        ...worldOptions,
        genesis: {
            width,
            height,
            cellSize,
            initialCompounds,
            profile,
            founders
        },
        genetics: geneticModel
    });
}