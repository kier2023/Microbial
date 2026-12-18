# EXP-005 — Spatial coupling of resource availability and environmental toxicity

**Initiated:** 18 December 2026  
**Engine:** Observation (v1.2.0)  
**Engine revision:** `06abe26025e2af3ce5cf4193bc0637787b3aae66`  
**Completed:** 18 December 2026  
**Status:** Completed  
**Classification:** Observational investigation

[Research index](../../README.md) · [Scientific methodology](../../../docs/METHODOLOGY.md) · [Research discussion](https://github.com/kier2023/Microbial/discussions/12)

## Abstract

Previous investigations established that Microbial ecosystems can become extinct despite retaining substantial environmental nutrient reserves.

EXP-004 demonstrated that improving local nutrient accessibility through experimental substrate aggregation increased mean ecosystem survival without preventing eventual extinction.

Subsequent observations identified concentrations of remaining food within regions of elevated environmental toxicity.

EXP-005 investigates whether resource availability and environmental toxicity become spatially coupled, and whether this relationship changes during ecosystem collapse.

No biological intervention was introduced. Twenty seeded ecosystems reached extinction between 165.99 and 180.55 biological days. Mean spatial enrichment increased from 7.60 to 46.87 percentage points across the two extinction-aligned observation windows, with an increase in every seed. At extinction, 19 of 20 ecosystems exhibited positive spatial enrichment and 17 contained a majority of their remaining food within harmful cells. A post-hoc diagnostic of seed 15 demonstrated that starvation could occur even when substantial food remained outside harmful cells. These observations support a spatial association between resource availability and toxicity, but do not establish a causal feedback mechanism or an exclusive cause of extinction.

The six-question protocol below preserves the original rationale and pilot-informed analysis specification; the completed findings follow it.

## 1. Why? — Scientific rationale

Food formation, environmental toxicity and nutrient recovery are implemented as distinct but interacting ecological mechanisms.

Decomposition can release recoverable nutrients and toxic substrate within the same environmental region.

As environmental nutrient reserves become fragmented, locally recovered nutrients may become increasingly important to food formation.

This creates the possibility that resources capable of sustaining organisms become concentrated within environments that cause physiological damage.

The investigation seeks to distinguish resource scarcity from potentially harmful resource accessibility.

## 2. How? — Hypothesised mechanism

The following mechanism is proposed for investigation:

```mermaid
flowchart TD
    A["Organism dies"] --> B["Local decomposition"]
    B --> C["Nutrients recovered locally"]
    B --> D["Toxins released locally"]
    C --> E["Local food formation"]
    E --> F["Foraging organisms enter contaminated regions"]
    D --> F
    F --> G["Further cellular damage and mortality"]
    G -.-> A
```

This mechanism is a hypothesis, not an established experimental finding.

Spatial co-location could also arise because organisms die in regions where food is already concentrated.

## 3. At what cost? — Ecological trade-offs

Nutrient recycling may improve local resource availability while decomposition-associated toxicity increases environmental hazards.

Organisms may consequently encounter a trade-off between acquiring food and avoiding harmful exposure.

The investigation does not introduce toxin avoidance, toxin resistance, alternative feeding mechanisms or additional resource expenditure.

## 4. What do we predict? — Research hypotheses

### Research hypothesis

Food particles become disproportionately concentrated within harmful environmental cells, particularly during late ecosystem development.

### Null hypothesis

Food particles do not exhibit consistent enrichment within harmful environmental cells across the investigated ecosystems.

### Predicted observations

- A greater proportion of food particles than environmental cells occupies harmful regions.
- Spatial food-to-toxicity enrichment increases during late ecosystem development.
- Food may remain available while physiological condition deteriorates.
- The magnitude and timing of these relationships vary between seeds.

### Contradictory observations

- Food remains predominantly outside harmful environmental cells.
- Food concentration within harmful regions is comparable to or lower than background harmful environmental coverage.
- Spatial enrichment does not increase during late ecosystem development.
- Population decline occurs without detectable food-to-toxicity coupling.

## 5. How do we verify it? — Experimental methodology

### 5.1 Configuration

| Parameter | Value |
| --- | --- |
| Engine | Observation v1.2.0 |
| Seeds | 1–20 |
| Ecosystems | 20 |
| Requested duration | 1,000 biological days |
| Maximum ticks per ecosystem | 300,000 |
| Ticks per biological day | 300 |
| Observation interval | 300 ticks |
| World dimensions | 1,600 × 1,000 |
| Environmental cell size | 20 |
| Environmental cells | 4,000 |
| Founding population | 50 |
| Initial substrate budget | 10,000 units |
| Harmful exposure threshold | 0.01 substrate units per cell |
| Random generator | LCG-32 |
| Biological intervention | None |

The complete execution configuration and provenance will be recorded alongside the experimental evidence.

### 5.2 Observation boundaries

Observations will be recorded at:

- Ecosystem genesis.
- Each completed biological day.
- Complete ecosystem extinction, or the requested duration limit.

Terminal observations must not duplicate an existing observation tick.

### 5.3 Primary spatial measurements

For each observation, record:

- Total number of environmental cells.
- Number of harmful environmental cells.
- Number of food particles.
- Number of food particles within harmful cells.
- Number of distinct cells containing food.
- Number of distinct harmful cells containing food.
- Number of cells eligible for ordinary food formation.

A cell is classified as harmful when its toxin concentration exceeds the configured exposure threshold.

### 5.4 Derived spatial measurements

Harmful environmental coverage:

    harmful cells / total cells × 100

Harmful food share:

    food particles in harmful cells / total food particles × 100

Spatial enrichment difference:

    harmful food share - harmful environmental coverage

Spatial enrichment ratio: 

    harmful food share / harmful environmental coverage

An enrichment ratio greater than one indicates that food particles occupy harmful cells disproportionately relative to uniform spatial placement.

Undefined measurements must be recorded as null, rather than zero.

The uniform spatial reference is descriptive and does not represent a controlled counterfactual ecosystem.

### 5.5 Supporting biological measurements

Record the corresponding historical biological observations, including:

- Living population.
- Births and deaths.
- Toxicity-related deaths.
- Mean cellular damage.
- Proportion of damaged organisms.
- Proportion of currently exposed organisms.
- Available environmental nutrients.
- Active toxic substrate.
- Toxin production and degradation.
- Substrate conservation error.

### 5.6 Comparative analysis

Report trajectories separately for every seed.

For ecosystems reaching extinction, compare the final ten biological days before extinction with the preceding ten-day interval.

Record terminal observations separately from these living-population comparisons.

Report the seed-level enrichment measurements and their variation, rather than treating consecutive observations from the same ecosystem as independent experimental repetitions.

Duration-limited ecosystems must be identified separately.

### Pilot-informed analysis specification

Following pilot verification and before full evidence collection, the comparative analysis is specified as follows:

- Earlier window: elapsed time from extinction minus 20 biological days, inclusive, to extinction minus 10 biological days, exclusive.
- Later window: elapsed time from extinction minus 10 biological days, inclusive, to extinction, exclusive.
- Calculate arithmetic means of defined daily observations within each window.
- Use the change in mean spatial enrichment difference as the primary comparative measurement.
- Report enrichment ratios alongside absolute counts and percentage-point differences because ratios are sensitive to small harmful-coverage denominators.
- Report the number of valid observations contributing to each measurement. Undefined values must not be replaced with zero.
- Report ecosystems without sufficient observation history and duration-limited ecosystems separately.

Comparisons are conducted at the ecosystem (seed) level.

Pilot results are exploratory, and the full dataset includes the pilot seeds. The full investigation therefore does not constitute an independent replication of the pilot.

### 5.7 Verification

Before collecting full experimental evidence:

- Verify all spatial measurements using synthetic environments.
- Verify zero-denominator handling.
- Verify environmental boundary classification.
- Verify that observation does not modify ecosystem state.
- Verify that observation does not consume random numbers.
- Compare instrumented trajectories with uninstrumented trajectories under identical seeds and configuration.
- Verify substrate, toxin and population accounting.

Pilot replays will use seeds 1, 2 and 4.

All 20 full experimental runs will be retained, including results that contradict the research hypotheses.

### 5.8 Evidence preservation

Original observations will be recorded as machine-readable JSON.

Execution metadata, summaries, analysis and derived research figures will be maintained separately.

Existing research archives must not be modified or overwritten.

## 6. What can't we conclude? — Scientific limitations

Spatial correlation does not establish causation.

Food may attract organisms into contaminated regions, but mortality within previously resource-rich regions may itself create contamination.

Daily observations cannot establish the exact temporal ordering of individual feeding, exposure, death and decomposition events.

Further event-level diagnostics or controlled interventions may be necessary to distinguish competing explanations.

The selected seeds overlap with previous investigations and therefore do not constitute an independent validation cohort.

Microbial remains a computational abstraction. Findings cannot be directly generalised to real microbial ecosystems.

The objective is to understand extinction, not necessarily to prevent it.


## Results

### Execution and numerical acceptance

The pilot comprised seeds 1, 2 and 4. The full cohort comprised seeds 1–20, each requested to run for 1,000 biological days (300,000 ticks) or until extinction. Every instrumented run was compared with an uninstrumented baseline using the same seed and configuration. The runner recorded matching summaries, all historical biological observations, chronicles and lineage statistics. These are recorded replay-verification results, not independent ecological replicates.

| Measurement | Full cohort |
| --- | ---: |
| Ecosystems | 20 |
| Extinct ecosystems | 20 |
| Duration-limited ecosystems | 0 |
| Completed biological ticks (instrumented runs) | 1,025,986 |
| Historical observations | 3,448 |
| Mean survival (biological days) | 171.00 |
| Minimum survival (biological days) | 165.99 |
| Maximum survival (biological days) | 180.55 |
| Maximum observed substrate conservation error | 8.004 × 10⁻¹¹ substrate units |
| Maximum observed toxin accounting error | 2.342 × 10⁻⁹ substrate units |
| Recorded deaths (including founding organisms) | 10,484 |
| Recorded toxicity deaths | 1,945 |

Numerical acceptance was independent of survival. All recorded observations met the substrate and toxin accounting tolerance of 10⁻⁷ substrate units. The 20 full-cohort replays recorded 3,448 matching biological observations. Five pilot and 22 full evidence files were checksum-verified; all three pilot raw files were byte-identical to the corresponding full-cohort files (522 pilot observations). Pilot observations are not added to the full-cohort sample size or treated as independent replication.

### Primary outcome — extinction-aligned spatial enrichment

All 20 seeds provided ten living-population observations in each of the predefined windows. The terminal extinction observation was excluded.

The primary outcome is the percentage of food particles located within harmful environmental cells minus the percentage of environmental cells classified as harmful. The following results are equal-weight means of seed-level window means. Change is later minus earlier.

| Primary measurement | Result |
| --- | ---: |
| Comparable seeds | 20 |
| Earlier mean enrichment (percentage points) | 7.60 |
| Later mean enrichment (percentage points) | 46.87 |
| Mean change (percentage points) | +39.27 |
| Median change (percentage points) | +38.58 |
| Minimum change (percentage points; seed 13) | +14.24 |
| Maximum change (percentage points; seed 10) | +67.43 |
| Increased / unchanged / decreased | 20 / 0 / 0 |

![Paired pre-extinction spatial enrichment](figures/pre-extinction-spatial-enrichment.png)

**Figure 1.** Earlier and later window means of spatial enrichment. Each connection denotes the same seed, not an experimental treatment pair. [Figure data (CSV)](figures/pre-extinction-spatial-enrichment.csv).

![Change in pre-extinction spatial enrichment by seed](figures/change-in-pre-extinction-spatial-enrichment.png)

**Figure 2.** Seed-level change in mean spatial enrichment. Every observed change was positive. [Figure data (CSV)](figures/change-in-pre-extinction-spatial-enrichment.csv).

The finding supports the specified observational prediction: food became more disproportionately concentrated in harmful environmental cells during the final stages of the observed ecosystems. It is a descriptive result for this cohort, not a formal rejection of the null hypothesis or evidence of a causal treatment effect.

### Supporting ecological and physiological measurements

| Measurement | Earlier mean | Later mean | Mean change | Increased / decreased seeds |
| --- | ---: | ---: | ---: | ---: |
| Harmful environmental coverage (%) | 12.33 | 11.73 | −0.59 pp | 9 / 11 |
| Food in harmful cells (%) | 19.93 | 58.60 | +38.67 pp | 20 / 0 |
| Food particles in harmful cells | 7.06 | 35.63 | +28.57 | 20 / 0 |
| Total food particles | 34.03 | 52.60 | +18.57 | 15 / 5 |
| Cells eligible for ordinary food formation | 2,608.84 | 613.99 | −1,994.85 | 0 / 20 |
| Living population | 17.00 | 9.62 | −7.38 | 0 / 20 |
| Mean cellular damage (%) | 11.31 | 19.04 | +7.73 pp | 17 / 3 |
| Damaged organisms (%) | 42.88 | 57.75 | +14.86 pp | 19 / 1 |
| Currently exposed organisms (%) | 13.05 | 19.70 | +6.65 pp | 17 / 3 |
| Environmental nutrients (substrate units) | 4,241.27 | 3,964.03 | −277.24 | 0 / 20 |
| Active toxic substrate (substrate units) | 25.90 | 27.37 | +1.47 | 13 / 7 |

All changes are derived from unrounded seed-level measurements; rounding may produce small apparent discrepancies. All listed comparisons include 20 seeds. Percentage-point changes (pp) are differences of percentages, not relative percentage increases.

The marked increase in food located within harmful cells occurred without an increase in average harmful environmental coverage. Food particle counts in harmful regions increased across every seed even as local nutrient eligibility and population declined. These observations are consistent with a growing concentration of usable resources in harmful regions, rather than uniform environmental contamination.

Mean damage, damaged share and current exposure did not increase in every ecosystem. The enrichment ratio also increased in all 20 comparable seeds (cohort means 5.96 and 46.99; median seed-level change +3.04). Ratios are highly sensitive to very small harmful-coverage denominators and are undefined when coverage is zero. Absolute counts and percentage-point differences are therefore the principal evidence.

### Terminal spatial distribution

At complete extinction, all 20 ecosystems retained food particles (23–146 per ecosystem) and environmental nutrients (3,832.19–3,947.47 substrate units). Food particles are distinct from nutrients dispersed through the medium; neither count nor reserve implies that an organism can consume the resource.

- 19 of 20 ecosystems exhibited positive spatial enrichment at the terminal observation.
- 17 of 20 had more than half of their remaining food in harmful cells.
- Seed 15 had no harmful cells at its terminal observation, and its 67 remaining food particles were outside harmful cells. Its enrichment difference was zero; its enrichment ratio was undefined.

![Spatial distribution at the terminal observation](figures/spatial-distribution-at-the-terminal-observation.png)

**Figure 3.** Harmful environmental coverage and harmful food share at the terminal observation of each seed. A zero-height bar represents a measured zero, not missing data. [Figure data (CSV)](figures/spatial-distribution-at-the-terminal-observation.csv).

### Illustrative trajectory — seed 2

Seed 2 reached extinction at day 170.70, with 97 food particles remaining. At its terminal observation, 91 particles (93.81%) occupied harmful cells, which covered 744 of the 4,000 environmental cells (18.60%).

![Food and environmental toxicity through biological time, seed 2](figures/seed-2-spatial-coupling.png)

**Figure 4.** Daily and terminal observations of spatial coupling for one selected seed. The share of food in harmful cells increased during the late decline, while harmful environmental coverage remained much lower. [Figure data (CSV)](figures/seed-2-spatial-coupling.csv).

This selected trajectory illustrates the cohort finding, not an independent test of a decomposition-to-toxicity feedback loop. The measurements do not distinguish preferential accumulation from differential consumption, food formation at death sites or other spatial processes.

### Exploratory post-hoc diagnostic — seed 15

Seed 15 provides an important contrasting observation. It retained 67 food particles and 3,832.19 environmental nutrient units at extinction on day 180.55; there were zero cells eligible for ordinary food formation and zero harmful cells at that terminal observation. Its lifetime mortality included 398 starvation deaths, ten old-age deaths and 47 toxicity deaths. All 40 deaths during its final 20 biological days were recorded as starvation; no deaths in that period were attributed to toxicity.

The diagnostic replay checked the archived source checksum and reproduced the original historical observations, chronicle and lineage statistics. It then recorded every pre-step state of the final survivor (organism 454) from day 177 until extinction.

| Foraging measurement | Observed result |
| --- | ---: |
| Observed ticks as sole survivor | 1,065 |
| Inherited perception range (world units) | 107.50 |
| Ticks with nearest food within perception | 18 |
| Ticks with detected food target | 18 |
| Ticks without detected target | 1,047 (98.31%) |
| Minimum observed food distance (world units) | 69.97 |
| Food particles consumed during trace | 0 |
| Starting energy (day 177) | 175.96 |
| Terminal energy (day 180.55) | 0 |

![Seed 15 terminal resource isolation](figures/seed-15-terminal-resource-isolation.png)

**Figure 5.** Nearest food distance and inherited perception over the final survivor's 1,065 pre-step observations. No artificial terminal foraging measurement is appended. Food was beyond the perception range for most of the trace. [Figure data (CSV)](figures/seed-15-terminal-resource-isolation.csv).

![Seed 15 terminal energy depletion](figures/seed-15-terminal-energy-depletion.png)

**Figure 6.** Survivor energy across the same period, including the recorded final post-step state at day 180.55. The CSV contains 1,066 distinct time points: 1,065 pre-step states and one terminal energy state. [Figure data (CSV)](figures/seed-15-terminal-energy-depletion.csv).

The final survivor exhausted its energy without consuming food during the trace. It detected a target only shortly before extinction. This is evidence of spatial resource isolation in the observed case: food existed but was not within sensory range for most of the observation period. It does not establish that altered perception, movement or food distribution would have prevented extinction. The trace was selected after examining the full cohort and must not be treated as a prespecified cohort-level outcome.

## Conclusion

EXP-005 supports the observational hypothesis of increased spatial food-to-toxicity enrichment before extinction. All 20 comparable seeds experienced an increase, with a cohort mean paired change of +39.27 percentage points. The finding is accompanied by declining local nutrient eligibility, falling populations, and heterogeneous physiological deterioration.

The observations do not establish that spatial coupling causes extinction or that all ecosystems share the same causal pathway. Seed 15 is a counterexample to a simple account in which terminal food contamination or directly attributed toxicity deaths explain all extinction. It experienced late starvation despite food remaining in the environment. Earlier toxin exposure, nutrient fragmentation, local food formation, movement and demographic decline may still have interacted.

The hypothesised feedback loop remains a plausible mechanism, not an established causal finding. Daily samples do not isolate the ordering of individual deaths, decomposition, food formation, exposure and feeding. The selected seeds overlap previous investigations and include the pilot seeds. Findings apply only to the simulated model under the recorded configuration and cannot be generalised directly to real microbial ecosystems.

Future investigation should distinguish resource formation, distribution, detection, consumption and exposure at event level, including whether toxicity is a contributor to or consequence of population collapse. Any controlled intervention should be separately specified, retain the baseline configuration and preserve unfavourable outcomes. No production biological mechanism or parameter was altered in EXP-005.

## Research evidence and reproducibility

| Record | Location |
| --- | --- |
| Pilot execution metadata, summary, original checksum manifest and seed evidence | [data/pilot/](data/pilot/) |
| Full execution metadata, summary, original checksum manifest and seed evidence | [data/full/](data/full/) |
| Derived matched-window analysis | [data/analysis.json](data/analysis.json) |
| Exploratory seed-15 diagnostic replay | [data/seed-15-diagnostics.json](data/seed-15-diagnostics.json) |
| Six research figures and accompanying plotted data | [figures/](figures/) |
| Spatial observation and replay implementation | [SpatialDiagnostics.mjs](SpatialDiagnostics.mjs), [SpatialRun.mjs](SpatialRun.mjs), [run.mjs](run.mjs) |
| Window analysis and diagnostic replay scripts | [SpatialAnalysis.mjs](SpatialAnalysis.mjs), [analyse.mjs](analyse.mjs), [diagnose-seed-15.mjs](diagnose-seed-15.mjs) |
| Archive verification | [VerifyArchive.mjs](VerifyArchive.mjs), [archive checker](../../verify-archive.mjs) |
| Research Visualiser | [Tool documentation](../../tools/research-visualiser/README.md) |

The recorded full execution revision is `f251e9ccf1cb2187913cd69ba7e09d14b73d163f`; the pilot revision is `10ade1415bbe54eb9107b92c072a712e2019dcc8`. Both recorded an unchanged engine relative to `06abe26025e2af3ce5cf4193bc0637787b3aae66`, a clean working tree, Node.js v24.22.3, Windows x64 and the LCG-32 random generator. The derived analysis references the full original checksum manifest (SHA-256 `9df422f7b7e59d7dafe103a6dc87fb4be9c9616257da58920089963a8a7efc34`).

From the repository root, run the tests, verify archived evidence and reproduce the analysis without writing files:

```sh
node --test
node experiments/verify-archive.mjs
node experiments/research/EXP-005/analyse.mjs
node experiments/research/EXP-005/diagnose-seed-15.mjs
```

The last command replays seed 15 against the production engine and asserts agreement with stored biological history. Archive verification itself does not execute the biological engine; it checks original hashes, recorded replay verification, observation and accounting invariants, pilot identity, derived analysis, diagnostic consistency, CSV values and PNG signatures/dimensions. The original daily evidence does not contain a complete individual mortality log, so the archive checker checks diagnostic mortality against the bounds and totals available in the historical snapshots. The diagnostic replay script is required to independently reproduce the individual death records. PNG checks do not independently establish the correctness of rendered pixels.

To collect independent replay files, use a clean detached worktree at the full execution revision and a new output directory outside the existing archive:

```sh
git worktree add --detach ../Microbial-exp005-replay f251e9ccf1cb2187913cd69ba7e09d14b73d163f
cd ../Microbial-exp005-replay
node experiments/research/EXP-005/run.mjs 1-20 1000 ../exp005-replay-evidence
```

Do not overwrite original evidence or count a deterministic replay as an additional independent ecosystem. The figure CSVs reproduce the plotted values from the derived analysis and diagnostic records; they are not additional original experimental measurements.
