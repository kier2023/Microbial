import { CONFIG } from "../../../src/config.js";

export function measureSpatialCoupling(world) {
    const environment = world.environment;
    const culture = world.cultureMedium;

    const threshold = CONFIG.toxicology.exposureThreshold;
    const requiredSubstrate = CONFIG.food.substrateMass;

    const harmful = new Uint8Array(environment.cellCount);

    const occupiedCells = new Set();
    const harmfulOccupiedCells = new Set();

    let harmfulCells = 0;
    let eligibleNutrientCells = 0;
    let foodInHarmfulCells = 0;

    for (let row = 0; row < environment.rows; row++) {
        for (let column = 0; column < environment.columns; column++) {
            const x = column * environment.cellSize;
            const y = row * environment.cellSize;

            const index = environment.indexAt(x, y);
            const toxins = environment.getToxinsAt(x, y);
            const nutrients = culture.getNutrientsAt(x, y);

            if (toxins > threshold) {
                harmful[index] = 1;
                harmfulCells++;
            }

            if (nutrients >= requiredSubstrate) {
                eligibleNutrientCells++;
            }
        }
    }

    for (const food of world.food) {
        const index = environment.indexAt(food.x, food.y);

        occupiedCells.add(index);

        if (harmful[index]) {
            foodInHarmfulCells++;
            harmfulOccupiedCells.add(index);
        }
    }

    const foodParticles = world.food.length;
    
    const harmfulCoveragePercent = harmfulCells / environment.cellCount * 100;
    const harmfulFoodPercent = foodParticles > 0 ? foodInHarmfulCells / foodParticles * 100 : null;
    const enrichmentDifference = harmfulFoodPercent !== null ? harmfulFoodPercent - harmfulCoveragePercent : null;
    const enrichmentRatio = harmfulFoodPercent !== null && harmfulCoveragePercent > 0 ? harmfulFoodPercent / harmfulCoveragePercent : null;

    return Object.freeze({
        totalCells: environment.cellCount,
        harmfulCells,
        foodParticles,
        foodInHarmfulCells,
        occupiedCells: occupiedCells.size,
        harmfulOccupiedCells: harmfulOccupiedCells.size,
        eligibleNutrientCells,
        harmfulCoveragePercent,
        harmfulFoodPercent,
        enrichmentDifference,
        enrichmentRatio
    });
}