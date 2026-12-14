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

            <details class="genome-disclosure">
                <summary>Genome analysis</summary>
                <div id="specimen-genome"></div>
            </details>
        </div>
    </section>
</div>`;
