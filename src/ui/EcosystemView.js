import { drawWorld } from "../rendering/Renderer.js";
import { findOrganismAtPointer } from "./OrganismSelection.js";
import { SpecimenInspector } from "./SpecimenInspector.js";
import { AncestryExplorer } from "./AncestryExplorer.js";

export class EcosystemView {
    constructor(simulation) {
        this.simulation = simulation;

        this.canvas = document.getElementById("world");
        this.ctx = this.canvas.getContext("2d");

        this.inspector = new SpecimenInspector();
        this.ancestry = new AncestryExplorer();
        this.selectedOrganism = null;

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

        this.inspector.select(organism);
    }

    clearSelection() {
        this.select(null);
    }

    updateBiology() {
        this.inspector.updateBiology();
        this.ancestry.update();
    }

    render() {
        drawWorld(
            this.ctx,
            this.simulation.world,
            this.selectedOrganism
        );

        this.inspector.renderPreview();
        this.inspector.follow(this.canvas);

        requestAnimationFrame(() => this.render());
    }
}
