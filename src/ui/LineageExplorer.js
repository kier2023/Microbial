import { CONFIG } from "../config.js";

const LINEAGE_FILTERS = Object.freeze({
    all: () => true,
    surviving: lineage => !lineage.extinct,
    extinct: lineage => lineage.extinct
});

const LINEAGE_SORTS = Object.freeze([
    "living",
    "totalBorn",
    "highestGeneration",
    "totalMutations",
    "lineageId"
]);

export class LineageExplorer {
    constructor(ancestry) {
        this.ancestry = ancestry;
        this.archiveReturn = null;
        this.genealogy = null;
        this.birthCount = -1;
        this.deathCount = -1;
        this.lineages = [];
        this.filter = "all";
        this.sort = "living";
        this.expandedLineages = new Set();
        this.lineageCards = new Map();

        this.summary = {
            total: document.getElementById("lineages-total"),
            surviving: document.getElementById("lineages-surviving"),
            extinct: document.getElementById("lineages-extinct"),
            generation: document.getElementById("lineages-generation")
        };

        this.list = document.getElementById("lineage-list");
        this.resultCount = document.getElementById("lineage-result-count");

        this.filterButtons = document.querySelectorAll(
            "#lineage-filters [data-lineage-filter]"
        );

        this.sortSelect = document.getElementById("lineage-sort");

        for (const button of this.filterButtons) {
            button.disabled = false;

            button.addEventListener("click", () => {
                this.setFilter(button.dataset.lineageFilter);
            });
        }

        this.sortSelect.disabled = false;

        this.sortSelect.addEventListener("change", () => {
            this.setSort(this.sortSelect.value);
        });

        this.updateControls();

        this.ancestry.dialog.addEventListener("close", () => {
            this.restoreArchiveFocus();
        });
    }

    setFilter(filter) {
        if (!Object.hasOwn(LINEAGE_FILTERS, filter) || filter === this.filter) {
            return;
        }

        this.filter = filter;

        this.updateControls();
        this.renderList();
    }

    setSort(sort) {
        if (!LINEAGE_SORTS.includes(sort) || sort === this.sort) {
            return;
        }

        this.sort = sort;

        this.updateControls();
        this.renderList();
    }

    updateControls() {
        for (const button of this.filterButtons) {
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.lineageFilter === this.filter)
            );
        }

        this.sortSelect.value = this.sort;
    }

    getVisibleLineages() {
        return this.lineages.filter(LINEAGE_FILTERS[this.filter]).sort((a, b) => {
            if (this.sort === "lineageId") {
                return a.lineageId - b.lineageId;
            }

            return b[this.sort] - a[this.sort] || a.lineageId - b.lineageId;
        });
    }

    update(world) {
        if (this.genealogy === world.genealogy && this.birthCount === world.totalBirths && this.deathCount === world.totalDeaths) {
            return;
        }

        if (this.genealogy !== world.genealogy) {
            this.expandedLineages.clear();
            this.lineageCards.clear();
        }

        this.genealogy = world.genealogy;
        this.birthCount = world.totalBirths;
        this.deathCount = world.totalDeaths;

        this.lineages = this.genealogy.getAllLineageStats();

        this.renderSummary();
        this.renderList();
    }

    renderSummary() {
        let surviving = 0;
        let highestGeneration = 0;

        for (const lineage of this.lineages) {
            if (!lineage.extinct) {
                surviving++;
            }

            highestGeneration = Math.max(
                highestGeneration,
                lineage.highestGeneration
            );
        }

        const values = {
            total: this.lineages.length,
            surviving,
            extinct: this.lineages.length - surviving,
            generation: highestGeneration
        };

        for (const [key, value] of Object.entries(values)) {
            const text = value.toLocaleString("en-GB");
            const element = this.summary[key];

            if (element.textContent !== text) {
                element.textContent = text;
            }
        }
    }

    renderList() {
        const lineages = this.getVisibleLineages();

        const focusedElement = this.list.contains(document.activeElement) ? document.activeElement : null;
        const focusedLineage = focusedElement?.dataset.lineageProfile;
        const focusedFounder = focusedElement?.dataset.lineageFounder;

        const resultText = `${lineages.length} of ${this.lineages.length} lineages`;

        if (this.resultCount.textContent !== resultText) {
            this.resultCount.textContent = resultText;
        }

        const nextCards = new Map();
        const desiredNodes = [];

        if (lineages.length === 0) {
            const messages = {
                all: "No founding lineages have been recorded.",
                surviving: "No founding lineages remain alive.",
                extinct: "No founding lineages have become extinct."
            };

            const existing = this.list.firstElementChild;

            const message = existing?.classList.contains("lineage-empty") ? existing : document.createElement("p");

            if (message.className !== "lineage-empty") {
                message.className = "lineage-empty";
            }

            if (message.textContent !== messages[this.filter]) {
                message.textContent = messages[this.filter];
            }

            desiredNodes.push(message);
        }

        for (const lineage of lineages) {
            const existing = this.lineageCards.get(
                lineage.lineageId
            );

            const entry = existing?.summary === lineage ? existing : {
                summary: lineage,
                card: this.createLineageCard(lineage)
            };

            nextCards.set(lineage.lineageId, entry);
            desiredNodes.push(entry.card);
        }

        const desiredSet = new Set(desiredNodes);

        for (const node of [...this.list.childNodes]) {
            if (!desiredSet.has(node)) {
                node.remove();
            }
        }

        for (let i = 0; i < desiredNodes.length; i++) {
            const desired = desiredNodes[i];
            const current = this.list.children[i] ?? null;

            if (current !== desired) {
                this.list.insertBefore(desired, current);
            }
        }

        this.lineageCards = nextCards;

        if (focusedElement && document.activeElement === focusedElement && this.list.contains(focusedElement)) {
            return;
        }

        if (focusedLineage || focusedFounder) {
            const selector = focusedFounder ? `[data-lineage-founder="${focusedFounder}"]` : `[data-lineage-profile="${focusedLineage}"]`;

            const replacement = this.list.querySelector(selector);

            if (replacement && !replacement.closest("[hidden]")) {
                replacement.focus({ preventScroll: true });
            } else {
                const activeFilter = [...this.filterButtons].find(
                    button => button.dataset.lineageFilter === this.filter
                );

                activeFilter?.focus({ preventScroll: true });
            }
        }
    }

    openFounder(lineageId) {
        if (!this.genealogy || !this.genealogy.get(lineageId) || this.ancestry.isOpen) {
            return;
        }

        this.ancestry.open(this.genealogy, lineageId);

        if (this.ancestry.isOpen) {
            this.archiveReturn = {
                genealogy: this.genealogy,
                lineageId
            };
        }
    }

    restoreArchiveFocus() {
        if (this.ancestry.isOpen) {
            return;
        }

        const target = this.archiveReturn;

        this.archiveReturn = null;

        if (!target || target.genealogy !== this.genealogy) {
            return;
        }

        const button = this.list.querySelector(
            `[data-lineage-founder="${target.lineageId}"]`
        );

        if (button && !button.closest("[hidden]")) {
            button.focus({ preventScroll: true });
            return;
        }

        const activeFilter = [...this.filterButtons].find(
            button => button.dataset.lineageFilter === this.filter
        );

        activeFilter?.focus({ preventScroll: true });
    }

    createFounderButton(lineage) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "lineage-founder-button";
        button.dataset.lineageFounder = String(lineage.lineageId);

        button.textContent = "Explore founder";

        button.setAttribute(
            "aria-label",
            `Explore founder #${lineage.lineageId}`
        );

        button.addEventListener("click", () => {
            this.openFounder(lineage.lineageId);
        });

        return button;
    }

    createLineageProfile(lineage) {
        const profile = document.createElement("div");

        profile.className = "lineage-profile";
        profile.id = `lineage-profile-${lineage.lineageId}`;

        const statistics = document.createElement("dl");

        statistics.className = "lineage-profile-statistics";

        const extinctionDay = lineage.extinctionTick === null ? "Not extinct" : (
            lineage.extinctionTick
            / CONFIG.world.ticksPerDay
        ).toFixed(3);

        const values = {
            "Founder status": lineage.founderAlive ? "Alive" : "Deceased",
            "Founder's direct offspring": lineage.directOffspring,
            "Total descendants": lineage.totalDescendants,
            "Living descendants": lineage.livingDescendants,
            "Deceased descendants": lineage.totalDescendants - lineage.livingDescendants,
            "Extinction day": extinctionDay
        };

        for (const [label, value] of Object.entries(values)) {
            const field = document.createElement("div");

            const name = document.createElement("dt");
            name.textContent = label;

            const detail = document.createElement("dd");

            detail.textContent = typeof value === "number" ? value.toLocaleString("en-GB") : value;

            field.append(name, detail);

            statistics.appendChild(field);
        }

        profile.append(
            statistics,
            this.createFounderButton(lineage)
        );

        return profile;
    }

    createExpansionButton(lineage, profile) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "lineage-expand-button";
        button.dataset.lineageProfile = String(lineage.lineageId);

        button.setAttribute(
            "aria-controls",
            profile.id
        );

        const updateExpansion = () => {
            const expanded = this.expandedLineages.has(
                lineage.lineageId
            );

            button.setAttribute(
                "aria-expanded",
                String(expanded)
            );

            button.textContent = expanded ? "Hide lineage profile" : "View lineage profile";

            profile.hidden = !expanded;
        };

        button.addEventListener("click", () => {
            if (this.expandedLineages.has(lineage.lineageId)) {
                this.expandedLineages.delete(lineage.lineageId);
            } else {
                this.expandedLineages.add(lineage.lineageId);
            }

            updateExpansion();
        });

        updateExpansion();

        return button;
    }

    createLineageCard(lineage) {
        const card = document.createElement("article");

        card.className = "lineage-card";
        card.dataset.lineageId = String(lineage.lineageId);
        card.dataset.extinct = String(lineage.extinct);

        const header = document.createElement("header");

        header.className = "lineage-card-header";

        const title = document.createElement("h4");

        title.textContent = `Lineage #${lineage.lineageId}`;

        const status = document.createElement("span");

        status.className = "lineage-status";
        status.textContent = lineage.extinct ? "Extinct" : "Surviving";

        header.append(title, status);

        const statistics = document.createElement("dl");

        statistics.className = "lineage-statistics";

        const values = {
            "Total born": lineage.totalBorn,
            "Living": lineage.living,
            "Deceased": lineage.deceased,
            "Highest generation": lineage.highestGeneration,
            "Mutations": lineage.totalMutations
        };

        for (const [label, value] of Object.entries(values)) {
            const field = document.createElement("div");

            const name = document.createElement("dt");
            name.textContent = label;

            const detail = document.createElement("dd");
            detail.textContent = value.toLocaleString("en-GB");

            field.append(name, detail);
            statistics.appendChild(field);
        }

        const profile = this.createLineageProfile(lineage);

        const expansionButton = this.createExpansionButton(
            lineage,
            profile
        );

        card.append(
            header,
            statistics,
            expansionButton,
            profile
        );

        return card;
    }
}