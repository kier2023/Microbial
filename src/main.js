import { SimulationController } from "./simulation/SimulationController.js";
import { drawWorld } from "./rendering/Renderer.js";
import { findOrganismAtPointer } from "./ui/OrganismSelection.js";
import { SpecimenInspector } from "./ui/SpecimenInspector.js";
import { mountApp } from "./ui/App.js";

mountApp();

const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");

const speedButtons = document.querySelectorAll("[data-speed]");
const pauseButton = document.getElementById("pause-button");
const stepButton = document.getElementById("step-button");
const restartButton = document.getElementById("restart-button");
const restartDialog = document.getElementById("restart-dialog");
const inspector = new SpecimenInspector();

const simulation = new SimulationController({
    isSuspended: () => restartDialog.open
});

let selectedOrganism = null;

canvas.width = simulation.world.width;
canvas.height = simulation.world.height;

canvas.addEventListener("click", event => {
    selectedOrganism = findOrganismAtPointer(
        event,
        canvas,
        simulation.world
    );

    inspector.select(selectedOrganism);
});

inspector.closeButton.addEventListener("click", () => {
    selectedOrganism = null;
    inspector.select(null);
});

for (const button of speedButtons) {
    button.addEventListener("click", () => {
        simulation.setSpeed(Number(button.dataset.speed));

        for (const option of speedButtons) {
            option.setAttribute(
                "aria-pressed",
                String(Number(option.dataset.speed) === simulation.speed)
            );
        }
    });
}

pauseButton.addEventListener("click", () => {
    simulation.togglePause();
    updateStatistics();
});

restartButton.addEventListener("click", () => {
    restartDialog.returnValue = "cancel";
    restartDialog.showModal();

    updateStatistics();
});

restartDialog.addEventListener("close", () => {
    if (restartDialog.returnValue === "restart") {
        selectedOrganism = null;
        inspector.select(null);

        simulation.restart();
    }

    updateStatistics();
});

stepButton.addEventListener("click", () => {
    if (simulation.advanceOneTick()) {
        refreshAfterAdvance();
    }
});

function updateStatistics() {
    const world = simulation.world;

    document.getElementById("day").textContent = world.day;
    document.getElementById("population").textContent = world.population;
    document.getElementById("generation").textContent = world.highestGeneration;
    document.getElementById("food").textContent = world.food.length;
    document.getElementById("births").textContent = world.totalBirths;
    document.getElementById("deaths").textContent = world.totalDeaths;
    document.getElementById("mutations").textContent = world.totalMutations;
    document.getElementById("tick").textContent = world.tick.toLocaleString("en-GB");

    const status = document.getElementById("world-status");

    const state = world.extinct
        ? "extinct"
        : simulation.paused || simulation.suspended
            ? "paused"
            : "active";

    const labels = {
        active: "Ecosystem active",
        paused: "Simulation paused",
        extinct: "Extinction"
    };

    status.textContent = labels[state];
    status.parentElement.dataset.state = state;

    pauseButton.textContent = simulation.paused
        ? "Resume simulation"
        : "Pause simulation";

    pauseButton.disabled = world.extinct;
    stepButton.disabled = !simulation.canAdvance;
}

function refreshAfterAdvance() {
    updateStatistics();
    inspector.updateBiology();
}

function render() {
    drawWorld(ctx, simulation.world, selectedOrganism);

    inspector.renderPreview();
    inspector.follow(canvas);

    requestAnimationFrame(render);
}

simulation.start(refreshAfterAdvance);

updateStatistics();
render();
