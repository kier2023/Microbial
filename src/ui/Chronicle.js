import { CONFIG } from "../config.js";
import { formatChronicleEvent } from "./ChronicleFormatter.js";

const CHRONICLE_FILTERS = Object.freeze({
    highlights: event => event.type !== "lineage-extinction" || event.data.firstExtinction,

    all: () => true,

    biological: event => [
        "genesis",
        "first-reproduction",
        "first-mutation",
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
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.chronicleFilter === this.filter)
            );
        }

        this.sortSelect.value = this.sort;
    }

    renderSummary() {
        const extinctions = this.events.filter(
            event => event.type === "lineage-extinction"
        ).length;

        const generations = this.events.filter(
            event => event.type === "generation-milestone"
        ).length;

        const latest = this.events.at(-1);

        this.summary.total.textContent = this.events.length.toLocaleString("en-GB");

        this.summary.extinctions.textContent = extinctions.toLocaleString("en-GB");

        this.summary.generations.textContent = generations.toLocaleString("en-GB");

        this.summary.latestDay.textContent = latest ? (latest.tick / CONFIG.world.ticksPerDay).toFixed(3) : "-";
    }

    getVisibleEvents() {
        const events = this.events.filter(
            CHRONICLE_FILTERS[this.filter]
        );

        return this.sort === "newest" ? events.reverse() : events;
    }

    renderTimeline() {
        const events = this.getVisibleEvents();

        this.resultCount.textContent = `${events.length} of ${this.events.length} events`;

        const fragment = document.createDocumentFragment();

        if (events.length === 0) {
            const message = document.createElement("p");

            message.className = "chronicle-empty";
            message.textContent = "No historical events match the selected filter.";

            fragment.appendChild(message);
        }

        for (const event of events) {
            fragment.appendChild(
                this.createEventCard(event)
            );
        }

        this.timeline.replaceChildren(fragment);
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