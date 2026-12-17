import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";

const directory = resolve(
    process.argv[2] ??
    fileURLToPath(new URL("./data/full/", import.meta.url))
);

function load(filename) {
    return JSON.parse(
        readFileSync(join(directory, filename), "utf8")
    );
}

const metadata = load("metadata.json");
const comparisons = load("summary.json");
const ticksPerDay = metadata.configuration.world.ticksPerDay;
const landmarkDay = 160;
const landmarkTick = landmarkDay * ticksPerDay;
const results = [];

function describeObservation(observation, observations) {
    if (!observation) {
        return null;
    }

    const snapshot = observation.snapshot;

    const previous = observations.find(
        item => item.tick === observation.tick - 10 * ticksPerDay
    );

    return {
        day: observation.elapsedDays,
        population: snapshot.population,
        food: snapshot.food,
        lineages: snapshot.lineages,
        nutrients: snapshot.environment.nutrients,
        eligibleCells: observation.eligibleCells,
        toxicityDeaths: snapshot.toxicityDeaths,
        recentBirths: previous ? snapshot.births - previous.snapshot.births : null,
        recentDeaths: previous ? snapshot.deaths - previous.snapshot.deaths : null,
        recentToxicityDeaths: previous ? snapshot.toxicityDeaths - previous.snapshot.toxicityDeaths : null,
        meanDamage: snapshot.physiology.meanDamage,
        exposedShare: snapshot.physiology.exposedShare,
        meanMetabolism: snapshot.averageTraits.metabolism,
        meanFertility: snapshot.averageTraits.fertility,
        meanSpeed: snapshot.averageTraits.speed,
        meanPerception: snapshot.averageTraits.perception,
        meanToxicity: snapshot.averageTraits.toxicity
    };
}

for (const comparison of comparisons) {
    const seed = comparison.seed;
    const evidence = load(`seed-${seed}.json`);

    assert.deepEqual(evidence.comparison, comparison);

    const observations = evidence.control.observations;
    const interventionTick = comparison.experimental.foodFormation.firstAggregationTick;
    const landmark = observations.find(
        observation => observation.tick === landmarkTick
    );

    assert.ok(
        landmark,
        `Missing day ${landmarkDay} observation for seed ${seed}`
    );

    if (interventionTick !== null) {
        assert.ok(
            landmarkTick < interventionTick,
            `Landmark is not pre-intervention for seed ${seed}`
        );
    }

    const beforeIntervention = interventionTick === null ? null : observations.filter(observation => observation.tick < interventionTick).at(-1);

    let outcome;

    if (interventionTick === null) {
        outcome = "No intervention";
    } else if (comparison.survivalDifferenceDays >= 70) {
        outcome = "Substantial gain";
    } else {
        outcome = "Limited or negative gain";
    }

    results.push({
        seed,
        outcome,
        controlSurvival: comparison.control.completedDays,
        experimentalSurvival: comparison.experimental.completedDays,
        survivalDifferenceDays: comparison.survivalDifferenceDays,
        firstInterventionDay: interventionTick === null ? null : interventionTick / ticksPerDay,

        aggregationSuccesses:
            comparison.experimental.foodFormation.aggregationSuccesses,

        day160: describeObservation(
            landmark,
            observations
        ),

        beforeIntervention: describeObservation(
            beforeIntervention,
            observations
        )
    });
}

console.table(
    results.map(result => ({
        seed: result.seed,
        outcome: result.outcome,
        populationDay160: result.day160.population,
        foodDay160: result.day160.food,
        lineagesDay160: result.day160.lineages,
        birthsLast10Days: result.day160.recentBirths,
        deathsLast10Days: result.day160.recentDeaths,
        preInterventionPopulation:
            result.beforeIntervention?.population ?? null,
        aggregations: result.aggregationSuccesses,
        survivalGain: Number(
            result.survivalDifferenceDays.toFixed(2)
        )
    }))
);

console.log("\nDetailed diagnostic results:\n");
console.log(JSON.stringify(results, null, 4));

const output = process.argv[3];

if (output) {
    writeFileSync(
        resolve(output),
        JSON.stringify(results, null, 4) + "\n",
        {
            encoding: "utf8",
            flag: "wx"
        }
    );
}
