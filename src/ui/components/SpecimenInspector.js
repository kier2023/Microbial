export const specimenInspectorMarkup = `<div id="specimen-overlay" class="specimen-overlay" hidden>
    <div id="specimen-line" class="specimen-line" aria-hidden="true"></div>

    <section class="panel specimen-inspector" id="specimen-inspector">
        <header class="inspector-header">
            <div>
                <h2>Specimen inspector</h2>
                <h3 id="specimen-name"></h3>
            </div>

            <button
                id="specimen-close"
                class="inspector-close"
                type="button"
                aria-label="Close specimen inspector"
            >&times;</button>
        </header>

        <span id="specimen-status"></span>

        <div class="specimen-preview">
            <canvas id="specimen-canvas" width="400" height="300"></canvas>
        </div>

        <div class="specimen-details">
            <h2>Biological profile</h2>
            <div id="specimen-biology"></div>

            <h2 id="specimen-toxicology-heading">Toxicology</h2>

            <div id="specimen-toxicology" class="specimen-toxicology">
                <div class="specimen-stat">
                    <span>Genetic toxicity</span>
                    <strong id="specimen-toxicity"></strong>
                </div>

                <div class="specimen-stat">
                    <span id="specimen-exposure-label">Local toxin exposure</span>
                    <strong id="specimen-exposure"></strong>
                </div>

                <div class="specimen-stat specimen-damage">
                    <div class="specimen-damage-heading">
                        <span>Cellular damage</span>
                        <strong id="specimen-damage-value"></strong>
                    </div>

                    <progress
                        id="specimen-damage-progress"
                        max="1"
                        value="0"
                        aria-label="Cellular damage"
                    ></progress>

                    <span id="specimen-physiology"></span>
                </div>
            </div>

            <button
                id="specimen-ancestry"
                class="specimen-ancestry-button"
                type="button"
            >
                Explore ancestry
            </button>

            <details id="specimen-chemistry-disclosure"
                class="genome-disclosure" hidden>
                <summary>Intracellular compounds</summary>
                <div id="specimen-chemistry"></div>
            </details>

            <details class="genome-disclosure">
                <summary>Genome analysis</summary>
                <div id="specimen-genome"></div>
            </details>
        </div>
    </section>
</div>

<dialog
    id="ancestry-explorer"
    class="ancestry-explorer"
    aria-labelledby="ancestry-title"
>
    <header class="ancestry-header">
        <div>
            <span>Genealogical archive</span>
            <h2 id="ancestry-title">Ancestry explorer</h2>
        </div>

        <form method="dialog">
            <button type="submit" aria-label="Close ancestry explorer">
                &times;
            </button>
        </form>
    </header>

    <div class="ancestry-content">
        <nav class="ancestry-navigation" aria-label="Archive navigation">
            <button id="ancestry-back" type="button" disabled>
                &larr; Back
            </button>

            <button id="ancestry-original" type="button" disabled>
                Original specimen
            </button>
        </nav>

        <h3 id="ancestry-specimen" tabindex="-1"></h3>
        <p id="ancestry-status"></p>

        <dl id="ancestry-profile" class="ancestry-profile"></dl>

        <details class="ancestry-genome-disclosure">
            <summary>Inherited genome</summary>

            <p>
                Complete genetic characteristics archived at birth.
            </p>

            <dl
                id="ancestry-genome"
                class="ancestry-profile"
            ></dl>
        </details>

        <section class="ancestry-mutations">
            <h3>Birth mutations</h3>

            <p>
                Genetic changes introduced during this organism's creation.
            </p>

            <p id="ancestry-mutation-count"></p>

            <div id="ancestry-mutation-list"></div>
        </section>

        <div
            id="ancestry-relationship-options"
            class="ancestry-relationship-options"
            role="group"
            aria-label="Genealogical relationships"
        >
            <button
                type="button"
                data-relationship="ancestors"
                aria-pressed="true"
            >Ancestors</button>

            <button
                type="button"
                data-relationship="children"
                aria-pressed="false"
            >Children</button>

            <button
                type="button"
                data-relationship="siblings"
                aria-pressed="false"
            >Siblings</button>

            <button
                type="button"
                data-relationship="descendants"
                aria-pressed="false"
            >Descendants</button>
        </div>

        <h3 id="ancestry-relationship-title">Direct ancestral chain</h3>

        <p id="ancestry-relationship-description">
            From the founding ancestor to the immediate parent.
        </p>

        <p id="ancestry-relationship-count"></p>

        <ol id="ancestry-chain"></ol>
    </div>
</dialog>`;