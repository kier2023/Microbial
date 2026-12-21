import { ChemicalInventory } from "../chemistry/ChemicalInventory.js";
import { ChemicalEnergyModel } from "../chemistry/ChemicalEnergyModel.js";
import { ELEMENT_SYMBOLS } from "../chemistry/Elements.js";
import { ChemicalEnvironment } from "./ChemicalEnvironment.js";
import { OrganismChemistry } from "./OrganismChemistry.js";

function addCompounds(target, quantities) {
    for (const [compoundId, quantity] of Object.entries(quantities)) {
        target.add(compoundId, quantity);
    }
}

function validateEnergy(energy) {
    if (!Number.isFinite(energy) || energy < 0) {
        throw new RangeError("Invalid accounted energy");
    }
}

export function observeChemicalSystem({environment, organisms, energyModel, necromass = [], archivedDissipatedEnergy = 0}) {
    if (!(environment instanceof ChemicalEnvironment)) {
        throw new TypeError("ChemicalEnvironment expected");
    }

    if (!(energyModel instanceof ChemicalEnergyModel)) {
        throw new TypeError("ChemicalEnergyModel expected");
    }

    if (!Array.isArray(organisms) || !Array.isArray(necromass)) {
        throw new TypeError("Chemical populations and necromass must be arrays");
    }

    if (new Set(organisms).size !== organisms.length || new Set(necromass).size !== necromass.length) {
        throw new RangeError("Duplicate chemical accounting entry");
    }

    validateEnergy(archivedDissipatedEnergy);

    const environmental = environment.compoundTotals();
    const reserves = new ChemicalInventory();
    const structure = new ChemicalInventory();
    const remains = new ChemicalInventory();

    let usableEnergy = 0;
    let dissipatedEnergy = archivedDissipatedEnergy;

    for (const organism of organisms) {
        if (!(organism instanceof OrganismChemistry) || organism.terminated) {
            throw new TypeError("Living organism chemistry expected");
        }

        const snapshot = organism.snapshot();

        addCompounds(reserves, snapshot.reserves);
        addCompounds(structure, snapshot.structure);

        usableEnergy += snapshot.energy.usable;
        dissipatedEnergy += snapshot.energy.dissipated;
    }

    for (const inventory of necromass) {
        if (!(inventory instanceof ChemicalInventory)) {
            throw new TypeError("Necromass chemical inventory expected");
        }

        addCompounds(remains, inventory.snapshot());
    }

    const combined = new ChemicalInventory(environmental);

    addCompounds(combined, reserves.snapshot());
    addCompounds(combined, structure.snapshot());
    addCompounds(combined, remains.snapshot());

    const chemicalEnergy = energyModel.inventoryEnergy(combined);

    const totalEnergy = chemicalEnergy + usableEnergy + dissipatedEnergy;

    for (const energy of [
        chemicalEnergy,
        usableEnergy,
        dissipatedEnergy,
        totalEnergy
    ]) {
        validateEnergy(energy);
    }

    return Object.freeze({
        stocks: Object.freeze({
            environment: environmental,
            reserves: reserves.snapshot(),
            structure: structure.snapshot(),
            necromass: remains.snapshot()
        }),
        compounds: combined.snapshot(),
        elements: combined.elementalTotals(),
        energy: Object.freeze({
            chemical: chemicalEnergy,
            usable: usableEnergy,
            dissipated: dissipatedEnergy,
            total: totalEnergy
        })
    });
}

export function assertChemicalConservation(initial, observation, tolerance = 1e-10) {
    if (!Number.isFinite(tolerance) || tolerance < 0 || tolerance >= 1) {
        throw new RangeError("Invalid conservation tolerance");
    }

    function assertConserved(before, after, label) {
        validateEnergy(before);
        validateEnergy(after);

        const scale = Math.max(before, after);

        if (scale > 0 && Math.abs(before - after) / scale > tolerance) {
            throw new RangeError(`${label} conservation violated: ${before} -> ${after}`);
        }
    }

    for (const element of ELEMENT_SYMBOLS) {
        assertConserved(
            initial.elements[element],
            observation.elements[element],
            element
        );
    }

    assertConserved(
        initial.energy,
        observation.energy.total,
        "Energy"
    );

    return true;
}