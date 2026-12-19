import assert from "node:assert/strict";

function sum(values) {
    return values.reduce((total, value) => total + value, 0);
}

function mean(values) {
    return values.length ? sum(values) / values.length : null;
}

function median(values) {
    if (!values.length) {
        return null;
    }

    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function percentage(count, total) {
    return total ? count / total * 100 : null;
}

function describe(values) {
    return {
        count: values.length,
        total: sum(values),
        mean: mean(values),
        median: median(values)
    };
}

const DEATH_CAUSES = [
    "starvation",
    "old age",
    "toxicity"
];

export function summariseEpisodes(dormantEpisodes, activeEpisodes) {
    const reactivated = dormantEpisodes.filter(
        episode => episode.outcome === "reactivation"
    );

    const dormantDeaths = dormantEpisodes.filter(
        episode => episode.outcome === "death"
    );

    const censoredDormant = dormantEpisodes.filter(
        episode => episode.outcome === "censored"
    );

    const completedActive = activeEpisodes.filter(
        episode => episode.outcome !== "censored"
    );

    const fed = completedActive.filter(
        episode => episode.foodConsumed > 0
    );

    const unfed = completedActive.filter(
        episode => episode.foodConsumed === 0
    );

    const redormant = completedActive.filter(
        episode => episode.outcome === "redormancy"
    );

    const activeDeaths = completedActive.filter(
        episode => episode.outcome === "death"
    );

    const censoredActive = activeEpisodes.filter(
        episode => episode.outcome === "censored"
    );

    assert.equal(
        dormantEpisodes.length,
        reactivated.length + dormantDeaths.length + censoredDormant.length
    );

    assert.equal(
        activeEpisodes.length,
        redormant.length + activeDeaths.length + censoredActive.length
    );

    function describeFeeding(episodes) {
        return {
            episodes: episodes.length,
            durationTicks: describe(
                episodes.map(episode => episode.elapsedTicks)
            ),
            foodConsumed: describe(
                episodes.map(episode => episode.foodConsumed)
            ),
            metabolicEnergySpent: describe(
                episodes.map(episode => episode.metabolicEnergySpent)
            )
        };
    }

    return {
        dormancy: {
            entries: dormantEpisodes.length,
            reactivations: reactivated.length,
            deaths: dormantDeaths.length,
            censored: censoredDormant.length,
            reactivationShare: percentage(
                reactivated.length,
                dormantEpisodes.length
            ),
            durationTicks: {
                reactivated: describe(
                    reactivated.map(episode => episode.durationTicks)
                ),
                deceased: describe(
                    dormantDeaths.map(episode => episode.durationTicks)
                ),
                censored: describe(
                    censoredDormant.map(episode => episode.durationTicks)
                )
            },
            deathsByCause: Object.fromEntries(
                DEATH_CAUSES.map(cause => [
                    cause,
                    dormantDeaths.filter(
                        episode => episode.deathCause === cause
                    ).length
                ])
            )
        },

        reactivation: {
            episodes: activeEpisodes.length,
            completed: completedActive.length,
            censored: censoredActive.length,
            redormancy: redormant.length,
            deaths: activeDeaths.length,

            feedingSuccessShare: percentage(
                fed.length,
                completedActive.length
            ),

            unfedRedormancy: redormant.filter(
                episode => episode.foodConsumed === 0
            ).length,

            fed: describeFeeding(fed),
            unfed: describeFeeding(unfed),

            censoredFoodConsumed: sum(
                censoredActive.map(episode => episode.foodConsumed)
            )
        }
    };
}

export function analyseDormancyPair(control, experimental, replay) {
    const { diagnostics, ...replayedRun } = replay;

    assert.deepEqual(replayedRun, experimental);

    assert.equal(control.summary.seed, experimental.summary.seed);
    assert.equal(control.configuration.dormancy.enabled, false);
    assert.equal(experimental.configuration.dormancy.enabled, true);

    assert.equal(
        control.summary.requestedTicks,
        experimental.summary.requestedTicks
    );

    const ticksPerDay = control.configuration.world.ticksPerDay;

    const { dormantEpisodes, activeEpisodes } = diagnostics;

    const episodes = summariseEpisodes(
        dormantEpisodes,
        activeEpisodes
    );

    const summary = experimental.summary;

    assert.equal(
        episodes.dormancy.entries,
        summary.dormancyEntries
    );

    assert.equal(
        episodes.dormancy.reactivations,
        summary.reactivations
    );

    assert.equal(
        episodes.reactivation.episodes,
        summary.reactivations
    );

    assert.deepEqual(
        episodes.dormancy.deathsByCause,
        summary.dormantDeathsByCause
    );

    assert.equal(
        sum(dormantEpisodes.map(episode => episode.durationTicks)),
        summary.totalDormancyTicks
    );

    function observations(run) {
        return run.snapshots.map(snapshot => ({
            tick: snapshot.tick,
            elapsedDays: snapshot.tick / ticksPerDay,
            snapshot
        }));
    }

    return {
        seed: summary.seed,
        control: {
            summary: control.summary,
            observations: observations(control)
        },
        dormancy: {
            summary,
            observations: observations(experimental)
        },
        observedDurationDifferenceDays:
            (summary.completedTicks - control.summary.completedTicks)
            / ticksPerDay,
        episodes
    };
}

export function summariseDormancyCohort(results, diagnostics) {
    assert.ok(results.length > 0);
    assert.equal(results.length, diagnostics.length);

    const controls = results.map(result => result.control.summary);
    const experimental = results.map(result => result.dormancy.summary);

    const controlMeanDays = mean(
        controls.map(summary => summary.completedDays)
    );

    const dormancyMeanDays = mean(
        experimental.map(summary => summary.completedDays)
    );

    const differences = results.map(
        result => result.observedDurationDifferenceDays
    );

    return {
        pairs: results.length,
        controlMeanDays,
        dormancyMeanDays,
        meanDifferenceDays: mean(differences),
        medianDifferenceDays: median(differences),
        relativeMeanChange: controlMeanDays ? (dormancyMeanDays / controlMeanDays - 1) * 100 : null,
        improved: differences.filter(value => value > 0).length,
        unchanged: differences.filter(value => value === 0).length,
        reduced: differences.filter(value => value < 0).length,
        controlCensored: controls.filter(
            summary => summary.censored
        ).length,
        dormancyCensored: experimental.filter(
            summary => summary.censored
        ).length,
        episodes: summariseEpisodes(
            diagnostics.flatMap(record => record.dormantEpisodes),
            diagnostics.flatMap(record => record.activeEpisodes)
        )
    };
}