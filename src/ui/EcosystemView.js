import { drawWorld } from "../rendering/Renderer.js";
import { findOrganismAtPointer } from "./OrganismSelection.js";
import { SpecimenInspector } from "./SpecimenInspector.js";
import { AncestryExplorer } from "./AncestryExplorer.js";
import { EnvironmentalHeatmap } from "../rendering/EnvironmentalHeatmap.js";
import { ChemicalWorld } from "../engine/ChemicalWorld.js";
import { drawChemicalWorld } from "../rendering/ChemicalRenderer.js";
import { ChemicalHeatmap } from "../rendering/ChemicalHeatmap.js";
import { chemicalEnvironmentOptionsMarkup, chemicalEnvironmentLegendMarkup } from "./components/EnvironmentControls.js";
import { ChemicalSpecimenInspector } from "./ChemicalSpecimenInspector.js";

export class EcosystemView {
    constructor(simulation) {
        this.simulation = simulation;
        this.isChemical = simulation.world instanceof ChemicalWorld;

        this.canvas = document.getElementById("world");
        this.ctx = this.canvas.getContext("2d");

        this.inspector = this.isChemical ? new ChemicalSpecimenInspector() : new SpecimenInspector();
        this.ancestry = new AncestryExplorer();
        this.selectedOrganism = null;
        this.worldRenderState = null;
        this.heatmap = this.isChemical ? new ChemicalHeatmap() : new EnvironmentalHeatmap();

        this.environmentModeControl = document.getElementById("environment-mode");
        this.environmentLegends = document.getElementById("environment-legends");
        this.nutrientLegend = document.getElementById("nutrient-legend");
        this.wasteLegend = document.getElementById("waste-legend");
        this.toxinLegend = document.getElementById("toxin-legend");

        if (this.isChemical) {
            this.environmentModeControl.innerHTML = chemicalEnvironmentOptionsMarkup;
        }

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

        this.inspector.select(
            organism,
            this.isChemical ? this.simulation.world : this.simulation.world.environment
        );
    }

    clearSelection() {
        this.select(null);
    }

    updateBiology() {
        const world = this.simulation.world;

        if (this.isChemical) {
            if (this.selectedOrganism) {
                const current = world.organisms.find(
                    organism => organism.id === this.selectedOrganism.id
                );

                this.selectedOrganism = current ?? null;

                if (current) {
                    this.inspector.refresh(current, world);
                } else {
                    this.inspector.select(null, world);
                }
            }

            this.ancestry.update(world);
            return;
        }

        this.inspector.updateBiology(world.environment);
        this.ancestry.update(world);
    }

    updateEnvironmentLegend() {
        const mode = this.environmentMode;

        this.environmentLegends.hidden = mode === "ecosystem";

        if (this.isChemical) {
            this.environmentLegends.innerHTML =
                chemicalEnvironmentLegendMarkup(mode);

            return;
        }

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

        if (this.isChemical) {
            drawChemicalWorld(
                this.ctx,
                world,
                this.selectedOrganism?.id ?? null,
                environmentalLayer
            );
        } else {
            drawWorld(
                this.ctx,
                world,
                this.selectedOrganism,
                environmentalLayer
            );
        }

        this.worldRenderState = state;
    }

    render() {
        this.renderWorld();

        this.inspector.renderPreview();
        this.inspector.follow(this.canvas);

        requestAnimationFrame(() => this.render());
    }
}
