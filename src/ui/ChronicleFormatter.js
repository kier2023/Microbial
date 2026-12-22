import { CONFIG } from "../config.js";

const TRAIT_LABELS = Object.freeze({
    speed: "speed",
    size: "body size",
    metabolism: "metabolism",
    perception: "perception",
    fertility: "fertility",
    lifespan: "lifespan",
    bodyRatio: "body ratio",
    eyeCount: "eye count",
    spikeCount: "spike count",
    tailLength: "tail length",
    hue: "colour hue",
    toxicity: "genetic toxicity",
});

function number(value) {
    return value.toLocaleString("en-GB");
}

function deathCause(value) {
    return value ? value.replaceAll("-", " ") : "an unknown cause";
}

function describeEvent(event) {
    const data = event.data;

    switch (event.type) {
        case "genesis":
            return {
                category: "Origins",
                title: "The beginning of life",
                description: data.chemical
                    ? `${number(data.founders)} founding organisms emerge into an ecosystem with finite chemical reserves.`
                    : `${number(data.founders)} founding organisms emerge into a new ecosystem containing ${number(data.food)} food resources.`
            };

        case "first-reproduction":
            return {
                category: "Biological event",
                title: "The first descendant",
                description: `Organism #${data.parentId} produces the ecosystem's first offspring, Organism #${data.organismId}, continuing Lineage #${data.lineageId} into generation ${data.generation}.`
            };

        case "first-mutation":
            return {
                category: "Genetic event",
                title: "The first genetic divergence",
                description: `Organism #${data.organismId} is born with ${number(data.mutationCount)} recorded genetic ${data.mutationCount === 1 ? "mutation" : "mutations"}. Its ${TRAIT_LABELS[data.trait] ?? data.trait} changes from ${data.previous} to ${data.current}.`
            };

        case "first-dormancy":
            return {
                category: "Physiological event",
                title: "The first dormancy",
                description: `Organism #${data.organismId}, a generation ${data.generation} member of Lineage #${data.lineageId}, becomes the first organism to enter physiological dormancy, temporarily reducing its metabolic activity.`
            };

        case "first-reactivation":
            return {
                category: "Physiological event",
                title: "The first reawakening",
                description: `Organism #${data.organismId} of Lineage #${data.lineageId} becomes the first dormant organism to return to active physiology following detection of available resources.`
            };

        case "first-death":
            return {
                category: "Biological event",
                title: "The first loss",
                description: `Organism #${data.organismId}, a generation ${data.generation} member of Lineage #${data.lineageId}, becomes the first organism to die. Cause of death: ${deathCause(data.deathCause)}.`
            };

        case "lineage-extinction":
            return {
                category: "Lineage extinction",
                title: data.firstExtinction ? "The first extinction" : `The extinction of Lineage #${data.lineageId}`,
                description: `Organism #${data.finalOrganismId}, the final living member of Lineage #${data.lineageId}, dies. ${number(data.survivingLineages)} founding ${data.survivingLineages === 1 ? "lineage remains" : "lineages remain"}.`
            };

        case "lineage-milestone":
            return describeLineageMilestone(event);

        case "generation-milestone":
            return {
                category: "Generational milestone",
                title: `Generation ${number(data.generation)}`,
                description: `Organism #${data.organismId} becomes the first organism in the ecosystem's history to reach generation ${number(data.generation)}, continuing Lineage #${data.lineageId}.`
            };

        case "day-milestone":
            return {
                category: "Historical milestone",
                title: data.day === 1000 ? "The millennium" : `${number(data.day)} days of evolution`,
                description: `The ecosystem reaches ${number(data.day)} elapsed days. ${number(data.population)} ${data.population === 1 ? "organism remains" : "organisms remain"} alive, with ${number(data.births)} historical organisms and ${number(data.mutations)} recorded genetic mutations.`
            };

        case "population-record":
            return {
                category: "Population milestone",
                title: "A new population record",
                description: `The living population reaches ${number(data.population)}, exceeding the previous recorded milestone of ${number(data.previousRecord)} organisms.`
            };

        case "complete-extinction":
            return {
                category: "Terminal event",
                title: "The end of life",
                description: `The final living organism has died. At extinction, the ecosystem has ${number(data.births)} recorded lives, ${number(data.deaths)} deaths and ${number(data.mutations)} genetic mutations.`
            };

        default:
            return {
                category: "Historical event",
                title: event.type,
                description: "A historical event has been recorded."
            };
    }
}

function describeLineageMilestone(event) {
    const data = event.data;

    switch (event.key) {
        case "great-bottleneck":
            return {
                category: "Lineage milestone",
                title: "The Great Bottleneck",
                description: `${number(data.extinctLineages)} of the original ${number(data.foundingLineages)} founding lineages have become extinct. ${number(data.survivingLineages)} remain alive.`
            };

        case "final-ten":
            return {
                category: "Lineage milestone",
                title: "The Final Ten",
                description: `The number of surviving founding lineages has fallen to ${number(data.survivingLineages)}.`
            };

        case "final-two":
            return {
                category: "Lineage milestone",
                title: "The Final Two",
                description: `Only ${number(data.survivingLineages)} of the original ${number(data.foundingLineages)} founding lineages ${data.survivingLineages === 1 ? "remains" : "remain"} alive.`
            };

        case "last-dynasty":
            return {
                category: "Lineage milestone",
                title: "The Last Dynasty",
                description: `Lineage #${data.lineageId} becomes the sole surviving founding dynasty. All other founding lineages have become extinct.`
            };

        default:
            return {
                category: "Lineage milestone",
                title: "An evolutionary milestone",
                description: `${number(data.survivingLineages)} founding lineages remain alive.`
            };
    }
}

export function formatChronicleEvent(event) {
    return {
        ...describeEvent(event),
        day: (event.tick / CONFIG.world.ticksPerDay).toFixed(3)
    };
}