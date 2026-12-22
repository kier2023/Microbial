import { SimulationController } from "./simulation/SimulationController.js";
import { mountApp } from "./ui/App.js";
import { WorldOverview } from "./ui/WorldOverview.js";
import { SimulationControls } from "./ui/SimulationControls.js";
import { ConfirmationDialog } from "./ui/ConfirmationDialog.js";
import { EcosystemView } from "./ui/EcosystemView.js";
import { Analytics } from "./ui/Analytics.js";
import { LineageExplorer } from "./ui/LineageExplorer.js";
import { Chronicle } from "./ui/Chronicle.js";

mountApp();

const dialog = new ConfirmationDialog();

const simulation = new SimulationController({
    isSuspended: () => dialog.isOpen
});

const overview = new WorldOverview(simulation.world);
const ecosystem = new EcosystemView(simulation);
const analytics = new Analytics();
const lineages = new LineageExplorer(ecosystem.ancestry);
const chronicle = new Chronicle();

const controls = new SimulationControls(simulation, {
    onChange: refresh,
    onAdvance: refreshAfterAdvance,
    onRestart: () => {
        dialog.open();
        refresh();
    }
});

dialog.onClose(confirmed => {
    if (confirmed) {
        ecosystem.clearSelection();
        simulation.restart();
    }

    refresh();
});

function refresh() {
    overview.update(simulation);
    controls.update();
    analytics.update(simulation.world.history);
    lineages.update(simulation.world);
    chronicle.update(simulation.world.chronicle);
}

function refreshAfterAdvance() {
    refresh();
    ecosystem.updateBiology();
}

simulation.start(refreshAfterAdvance);

refresh();
ecosystem.render();
