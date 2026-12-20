import { drawOrganism } from "../rendering/Renderer.js";
import { CONFIG } from "../config.js";

export class SpecimenInspector {
    constructor() {
        this.organism = null;
        this.followState = null;
        this.previewState = null;
        this.biologyFinalised = false;
        this.overlay = document.getElementById("specimen-overlay");
        this.panel = document.getElementById("specimen-inspector");
        this.line = document.getElementById("specimen-line");

        this.name = document.getElementById("specimen-name");
        this.status = document.getElementById("specimen-status");
        this.closeButton = document.getElementById("specimen-close");
        this.ancestryButton = document.getElementById("specimen-ancestry");

        this.canvas = document.getElementById("specimen-canvas");
        this.ctx = this.canvas.getContext("2d");

        this.biology = document.getElementById("specimen-biology");
        this.genome = document.getElementById("specimen-genome");
        this.toxicity = document.getElementById("specimen-toxicity");
        this.exposure = document.getElementById("specimen-exposure");
        this.exposureLabel = document.getElementById("specimen-exposure-label");
        this.damageValue = document.getElementById("specimen-damage-value");
        this.damageProgress = document.getElementById("specimen-damage-progress");
        this.physiology = document.getElementById("specimen-physiology");

        this.biologyFields = this.createFields(this.biology, [
            "Generation",
            "Lineage",
            "Parent",
            "Age",
            "Lifespan",
            "Maturity",
            "Offspring",
            "Food consumed",
            "Distance travelled",
            "Energy",
            "Dormant ticks",
            "Lifetime dormant ticks",
            "Dormancy entries",
            "Reactivations"
        ]);

        this.genomeFields = this.createFields(this.genome, [
            "Speed",
            "Size",
            "Metabolism",
            "Perception",
            "Fertility",
            "Lifespan",
            "Toxicity",
            "Body ratio",
            "Eye count",
            "Spike count",
            "Tail length",
            "Hue"
        ]);
    }

    select(organism, environment) {
        this.organism = organism;
        this.followState = null;
        this.overlay.hidden = !organism;
        this.previewState = null;
        this.biologyFinalised = false;

        if (!organism) {
            return;
        }

        this.name.textContent = `Organism #${organism.id}`;

        this.updateStatus();
        this.updateBiology(environment);
        this.updateGenome();
    }

    updateStatus() {
        if (!this.organism) {
            return;
        }

        const alive = String(this.organism.alive);

        const state = this.organism.physiologicalState;

        const text = !this.organism.alive ? `Deceased - ${this.organism.deathCause}` : this.organism.dormant ? "Dormant" : "Active";

        if (this.status.textContent !== text) {
            this.status.textContent = text;
        }

        if (this.status.dataset.alive !== alive) {
            this.status.dataset.alive = alive;
        }

        if (this.line.dataset.alive !== alive) {
            this.line.dataset.alive = alive;
        }

        if (this.status.dataset.state !== state) {
            this.status.dataset.state = state;
        }

        if (this.line.dataset.state !== state) {
            this.line.dataset.state = state;
        }
    }

    renderPreview() {
        if (!this.organism) {
            return;
        }

        const organism = this.organism;
        const ctx = this.ctx;

        const width = this.canvas.width;
        const height = this.canvas.height;

        const previewTick = organism.dormant ? 0 : organism.age;

        const state = [
            organism,
            organism.genome,
            organism.physiologicalState,
            previewTick,
            organism.x,
            organism.y,
            organism.direction,
            width,
            height
        ];

        if (this.previewState && state.every((value, index) => value === this.previewState[index])) {
            return;
        }

        const scale = 7;
        const tailLength = organism.genome.get("tailLength") * organism.size;

        ctx.clearRect(0, 0, width, height);

        ctx.save();

        ctx.translate(
            width / 2 + tailLength * scale / 2,
            height / 2
        );

        ctx.scale(scale, scale);
        ctx.rotate(-organism.direction);
        ctx.translate(-organism.x, -organism.y);

        drawOrganism(ctx, organism, previewTick, !organism.alive);

        ctx.restore();

        this.previewState = state;
    }

    follow(worldCanvas) {
        if (!this.organism) {
            return;
        }

        this.updateStatus();

        const bounds = worldCanvas.getBoundingClientRect();
        const overlayBounds = this.overlay.getBoundingClientRect();

        const scaleX = bounds.width / worldCanvas.width;
        const scaleY = bounds.height / worldCanvas.height;

        const x = bounds.left - overlayBounds.left + this.organism.x * scaleX;
        const y = bounds.top - overlayBounds.top + this.organism.y * scaleY;

        const width = this.panel.offsetWidth;
        const height = this.panel.offsetHeight;

        const state = [
            x,
            y,
            width,
            height,
            overlayBounds.width,
            overlayBounds.height
        ];

        if (this.followState && state.every((value, index) => value === this.followState[index])) {
            return;
        }

        const gap = 48;
        const padding = 12;

        let left;
        let top;

        if (x + gap + width <= overlayBounds.width - padding) {
            left = x + gap;
            top = y - height / 2;
        } else if (x - gap - width >= padding) {
            left = x - gap - width;
            top = y - height / 2;
        } else {
            left = x - width / 2;

            top = y + gap + height <= overlayBounds.height - padding ? y + gap : y - gap - height;
        }

        left = Math.max(
            padding,
            Math.min(overlayBounds.width - width - padding, left)
        );

        top = Math.max(
            padding,
            Math.min(overlayBounds.height - height - padding, top)
        );

        this.panel.style.left = `${left}px`;
        this.panel.style.top = `${top}px`;

        const anchorX = Math.max(left, Math.min(x, left + width));
        const anchorY = Math.max(top, Math.min(y, top + height));

        const dx = anchorX - x;
        const dy = anchorY - y;

        this.line.style.left = `${x}px`;
        this.line.style.top = `${y}px`;
        this.line.style.width = `${Math.hypot(dx, dy)}px`;
        this.line.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;

        this.followState = state;
    }

    createFields(container, labels) {
        const fields = new Map();

        for (const label of labels) {
            const field = document.createElement("div");
            field.className = "specimen-stat";

            const name = document.createElement("span");
            name.textContent = label;

            const value = document.createElement("strong");
            value.textContent = "-";

            field.append(name, value);
            container.appendChild(field);

            fields.set(label, value);
        }

        return fields;
    }

    updateBiology(environment) {
        if (!this.organism || this.biologyFinalised) {
            return;
        }

        const organism = this.organism;
        const ticksPerDay = CONFIG.world.ticksPerDay;

        const values = {
            "Generation": organism.generation,
            "Lineage": `#${organism.lineageId}`,
            "Parent": organism.parentId === null
                ? "Founder"
                : `#${organism.parentId}`,
            "Age": `${(organism.age / ticksPerDay).toFixed(2)} days`,
            "Lifespan": `${(organism.lifespan / ticksPerDay).toFixed(2)} days`,
            "Maturity": organism.mature ? "Mature" : "Immature",
            "Offspring": organism.offspringCount,
            "Food consumed": organism.foodConsumed,
            "Distance travelled": organism.distanceTravelled.toFixed(1),
            "Energy": `${organism.energy.toFixed(1)} / ${organism.maximumEnergy.toFixed(1)}`,
            "Dormant ticks": organism.dormancyTicks,
            "Lifetime dormant ticks": organism.totalDormancyTicks,
            "Dormancy entries": organism.dormancyEntries,
            "Reactivations": organism.reactivations
        };

        for (const [label, value] of Object.entries(values)) {
            const field = this.biologyFields.get(label);
            const text = String(value);

            if (field.textContent !== text) {
                field.textContent = text;
            }
        }

        this.updateToxicology(environment);
        this.biologyFinalised = !organism.alive;
    }

    updateToxicology(environment) {
        const organism = this.organism;

        const exposure = organism.alive ? environment.getToxinsAt(organism.x, organism.y) : organism.lastToxinExposure;

        const damageRatio = organism.cellularDamage / CONFIG.toxicology.maximumDamage;

        let physiology;

        if (!organism.alive) {
            physiology = "Deceased";
        } else if (exposure > CONFIG.toxicology.exposureThreshold) {
            physiology = "Harmful exposure";
        } else if (damageRatio > 0) {
            physiology = "Recovering";
        } else {
            physiology = "No cellular damage";
        }

        const severity = damageRatio >= 0.75 ? "severe" : damageRatio >= 0.25 ? "moderate" : "low";

        const values = [
            [this.toxicity, organism.toxicity.toFixed(4)],
            [this.exposureLabel, organism.alive ? "Local toxin exposure" : "Last sampled exposure"],
            [this.exposure, exposure === null ? "Not sampled" : exposure.toFixed(6)],
            [this.damageValue, `${(damageRatio * 100).toFixed(2)}%`],
            [this.physiology, physiology]
        ];

        for (const [element, value] of values) {
            if (element.textContent !== value) {
                element.textContent = value;
            }
        }

        if (this.damageProgress.value !== damageRatio) {
            this.damageProgress.value = damageRatio;
        }

        if (this.damageProgress.dataset.severity !== severity) {
            this.damageProgress.dataset.severity = severity;
        }
    }

    updateGenome() {
        if (!this.organism) {
            return;
        }

        const genome = this.organism.genome;

        const values = {
            "Speed": genome.get("speed").toFixed(3),
            "Size": genome.get("size").toFixed(3),
            "Metabolism": genome.get("metabolism").toFixed(3),
            "Perception": genome.get("perception").toFixed(2),
            "Fertility": genome.get("fertility").toFixed(3),
            "Lifespan": `${Math.round(genome.get("lifespan"))} ticks`,
            "Toxicity": genome.get("toxicity").toFixed(4),
            "Body ratio": genome.get("bodyRatio").toFixed(3),
            "Eye count": genome.get("eyeCount"),
            "Spike count": genome.get("spikeCount"),
            "Tail length": genome.get("tailLength").toFixed(3),
            "Hue": `${genome.get("hue").toFixed(1)}°`,
        };

        for (const [label, value] of Object.entries(values)) {
            this.genomeFields.get(label).textContent = String(value);
        }
    }
}