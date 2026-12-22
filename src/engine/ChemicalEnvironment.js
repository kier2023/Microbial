import { ChemicalInventory } from "../chemistry/ChemicalInventory.js";
import { COMPOUND_IDS } from "../chemistry/Compounds.js";
import { diffuseGrid } from "./Diffusion.js";
import { ChemicalEnergyModel } from "../chemistry/ChemicalEnergyModel.js";
import { EnergyBudget } from "../chemistry/EnergyBudget.js";
import { REACTIONS } from "../chemistry/Reactions.js";
import { NumericalPrecisionError } from "../chemistry/NumericalPrecisionError.js";

export class ChemicalEnvironment {
    #cells;

    constructor(width, height, cellSize) {
        for (const value of [width, height, cellSize]) {
            if (!Number.isFinite(value) || value <= 0) {
                throw new RangeError("Invalid environment dimensions");
            }
        }

        this.width = width;
        this.height = height;
        this.cellSize = cellSize;

        this.columns = Math.ceil(width / cellSize);
        this.rows = Math.ceil(height / cellSize);
        this.cellCount = this.columns * this.rows;

        if (!Number.isSafeInteger(this.cellCount) || this.cellCount <= 0) {
            throw new RangeError("Invalid environmental cell count");
        }

        this.#cells = Array.from({ length: this.cellCount }, () => new ChemicalInventory());

        Object.freeze(this);
    }

    static fromInventory(width, height, cellSize, source) {
        if (!(source instanceof ChemicalInventory)) {
            throw new TypeError("Source chemical inventory expected");
        }

        const environment = new ChemicalEnvironment(
            width,
            height,
            cellSize
        );

        const initial = source.snapshot();
        const remaining = new ChemicalInventory(initial);

        for (let index = 0; index < environment.cellCount; index++) {
            const cellsRemaining = environment.cellCount - index;

            const quantities = Object.fromEntries(
                COMPOUND_IDS.map(compoundId => [
                    compoundId,
                    remaining.get(compoundId) / cellsRemaining
                ])
            );

            remaining.transferManyTo(
                environment.#cells[index],
                quantities
            );
        }

        const distributed = environment.compoundTotals();

        for (const compoundId of COMPOUND_IDS) {
            const before = initial[compoundId];
            const after = distributed[compoundId];
            const scale = Math.max(before, after);

            if (scale > 0 && Math.abs(before - after) / scale > 1e-12) {
                throw new RangeError("Environmental allocation violates conservation");
            }
        }

        source.applyChanges(
            Object.fromEntries(
                COMPOUND_IDS.map(compoundId => [
                    compoundId,
                    -initial[compoundId]
                ])
            )
        );

        return environment;
    }

    indexAt(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > this.width || y > this.height) {
            throw new RangeError("Invalid environmental coordinates");
        }

        const column = Math.min(this.columns - 1, Math.floor(x / this.cellSize));
        const row = Math.min(this.rows - 1, Math.floor(y / this.cellSize));
        return row * this.columns + column;
    }

    inventoryAt(x, y) {
        return this.#cells[this.indexAt(x, y)];
    }

    adjacentPositions(x, y) {
        const index = this.indexAt(x, y);
        const column = index % this.columns;
        const row = Math.floor(index / this.columns);

        const neighbours = [
            [column - 1, row],
            [column + 1, row],
            [column, row - 1],
            [column, row + 1]
        ];

        const positions = [];

        for (const [c, r] of neighbours) {
            if (c < 0 || r < 0 || c >= this.columns || r >= this.rows) {
                continue;
            }

            const left = c * this.cellSize;
            const top = r * this.cellSize;

            positions.push(Object.freeze({
                x: left + Math.min(this.cellSize, this.width - left) / 2,
                y: top + Math.min(this.cellSize, this.height - top) / 2
            }));
        }

        return Object.freeze(positions);
    }

    compoundTotals() {
        const totals = new ChemicalInventory();
        for (const cell of this.#cells) {
            for (const compoundId of COMPOUND_IDS) {
                totals.add(compoundId, cell.get(compoundId));
            }
        }

        return totals.snapshot();
    }

    elementalTotals() {
        const inventory = new ChemicalInventory(this.compoundTotals());

        return inventory.elementalTotals();
    }

    diffuseCompound(compoundId, rate) {
        const source = new Float64Array(this.cellCount);
        const target = new Float64Array(this.cellCount);

        for (let index = 0; index < this.cellCount; index++) {
            source[index] = this.#cells[index].get(compoundId);
        }

        if (rate === 0) {
            return;
        }

        diffuseGrid(source, target, this.columns, this.rows, rate);

        let before = 0;
        let after = 0;

        for (let index = 0; index < this.cellCount; index++) {
            const quantity = target[index];

            if (!Number.isFinite(quantity) || quantity < 0) {
                throw new RangeError("Invalid chemical diffusion quantity");
            }

            before += source[index];
            after += quantity;
        }

        if (!Number.isFinite(before) || !Number.isFinite(after)) {
            throw new RangeError("Chemical diffusion exceeds numeric limits");
        }

        const scale = Math.max(before, after);

        if (scale > 0 && Math.abs(before - after) / scale > 1e-12) {
            throw new RangeError("Chemical diffusion violates mass conservation");
        }

        for (let index = 0; index < this.cellCount; index++) {
            if (source[index] === target[index]) {
                continue;
            }

            const cell = this.#cells[index];

            cell.remove(compoundId, source[index]);
            cell.add(compoundId, target[index]);
        }
    }

    oxidiseBiomass(budget, model, maximumExtent) {
        if (!(budget instanceof EnergyBudget)) {
            throw new TypeError("Environmental energy budget expected");
        }

        if (!(model instanceof ChemicalEnergyModel)) {
            throw new TypeError("Chemical energy model expected");
        }

        if (!Number.isFinite(maximumExtent) || maximumExtent <= 0) {
            throw new RangeError("Invalid biomass oxidation extent");
        }

        const reaction = REACTIONS.biomassOxidation;

        if (model.reactionEnergy(reaction) <= 0) {
            throw new RangeError("Biomass oxidation must release chemical energy");
        }

        let totalOxidised = 0;

        for (const cell of this.#cells) {
            let extent = maximumExtent;

            for (const [compoundId, coefficient] of Object.entries(reaction.reactants)) {
                extent = Math.min(
                    extent,
                    cell.get(compoundId) / coefficient
                );
            }

            if (extent <= 0) {
                continue;
            }

            if (extent * reaction.reactants.oxygen > cell.get("oxygen")) {
                extent *= 1 - Number.EPSILON;
            }

            if (extent <= 0) {
                continue;
            }

            try {
                budget.applyReaction(
                    cell,
                    reaction,
                    model,
                    {
                        extent,
                        efficiency: 0.5,
                        captureEnergy: false
                    }
                );
            } catch (error) {
                if (error instanceof NumericalPrecisionError) {
                    continue;
                }

                throw error;
            }

            totalOxidised += extent;
        }

        return totalOxidised;
    }
}