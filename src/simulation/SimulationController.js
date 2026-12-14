import { CONFIG } from "../config.js";
import { World } from "../engine/World.js";

export class SimulationController {
    constructor({ isSuspended = () => false } = {}) {
        this.world = new World();

        this.paused = false;
        this.speed = 1;
        this.tickAccumulator = 0;
        this.timer = null;

        this.isSuspended = isSuspended;
    }

    get suspended() {
        return this.isSuspended();
    }

    get canAdvance() {
        return this.paused
            && !this.world.extinct
            && !this.suspended;
    }

    setSpeed(speed) {
        this.speed = speed;
        this.tickAccumulator = 0;
    }

    togglePause() {
        if (this.world.extinct || this.suspended) {
            return;
        }

        this.paused = !this.paused;
    }

    restart() {
        this.world = new World();
        this.paused = false;
        this.tickAccumulator = 0;
    }

    advanceOneTick() {
        if (!this.canAdvance) {
            return false;
        }

        this.world.step();

        return true;
    }

    advanceInterval() {
        if (this.paused || this.world.extinct || this.suspended) {
            return false;
        }

        this.tickAccumulator += this.speed;

        const steps = Math.floor(this.tickAccumulator);

        this.tickAccumulator -= steps;

        if (steps === 0) {
            return false;
        }

        for (let i = 0; i < steps; i++) {
            if (this.world.extinct) {
                break;
            }

            this.world.step();
        }

        return true;
    }

    start(onAdvance) {
        if (this.timer !== null) {
            return;
        }

        this.timer = setInterval(() => {
            if (this.advanceInterval()) {
                onAdvance();
            }
        }, 1000 / CONFIG.world.ticksPerSecond);
    }

    stop() {
        if (this.timer === null) {
            return;
        }

        clearInterval(this.timer);
        this.timer = null;
    }
}
