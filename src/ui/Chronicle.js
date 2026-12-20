import { CONFIG } from "../config.js";
import { formatChronicleEvent } from "./ChronicleFormatter.js";

const CHRONICLE_FILTERS = Object.freeze({
    highlights: event => event.type !== "lineage-extinction" || event.data.firstExtinction,

    all: () => true,

    biological: event => [
        "genesis",
        "first-reproduction",
        "first-mutation",
        "first-dormancy",
        "first-reactivation",
        "first-death",
        "complete-extinction"
    ].includes(event.type),

    lineages: event => [
        "lineage-extinction",
        "lineage-milestone"
    ].includes(event.type),

    milestones: event => [
        "lineage-milestone",
        "generation-milestone",
        "day-milestone",
        "population-record",
        "complete-extinction"
    ].includes(event.type)
});

export class Chronicle {
    constructor() {
        this.chronicle = null;
        this.eventCount = -1;
        this.events = [];
        this.eventCards = new Map();

        this.filter = "highlights";
        this.sort = "newest";

        this.summary = {
            total: document.getElementById("chronicle-total"),
            extinctions: document.getElementById("chronicle-extinctions"),
            generations: document.getElementById("chronicle-generations"),
            latestDay: document.getElementById("chronicle-latest-day")
        };

        this.timeline = document.getElementById("chronicle-timeline");

        this.resultCount = document.getElementById(
            "chronicle-result-count"
        );

        this.filterButtons = document.querySelectorAll(
            "#chronicle-filters [data-chronicle-filter]"
        );

        this.sortSelect = document.getElementById("chronicle-sort");

        for (const button of this.filterButtons) {
            button.disabled = false;

            button.addEventListener("click", () => {
                this.setFilter(button.dataset.chronicleFilter);
            });
        }

        this.sortSelect.disabled = false;

        this.sortSelect.addEventListener("change", () => {
            this.setSort(this.sortSelect.value);
        });

        this.updateControls();
    }

    update(chronicle) {
        if (this.chronicle === chronicle && this.eventCount === chronicle.length) {
            return;
        }

        if (this.chronicle !== chronicle) {
            this.eventCards.clear();
        }

        this.chronicle = chronicle;
        this.eventCount = chronicle.length;
        this.events = chronicle.getAll();

        this.renderSummary();
        this.renderTimeline();
    }

    setFilter(filter) {
        if (!Object.hasOwn(CHRONICLE_FILTERS, filter) || filter === this.filter) {
            return;
        }

        this.filter = filter;

        this.updateControls();
        this.renderTimeline();
    }

    setSort(sort) {
        if (!["newest", "oldest"].includes(sort) || sort === this.sort) {
            return;
        }

        this.sort = sort;

        this.updateControls();
        this.renderTimeline();
    }

    updateControls() {
        for (const button of this.filterButtons) {
            const pressed = String(
                button.dataset.chronicleFilter === this.filter
            );

            if (button.getAttribute("aria-pressed") !== pressed) {
                button.setAttribute("aria-pressed", pressed);
            }
        }

        if (this.sortSelect.value !== this.sort) {
            this.sortSelect.value = this.sort;
        }
    }

    renderSummary() {
        const extinctions = this.events.filter(
            event => event.type === "lineage-extinction"
        ).length;

        const generations = this.events.filter(
            event => event.type === "generation-milestone"
        ).length;

        const latest = this.events.at(-1);

        const values = {
            total: this.events.length.toLocaleString("en-GB"),
            extinctions: extinctions.toLocaleString("en-GB"),
            generations: generations.toLocaleString("en-GB"),
            latestDay: latest ? (latest.tick / CONFIG.world.ticksPerDay).toFixed(3) : "-"
        };

        for (const [key, value] of Object.entries(values)) {
            const element = this.summary[key];

            if (element.textContent !== value) {
                element.textContent = value;
            }
        }
    }

    getVisibleEvents() {
        const events = this.events.filter(
            CHRONICLE_FILTERS[this.filter]
        );

        return this.sort === "newest" ? events.reverse() : events;
    }

    renderTimeline() {
        const events = this.getVisibleEvents();

        const resultText = `${events.length} of ${this.events.length} events`;

        if (this.resultCount.textContent !== resultText) {
            this.resultCount.textContent = resultText;
        }

        const nextCards = new Map();
        const desiredNodes = [];

        if (events.length === 0) {
            const existing = this.timeline.firstElementChild;

            const message = existing?.classList.contains("chronicle-empty") ? existing : document.createElement("p");

            const text = "No historical events match the selected filter.";

            if (message.className !== "chronicle-empty") {
                message.className = "chronicle-empty";
            }

            if (message.textContent !== text) {
                message.textContent = text;
            }

            desiredNodes.push(message);
        }

        for (const event of events) {
            const existing = this.eventCards.get(event.id);

            const entry = existing?.event === event ? existing : {
                event,
                card: this.createEventCard(event)
            };

            nextCards.set(event.id, entry);
            desiredNodes.push(entry.card);
        }

        const desiredSet = new Set(desiredNodes);

        for (const node of [...this.timeline.childNodes]) {
            if (!desiredSet.has(node)) {
                node.remove();
            }
        }

        for (let i = 0; i < desiredNodes.length; i++) {
            const desired = desiredNodes[i];
            const current = this.timeline.children[i] ?? null;

            if (current !== desired) {
                this.timeline.insertBefore(desired, current);
            }
        }

        this.eventCards = nextCards;
    }

    createEventCard(event) {
        const formatted = formatChronicleEvent(event);

        const card = document.createElement("article");

        card.className = "chronicle-event";
        card.dataset.eventId = String(event.id);
        card.dataset.eventKey = event.key;
        card.dataset.eventType = event.type;
        card.dataset.eventTick = String(event.tick);

        const marker = document.createElement("span");

        marker.className = "chronicle-event-marker";
        marker.setAttribute("aria-hidden", "true");

        const content = document.createElement("div");

        content.className = "chronicle-event-content";

        const metadata = document.createElement("div");

        metadata.className = "chronicle-event-metadata";

        const day = document.createElement("span");

        day.className = "chronicle-event-day";
        day.textContent = `Day ${formatted.day}`;

        const category = document.createElement("span");

        category.className = "chronicle-event-category";
        category.textContent = formatted.category;

        metadata.append(day, category);

        const title = document.createElement("h4");

        title.className = "chronicle-event-title";
        title.textContent = formatted.title;

        const description = document.createElement("p");

        description.className = "chronicle-event-description";
        description.textContent = formatted.description;

        const tick = document.createElement("span");

        tick.className = "chronicle-event-tick";
        tick.textContent = `Tick ${event.tick.toLocaleString("en-GB")}`;

        content.append(
            metadata,
            title,
            description,
            tick
        );

        card.append(marker, content);

        return card;
    }
}