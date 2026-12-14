import { SimulationController } from "./simulation/SimulationController.js";
import { mountApp } from "./ui/App.js";
import { WorldOverview } from "./ui/WorldOverview.js";
import { SimulationControls } from "./ui/SimulationControls.js";
import { ConfirmationDialog } from "./ui/ConfirmationDialog.js";
import { EcosystemView } from "./ui/EcosystemView.js";
import { Analytics } from "./ui/Analytics.js";

mountApp();

const dialog = new ConfirmationDialog();

const simulation = new SimulationController({
    isSuspended: () => dialog.isOpen
});

const overview = new WorldOverview();
const ecosystem = new EcosystemView(simulation);
const analytics = new Analytics();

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
}

function refreshAfterAdvance() {
    refresh();
    ecosystem.updateBiology();
}

simulation.start(refreshAfterAdvance);

refresh();
ecosystem.render();
