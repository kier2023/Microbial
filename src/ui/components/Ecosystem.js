import { specimenInspectorMarkup } from "./SpecimenInspector.js";
import { environmentLegendMarkup } from "./EnvironmentControls.js";

export const ecosystemMarkup = `
<section class="ecosystem">
    <canvas id="world"></canvas>
    ${environmentLegendMarkup}
    ${specimenInspectorMarkup}
</section>`;