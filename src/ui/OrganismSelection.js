import { ChemicalWorld } from "../engine/ChemicalWorld.js";
import { chemicalDisplaySize } from "../rendering/ChemicalRenderer.js";

export function findOrganismAtPointer(event, canvas, world) {
    const bounds = canvas.getBoundingClientRect();

    const scaleX = bounds.width / canvas.width;
    const scaleY = bounds.height / canvas.height;

    const pointerX = event.clientX - bounds.left;
    const pointerY = event.clientY - bounds.top;

    let nearest = null;
    let nearestDistance = Infinity;

    const isChemical = world instanceof ChemicalWorld;

    for (const organism of world.organisms) {
        if (!isChemical && !organism.alive) {
            continue;
        }

        const x = organism.x * scaleX;
        const y = organism.y * scaleY;

        const distance = Math.hypot(
            pointerX - x,
            pointerY - y
        );

        const size = isChemical ? chemicalDisplaySize(organism.chemistry.structure.biomass) : organism.size;
        const selectionRadius = Math.max(8, size * 1.8 * Math.max(scaleX, scaleY));

        if (distance <= selectionRadius && distance < nearestDistance) {
            nearest = organism;
            nearestDistance = distance;
        }
    }

    return nearest;
}