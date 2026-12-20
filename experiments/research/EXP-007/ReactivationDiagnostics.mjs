
import assert from "node:assert/strict";

import { Organism } from "../../../src/engine/Organism.js";
import { runReactivationExperiment } from "./ReactivationRun.mjs";

export function runInstrumentedReactivationExperiment(seed, requestedDays, { toxicityAwareReactivation } = {}) {
    const dormantEpisodes = [];
    const activeEpisodes = [];

    const openDormant = new Map();
    const openActive = new Map();

    const originalUpdate = Organism.prototype.update;
    const fuelPerEnergy = Organism.fuelSubstrateForEnergy(1);

    function closeDormant(organism, tick, outcome) {
        const episode = openDormant.get(organism.id);

        assert.ok(episode, "Missing dormant episode.");

        dormantEpisodes.push({
            organismId: organism.id,
            startTick: episode.startTick,
            endTick: tick,
            durationTicks: organism.totalDormancyTicks - episode.startTotalTicks,
            entryEnergy: episode.entryEnergy,
            terminalEnergy: organism.energy,
            metabolicEnergySpent: episode.energySpent,
            preventedReactivations: organism.preventedReactivations - episode.initialPreventedReactivations,
            outcome,
            deathCause: outcome === "death" ? organism.deathCause : null
        });

        openDormant.delete(organism.id);
    }

    function closeActive(organism, tick, outcome, energy = organism.energy) {
        const episode = openActive.get(organism.id);

        assert.ok(episode, "Missing post-reactivation episode.");

        activeEpisodes.push({
            organismId: organism.id,
            startTick: episode.startTick,
            endTick: tick,
            elapsedTicks: tick - episode.startTick,
            reactivationEnergy: episode.entryEnergy,
            terminalEnergy: energy,
            foodConsumed: organism.foodConsumed - episode.initialFoodConsumed,
            metabolicEnergySpent: episode.energySpent,
            outcome,
            deathCause: outcome === "death" ? organism.deathCause : null
        });

        openActive.delete(organism.id);
    }

    Organism.prototype.update = function (world) {
        const previousEntries = this.dormancyEntries;
        const previousReactivations = this.reactivations;
        const previousTicks = this.totalDormancyTicks;
        const previousPreventedReactivations = this.preventedReactivations;
        const previousEnergy = this.energy;
        const previousWaste = world.totalMetabolicWaste;

        originalUpdate.call(this, world);

        const energySpent = (
            world.totalMetabolicWaste - previousWaste
        ) / fuelPerEnergy;

        const entered = this.dormancyEntries > previousEntries;
        const reactivated = this.reactivations > previousReactivations;

        if (entered) {
            if (openActive.has(this.id)) {
                closeActive(
                    this,
                    world.tick,
                    "redormancy",
                    previousEnergy
                );
            }

            openDormant.set(this.id, {
                organism: this,
                startTick: world.tick,
                startTotalTicks: previousTicks,
                entryEnergy: previousEnergy,
                initialPreventedReactivations: previousPreventedReactivations,
                energySpent: 0
            });
        }

        const dormantEpisode = openDormant.get(this.id);

        if (dormantEpisode) {
            dormantEpisode.energySpent += energySpent;

            if (reactivated) {
                closeDormant(this, world.tick, "reactivation");

                openActive.set(this.id, {
                    organism: this,
                    startTick: world.tick,
                    entryEnergy: this.energy,
                    initialFoodConsumed: this.foodConsumed,
                    energySpent: 0
                });
            } else if (!this.alive) {
                closeDormant(this, world.tick, "death");
            }

            return;
        }

        const activeEpisode = openActive.get(this.id);

        if (activeEpisode) {
            activeEpisode.energySpent += energySpent;

            if (!this.alive) {
                closeActive(this, world.tick, "death");
            }
        }
    };

    try {
        const result = runReactivationExperiment(seed, requestedDays, {
            toxicityAwareReactivation
        });

        const terminalTick = result.summary.completedTicks;

        for (const episode of [...openDormant.values()]) {
            closeDormant(
                episode.organism,
                terminalTick,
                "censored"
            );
        }

        for (const episode of [...openActive.values()]) {
            closeActive(
                episode.organism,
                terminalTick,
                "censored"
            );
        }

        assert.equal(
            dormantEpisodes.length,
            result.summary.dormancyEntries
        );

        assert.equal(
            activeEpisodes.length,
            result.summary.reactivations
        );

        assert.equal(
            dormantEpisodes.filter(
                episode => episode.outcome === "death"
            ).length,
            result.summary.dormantDeaths
        );

        assert.equal(
            dormantEpisodes.reduce(
                (sum, episode) => sum + episode.durationTicks,
                0
            ),
            result.summary.totalDormancyTicks
        );

        assert.equal(
            dormantEpisodes.reduce(
                (sum, episode) => sum + episode.preventedReactivations,
                0
            ),
            result.summary.preventedReactivations
        );

        assert.equal(
            dormantEpisodes.filter(
                episode => episode.outcome === "reactivation"
            ).length,
            result.summary.reactivations
        );

        return {
            ...result,
            diagnostics: {
                dormantEpisodes,
                activeEpisodes
            }
        };
    } finally {
        Organism.prototype.update = originalUpdate;
    }
}

export function verifyReactivationReplay(instrumented, baseline) {
    const { diagnostics, ...biologicalResult } = instrumented;

    assert.ok(diagnostics);

    assert.deepEqual(
        biologicalResult,
        baseline,
        "Reactivation instrumentation altered biological observations."
    );

    return {
        seed: baseline.summary.seed,
        verified: true,
        matchingObservations: baseline.snapshots.length,
        dormantEpisodes: diagnostics.dormantEpisodes.length,
        activeEpisodes: diagnostics.activeEpisodes.length
    };
}