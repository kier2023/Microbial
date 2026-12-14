export const lineagesMarkup = `
<section class="analysis-workspace lineage-workspace" id="lineages">
    <header class="analysis-header">
        <div>
            <span class="section-eyebrow">
                Research &amp; observation
            </span>

            <h2>Founding lineages</h2>

            <p>
                Explore the evolutionary legacy of the founding population.
            </p>
        </div>

        <span class="analysis-status">Genealogical archive</span>
    </header>

    <div class="analysis-summary">
        <div class="stat">
            <span>Founding lineages</span>
            <strong id="lineages-total">-</strong>
        </div>

        <div class="stat">
            <span>Surviving lineages</span>
            <strong id="lineages-surviving">-</strong>
        </div>

        <div class="stat">
            <span>Extinct lineages</span>
            <strong id="lineages-extinct">-</strong>
        </div>

        <div class="stat">
            <span>Highest generation</span>
            <strong id="lineages-generation">-</strong>
        </div>
    </div>

    <section class="panel lineage-exploration">
        <header class="lineage-exploration-header">
            <h3>Lineage archive</h3>

            <p>
                Compare reproductive success, survival and historical
                genetic inheritance across founding lineages.
            </p>
        </header>

        <div class="lineage-controls">
            <div
                id="lineage-filters"
                class="lineage-filters"
                role="group"
                aria-label="Filter founding lineages"
            >
                <button
                    type="button"
                    data-lineage-filter="all"
                    aria-pressed="true"
                    disabled
                >All lineages</button>

                <button
                    type="button"
                    data-lineage-filter="surviving"
                    aria-pressed="false"
                    disabled
                >Surviving</button>

                <button
                    type="button"
                    data-lineage-filter="extinct"
                    aria-pressed="false"
                    disabled
                >Extinct</button>
            </div>

            <div class="lineage-sort">
                <label for="lineage-sort">Sort by</label>

                <select id="lineage-sort" disabled>
                    <option value="living">Living population</option>
                    <option value="totalBorn">Total born</option>
                    <option value="highestGeneration">
                        Highest generation
                    </option>
                    <option value="totalMutations">
                        Recorded mutations
                    </option>
                    <option value="lineageId">Lineage identifier</option>
                </select>
            </div>
        </div>

        <p id="lineage-result-count"></p>

        <div id="lineage-list">
            <p>Awaiting genealogical observations.</p>
        </div>
    </section>
</section>`;