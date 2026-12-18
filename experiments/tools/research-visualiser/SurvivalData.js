export function buildSurvivalRows(runs) {
    if (!Array.isArray(runs) || runs.length === 0) {
        throw new Error("No survival observations available.");
    }

    const groups = new Map();

    for (const run of runs) {
        if (!Number.isFinite(run.completedDays) || run.completedDays < 0 || typeof run.extinct !== "boolean" || typeof run.group !== "string") {
            throw new Error("Invalid survival observation.");
        }

        if (!groups.has(run.group)) {
            groups.set(run.group, []);
        }

        groups.get(run.group).push(run);
    }

    const rows = [];

    for (const [group, observations] of groups) {
        const times = new Map();

        for (const observation of observations) {
            const time = observation.completedDays;

            if (!times.has(time)) {
                times.set(time, {
                    extinctions: 0,
                    censored: 0
                });
            }

            const event = times.get(time);

            if (observation.extinct) {
                event.extinctions++;
            } else {
                event.censored++;
            }
        }

        let atRisk = observations.length;
        let survival = 1;

        const orderedTimes = [...times.entries()].sort((a, b) => a[0] - b[0]);

        if (orderedTimes[0][0] > 0) {
            rows.push({
                group,
                elapsedDays: 0,
                survivalPercent: 100,
                atRisk,
                extinctions: 0,
                censored: 0
            });
        }

        for (const [elapsedDays, event] of orderedTimes) {
            survival *= 1 - event.extinctions / atRisk;

            rows.push({
                group,
                elapsedDays,
                survivalPercent: survival * 100,
                atRisk,
                extinctions: event.extinctions,
                censored: event.censored
            });

            atRisk -= event.extinctions + event.censored;
        }
    }

    return rows;
}