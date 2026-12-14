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
            button.setAttribute(
                "aria-pressed",
                String(Number(button.dataset.speed) === this.simulation.speed)
            );
        }
    }

    update() {
        this.pauseButton.textContent = this.simulation.paused
            ? "Resume simulation"
            : "Pause simulation";

        this.pauseButton.disabled = this.simulation.world.extinct;
        this.stepButton.disabled = !this.simulation.canAdvance;
    }
}
