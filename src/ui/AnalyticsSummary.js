export function buildHistoricalSummary(snapshots, ticksPerDay) {
    if (snapshots.length === 0) {
        return {
            peakPopulation: null,
            survivingLineages: null,
            naturalBirths: null,
            recordedDays: null
        };
    }

    const founding = snapshots[0];
    const latest = snapshots.at(-1);

    let peakPopulation = founding.population;

    for (const snapshot of snapshots) {
        peakPopulation = Math.max(
            peakPopulation,
            snapshot.population
        );
    }

    return {
        peakPopulation,
        survivingLineages: latest.lineages,
        naturalBirths: latest.births - founding.births,
        recordedDays: latest.tick / ticksPerDay
    };
}