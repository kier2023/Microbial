import { SpecimenInspector } from "./SpecimenInspector.js";
import { drawChemicalOrganism, chemicalDisplaySize } from "../rendering/ChemicalRenderer.js";
import { COMPOUNDS, COMPOUND_IDS } from "../chemistry/Compounds.js";
import { CONFIG } from "../config.js";

const BIOLOGY_LABELS = [
    "Generation",
    "Lineage",
    "Parent",
    "Age",
    "Lifespan",
    "Structural biomass",
    "Usable energy",
    "Dissipated energy",
    "Dormant since tick"
];

const GENOME_LABELS = {
    speed: "Speed",
    size: "Size",
    metabolism: "Metabolism",
    perception: "Perception",
    lifespan: "Lifespan",
    bodyRatio: "Body ratio",
    eyeCount: "Eye count",
    spikeCount: "Spike count",
    tailLength: "Flagellum length",
    hue: "Hue"
};

function formatQuantity(value) {
    return Number.isFinite(value) ? String(Number(value.toPrecision(6))) : "-";
}

export function getChemicalSpecimenValues(organism, world) {
    const lifespan = organism.genome?.get("lifespan") ?? world.lifespan;

    return {
        "Generation": organism.generation,
        "Lineage": `#${organism.lineageId}`,
        "Parent": organism.parentId === null ? "Founder" : `#${organism.parentId}`,
        "Age": `${((world.tick - organism.birthTick) / CONFIG.world.ticksPerDay).toFixed(2)} days`,
        "Lifespan": `${(lifespan / CONFIG.world.ticksPerDay).toFixed(2)} days`,
        "Structural biomass": formatQuantity(
            organism.chemistry.structure.biomass
        ),
        "Usable energy": formatQuantity(
            organism.chemistry.energy.usable
        ),
        "Dissipated energy": formatQuantity(
            organism.chemistry.energy.dissipated
        ),
        "Dormant since tick": organism.dormantSince ?? "-"
    };
}

export class ChemicalSpecimenInspector extends SpecimenInspector {
    constructor() {
        super();

        this.biology.replaceChildren();
        this.genome.replaceChildren();
        this.biologyFields = this.createFields(
            this.biology,
            BIOLOGY_LABELS
        );

        this.genomeFields = this.createFields(
            this.genome,
            Object.values(GENOME_LABELS)
        );

        this.compoundFields = this.createFields(
            document.getElementById("specimen-chemistry"),
            COMPOUND_IDS.map(id => COMPOUNDS[id].name)
        );

        document.getElementById(
            "specimen-chemistry-disclosure"
        ).hidden = false;

        document.getElementById(
            "specimen-toxicology-heading"
        ).hidden = true;

        document.getElementById(
            "specimen-toxicology"
        ).style.display = "none";

    }

    writeFields(fields, values) {
        for (const [label, value] of Object.entries(values)) {
            const field = fields.get(label);
            const text = String(value);

            if (field.textContent !== text) {
                field.textContent = text;
            }
        }
    }

    updateStatus() {
        if (!this.organism) {
            return;
        }

        const state = this.organism.dormant ? "dormant" : "active";
        const text = this.organism.dormant ? "Dormant" : "Active";

        if (this.status.textContent !== text) {
            this.status.textContent = text;
        }

        this.status.dataset.alive = "true";
        this.line.dataset.alive = "true";
        this.status.dataset.state = state;
        this.line.dataset.state = state;
    }

    updateBiology(world) {
        if (!this.organism) {
            return;
        }

        this.previewTick = world.tick;

        this.writeFields(
            this.biologyFields,
            getChemicalSpecimenValues(this.organism, world)
        );

        const quantities = Object.fromEntries(
            COMPOUND_IDS.map(id => [
                COMPOUNDS[id].name,
                formatQuantity(this.organism.chemistry.reserves[id])
            ])
        );

        this.writeFields(this.compoundFields, quantities);
    }

    updateGenome() {
        if (!this.organism) {
            return;
        }

        const values = Object.fromEntries(
            Object.entries(GENOME_LABELS).map(([id, label]) => [
                label,
                formatQuantity(this.organism.genome?.get(id))
            ])
        );

        this.writeFields(this.genomeFields, values);
    }

    refresh(organism, world) {
        this.organism = organism;

        this.updateStatus();
        this.updateBiology(world);
    }

    renderPreview() {
        if (!this.organism) {
            return;
        }

        const organism = this.organism;
        const size = chemicalDisplaySize(organism.chemistry.structure.biomass);
        const tick = organism.dormant ? 0 : this.previewTick ?? 0;
        const tailLength = (organism.genome?.get("tailLength") ?? 1) * size;
        const width = this.canvas.width;
        const height = this.canvas.height;
        const state = [
            organism.id,
            size,
            organism.dormant,
            organism.genome,
            tick,
            width,
            height
        ];

        if (this.previewState && state.every((value, index) => value === this.previewState[index])) {
            return;
        }

        const scale = Math.min(width / (size * 5 + tailLength), height / (size * 5));

        this.ctx.clearRect(0, 0, width, height);
        this.ctx.save();
        this.ctx.translate(width / 2 + tailLength * scale / 2, height / 2);
        this.ctx.scale(scale, scale);

        drawChemicalOrganism(this.ctx, {
            ...organism,
            x: 0,
            y: 0,
            direction: 0
        }, tick);

        this.ctx.restore();

        this.previewState = state;
    }
}