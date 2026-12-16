import { CONFIG } from "../config.js";

export function buildEnvironmentalCharts(snapshots) {
    const series = (label, colour, selector) => ({
        label,
        colour,
        points: snapshots.map(snapshot => ({
            x: snapshot.tick / CONFIG.world.ticksPerDay,
            y: selector(snapshot) ?? null
        }))
    });

    const stock = (label, colour, key) => series(
        label, colour, snapshot => snapshot.environment?.[key]
    );

    const physiology = (label, colour, key) => series(
        label, colour, snapshot => snapshot.physiology?.[key]
    );

    return {
        "nutrient-reserve-chart": {
            series: [
                stock("Nutrients", "#80c9a3", "nutrients")
            ]
        },
        "waste-accumulation-chart": {
            series: [
                stock("Ordinary waste", "#b88152", "waste")
            ]
        },
        "substrate-stocks-chart": {
            series: [
                stock("Living biomass", "#80c9a3", "biomass"),
                stock("Stored substrate", "#a3c97b", "storedSubstrate"),
                stock("Living fuel", "#76b6c5", "fuel"),
                stock("Food substrate", "#c5af76", "foodSubstrate"),
                stock("Necromass", "#9faacb", "necromass")
            ]
        },
        "toxin-lifecycle-chart": {
            series: [
                stock("Active toxins", "#b985cb", "toxins"),
                stock("Produced", "#cb8076", "toxinsProduced"),
                stock("Degraded", "#c5af76", "toxinsDegraded")
            ]
        },
        "nutrient-recycling-chart": {
            series: [
                stock("Recycled nutrients", "#80c9a3", "recycled"),
                stock("Unrecovered material", "#b88152", "decompositionWaste")
            ]
        },
        "toxic-coverage-chart": {
            yMax: 100,
            series: [
                stock("Harmful cells (%)", "#b985cb", "harmfulArea")
            ]
        },
        "peak-toxin-chart": {
            series: [
                stock("Peak concentration", "#b985cb", "peakToxins"),
                series("Harmful threshold", "#cb8076", () => CONFIG.toxicology.exposureThreshold)
            ]
        },
        "cellular-damage-chart": {
            yMax: 100,
            series: [
                physiology("Mean damage (%)", "#cb8076", "meanDamage"),
                physiology("Damaged organisms (%)", "#c5af76", "damagedShare"),
                physiology("Currently exposed (%)", "#b985cb", "exposedShare")
            ]
        },
        "conservation-chart": {
            series: [
                stock("Absolute substrate error", "#76b6c5", "conservationError")
            ]
        }
    };
}

export function buildEnvironmentalSummary(snapshots) {
    const latest = snapshots.at(-1);

    return {
        nutrients: latest?.environment?.nutrients ?? null,
        toxins: latest?.environment?.toxins ?? null,
        toxicityDeaths: latest?.toxicityDeaths ?? null,
        totalSubstrate: latest?.environment?.totalSubstrate ?? null,
        conservationError: latest?.environment?.conservationError ?? null
    };
}
