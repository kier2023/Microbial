export const chronicleMarkup = `
<section class="analysis-workspace chronicle-workspace" id="chronicle">
    <header class="analysis-header">
        <div>
            <span class="section-eyebrow">
                Research &amp; observation
            </span>

            <h2>World Chronicle</h2>

            <p>
                The recorded history of an independently evolving world.
            </p>
        </div>

        <span class="analysis-status">Historical archive</span>
    </header>

    <div class="analysis-summary">
        <div class="stat">
            <span>Recorded events</span>
            <strong id="chronicle-total">-</strong>
        </div>

        <div class="stat">
            <span>Lineage extinctions</span>
            <strong id="chronicle-extinctions">-</strong>
        </div>

        <div class="stat">
            <span>Generational milestones</span>
            <strong id="chronicle-generations">-</strong>
        </div>

        <div class="stat">
            <span>Latest event day</span>
            <strong id="chronicle-latest-day">-</strong>
        </div>
    </div>

    <section class="panel chronicle-archive">
        <header class="chronicle-archive-header">
            <h3>Historical timeline</h3>

            <p>
                Discover significant biological events, evolutionary
                milestones and the rise and fall of founding dynasties.
            </p>
        </header>

        <div class="chronicle-controls">
            <div
                id="chronicle-filters"
                class="chronicle-filters"
                role="group"
                aria-label="Filter historical events"
            >
                <button
                    type="button"
                    data-chronicle-filter="highlights"
                    aria-pressed="true"
                    disabled
                >Highlights</button>

                <button
                    type="button"
                    data-chronicle-filter="all"
                    aria-pressed="false"
                    disabled
                >All events</button>

                <button
                    type="button"
                    data-chronicle-filter="biological"
                    aria-pressed="false"
                    disabled
                >Biological</button>

                <button
                    type="button"
                    data-chronicle-filter="lineages"
                    aria-pressed="false"
                    disabled
                >Lineages</button>

                <button
                    type="button"
                    data-chronicle-filter="milestones"
                    aria-pressed="false"
                    disabled
                >Milestones</button>
            </div>

            <div class="chronicle-sort">
                <label for="chronicle-sort">Order</label>

                <select id="chronicle-sort" disabled>
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </select>
            </div>
        </div>

        <p id="chronicle-result-count"></p>

        <div
            id="chronicle-timeline"
            role="region"
            aria-label="Historical event timeline"
            tabindex="0"
        >
            <p>Awaiting historical observations.</p>
        </div>
    </section>
</section>`;