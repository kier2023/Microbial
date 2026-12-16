import { CONFIG } from "../config.js";

const GENETIC_LABELS = Object.freeze({
    speed: "Speed",
    size: "Size",
    metabolism: "Metabolism",
    perception: "Perception",
    fertility: "Fertility",
    lifespan: "Lifespan",
    bodyRatio: "Body ratio",
    eyeCount: "Eye count",
    spikeCount: "Spike count",
    tailLength: "Tail length",
    hue: "Hue",
    toxicity: "Toxicity",
});

const RELATIONSHIPS = Object.freeze({
    ancestors: {
        title: "Direct ancestral chain",
        description: "From the founding ancestor to the immediate parent.",
        empty: "Founding organism — no biological ancestors.",
        query: (genealogy, id) => genealogy.getAncestors(id).reverse()
    },

    children: {
        title: "Direct offspring",
        description: "Organisms produced directly by this specimen.",
        empty: "This organism has no recorded offspring.",
        query: (genealogy, id) => genealogy.getChildren(id)
    },

    siblings: {
        title: "Biological siblings",
        description: "Other organisms sharing the same biological parent.",
        empty: "This organism has no recorded siblings.",
        query: (genealogy, id) => genealogy.getSiblings(id)
    },

    descendants: {
        title: "All descendants",
        description: "Every descendant across subsequent generations.",
        empty: "This organism has no recorded descendants.",
        query: (genealogy, id) => genealogy.getDescendants(id)
    }
});

export class AncestryExplorer {
    constructor() {
        this.genealogy = null;
        this.specimenId = null;
        this.originalId = null;
        this.navigationHistory = [];
        this.previousRecords = [];
        this.previousRelationship = null;
        this.archiveState = null;
        this.relationship = "ancestors";

        this.dialog = document.getElementById("ancestry-explorer");
        this.specimen = document.getElementById("ancestry-specimen");
        this.status = document.getElementById("ancestry-status");
        this.chain = document.getElementById("ancestry-chain");
        this.profile = document.getElementById("ancestry-profile");

        this.genome = document.getElementById("ancestry-genome");

        this.mutationCount = document.getElementById(
            "ancestry-mutation-count"
        );

        this.mutationList = document.getElementById(
            "ancestry-mutation-list"
        );

        this.relationshipOptions = document.getElementById(
            "ancestry-relationship-options"
        );

        this.relationshipButtons = this.relationshipOptions.querySelectorAll(
            "[data-relationship]"
        );

        this.relationshipTitle = document.getElementById(
            "ancestry-relationship-title"
        );

        this.relationshipDescription = document.getElementById(
            "ancestry-relationship-description"
        );

        this.relationshipCount = document.getElementById(
            "ancestry-relationship-count"
        );

        for (const button of this.relationshipButtons) {
            button.addEventListener("click", () => {
                this.selectRelationship(button.dataset.relationship);
            });
        }

        this.backButton = document.getElementById("ancestry-back");
        this.originalButton = document.getElementById("ancestry-original");

        this.backButton.addEventListener("click", () => {
            this.goBack();
        });

        this.originalButton.addEventListener("click", () => {
            this.goToOriginal();
        });

        this.chain.addEventListener("click", event => {
            const button = event.target.closest("[data-organism-id]");

            if (button) {
                this.navigate(Number(button.dataset.organismId));
            }
        });

        this.dialog.addEventListener("close", () => {
            if (!this.isOpen) {
                this.reset();
            }
        });
    }

    get isOpen() {
        return this.dialog.open;
    }

    open(genealogy, specimenId) {
        if (this.isOpen || !genealogy.get(specimenId)) {
            return;
        }

        this.reset();

        this.genealogy = genealogy;
        this.specimenId = specimenId;
        this.originalId = specimenId;

        this.updateRelationshipControls();

        this.dialog.showModal();

        this.update();
    }

    close() {
        if (this.isOpen) {
            this.dialog.close();
        }

        this.reset();
    }

    reset() {
        this.genealogy = null;
        this.specimenId = null;
        this.originalId = null;
        this.navigationHistory = [];
        this.previousRecords = [];
        this.previousRelationship = null;
        this.archiveState = null;
        this.relationship = "ancestors";
    }

    selectRelationship(relationship) {
        if (!this.isOpen || !Object.hasOwn(RELATIONSHIPS, relationship) || relationship === this.relationship) {
            return;
        }

        this.relationship = relationship;

        this.updateRelationshipControls();
        this.update();
    }

    updateRelationshipControls() {
        const relationship = RELATIONSHIPS[this.relationship];

        for (const button of this.relationshipButtons) {
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.relationship === this.relationship)
            );
        }

        this.relationshipTitle.textContent = relationship.title;
        this.relationshipDescription.textContent = relationship.description;
    }

    navigate(id) {
        if (!this.isOpen || !this.genealogy?.get(id) || id === this.specimenId) {
            return;
        }

        this.navigationHistory.push(this.specimenId);
        this.specimenId = id;

        this.update();
        this.specimen.focus();
    }

    goBack() {
        if (!this.isOpen || this.navigationHistory.length === 0) {
            return;
        }

        this.specimenId = this.navigationHistory.pop();

        this.update();
        this.specimen.focus();
    }

    goToOriginal() {
        if (!this.isOpen || this.originalId === null) {
            return;
        }

        this.specimenId = this.originalId;
        this.navigationHistory = [];

        this.update();
        this.specimen.focus();
    }

    update(world = null) {
        if (!this.isOpen || !this.genealogy) {
            return;
        }

        const state = world?.genealogy === this.genealogy ? [
            world,
            world.totalBirths,
            world.totalDeaths,
            this.specimenId,
            this.relationship
        ] : null;

        if (state && this.archiveState && state.every((value, index) => value === this.archiveState[index])) {
            return;
        }

        const record = this.genealogy.get(this.specimenId);

        if (!record) {
            this.close();
            return;
        }

        const backDisabled = this.navigationHistory.length === 0;
        const originalDisabled = this.specimenId === this.originalId;

        if (this.backButton.disabled !== backDisabled) {
            this.backButton.disabled = backDisabled;
        }

        if (this.originalButton.disabled !== originalDisabled) {
            this.originalButton.disabled = originalDisabled;
        }

        const relationship = RELATIONSHIPS[this.relationship];

        const relatives = relationship.query(
            this.genealogy,
            record.id
        );

        const previousRecord = this.previousRecords[0];
        const specimenChanged = previousRecord !== record;
        const geneticsChanged = previousRecord?.genome !== record.genome || previousRecord?.mutations !== record.mutations;

        const relationshipsChanged = this.previousRelationship !== this.relationship || relatives.length !== this.previousRecords.length - 1 || relatives.some(
            (relative, index) => relative !== this.previousRecords[index + 1]
        );

        if (specimenChanged) {
            this.specimen.textContent = `Organism #${record.id}`;
            this.status.textContent = record.alive ? "Alive" : `Deceased — ${record.deathCause}`;
            this.status.dataset.alive = String(record.alive);
            this.renderProfile(record);
        }

        if (geneticsChanged) {
            this.renderGenome(record);
            this.renderMutations(record);
        }

        if (relationshipsChanged) {
            const countText = `${relatives.length} ${relatives.length === 1 ? "record" : "records"}`;

            if (this.relationshipCount.textContent !== countText) {
                this.relationshipCount.textContent = countText;
            }

            this.renderRelationships(relatives);
        }

        this.previousRecords = [record, ...relatives];
        this.previousRelationship = this.relationship;
        this.archiveState = state;
    }

    formatDay(tick) {
        return (tick / CONFIG.world.ticksPerDay).toFixed(3);
    }

    formatGeneticValue(trait, value, exact = false) {
        const formatted = exact ? String(value) : Number(value.toPrecision(8)).toString();

        if (trait === "hue") {
            return `${formatted}°`;
        }

        if (trait === "lifespan") {
            return `${formatted} ticks`;
        }

        return formatted;
    }

    renderGenome(record) {
        const fragment = document.createDocumentFragment();

        for (const [trait, value] of Object.entries(record.genome)) {
            const field = document.createElement("div");

            const name = document.createElement("dt");

            name.textContent = GENETIC_LABELS[trait] ?? trait;

            const detail = document.createElement("dd");

            detail.textContent = this.formatGeneticValue(
                trait,
                value
            );

            detail.title = this.formatGeneticValue(
                trait,
                value,
                true
            );

            field.append(name, detail);

            fragment.appendChild(field);
        }

        this.genome.replaceChildren(fragment);
    }

    renderMutations(record) {
        const mutations = record.mutations;
        const fragment = document.createDocumentFragment();

        this.mutationCount.textContent = `${mutations.length} recorded ${mutations.length === 1 ? "mutation" : "mutations"}`;

        if (mutations.length === 0) {
            const message = document.createElement("p");

            message.className = "ancestry-empty";

            message.textContent = record.parentId === null ? "Founding organism — no inherited birth mutations." : "No genetic mutations occurred during this organism's creation.";

            fragment.appendChild(message);
        }

        for (const mutation of mutations) {
            const item = document.createElement("article");

            item.className = "ancestry-mutation";

            const name = document.createElement("h4");

            name.textContent = GENETIC_LABELS[mutation.trait] ?? mutation.trait;

            const values = document.createElement("dl");

            values.className = "ancestry-mutation-values";

            const entries = [
                ["Previous value", mutation.previous],
                ["Inherited value", mutation.current]
            ];

            for (const [label, value] of entries) {
                const field = document.createElement("div");

                const term = document.createElement("dt");
                term.textContent = label;

                const detail = document.createElement("dd");

                detail.textContent = this.formatGeneticValue(
                    mutation.trait,
                    value,
                    true
                );

                field.append(term, detail);

                values.appendChild(field);
            }

            item.append(name, values);

            fragment.appendChild(item);
        }

        this.mutationList.replaceChildren(fragment);
    }

    renderProfile(record) {
        const values = {
            "Generation": record.generation,
            "Founding lineage": `#${record.lineageId}`,
            "Parent": record.parentId === null
                ? "Founder"
                : `#${record.parentId}`,
            "Birth day": this.formatDay(record.birthTick),
            "Death day": record.deathTick === null
                ? "-"
                : this.formatDay(record.deathTick),
            "Age at death": record.ageAtDeath === null
                ? "-"
                : `${this.formatDay(record.ageAtDeath)} days`
        };

        const fragment = document.createDocumentFragment();

        for (const [label, value] of Object.entries(values)) {
            const field = document.createElement("div");

            const name = document.createElement("dt");
            name.textContent = label;

            const detail = document.createElement("dd");
            detail.textContent = String(value);

            field.append(name, detail);

            fragment.appendChild(field);
        }

        this.profile.replaceChildren(fragment);
    }

    renderRelationships(relatives) {
        const focusedId = this.chain.contains(document.activeElement) ? document.activeElement.dataset.organismId : null;

        const fragment = document.createDocumentFragment();

        if (relatives.length === 0) {
            const item = document.createElement("li");

            item.className = "ancestry-empty";
            item.textContent = RELATIONSHIPS[this.relationship].empty;

            fragment.appendChild(item);
        }

        for (const relative of relatives) {
            const item = document.createElement("li");

            item.className = "ancestry-record";
            item.dataset.alive = String(relative.alive);

            const button = document.createElement("button");

            button.type = "button";
            button.className = "ancestry-record-button";
            button.dataset.organismId = String(relative.id);

            const name = document.createElement("strong");

            name.textContent = `Organism #${relative.id}`;

            const details = document.createElement("span");

            details.textContent = [
                `Generation ${relative.generation}`,
                relative.alive
                    ? "Alive"
                    : `Deceased — ${relative.deathCause}`
            ].join(" · ");

            button.append(name, details);

            item.appendChild(button);

            fragment.appendChild(item);
        }

        this.chain.replaceChildren(fragment);

        if (focusedId) {
            const replacement = this.chain.querySelector(
                `[data-organism-id="${focusedId}"]`
            );

            replacement?.focus({ preventScroll: true });
        }
    }
}