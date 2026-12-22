import { CONFIG } from "../config.js";
import { World } from "../engine/World.js";

export class SimulationController {
    #createWorld;

    constructor({isSuspended = () => false, createWorld = () => new World(), advanceAfterExtinction = false} = {}) {
        if (typeof createWorld !== "function") {
            throw new TypeError("World factory must be a function");
        }

        this.#createWorld = createWorld;
        this.world = this.#createWorld();
        this.latestObservation = this.world.observe?.() ?? null;
        this.paused = false;
        this.speed = 1;
        this.tickAccumulator = 0;
        this.timer = null;

        this.isSuspended = isSuspended;
        this.advanceAfterExtinction = advanceAfterExtinction;
    }

    get suspended() {
        return this.isSuspended();
    }

    get finished() {
        return this.world.extinct && !this.advanceAfterExtinction;
    }

    get canAdvance() {
        return this.paused
            && !this.finished
            && !this.suspended;
    }

    setSpeed(speed) {
        this.speed = speed;
        this.tickAccumulator = 0;
    }

    togglePause() {
        if (this.finished || this.suspended) {
            return;
        }

        this.paused = !this.paused;
    }

    restart() {
        this.world = this.#createWorld();
        this.latestObservation = this.world.observe?.() ?? null;
        this.paused = false;
        this.tickAccumulator = 0;
    }

    advanceOneTick() {
        if (!this.canAdvance) {
            return false;
        }

        this.latestObservation = this.world.step() ?? null;

        return true;
    }

    advanceInterval() {
        if (this.paused || this.finished || this.suspended) {
            return false;
        }

        this.tickAccumulator += this.speed;

        const steps = Math.floor(this.tickAccumulator);

        this.tickAccumulator -= steps;

        if (steps === 0) {
            return false;
        }

        for (let i = 0; i < steps; i++) {
            if (this.finished) {
                break;
            }

            this.latestObservation = this.world.step() ?? null;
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
