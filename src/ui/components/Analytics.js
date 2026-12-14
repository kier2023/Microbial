export const analyticsMarkup = `
<section class="analysis-workspace" id="analytics">
    <header class="analysis-header">
        <div>
            <span class="section-eyebrow">Research &amp; observation</span>
            <h2>Ecosystem analytics</h2>
            <p>Observe the consequences of evolution.</p>
        </div>

        <span class="analysis-status">Historical record</span>
    </header>

    <div class="analysis-summary">
        <div class="stat">
            <span>Peak sampled population</span>
            <strong id="analytics-peak">-</strong>
        </div>

        <div class="stat">
            <span>Surviving lineages</span>
            <strong id="analytics-lineages">-</strong>
        </div>

        <div class="stat">
            <span>Natural births</span>
            <strong id="analytics-births">-</strong>
        </div>

        <div class="stat">
            <span>Recorded days</span>
            <strong id="analytics-days">-</strong>
        </div>
    </div>

    <div class="chart-grid">
        <section class="panel chart-panel">
            <h3>Population dynamics</h3>
            <p>Living organisms throughout the experiment.</p>
            <canvas id="population-chart"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Resource availability</h3>
            <p>Available environmental food particles.</p>
            <canvas id="food-chart"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Births and deaths</h3>
            <p>Births and deaths since the previous observation.</p>
            <canvas id="mortality-chart"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Lineage diversity</h3>
            <p>Surviving lineages from the founding population.</p>
            <canvas id="lineage-chart"></canvas>
        </section>

        <section class="panel chart-panel chart-wide">
            <h3>Genetic evolution</h3>
            <p id="genetics-trait-description">Mean inherited traits across the living population.</p>

            <div class="trait-options" role="group" aria-label="Genetic trait">
                <button type="button" data-trait="speed" aria-pressed="true">Speed</button>
                <button type="button" data-trait="size" aria-pressed="false">Size</button>
                <button type="button" data-trait="metabolism" aria-pressed="false">Metabolism</button>
                <button type="button" data-trait="perception" aria-pressed="false">Perception</button>
                <button type="button" data-trait="fertility" aria-pressed="false">Fertility</button>
                <button type="button" data-trait="lifespan" aria-pressed="false">Lifespan</button>
            </div>

            <canvas id="genetics-chart"></canvas>
        </section>
    </div>
</section>`;
