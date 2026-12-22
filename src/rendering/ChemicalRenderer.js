import { drawSelection } from "./Renderer.js";

function drawCell(ctx, {
    x,
    y,
    size,
    hue,
    dormant = false,
    deceased = false
}) {
    const saturation = deceased ? 15 : dormant ? 30 : 65;
    const colour = hue ?? 150;

    ctx.save();
    ctx.translate(x, y);

    // Translucent cell body and membrane 
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);

    ctx.fillStyle = `hsla(${colour}, ${saturation}%, 45%, 0.45)`;
    ctx.fill();

    ctx.strokeStyle = `hsl(${colour}, ${saturation}%, 60%)`;
    ctx.lineWidth = Math.max(0.5, size * 0.1);
    ctx.stroke();

    // Physiological dormancy indicator
    if (dormant && !deceased) {
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.85, 0, Math.PI * 2);

        ctx.strokeStyle = "#d6b46c";
        ctx.lineWidth = Math.max(0.5, size * 0.12);
        ctx.setLineDash([size * 0.35, size * 0.25]);
        ctx.stroke();
    }

    ctx.restore();
}

export function drawChemicalOrganism(ctx, organism) {
    drawCell(ctx, {
        x: organism.x,
        y: organism.y,
        size: organism.chemistry.structure.biomass,
        hue: organism.genome?.get("hue") ?? null,
        dormant: organism.dormant
    });
}

export function drawChemicalNecromass(ctx, remains) {
    if (!remains.origin || remains.decompositionProgress >= 1) {
        return;
    }

    ctx.save();

    ctx.globalAlpha *= 0.75 * (1 - remains.decompositionProgress);

    drawCell(ctx, {
        x: remains.x,
        y: remains.y,
        size: remains.origin.structuralBiomass,
        hue: remains.origin.hue,
        deceased: true
    });

    ctx.restore();
}

export function drawChemicalWorld(ctx, world, selectedOrganismId = null, environmentalLayer = null) {
    ctx.fillStyle = "#08120e";
    ctx.fillRect(0, 0, world.width, world.height);

    if (environmentalLayer) {
        ctx.save();

        ctx.imageSmoothingEnabled = false;

        ctx.drawImage(
            environmentalLayer,
            0,
            0,
            world.width,
            world.height
        );

        ctx.restore();
    }

    for (const remains of world.necromass) {
        drawChemicalNecromass(ctx, remains);
    }

    const organisms = world.organisms;

    for (const organism of organisms) {
        drawChemicalOrganism(ctx, organism);
    }

    if (selectedOrganismId !== null) {
        const selected = organisms.find(
            organism => organism.id === selectedOrganismId
        );

        if (selected) {
            drawSelection(ctx, {
                id: selected.id,
                x: selected.x,
                y: selected.y,
                size: selected.chemistry.structure.biomass,
                dormant: selected.dormant,
                alive: true
            });
        }
    }
}