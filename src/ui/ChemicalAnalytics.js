import { CONFIG } from "../config.js";
import { COMPOUNDS } from "../chemistry/Compounds.js";
import { drawLineChart } from "../rendering/ChartRenderer.js";

export const CHEMICAL_TRAITS = Object.freeze({
    speed: "Speed",
    size: "Size",
    metabolism: "Metabolism",
    perception: "Perception",
    lifespan: "Lifespan",
    bodyRatio: "Body ratio",
    eyeCount: "Eye count",
    spikeCount: "Spike count",
    tailLength: "Flagellum length"
});

export const CHEMICAL_CHARTS = Object.freeze({
    "chemical-population-chart": [
        "Population dynamics",
        "Living, active and dormant organisms."
    ],
    "chemical-mortality-chart": [
        "Births and deaths",
        "Changes since the previous recorded observation."
    ],
    "chemical-lineage-chart": [
        "Lineage diversity",
        "Surviving lineages within the living population."
    ],
    "chemical-dormancy-chart": [
        "Physiological transitions",
        "Cumulative dormancy entries, reactivations and dormant deaths."
    ],
    "chemical-environment-chart": [
        "Environmental availability",
        "Environmental quantity of the selected compound."
    ],
    "chemical-stocks-chart": [
        "Biological chemical stocks",
        "Selected compound within intracellular reserves, structure and necromass."
    ],
    "chemical-energy-chart": [
        "Chemical energy",
        "Recoverable chemical energy and total accounted energy."
    ],
    "chemical-utilisation-chart": [
        "Energy utilisation",
        "Usable energy reserves and cumulative energy dissipation."
    ],
    "chemical-conservation-chart": [
        "Conservation",
        "Relative elemental and energetic accounting errors."
    ],
    "chemical-genetics-chart": [
        "Genetic evolution",
        "Mean inherited trait across the living population."
    ]
});

export function buildChemicalCharts(snapshots, compoundId = "glucose", trait = "speed") {
    if (!Object.hasOwn(COMPOUNDS, compoundId)) {
        throw new RangeError(`Unknown compound: ${compoundId}`);
    }

    if (!Object.hasOwn(CHEMICAL_TRAITS, trait)) {
        throw new RangeError(`Unknown chemical genetic trait: ${trait}`);
    }

    const series = (label, colour, selector) => ({
        label,
        colour,
        points: snapshots.map((snapshot, index) => ({
            x: snapshot.tick / CONFIG.world.ticksPerDay,
            y: selector(snapshot, index) ?? null
        }))
    });

    const interval = key => (snapshot, index) => index === 0 ? null : snapshot[key] - snapshots[index - 1][key];

    return {
        "chemical-population-chart": {
            series: [
                series("Population", "#80c9a3", s => s.population),
                series("Active", "#76b6c5", s => s.dormancy.activePopulation),
                series("Dormant", "#d6b46c", s => s.dormancy.dormantPopulation)
            ]
        },

        "chemical-mortality-chart": {
            series: [
                series("Births", "#80c9a3", interval("births")),
                series("Deaths", "#cb8076", interval("deaths"))
            ]
        },

        "chemical-lineage-chart": {
            series: [
                series("Lineages", "#80c9a3", s => s.lineages)
            ]
        },

        "chemical-dormancy-chart": {
            series: [
                series("Entries", "#d6b46c", s => s.dormancy.entries),
                series("Reactivations", "#80c9a3", s => s.dormancy.reactivations),
                series("Dormant deaths", "#cb8076", s => s.dormancy.deaths)
            ]
        },

        "chemical-environment-chart": {
            series: [
                series(
                    COMPOUNDS[compoundId].name,
                    "#80c9a3",
                    s => s.chemistry.stocks.environment[compoundId]
                )
            ]
        },

        "chemical-stocks-chart": {
            series: [
                series("Reserves", "#76b6c5", s => s.chemistry.stocks.reserves[compoundId]),
                series("Structure", "#80c9a3", s => s.chemistry.stocks.structure[compoundId]),
                series("Necromass", "#c5af76", s => s.chemistry.stocks.necromass[compoundId])
            ]
        },

        "chemical-energy-chart": {
            series: [
                series("Chemical", "#80c9a3", s => s.chemistry.energy.chemical),
                series("Total accounted", "#c5af76", s => s.chemistry.energy.total)
            ]
        },

        "chemical-utilisation-chart": {
            series: [
                series("Usable", "#80c9a3", s => s.chemistry.energy.usable),
                series("Dissipated", "#cb8076", s => s.chemistry.energy.dissipated)
            ]
        },

        "chemical-conservation-chart": {
            series: [
                series("Carbon", "#80c9a3", s => s.conservation.elements.C),
                series("Hydrogen", "#76b6c5", s => s.conservation.elements.H),
                series("Oxygen", "#c5af76", s => s.conservation.elements.O),
                series("Nitrogen", "#cb8076", s => s.conservation.elements.N),
                series("Energy", "#e0e6df", s => s.conservation.energy)
            ]
        },

        "chemical-genetics-chart": {
            series: [
                series(
                    `Mean ${CHEMICAL_TRAITS[trait].toLowerCase()}`,
                    "#80c9a3",
                    s => s.averageTraits[trait]
                )
            ]
        }
    };
}

export function buildChemicalSummary(snapshots) {
    const first = snapshots[0];
    const latest = snapshots.at(-1);

    return {
        peakPopulation: latest ? snapshots.reduce(
            (peak, snapshot) => Math.max(peak, snapshot.population),
            0
        ) : null,

        survivingLineages: latest?.lineages ?? null,
        naturalBirths: latest ? latest.births - first.births : null,
        recordedDays: latest ? latest.tick / CONFIG.world.ticksPerDay : null
    };
}

export class ChemicalAnalytics {
    constructor() {
        this.history = null;
        this.snapshotCount = -1;
        this.chartOptions = {};
        this.frame = null;

        this.canvases = Object.fromEntries(
            Object.keys(CHEMICAL_CHARTS).map(id => [
                id,
                document.getElementById(id)
            ])
        );

        this.compoundControl = document.getElementById("analytics-compound");
        this.traitControl = document.getElementById("analytics-trait");
        this.compoundControl.addEventListener("change", () => this.rebuild());
        this.traitControl.addEventListener("change", () => this.rebuild());
        this.resizeObserver = new ResizeObserver(
            () => this.scheduleRedraw()
        );

        for (const canvas of Object.values(this.canvases)) {
            this.resizeObserver.observe(canvas);
        }
    }

    update(history) {
        if (this.history === history && this.snapshotCount === history.length) {
            return;
        }

        this.history = history;
        this.snapshotCount = history.length;

        this.rebuild();
    }

    rebuild() {
        if (!this.history) {
            return;
        }

        const snapshots = this.history.snapshots;

        this.chartOptions = buildChemicalCharts(
            snapshots,
            this.compoundControl.value,
            this.traitControl.value
        );

        const summary = buildChemicalSummary(snapshots);

        for (const [key, value] of Object.entries(summary)) {
            const element = document.getElementById(`chemical-summary-${key}`);

            element.textContent = value === null ? "-" : value.toLocaleString("en-GB", {
                maximumFractionDigits: 3
            });
        }

        this.scheduleRedraw();
    }

    scheduleRedraw() {
        if (this.frame !== null) {
            return;
        }

        this.frame = requestAnimationFrame(() => {
            this.frame = null;

            for (const [id, options] of Object.entries(this.chartOptions)) {
                drawLineChart(this.canvases[id], options);
            }
        });
    }
}