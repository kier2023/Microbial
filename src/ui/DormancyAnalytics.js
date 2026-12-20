import { CONFIG } from "../config.js";

export function buildDormancyCharts(snapshots) {
    const series = (label, colour, selector) => ({
        label,
        colour,
        points: snapshots.map(snapshot => ({
            x: snapshot.tick / CONFIG.world.ticksPerDay,
            y: selector(snapshot.dormancy) ?? null
        }))
    });

    const metric = (label, colour, key) => series(
        label, colour, dormancy => dormancy?.[key]
    );

    const mortality = (label, colour, cause) => series(
        label, colour, dormancy => dormancy?.deathsByCause?.[cause]
    );

    return {
        "dormancy-population-chart": {
            yMin: 0,
            series: [
                metric("Active", "#80c9a3", "activePopulation"),
                metric("Dormant", "#d6b46c", "dormantPopulation")
            ]
        },
        "dormancy-share-chart": {
            yMin: 0,
            yMax: 100,
            series: [
                metric("Dormant population (%)", "#d6b46c", "dormantShare")
            ]
        },
        "dormancy-transition-chart": {
            yMin: 0,
            series: [
                metric("Dormancy entries", "#d6b46c", "entries"),
                metric("Reactivations", "#80c9a3", "reactivations")
            ]
        },
        "dormancy-mortality-chart": {
            yMin: 0,
            series: [
                mortality("Starvation", "#cb8076", "starvation"),
                mortality("Old age", "#9faacb", "old age"),
                mortality("Toxicity", "#b985cb", "toxicity")
            ]
        }
    };
}

export function buildDormancySummary(snapshots) {
    const latest = snapshots.at(-1)?.dormancy;

    let peakDormantPopulation = null;

    for (const snapshot of snapshots) {
        const population = snapshot.dormancy?.dormantPopulation;

        if (population !== undefined && population !== null) {
            peakDormantPopulation = Math.max(
                peakDormantPopulation ?? 0,
                population
            );
        }
    }

    return {
        peakDormantPopulation,
        entries: latest?.entries ?? null,
        reactivations: latest?.reactivations ?? null,
        deaths: latest?.deaths ?? null
    };
}