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
            <p>Births and deaths since the previous observation. Toxicity deaths are a subset of all deaths.</p>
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
                <button type="button" data-trait="toxicity" aria-pressed="false">Toxicity</button>
            </div>

            <canvas id="genetics-chart"></canvas>
        </section>
    </div>
</section>

<section class="analysis-workspace" id="environmental-analytics" aria-labelledby="ecology-title">
    <header class="analysis-header">
        <div>
            <span class="section-eyebrow">Research &amp; observation</span>
            <h2 id="ecology-title">Environmental ecology</h2>
            <p>Observe how life reshapes its environment.</p>
        </div>

        <span class="analysis-status">Latest sampled day</span>
    </header>

    <div class="analysis-summary">
        <div class="stat">
            <span>Available nutrients</span>
            <strong id="ecology-nutrients">-</strong>
        </div>

        <div class="stat">
            <span>Active toxic substrate</span>
            <strong id="ecology-toxins">-</strong>
        </div>

        <div class="stat">
            <span>Toxicity deaths</span>
            <strong id="ecology-toxicityDeaths">-</strong>
        </div>

        <div class="stat">
            <span>Accounted substrate</span>
            <strong id="ecology-totalSubstrate">-</strong>
        </div>
    </div>

    <div class="chart-grid">
        <section class="panel chart-panel">
            <h3>Available nutrient reserves</h3>
            <p>Substrate units remaining in the culture medium, excluding food particles.</p>
            <canvas id="nutrient-reserve-chart" role="img" aria-label="Available nutrient reserves over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Ordinary waste</h3>
            <p>Environmental waste stock, including degraded toxins (substrate units).</p>
            <canvas id="waste-accumulation-chart" role="img" aria-label="Ordinary waste over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel chart-wide">
            <h3>Biological substrate stocks</h3>
            <p>Structural biomass, assimilated substrate, fuel, food and necromass (substrate units).</p>
            <canvas id="substrate-stocks-chart" role="img" aria-label="Biological substrate stocks over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Toxin lifecycle</h3>
            <p>Active stock and cumulative production and degradation (substrate units).</p>
            <canvas id="toxin-lifecycle-chart" role="img" aria-label="Toxin lifecycle over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Decomposition and recycling</h3>
            <p>Cumulative recovered nutrients and unrecovered decomposition material, including toxins (substrate units).</p>
            <canvas id="nutrient-recycling-chart" role="img" aria-label="Decomposition and recycling over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Harmful environmental coverage</h3>
            <p>Percentage of cells above the harmful exposure threshold; trace concentrations do not count.</p>
            <canvas id="toxic-coverage-chart" role="img" aria-label="Harmful environmental coverage over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Peak local toxicity</h3>
            <p>Highest sampled concentration and the harmful threshold (substrate units per cell).</p>
            <canvas id="peak-toxin-chart" role="img" aria-label="Peak local toxicity over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel chart-wide">
            <h3>Population physiology</h3>
            <p>Mean cellular damage, share of damaged organisms and share currently in harmful cells. No living population is recorded as a gap.</p>
            <canvas id="cellular-damage-chart" role="img" aria-label="Population physiology over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel chart-wide">
            <h3>Substrate conservation</h3>
            <p>Absolute deviation from the initial substrate budget, calculated using spatial reserves (substrate units).</p>
            <p>Latest absolute error: <strong id="ecology-conservationError">-</strong> substrate units.</p>
            <canvas id="conservation-chart" role="img" aria-label="Substrate conservation over elapsed biological days"></canvas>

        </section>
    </div>
</section>

<section class="analysis-workspace" id="dormancy-analytics" aria-labelledby="dormancy-title">
    <header class="analysis-header">
        <div>
            <span class="section-eyebrow">Research &amp; observation</span>
            <h2 id="dormancy-title">Physiological dormancy</h2>
            <p>Observe dormancy, reactivation and biological persistence.</p>
        </div>

        <span class="analysis-status">Historical record</span>
    </header>

    <div class="analysis-summary">
        <div class="stat">
            <span>Peak sampled dormant population</span>
            <strong id="dormancy-peakDormantPopulation">-</strong>
        </div>

        <div class="stat">
            <span>Dormancy entries</span>
            <strong id="dormancy-entries">-</strong>
        </div>

        <div class="stat">
            <span>Reactivations</span>
            <strong id="dormancy-reactivations">-</strong>
        </div>

        <div class="stat">
            <span>Dormant deaths</span>
            <strong id="dormancy-deaths">-</strong>
        </div>
    </div>

    <div class="chart-grid">
        <section class="panel chart-panel">
            <h3>Population activity</h3>
            <p>Active and dormant organisms within the living population.</p>
            <canvas id="dormancy-population-chart" role="img" aria-label="Active and dormant populations over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Dormant population share</h3>
            <p>Percentage of living organisms in dormancy. Extinction is recorded as a gap.</p>
            <canvas id="dormancy-share-chart" role="img" aria-label="Dormant population percentage over elapsed biological days"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Physiological transitions</h3>
            <p>Cumulative dormancy entries and successful reactivations, including repeated episodes.</p>
            <canvas id="dormancy-transition-chart" role="img" aria-label="Cumulative dormancy entries and reactivations"></canvas>
        </section>

        <section class="panel chart-panel">
            <h3>Dormant mortality</h3>
            <p>Cumulative deaths occurring during dormancy, distinguished by biological cause.</p>
            <canvas id="dormancy-mortality-chart" role="img" aria-label="Cumulative dormant mortality by cause"></canvas>
        </section>
    </div>
</section>`;
