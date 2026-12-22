export const worldOverviewMarkup = `<section class="panel">
    <h2>World overview</h2>

    <div id="world-statistics" class="statistics">
        <div class="stat">
            <span>Day</span>
            <strong id="day">1</strong>
        </div>

        <div class="stat">
            <span>Population</span>
            <strong id="population">0</strong>
        </div>

        <div class="stat">
            <span>Active organisms</span>
            <strong id="active-population">0</strong>
        </div>

        <div class="stat">
            <span>Dormant organisms</span>
            <strong id="dormant-population">0</strong>
        </div>

        <div class="stat">
            <span>Generation</span>
            <strong id="generation">0</strong>
        </div>

        <div class="stat">
            <span>Food</span>
            <strong id="food">0</strong>
        </div>

        <div class="stat">
            <span>Births</span>
            <strong id="births">0</strong>
        </div>

        <div class="stat">
            <span>Deaths</span>
            <strong id="deaths">0</strong>
        </div>

        <div class="stat">
            <span>Mutations</span>
            <strong id="mutations">0</strong>
        </div>
        <div class="stat">
            <span>Tick</span>
            <strong id="tick">0</strong>
        </div>
    </div>
</section>`;

const chemicalStatistics = [
    ["day", "Day"],
    ["population", "Population"],
    ["active-population", "Active organisms"],
    ["dormant-population", "Dormant organisms"],
    ["generation", "Highest generation"],
    ["necromass", "Necromass"],
    ["births", "Births"],
    ["deaths", "Deaths"],
    ["mutations", "Mutations"],
    ["tick", "Tick"],
    ["chemical-energy", "Chemical energy"],
    ["usable-energy", "Usable energy"],
    ["dissipated-energy", "Dissipated energy"],
    ["total-energy", "Total energy"]
];

export const chemicalWorldStatisticsMarkup = chemicalStatistics.map(
    ([id, label]) => `
        <div class="stat${id.endsWith("-energy") ? " stat-energy" : ""}">
            <span>${label}</span>
            <strong id="${id}">0</strong>
        </div>
    `
).join("");