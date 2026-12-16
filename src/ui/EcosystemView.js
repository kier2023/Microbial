import { drawWorld } from "../rendering/Renderer.js";
import { findOrganismAtPointer } from "./OrganismSelection.js";
import { SpecimenInspector } from "./SpecimenInspector.js";
import { AncestryExplorer } from "./AncestryExplorer.js";
import { EnvironmentalHeatmap } from "../rendering/EnvironmentalHeatmap.js";

export class EcosystemView {
    constructor(simulation) {
        this.simulation = simulation;

        this.canvas = document.getElementById("world");
        this.ctx = this.canvas.getContext("2d");

        this.inspector = new SpecimenInspector();
        this.ancestry = new AncestryExplorer();
        this.selectedOrganism = null;
        this.worldRenderState = null;

        this.heatmap = new EnvironmentalHeatmap();

        this.environmentModeControl = document.getElementById("environment-mode");
        this.environmentLegends = document.getElementById("environment-legends");
        this.nutrientLegend = document.getElementById("nutrient-legend");
        this.wasteLegend = document.getElementById("waste-legend");
        this.toxinLegend = document.getElementById("toxin-legend");

        this.environmentMode = this.environmentModeControl.value;

        this.environmentModeControl.addEventListener("change", () => {
            this.environmentMode = this.environmentModeControl.value;

            this.updateEnvironmentLegend();
        });

        this.updateEnvironmentLegend();

        this.canvas.width = this.simulation.world.width;
        this.canvas.height = this.simulation.world.height;

        this.canvas.addEventListener("click", event => {
            const organism = findOrganismAtPointer(
                event,
                this.canvas,
                this.simulation.world
            );

            this.select(organism);
        });

        this.inspector.closeButton.addEventListener("click", () => {
            this.clearSelection();
        });

        this.inspector.ancestryButton.addEventListener("click", () => {
            if (!this.selectedOrganism) {
                return;
            }

            this.ancestry.open(
                this.simulation.world.genealogy,
                this.selectedOrganism.id
            );
        });
    }

    select(organism) {
        this.ancestry.close();

        this.selectedOrganism = organism;

        this.inspector.select(organism, this.simulation.world.environment);
    }

    clearSelection() {
        this.select(null);
    }

    updateBiology() {
        this.inspector.updateBiology(this.simulation.world.environment);
        this.ancestry.update(this.simulation.world);
    }

    updateEnvironmentLegend() {
        const mode = this.environmentMode;

        this.environmentLegends.hidden = mode === "ecosystem";
        this.nutrientLegend.hidden = mode !== "nutrients" && mode !== "combined";
        this.wasteLegend.hidden = mode !== "waste" && mode !== "combined";
        this.toxinLegend.hidden = mode !== "toxins" && mode !== "combined";
    }

    renderWorld() {
        const world = this.simulation.world;

        const state = [
            world,
            world.tick,
            this.selectedOrganism,
            this.canvas.width,
            this.canvas.height,
            this.environmentMode
        ];

        if (this.worldRenderState && state.every((value, index) => value === this.worldRenderState[index])) {
            return;
        }

        const environmentalLayer = this.heatmap.render(
            world,
            this.environmentMode
        );

        drawWorld(
            this.ctx,
            world,
            this.selectedOrganism,
            environmentalLayer
        );

        this.worldRenderState = state;
    }

    render() {
        this.renderWorld();

        this.inspector.renderPreview();
        this.inspector.follow(this.canvas);

        requestAnimationFrame(() => this.render());
    }
}
