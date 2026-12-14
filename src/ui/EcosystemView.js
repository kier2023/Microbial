import { drawWorld } from "../rendering/Renderer.js";
import { findOrganismAtPointer } from "./OrganismSelection.js";
import { SpecimenInspector } from "./SpecimenInspector.js";

export class EcosystemView {
    constructor(simulation) {
        this.simulation = simulation;

        this.canvas = document.getElementById("world");
        this.ctx = this.canvas.getContext("2d");

        this.inspector = new SpecimenInspector();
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
    }

    select(organism) {
        this.selectedOrganism = organism;

        this.inspector.select(organism);
    }

    clearSelection() {
        this.select(null);
    }

    updateBiology() {
        this.inspector.updateBiology();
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
