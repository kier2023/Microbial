import { CONFIG } from "./config.js";
import { World } from "./engine/World.js";
import { drawWorld } from "./rendering/Renderer.js";
import { findOrganismAtPointer } from "./ui/OrganismSelection.js";
import { SpecimenInspector } from "./ui/SpecimenInspector.js";
import { mountApp } from "./ui/App.js";

mountApp();

const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");

let world = new World();

let selectedOrganism = null;
let paused = false;
let simulationSpeed = 1;
let tickAccumulator = 0;

const speedButtons = document.querySelectorAll("[data-speed]");
const pauseButton = document.getElementById("pause-button");
const stepButton = document.getElementById("step-button");
const restartButton = document.getElementById("restart-button");
const restartDialog = document.getElementById("restart-dialog");
const inspector = new SpecimenInspector();

canvas.width = world.width;
canvas.height = world.height;

canvas.addEventListener("click", event => {
    selectedOrganism = findOrganismAtPointer(
        event,
        canvas,
        world
    );

    inspector.select(selectedOrganism);
});

inspector.closeButton.addEventListener("click", () => {
    selectedOrganism = null;
    inspector.select(null);
});

for (const button of speedButtons) {
    button.addEventListener("click", () => {
        simulationSpeed = Number(button.dataset.speed);

        tickAccumulator = 0;

        for (const option of speedButtons) {
            option.setAttribute(
                "aria-pressed",
                String(Number(option.dataset.speed) === simulationSpeed)
            );
        }
    });
}

pauseButton.addEventListener("click", () => {
    if (world.extinct) {
        return;
    }

    paused = !paused;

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

        world = new World();
        paused = false;
        tickAccumulator = 0;
    }

    updateStatistics();
});

stepButton.addEventListener("click", () => {
    if (!paused || world.extinct || restartDialog.open) {
        return;
    }

    world.step();

    updateStatistics();
    inspector.updateBiology();
});

function updateStatistics() {
    document.getElementById("day").textContent = world.day;
    document.getElementById("population").textContent = world.population;
    document.getElementById("generation").textContent = world.highestGeneration;
    document.getElementById("food").textContent = world.food.length;
    document.getElementById("births").textContent = world.totalBirths;
    document.getElementById("deaths").textContent = world.totalDeaths;
    document.getElementById("mutations").textContent = world.totalMutations;
    document.getElementById("tick").textContent = world.tick.toLocaleString("en-GB");

    const status = document.getElementById("world-status");

    const state = world.extinct ? "extinct" : paused || restartDialog.open ? "paused" : "active";

    const labels = {
        active: "Ecosystem active",
        paused: "Simulation paused",
        extinct: "Extinction"
    };

    status.textContent = labels[state];
    status.parentElement.dataset.state = state;

    pauseButton.textContent = paused ? "Resume simulation" : "Pause simulation";
    pauseButton.disabled = world.extinct;
    stepButton.disabled = !paused || world.extinct || restartDialog.open;
}

function render() {
    drawWorld(ctx, world, selectedOrganism);

    inspector.renderPreview();
    inspector.follow(canvas);

    requestAnimationFrame(render);
}

setInterval(() => {
    if (paused || world.extinct || restartDialog.open) {
        return;
    }

    tickAccumulator += simulationSpeed;

    const steps = Math.floor(tickAccumulator);

    tickAccumulator -= steps;

    if (steps === 0) {
        return;
    }

    for (let i = 0; i < steps; i++) {
        if (world.extinct) {
            break;
        }

        world.step();
    }

    updateStatistics();
    inspector.updateBiology();
}, 1000 / CONFIG.world.ticksPerSecond);

updateStatistics();
render();
