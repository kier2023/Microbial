import { HEATMAP_SCALES } from "../../rendering/EnvironmentalHeatmap.js";

export const environmentControlsMarkup = `
    <div class="panel environment-controls">
        <select id="environment-mode" aria-label="Environmental view">
            <option value="ecosystem">Ecosystem</option>
            <option value="nutrients">Nutrient distribution</option>
            <option value="waste">Waste distribution</option>
            <option value="toxins">Toxicity distribution</option>
            <option value="combined">Combined environment</option>
        </select>
    </div>
`;

export const environmentLegendMarkup = `
    <div id="environment-legends" class="environment-legends" hidden>
        <div id="nutrient-legend" class="environment-legend" hidden>
            <span>Nutrient availability</span>

            <div class="legend-gradient nutrient-gradient"></div>

            <div class="legend-scale">
                <span>≤ ${HEATMAP_SCALES.nutrients.minimum}</span>
                <span>${HEATMAP_SCALES.nutrients.baseline}</span>
                <span>≥ ${HEATMAP_SCALES.nutrients.maximum}</span>
            </div>
        </div>

        <div id="waste-legend" class="environment-legend" hidden>
            <span>Waste accumulation</span>

            <div class="legend-gradient waste-gradient"></div>

            <div class="legend-scale">
                <span>0</span>
                <span>${HEATMAP_SCALES.waste / 2}</span>
                <span>${HEATMAP_SCALES.waste}+</span>
            </div>
        </div>

        <div id="toxin-legend" class="environment-legend" hidden>
            <span>Toxicity concentration</span>

            <div class="legend-gradient toxin-gradient"></div>

            <div class="legend-scale">
                <span>0</span>
                <span>${HEATMAP_SCALES.toxins.threshold} threshold</span>
                <span>${HEATMAP_SCALES.toxins.maximum}+</span>
            </div>
        </div>

        <p id="environment-legend-unit" class="environment-legend-unit">
            Substrate units per cell
        </p>
    </div>
`;