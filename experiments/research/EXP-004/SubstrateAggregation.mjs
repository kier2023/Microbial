function getNeighbourhood(environment, column, row) {
    const offsets = [
        [0, 0], // Centre
        [0, -1], // North
        [1, 0], // East
        [0, 1], // South
        [-1, 0] // West
    ];

    return offsets.map(([dx, dy]) => ({
        column: column + dx,
        row: row + dy
    })).filter(cell =>
        cell.column >= 0 &&
        cell.column < environment.columns &&
        cell.row >= 0 &&
        cell.row < environment.rows
    );
}

export function planAggregationAt(environment, cultureMedium, column, row, requiredMass) {
    if (!Number.isFinite(requiredMass) || requiredMass <= 0) {
        throw new RangeError(
            "Required substrate must be a positive finite amount."
        );
    }

    if (!Number.isInteger(column) || !Number.isInteger(row) || column < 0 || column >= environment.columns || row < 0 || row >= environment.rows) {
        throw new RangeError("Invalid aggregation coordinates.");
    }

    const neighbourhood = getNeighbourhood(
        environment,
        column,
        row
    );

    const withdrawals = [];

    let remaining = requiredMass;

    for (const cell of neighbourhood) {
        const x = cell.column * environment.cellSize;
        const y = cell.row * environment.cellSize;

        const available = cultureMedium.getNutrientsAt(x, y);

        const amount = Math.min(available, remaining);

        if (amount <= 0) {
            continue;
        }

        withdrawals.push({
            x,
            y,
            amount
        });

        remaining -= amount;

        if (remaining === 0) {
            break;
        }
    }

    if (remaining > 0) {
        return null;
    }

    return {
        column,
        row,
        withdrawals
    };
}

export function executeAggregation(cultureMedium, plan) {
    if (!plan || plan.withdrawals.length === 0) {
        return false;
    }

    for (const withdrawal of plan.withdrawals) {
        const available = cultureMedium.getNutrientsAt(
            withdrawal.x,
            withdrawal.y
        );

        if (available < withdrawal.amount) {
            return false;
        }
    }

    const completed = [];

    for (const withdrawal of plan.withdrawals) {
        const success = cultureMedium.release(
            withdrawal.x,
            withdrawal.y,
            withdrawal.amount
        );

        if (!success) {
            for (const previous of completed) {
                cultureMedium.recover(
                    previous.x,
                    previous.y,
                    previous.amount
                );
            }

            throw new Error("Aggregation withdrawal failed.");
        }

        completed.push(withdrawal);
    }

    return true;
}

export function findAggregationPlan(environment, cultureMedium, requiredMass, random = Math.random) {
    const eligible = [];

    for (let row = 0; row < environment.rows; row++) {
        for (let column = 0; column < environment.columns; column++) {
            const plan = planAggregationAt(
                environment,
                cultureMedium,
                column,
                row,
                requiredMass
            );

            if (plan) {
                eligible.push(plan);
            }
        }
    }

    if (eligible.length === 0) {
        return null;
    }

    const index = Math.floor(random() * eligible.length);

    return eligible[index];
}