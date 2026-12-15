export class SimulationControls {
    constructor(simulation, { onChange, onAdvance, onRestart }) {
        this.simulation = simulation;

        this.speedButtons = document.querySelectorAll("[data-speed]");
        this.pauseButton = document.getElementById("pause-button");
        this.stepButton = document.getElementById("step-button");
        this.restartButton = document.getElementById("restart-button");

        for (const button of this.speedButtons) {
            button.addEventListener("click", () => {
                this.simulation.setSpeed(Number(button.dataset.speed));

                this.updateSpeed();
            });
        }

        this.pauseButton.addEventListener("click", () => {
            this.simulation.togglePause();

            onChange();
        });

        this.stepButton.addEventListener("click", () => {
            if (this.simulation.advanceOneTick()) {
                onAdvance();
            }
        });

        this.restartButton.addEventListener("click", onRestart);
    }

    updateSpeed() {
        for (const button of this.speedButtons) {
            const pressed = String(
                Number(button.dataset.speed) === this.simulation.speed
            );

            if (button.getAttribute("aria-pressed") !== pressed) {
                button.setAttribute("aria-pressed", pressed);
            }
        }
    }

    update() {
        const pauseText = this.simulation.paused ? "Resume simulation" : "Pause simulation";

        const pauseDisabled = this.simulation.world.extinct;
        const stepDisabled = !this.simulation.canAdvance;

        if (this.pauseButton.textContent !== pauseText) {
            this.pauseButton.textContent = pauseText;
        }

        if (this.pauseButton.disabled !== pauseDisabled) {
            this.pauseButton.disabled = pauseDisabled;
        }

        if (this.stepButton.disabled !== stepDisabled) {
            this.stepButton.disabled = stepDisabled;
        }
    }
}
