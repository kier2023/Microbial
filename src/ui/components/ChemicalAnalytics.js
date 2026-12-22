import { COMPOUNDS, COMPOUND_IDS } from "../../chemistry/Compounds.js";
import { CHEMICAL_CHARTS, CHEMICAL_TRAITS } from "../ChemicalAnalytics.js";

const summaryFields = [
    ["peakPopulation", "Peak sampled population"],
    ["survivingLineages", "Surviving lineages"],
    ["naturalBirths", "Natural births"],
    ["recordedDays", "Recorded days"]
];

export const chemicalAnalyticsMarkup = `
<section class="analysis-workspace" id="analytics">
    <header class="analysis-header">
        <div>
            <span class="section-eyebrow">Research &amp; observation</span>
            <h2>Ecosystem analytics</h2>
            <p>Biological, chemical and energetic observations.</p>
        </div>

        <span class="analysis-status">Historical record</span>
    </header>

    <div class="analysis-summary">
        ${summaryFields.map(([id, label]) => `
            <div class="stat">
                <span>${label}</span>
                <strong id="chemical-summary-${id}">-</strong>
            </div>
        `).join("")}
    </div>

    <div class="trait-options chemical-analytics-options">
        <label for="analytics-compound">
            Chemical compound
            <select id="analytics-compound" class="analysis-select">
                ${COMPOUND_IDS.map(id => `
                    <option value="${id}">${COMPOUNDS[id].name}</option>
                `).join("")}
            </select>
        </label>

        <label for="analytics-trait">
            Genetic trait
            <select id="analytics-trait" class="analysis-select">
                ${Object.entries(CHEMICAL_TRAITS).map(([id, label]) => `
                    <option value="${id}">${label}</option>
                `).join("")}
            </select>
        </label>
    </div>

    <div class="chart-grid">
        ${Object.entries(CHEMICAL_CHARTS).map(([id, [title, description]]) => `
            <section class="panel chart-panel">
                <h3>${title}</h3>
                <p>${description}</p>
                <canvas id="${id}" role="img" aria-label="${title}"></canvas>
            </section>
        `).join("")}
    </div>
</section>
`;