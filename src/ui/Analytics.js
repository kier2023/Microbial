import { CONFIG } from "../config.js";
import { drawLineChart } from "../rendering/ChartRenderer.js";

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

export class Analytics {
    constructor() {
        this.history = null;
        this.snapshotCount = -1;
        this.chartOptions = {};
        this.frame = null;

        const ids = [
            "population-chart",
            "food-chart",
            "mortality-chart",
            "lineage-chart"
        ];

        this.canvases = Object.fromEntries(
            ids.map(id => [id, document.getElementById(id)])
        );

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

        this.chartOptions = buildEcosystemCharts(
            history.snapshots
        );

        this.scheduleRedraw();
    }

    scheduleRedraw() {
        if (this.frame !== null) {
            return;
        }

        this.frame = requestAnimationFrame(() => {
            this.frame = null;
            this.render();
        });
    }

    render() {
        for (const [id, options] of Object.entries(this.chartOptions)) {
            drawLineChart(this.canvases[id], options);
        }
    }

    dispose() {
        this.resizeObserver.disconnect();

        window.removeEventListener("resize", this.handleResize);

        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }
    }
}
