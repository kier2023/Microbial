import assert from "node:assert/strict";

import { summariseEpisodes } from "../EXP-006/DormancyAnalysis.mjs";
import { verifyMatchedGenesis } from "./ReactivationRun.mjs";

const DEATH_CAUSES = [
    "starvation",
    "old age",
    "toxicity"
];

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

function difference(control, experimental) {
    return control === null || experimental === null ? null : experimental - control;
}

function describeDifferences(values) {
    const valid = values.filter(value => value !== null);

    return {
        pairs: valid.length,
        unavailable: values.length - valid.length,
        mean: mean(valid),
        median: median(valid),
        minimum: valid.length ? Math.min(...valid) : null,
        maximum: valid.length ? Math.max(...valid) : null,
        increased: valid.filter(value => value > 0).length,
        unchanged: valid.filter(value => value === 0).length,
        decreased: valid.filter(value => value < 0).length
    };
}

export function summariseRun(run) {
    const { summary, diagnostics } = run;
    const { dormantEpisodes, activeEpisodes } = diagnostics;

    const episodes = summariseEpisodes(
        dormantEpisodes,
        activeEpisodes
    );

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

    assert.equal(
        sum(dormantEpisodes.map(episode => episode.preventedReactivations)),
        summary.preventedReactivations
    );

    const preventedEpisodes = dormantEpisodes.filter(
        episode => episode.preventedReactivations > 0
    );

    const reactivation = episodes.reactivation;

    const activeDeaths = activeEpisodes.filter(
        episode => episode.outcome === "death"
    );

    return {
        summary,
        episodes,
        feeding: {
            completedEpisodes: reactivation.completed,
            censoredEpisodes: reactivation.censored,
            fedEpisodes: reactivation.fed.episodes,
            unfedEpisodes: reactivation.unfed.episodes,
            feedingSuccessShare: reactivation.feedingSuccessShare,
            unfedShare: percentage(
                reactivation.unfed.episodes,
                reactivation.completed
            ),
            unfedRedormancy: reactivation.unfedRedormancy,
            meanUnfedEnergySpent: reactivation.unfed.metabolicEnergySpent.mean,
            totalUnfedEnergySpent: reactivation.unfed.metabolicEnergySpent.total
        },
        prevented: {
            opportunities: summary.preventedReactivations,
            affectedEpisodes: preventedEpisodes.length,
            reactivated: preventedEpisodes.filter(
                episode => episode.outcome === "reactivation"
            ).length,
            deceased: preventedEpisodes.filter(
                episode => episode.outcome === "death"
            ).length,
            censored: preventedEpisodes.filter(
                episode => episode.outcome === "censored"
            ).length
        },
        mortality: {
            dormantDeaths: summary.dormantDeaths,
            dormantDeathsByCause: summary.dormantDeathsByCause,
            dormantDeathsPerMillionTicks: summary.totalDormancyTicks ? summary.dormantDeaths / summary.totalDormancyTicks * 1_000_000 : null,
            activeDeaths: activeDeaths.length,
            activeDeathsByCause: Object.fromEntries(
                DEATH_CAUSES.map(cause => [
                    cause,
                    activeDeaths.filter(
                        episode => episode.deathCause === cause
                    ).length
                ])
            )
        }
    };
}

export function analyseReactivationPair(control, experimental) {
    verifyMatchedGenesis(control, experimental);

    const baseline = summariseRun(control);
    const treatment = summariseRun(experimental);

    assert.equal(baseline.prevented.opportunities, 0);

    return {
        seed: control.summary.seed,
        control: baseline,
        experimental: treatment,
        differences: {
            observedDurationDays: difference(
                baseline.summary.completedDays,
                treatment.summary.completedDays
            ),
            unfedSharePoints: difference(
                baseline.feeding.unfedShare,
                treatment.feeding.unfedShare
            ),
            meanUnfedEnergySpent: difference(
                baseline.feeding.meanUnfedEnergySpent,
                treatment.feeding.meanUnfedEnergySpent
            ),
            totalUnfedEnergySpent: difference(
                baseline.feeding.totalUnfedEnergySpent,
                treatment.feeding.totalUnfedEnergySpent
            ),
            dormantDeaths: difference(
                baseline.mortality.dormantDeaths,
                treatment.mortality.dormantDeaths
            ),
            dormantDeathsPerMillionTicks: difference(
                baseline.mortality.dormantDeathsPerMillionTicks,
                treatment.mortality.dormantDeathsPerMillionTicks
            ),
            remainingNutrients: difference(
                baseline.summary.remainingNutrients,
                treatment.summary.remainingNutrients
            )
        }
    };
}

function summariseCondition(runs) {
    const completedEpisodes = sum(
        runs.map(run => run.feeding.completedEpisodes)
    );

    const fedEpisodes = sum(
        runs.map(run => run.feeding.fedEpisodes)
    );

    const unfedEpisodes = sum(
        runs.map(run => run.feeding.unfedEpisodes)
    );

    const totalUnfedEnergySpent = sum(
        runs.map(run => run.feeding.totalUnfedEnergySpent)
    );

    const dormantDeaths = sum(
        runs.map(run => run.mortality.dormantDeaths)
    );

    const totalDormancyTicks = sum(
        runs.map(run => run.summary.totalDormancyTicks)
    );

    return {
        ecosystems: runs.length,
        meanObservedDays: mean(
            runs.map(run => run.summary.completedDays)
        ),
        extinct: runs.filter(
            run => run.summary.extinct
        ).length,
        censored: runs.filter(
            run => run.summary.censored
        ).length,
        feeding: {
            completedEpisodes,
            fedEpisodes,
            unfedEpisodes,
            censoredEpisodes: sum(
                runs.map(run => run.feeding.censoredEpisodes)
            ),
            meanSeedUnfedShare: mean(
                runs.map(run => run.feeding.unfedShare).filter(value => value !== null)
            ),
            pooledUnfedShare: percentage(
                unfedEpisodes,
                completedEpisodes
            ),
            unfedRedormancy: sum(
                runs.map(run => run.feeding.unfedRedormancy)
            ),
            meanUnfedEnergySpent: unfedEpisodes ? totalUnfedEnergySpent / unfedEpisodes : null,
            totalUnfedEnergySpent
        },
        prevented: {
            opportunities: sum(
                runs.map(run => run.prevented.opportunities)
            ),
            affectedEpisodes: sum(
                runs.map(run => run.prevented.affectedEpisodes)
            ),
            reactivated: sum(
                runs.map(run => run.prevented.reactivated)
            ),
            deceased: sum(
                runs.map(run => run.prevented.deceased)
            ),
            censored: sum(
                runs.map(run => run.prevented.censored)
            )
        },
        mortality: {
            dormantDeaths,
            totalDormancyTicks,
            dormantDeathsPerMillionTicks: totalDormancyTicks ? dormantDeaths / totalDormancyTicks * 1_000_000 : null,
            dormantDeathsByCause: Object.fromEntries(
                DEATH_CAUSES.map(cause => [
                    cause,
                    sum(runs.map(run => run.mortality.dormantDeathsByCause[cause]))
                ])
            ),
            activeDeaths: sum(
                runs.map(run => run.mortality.activeDeaths)
            ),
            activeDeathsByCause: Object.fromEntries(
                DEATH_CAUSES.map(cause => [
                    cause,
                    sum(runs.map(run => run.mortality.activeDeathsByCause[cause]))
                ])
            )
        },
        meanRemainingNutrients: mean(
            runs.map(run => run.summary.remainingNutrients)
        ),
        maximumConservationError: Math.max(
            ...runs.map(run => run.summary.maximumConservationError)
        ),
        maximumToxinError: Math.max(
            ...runs.map(run => run.summary.maximumToxinError)
        )
    };
}

export function summariseReactivationCohort(results) {
    assert.ok(results.length > 0);

    const control = summariseCondition(
        results.map(result => result.control)
    );

    const experimental = summariseCondition(
        results.map(result => result.experimental)
    );

    const fields = Object.keys(results[0].differences);

    return {
        pairs: results.length,
        control,
        experimental,
        relativePersistenceChange: control.meanObservedDays ? (experimental.meanObservedDays / control.meanObservedDays - 1) * 100 : null,
        pairedDifferences: Object.fromEntries(
            fields.map(field => [
                field,
                describeDifferences(
                    results.map(result => result.differences[field])
                )
            ])
        )
    };
}