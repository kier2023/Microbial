import { CONFIG } from "../../../src/config.js";
import { Food } from "../../../src/engine/Food.js";
import { findAggregationPlan, executeAggregation } from "./SubstrateAggregation.mjs";

export function instrumentFoodFormation(world, { aggregation = false } = {}) {
    const originalSpawn = world.spawnFood.bind(world);

    const statistics = {
        attempts: 0,
        originalSuccesses: 0,
        capacityLimited: 0,
        localFailures: 0,
        aggregationSuccesses: 0,
        nutrientFailures: 0,
        firstLocalFailureTick: null,
        firstAggregationTick: null
    };

    world.spawnFood = function () {
        statistics.attempts++;

        const atCapacity = world.food.length >= CONFIG.food.maximumCount;

        const originalFood = originalSpawn();

        if (originalFood) {
            statistics.originalSuccesses++;

            return originalFood;
        }

        if (atCapacity) {
            statistics.capacityLimited++;

            return null;
        }

        statistics.localFailures++;

        statistics.firstLocalFailureTick ??= world.tick;

        if (!aggregation) {
            statistics.nutrientFailures++;

            return null;
        }

        const environment = world.environment;

        const plan = findAggregationPlan(
            environment,
            world.cultureMedium,
            CONFIG.food.substrateMass
        );

        if (!plan) {
            statistics.nutrientFailures++;

            return null;
        }

        const originX = plan.column * environment.cellSize;
        const originY = plan.row * environment.cellSize;

        const cellWidth = Math.min(
            environment.cellSize,
            environment.width - originX
        );

        const cellHeight = Math.min(
            environment.cellSize,
            environment.height - originY
        );

        const x = originX + Math.random() * cellWidth;
        const y = originY + Math.random() * cellHeight;

        const food = new Food(x, y);

        if (!executeAggregation(world.cultureMedium, plan)) {
            throw new Error(
                "A valid aggregation plan could not be executed."
            );
        }

        world.food.push(food);

        statistics.aggregationSuccesses++;

        statistics.firstAggregationTick ??= world.tick;

        return food;
    };

    return statistics;
}