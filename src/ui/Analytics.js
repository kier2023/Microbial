import { CONFIG } from "../config.js";
import { drawLineChart } from "../rendering/ChartRenderer.js";
import { buildHistoricalSummary } from "./AnalyticsSummary.js";
import { buildEnvironmentalCharts, buildEnvironmentalSummary } from "./EnvironmentalAnalytics.js";
import { buildDormancyCharts, buildDormancySummary } from "./DormancyAnalytics.js";

const GENETIC_TRAITS = Object.freeze({
    speed: "Mean inherited movement speed.",
    size: "Mean inherited body size.",
    metabolism: "Mean baseline metabolic cost.",
    perception: "Mean environmental detection range.",
    fertility: "Mean reproductive probability multiplier.",
    lifespan: "Mean inherited lifespan in ticks.",
    toxicity: "Mean inherited fraction of decomposition waste converted into toxic substrate."
});

export function buildEcosystemCharts(snapshots) {
    const points = selector => snapshots.map((snapshot, index) => ({
        x: snapshot.tick / CONFIG.world.ticksPerDay,
        y: selector(snapshot, index)
    }));

    return {
        "population-chart": {
            series: [{
                label: "Population",
                colour: "#80c9a3",
                points: points(snapshot => snapshot.population)
            }]
        },

        "food-chart": {
            series: [{
                label: "Food",
                colour: "#c5af76",
                points: points(snapshot => snapshot.food)
            }]
        },

        "mortality-chart": {
            series: [
                {
                    label: "Births",
                    colour: "#80c9a3",
                    points: points((snapshot, index) => index === 0
                        ? null
                        : snapshot.births - snapshots[index - 1].births
                    )
                },
                {
                    label: "Deaths",
                    colour: "#cb8076",
                    points: points((snapshot, index) => index === 0
                        ? null
                        : snapshot.deaths - snapshots[index - 1].deaths
                    )
                },
                {
                    label: "Toxicity deaths",
                    colour: "#b985cb",
                    points: points((snapshot, index) => index === 0
                        ? null
                        : snapshot.toxicityDeaths - snapshots[index - 1].toxicityDeaths
                    )
                }
            ]
        },

        "lineage-chart": {
            series: [{
                label: "Lineages",
                colour: "#9faacb",
                points: points(snapshot => snapshot.lineages)
            }]
        }
    };
}

export function buildGeneticsChart(snapshots, trait = "speed") {
    if (!Object.hasOwn(GENETIC_TRAITS, trait)) {
        throw new RangeError(`Unsupported genetic trait: ${trait}`);
    }

    const bounds = CONFIG.genetics.traits[trait];

    return {
        yMin: bounds.min,
        yMax: bounds.max,
        series: [{
            label: `Mean ${trait}`,
            colour: "#80c9a3",
            points: snapshots.map(snapshot => ({
                x: snapshot.tick / CONFIG.world.ticksPerDay,
                y: snapshot.averageTraits?.[trait] ?? null
            }))
        }]
    };
}

export class Analytics {
    constructor() {
        this.history = null;
        this.snapshotCount = -1;
        this.chartOptions = {};
        this.selectedTrait = "speed";
        this.frame = null;
        this.pendingCharts = new Set();
        this.summaryElements = {
            peakPopulation: document.getElementById("analytics-peak"),
            survivingLineages: document.getElementById("analytics-lineages"),
            naturalBirths: document.getElementById("analytics-births"),
            recordedDays: document.getElementById("analytics-days")
        };

        this.environmentSummaryElements = Object.fromEntries(
            ["nutrients", "toxins", "toxicityDeaths", "totalSubstrate", "conservationError"].map(key => [key, document.getElementById(`ecology-${key}`)])
        );

        this.dormancySummaryElements = Object.fromEntries(
            ["peakDormantPopulation", "entries", "reactivations", "deaths"].map(key => [key, document.getElementById(`dormancy-${key}`)])
        );

        const ids = [
            "population-chart",
            "food-chart",
            "mortality-chart",
            "lineage-chart",
            "genetics-chart",
            ...Object.keys(buildEnvironmentalCharts([])),
            ...Object.keys(buildDormancyCharts([]))
        ];

        this.canvases = Object.fromEntries(
            ids.map(id => [id, document.getElementById(id)])
        );

        this.traitButtons = document.querySelectorAll("[data-trait]");
        this.traitDescription = document.getElementById(
            "genetics-trait-description"
        );

        this.handleTraitClick = event => {
            this.selectTrait(event.currentTarget.dataset.trait);
        };

        for (const button of this.traitButtons) {
            button.addEventListener("click", this.handleTraitClick);
        }

        this.updateTraitSelection();

        this.handleResize = () => this.scheduleRedraw();

        this.resizeObserver = new ResizeObserver(this.handleResize);

        for (const canvas of Object.values(this.canvases)) {
            this.resizeObserver.observe(canvas);
        }

        window.addEventListener("resize", this.handleResize);
    }

    update(history) {
        if (
            this.history === history
            && this.snapshotCount === history.length
        ) {
            return;
        }

        this.history = history;
        this.snapshotCount = history.length;

        this.chartOptions = {
            ...buildEcosystemCharts(history.snapshots),
            ...buildEnvironmentalCharts(history.snapshots),
            ...buildDormancyCharts(history.snapshots)
        };

        this.chartOptions["genetics-chart"] = buildGeneticsChart(
            history.snapshots,
            this.selectedTrait
        );

        this.updateSummary();
        this.updateEnvironmentalSummary();
        this.updateDormancySummary();

        this.scheduleRedraw();
    }

    updateSummary() {
        const summary = buildHistoricalSummary(
            this.history.snapshots,
            CONFIG.world.ticksPerDay
        );

        for (const [key, value] of Object.entries(summary)) {
            const text = value === null ? "-" : value.toLocaleString("en-GB", {
                maximumFractionDigits: 3
            });

            const element = this.summaryElements[key];

            if (element.textContent !== text) {
                element.textContent = text;
            }
        }
    }

    updateEnvironmentalSummary() {
        const summary = buildEnvironmentalSummary(this.history.snapshots);

        for (const [key, value] of Object.entries(summary)) {
            const text = value === null ? "-" : key === "conservationError"
                ? value.toExponential(2)
                : value.toLocaleString("en-GB", {
                    maximumFractionDigits: 4
                });

            const element = this.environmentSummaryElements[key];

            if (element.textContent !== text) {
                element.textContent = text;
            }
        }
    }

    updateDormancySummary() {
        const summary = buildDormancySummary(this.history.snapshots);

        for (const [key, value] of Object.entries(summary)) {
            const text = value === null ? "-" : value.toLocaleString("en-GB");

            const element = this.dormancySummaryElements[key];

            if (element.textContent !== text) {
                element.textContent = text;
            }
        }
    }

    selectTrait(trait) {
        if (
            !Object.hasOwn(GENETIC_TRAITS, trait)
            || trait === this.selectedTrait
        ) {
            return;
        }

        this.selectedTrait = trait;

        this.updateTraitSelection();

        this.chartOptions["genetics-chart"] = buildGeneticsChart(
            this.history?.snapshots ?? [],
            this.selectedTrait
        );

        this.scheduleRedraw(["genetics-chart"]);
    }

    updateTraitSelection() {
        for (const button of this.traitButtons) {
            const pressed = String(
                button.dataset.trait === this.selectedTrait
            );

            if (button.getAttribute("aria-pressed") !== pressed) {
                button.setAttribute("aria-pressed", pressed);
            }
        }

        const description = GENETIC_TRAITS[this.selectedTrait];

        if (this.traitDescription.textContent !== description) {
            this.traitDescription.textContent = description;
        }
    }

    scheduleRedraw(ids = Object.keys(this.chartOptions)) {
        for (const id of ids) {
            this.pendingCharts.add(id);
        }

        if (this.frame !== null || this.pendingCharts.size === 0) {
            return;
        }

        this.frame = requestAnimationFrame(() => {
            this.frame = null;

            const pending = [...this.pendingCharts];

            this.pendingCharts.clear();

            this.render(pending);
        });
    }

    render(ids = Object.keys(this.chartOptions)) {
        for (const id of ids) {
            const options = this.chartOptions[id];

            if (options) {
                drawLineChart(this.canvases[id], options);
            }
        }
    }

    dispose() {
        this.resizeObserver.disconnect();

        for (const button of this.traitButtons) {
            button.removeEventListener("click", this.handleTraitClick);
        }

        window.removeEventListener("resize", this.handleResize);

        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }

        this.pendingCharts.clear();
    }
}
