import { drawOrganism, drawSelection } from "./Renderer.js";

// Display scale only: the chemical model still accounts for actual structural biomass.
const DISPLAY_SCALE = 1.5;

export function chemicalDisplaySize(biomass) {
    return biomass * DISPLAY_SCALE;
}

const DEFAULT_MORPHOLOGY = Object.freeze({
    bodyRatio: 1,
    eyeCount: 1,
    spikeCount: 0,
    tailLength: 1,
    hue: 150
});

function anatomyGenome(genome) {
    return {
        get(trait) {
            return genome?.get(trait) ?? DEFAULT_MORPHOLOGY[trait];
        }
    };
}

export function drawChemicalOrganism(ctx, organism, tick = 0) {
    drawOrganism(ctx, {
        id: organism.id,
        x: organism.x,
        y: organism.y,
        direction: organism.direction ?? 0,
        size: chemicalDisplaySize(organism.chemistry.structure.biomass),
        genome: anatomyGenome(organism.genome),
        dormant: organism.dormant
    }, tick);
}

export function drawChemicalNecromass(ctx, remains) {
    if (!remains.origin || remains.decompositionProgress >= 1) {
        return;
    }

    const origin = remains.origin;

    ctx.save();
    ctx.globalAlpha *= 1 - remains.decompositionProgress;

    drawOrganism(ctx, {
        id: origin.organismId,
        x: remains.x,
        y: remains.y,
        direction: origin.direction ?? 0,
        size: chemicalDisplaySize(origin.structuralBiomass),
        genome: anatomyGenome({
            get: trait => origin.genome?.[trait] ?? (trait === "hue" ? origin.hue : undefined)
        })
    }, remains.deathTick ?? 0, true);

    ctx.restore();
}

export function drawChemicalWorld(ctx, world, selectedOrganismId = null, environmentalLayer = null) {
    ctx.fillStyle = "#08120e";
    ctx.fillRect(0, 0, world.width, world.height);

    if (environmentalLayer) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(environmentalLayer, 0, 0, world.width, world.height);
        ctx.restore();
    }

    for (const remains of world.necromass) {
        drawChemicalNecromass(ctx, remains);
    }

    const organisms = world.organisms;

    for (const organism of organisms) {
        drawChemicalOrganism(ctx, organism, world.tick);
    }

    if (selectedOrganismId !== null) {
        const selected = organisms.find(organism => organism.id === selectedOrganismId);

        if (selected) {
            drawSelection(ctx, {
                id: selected.id,
                x: selected.x,
                y: selected.y,
                size: chemicalDisplaySize(selected.chemistry.structure.biomass),
                dormant: selected.dormant,
                alive: true
            });
        }
    }
}
