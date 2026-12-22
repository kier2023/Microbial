import { analyticsMarkup } from "./components/Analytics.js";
import { headerMarkup } from "./components/Header.js";
import { ecosystemMarkup } from "./components/Ecosystem.js";
import { worldOverviewMarkup } from "./components/WorldOverview.js";
import { simulationControlsMarkup } from "./components/SimulationControls.js";
import { footerMarkup } from "./components/Footer.js";
import { restartDialogMarkup } from "./components/RestartDialog.js";
import { lineagesMarkup } from "./components/Lineages.js";
import { chronicleMarkup } from "./components/Chronicle.js";
import { environmentControlsMarkup } from "./components/EnvironmentControls.js";
import { chemicalAnalyticsMarkup } from "./components/ChemicalAnalytics.js";

export function mountApp({ chemical = false } = {}) {
    const app = document.getElementById("app");

    app.innerHTML = `
        <div class="observation-screen">
            ${headerMarkup}

            <main class="workspace">
                ${ecosystemMarkup}

                <aside class="sidebar">
                    ${worldOverviewMarkup}
                    ${environmentControlsMarkup}
                    ${simulationControlsMarkup}
                </aside>
            </main>

            ${footerMarkup}
        </div>

        ${chemical ? chemicalAnalyticsMarkup : analyticsMarkup}
        ${lineagesMarkup}
        ${chronicleMarkup}
        ${restartDialogMarkup}
    `;
}
