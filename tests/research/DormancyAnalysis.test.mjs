import test from "node:test";
import assert from "node:assert/strict";

import { summariseEpisodes, summariseDormancyCohort } from "../../experiments/research/EXP-006/DormancyAnalysis.mjs";

test("dormancy outcomes distinguish reactivation, death and censoring", () => {
    const result = summariseEpisodes([
        {
            outcome: "reactivation",
            durationTicks: 30
        },
        {
            outcome: "reactivation",
            durationTicks: 60
        },
        {
            outcome: "death",
            durationTicks: 120,
            deathCause: "old age"
        },
        {
            outcome: "censored",
            durationTicks: 90
        }
    ], []);

    assert.equal(result.dormancy.entries, 4);
    assert.equal(result.dormancy.reactivations, 2);
    assert.equal(result.dormancy.deaths, 1);
    assert.equal(result.dormancy.censored, 1);
    assert.equal(result.dormancy.reactivationShare, 50);
    assert.equal(result.dormancy.durationTicks.reactivated.mean, 45);
    assert.equal(result.dormancy.durationTicks.reactivated.median, 45);

    assert.deepEqual(result.dormancy.deathsByCause, {
        starvation: 0,
        "old age": 1,
        toxicity: 0
    });
});

test("reactivation feeding success excludes censored episodes", () => {
    const result = summariseEpisodes([], [
        {
            outcome: "redormancy",
            elapsedTicks: 100,
            foodConsumed: 2,
            metabolicEnergySpent: 20
        },
        {
            outcome: "redormancy",
            elapsedTicks: 10,
            foodConsumed: 0,
            metabolicEnergySpent: 2
        },
        {
            outcome: "death",
            elapsedTicks: 20,
            foodConsumed: 0,
            metabolicEnergySpent: 4
        },
        {
            outcome: "censored",
            elapsedTicks: 5,
            foodConsumed: 0,
            metabolicEnergySpent: 1
        }
    ]).reactivation;

    assert.equal(result.episodes, 4);
    assert.equal(result.completed, 3);
    assert.equal(result.censored, 1);
    assert.ok(Math.abs(result.feedingSuccessShare - 100 / 3) < 1e-10);
    assert.equal(result.fed.episodes, 1);
    assert.equal(result.unfed.episodes, 2);
    assert.equal(result.unfedRedormancy, 1);
    assert.equal(result.unfed.metabolicEnergySpent.total, 6);
    assert.equal(result.unfed.metabolicEnergySpent.mean, 3);
    assert.equal(result.unfed.durationTicks.median, 15);
});

test("empty episode observations retain undefined statistics", () => {
    const result = summariseEpisodes([], []);

    assert.equal(result.dormancy.entries, 0);
    assert.equal(result.dormancy.reactivationShare, null);
    assert.equal(result.reactivation.feedingSuccessShare, null);
    assert.equal(result.reactivation.unfed.metabolicEnergySpent.mean, null);
    assert.equal(result.reactivation.unfed.metabolicEnergySpent.total, 0);
});

test("cohort persistence includes censored observed durations", () => {
    const results = [
        {
            control: {
                summary: {
                    completedDays: 100,
                    censored: false
                }
            },
            dormancy: {
                summary: {
                    completedDays: 220,
                    censored: true
                }
            },
            observedDurationDifferenceDays: 120
        },
        {
            control: {
                summary: {
                    completedDays: 200,
                    censored: false
                }
            },
            dormancy: {
                summary: {
                    completedDays: 180,
                    censored: false
                }
            },
            observedDurationDifferenceDays: -20
        }
    ];

    const diagnostics = results.map(() => ({
        dormantEpisodes: [],
        activeEpisodes: []
    }));

    const result = summariseDormancyCohort(
        results,
        diagnostics
    );

    assert.equal(result.controlMeanDays, 150);
    assert.equal(result.dormancyMeanDays, 200);
    assert.equal(result.meanDifferenceDays, 50);
    assert.equal(result.medianDifferenceDays, 50);
    assert.equal(result.improved, 1);
    assert.equal(result.reduced, 1);
    assert.equal(result.controlCensored, 0);
    assert.equal(result.dormancyCensored, 1);
});