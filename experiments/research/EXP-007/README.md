# EXP-007 — Environmental toxicity and physiological reactivation

| Field | Value |
| --- | --- |
| Experiment identifier | EXP-007 |
| Status | Completed |
| Protocol established | 20 December 2026 |
| Reference release | Persistence — v1.3.0 |
| Reference revision | 29de346 |
| Evidence collected | 20 December 2026 |
| Execution revision | 842b23103f556c0022967c133c6e6fa686df9cde |
| Research proposal | [#24](https://github.com/kier2023/Microbial/issues/24) |
| Investigation type | Controlled comparative experiment |

## 1. Scientific rationale

EXP-005 identified increasing spatial enrichment of food within harmful environmental regions preceding ecosystem extinction.

EXP-006 demonstrated that physiological dormancy increased observed ecosystem persistence across five matched seed pairs. However, 40.70% of completed reactivation episodes ended without successful feeding.

The existing biological model already requires detectable and geometrically reachable food before physiological reactivation. However, environmental toxicity at the selected food location is not considered when determining whether reactivation should occur.

This investigation will determine whether incorporating environmental toxicity into physiological reactivation reduces unsuccessful feeding episodes and their associated energy expenditure.

The objective is to evaluate this mechanism, not to guarantee ecosystem survival.

## 2. Microbial 6Q assessment

### Q1 — Why?

Determine whether environmental toxicity contributes to unsuccessful physiological reactivation and whether toxicity-aware reactivation improves feeding outcomes and ecosystem persistence.

### Q2 — How?

Introduce an optional environmental toxicity assessment during existing dormant sensing behaviour.

An organism remains eligible for reactivation only when:

- Food is detectable within its inherited perception range.
- The selected food source is geometrically reachable.
- The organism remains alive following physiological expenditure.
- Environmental toxicity at the selected food location does not exceed the established exposure threshold.

Organisms prevented from reactivating remain dormant and continue their existing biological processes.

```mermaid
flowchart TD
    A[Dormant organism] --> B{Sensing interval reached?}
    B -->|No| A
    B -->|Yes| C{Reachable food detected?}
    C -->|No| A
    C -->|Yes| D{Target toxicity exceeds threshold?}
    D -->|Yes| E[Remain dormant]
    D -->|No| F[Reactivate if alive]
    E --> A
    F --> G[Existing active behaviour]
```

No alternative food selection, pathfinding, active foraging behaviour or inherited characteristics will be introduced.

### Q3 — At what cost?

Remaining dormant continues to incur baseline metabolic expenditure, periodic sensing expenditure, ageing and environmental toxicity exposure.

Preventing reactivation may reduce unsuccessful foraging expenditure but could also prevent organisms from exploiting food within harmful environments.

The mechanism must not create energy, substrate or additional protection against environmental toxicity.

### Q4 — What do we predict?

The primary hypothesis is that toxicity-aware reactivation reduces the proportion of completed reactivation episodes ending without feeding.

Secondary hypotheses include:

- Reduced cumulative energy expenditure during unsuccessful reactivation episodes.
- Changes in mortality during dormancy and following reactivation.
- Changes in observed ecosystem persistence.
- Changes in environmental resource utilisation.

Alternative outcomes include increased dormant starvation, reduced resource utilisation or no meaningful improvement in feeding outcomes.

Negative and contradictory findings will be preserved.

### Q5 — How do we verify it?

Conduct matched-seed comparative experiments with physiological dormancy enabled in both conditions.

The independent variable is whether environmental toxicity is considered during physiological reactivation.

Verify biological invariants, deterministic reproducibility, physiological transitions, population accounting and substrate conservation.

Preserve original evidence, derived analyses and experimental configuration.

### Q6 — What can't we conclude?

This investigation evaluates a simplified computational representation of environmental toxicity and physiological reactivation.

It does not establish equivalent sensory mechanisms or behaviour in natural microbial populations.

Toxicity at a selected food location does not establish the safety of the route towards that location.

The investigation does not establish that unsuccessful reactivation episodes are the sole cause of ecosystem extinction.

## 3. Proposed biological configuration

| Parameter | Control | Experimental |
| --- | --- | --- |
| Physiological dormancy | Enabled | Enabled |
| Toxicity-aware reactivation | Disabled | Enabled |
| Dormancy entry energy threshold | 0.25 | 0.25 |
| Dormant metabolic multiplier | 0.10 | 0.10 |
| Dormant sensing interval | 30 ticks | 30 ticks |
| Environmental toxicity threshold | 0.01 | 0.01 |
| Ageing multiplier | 1.00 | 1.00 |

All other biological and environmental parameters remain unchanged from the reference release.

The existing environmental toxicity exposure threshold will be reused rather than introducing an independently tuned threshold.

## 4. Experimental protocol

| Parameter | Value |
| --- | --- |
| Independent seeds | 1–20 |
| Matched seed pairs | 20 |
| Total ecosystem runs | 40 |
| Maximum biological duration | 220 days |
| Maximum biological ticks | 66,000 per run |
| Early termination | Complete ecosystem extinction |
| Historical observation interval | One biological day |

Ecosystems surviving the observation limit must be recorded as right-censored rather than extinct.

Individual reactivation episodes are not independent ecosystem replicates. Primary comparisons will therefore be performed across matched ecosystem pairs.

Incomplete reactivation episodes must be distinguished from completed episodes. Ecosystems without completed reactivation episodes must not be assigned an artificial feeding success rate.

## 5. Proposed measurements

### Primary measurements

- Completed reactivation episodes.
- Reactivation episodes resulting in feeding.
- Reactivation episodes ending without feeding.
- Proportion of completed reactivation episodes ending without feeding.

### Secondary measurements

- Cumulative dormancy entries.
- Cumulative physiological reactivations.
- Reactivation opportunities prevented by environmental toxicity.
- Energy expenditure during unsuccessful reactivation episodes.
- Dormancy and reactivation episode durations.
- Dormant mortality by biological cause.
- Mortality following physiological reactivation.
- Active and dormant population dynamics.
- Surviving founding lineages.
- Observed ecosystem persistence.
- Remaining environmental nutrient reserves.
- Substrate conservation error.

Prevented reactivation opportunities represent individual sensing observations rather than unique organisms or dormancy episodes.

## 6. Numerical and biological acceptance criteria

- Disabling toxicity-aware reactivation preserves existing biological behaviour.
- Reactivation remains dependent on detectable and geometrically reachable food.
- Toxicity exceeding the established threshold prevents reactivation.
- Toxicity equal to or below the threshold permits otherwise eligible reactivation.
- Prevented reactivation does not suspend ageing, metabolism or environmental toxicity exposure.
- Death remains irreversible.
- Living population equals active plus dormant population.
- Organism identities and lineage integrity remain preserved.
- Environmental concentrations remain non-negative.
- Substrate conservation remains within established numerical tolerances.
- Experimental runs remain deterministically reproducible.

Experimental acceptance is independent of improvements in ecosystem persistence or feeding outcomes.

## 7. Evidence and provenance

Record the engine revision, biological configuration, experimental seeds, random generator, execution environment and observation methodology.

Preserve original experimental evidence independently of derived analyses.

All completed experimental runs must be included in the reported findings.

Existing research evidence from EXP-005 and EXP-006 must remain unchanged.

## 8. Results

The investigation was completed on 20 December 2026 using 20 matched seed pairs (40 primary ecosystem runs), each observed until extinction or 220 biological days. Dormancy was enabled in both conditions. The only experimental intervention was the toxicity gate on the existing selected food target.

### 8.1 Primary outcome — unsuccessful reactivation

| Measure | Control | Toxicity-aware |
| --- | ---: | ---: |
| Mean seed-level completed unfed episodes (%) | 38.60 | 38.73 |
| Completed reactivation episodes | 60,532 | 60,829 |
| Fed episodes | 36,772 | 37,041 |
| Unfed episodes | 23,760 | 23,788 |
| Censored reactivation episodes | 0 | 0 |
| Pooled unfed share (%) | 39.25 | 39.11 |

The prespecified primary comparison was the equally weighted mean of the 20 matched seed-level differences (experimental minus control). It increased by **0.13 percentage points**, rather than decreasing as predicted. Eleven pairs increased and nine decreased; the median difference was +0.36 percentage points (range −5.11 to +5.34).

The hypothesis that toxicity-aware reactivation reduces unsuccessful reactivation was not supported by this comparison. Pooling all episodes produces a small decrease instead, but weights ecosystems according to their episode counts and is descriptive only. Repeated episodes are not independent ecosystem replicates. These results do not establish statistical equivalence or the absence of an effect.

![Matched unsuccessful physiological reactivation](figures/unsuccessful-physiological-reactivation.png)

[Figure data (CSV)](figures/unsuccessful-physiological-reactivation.csv)

### 8.2 Metabolic expenditure

| Measure | Control | Toxicity-aware |
| --- | ---: | ---: |
| Mean energy expenditure per completed unfed episode (pooled) | 4.37 | 4.43 |
| Cumulative energy expenditure across completed unfed episodes | 103,920.51 | 105,468.09 |
| Unfed episodes ending in redormancy | 23,060 | 23,105 |

The mean matched difference in energy expenditure per unfed episode was +0.0702 energy units (11 increases, nine decreases). Cumulative expenditure increased by 1.49% across the cohort, although 11 individual matched pairs reduced cumulative expenditure. These measurements do not support the predicted reduction in unsuccessful reactivation expenditure. Cumulative totals depend on episode counts and observed ecosystem durations; they are not exposure-adjusted rates.

![Matched metabolic expenditure without feeding](figures/metabolic-expenditure-without-feeding.png)

[Figure data (CSV)](figures/metabolic-expenditure-without-feeding.csv)

### 8.3 Prevented reactivation and mortality

The experimental condition recorded 32,513 prevented reactivation opportunities across 3,704 affected dormancy episodes. Of these episodes, 2,893 (78.11%) eventually reactivated, 811 (21.89%) ended in death, and none were censored. This represents approximately 8.78 denied opportunities per affected episode. These are repeated sensing opportunities and episodes, not unique organisms, and the deaths cannot be attributed directly to the intervention from these counts alone.

![Outcomes of affected dormancy episodes](figures/outcomes-of-affected-dormancy-episodes.png)

[Figure data (CSV)](figures/outcomes-of-affected-dormancy-episodes.csv)

| Recorded cause and physiological state | Control | Toxicity-aware |
| --- | ---: | ---: |
| Dormant — starvation | 582 | 726 |
| Dormant — old age | 1,598 | 1,862 |
| Dormant — toxicity | 1,074 | 1,267 |
| Total dormant deaths | 3,254 | 3,855 |
| Post-reactivation episode — starvation | 493 | 523 |
| Post-reactivation episode — old age | 980 | 1,037 |
| Post-reactivation episode — toxicity | 1,839 | 1,320 |
| Total post-reactivation episode deaths | 3,312 | 2,880 |

Post-reactivation episode toxicity deaths decreased by 28.22%, while dormant deaths increased. Cumulative dormancy exposure rose from 21,173,202 to 23,501,102 organism-ticks; the pooled dormant mortality rate increased from 153.68 to 164.03 deaths per million dormancy ticks. The mean paired rate difference was +10.88 deaths per million dormancy ticks, with 15 increases and five decreases.

The observations are consistent with a redistribution of mortality between physiological states rather than its elimination. Counts after reactivation refer to observed reactivation episodes, not all deaths of active organisms. Differences in exposure and duration limit the comparison; this does not establish the counterfactual fate of any individual organism.

![Mortality by physiological state and cause](figures/mortality-by-physiological-state-and-cause.png)

[Figure data (CSV)](figures/mortality-by-physiological-state-and-cause.csv)

### 8.4 Ecosystem persistence and remaining resources

| Measure | Control | Toxicity-aware |
| --- | ---: | ---: |
| Mean observed persistence (biological days) | 196.86 | 204.05 |
| Extinct by the observation limit | 18 | 17 |
| Right-censored at day 220 | 2 | 3 |
| Mean remaining environmental nutrients | 3,841.99 | 3,844.45 |

Mean observed persistence increased by 7.20 biological days (3.66%) within the 220-day horizon. Twelve matched pairs persisted longer, seven persisted for less time and one shared the observation limit. The median paired difference was +1.98 days (range −10.68 to +37.41). Control seeds 1 and 5 and experimental seeds 1, 13 and 17 were right-censored. These are observed durations bounded by the horizon, not estimates of unrestricted extinction lifetimes.

![Observed ecosystem persistence by seed](figures/observed-ecosystem-persistence-by-seed.png)

[Figure data (CSV)](figures/observed-ecosystem-persistence-by-seed.csv)

Substantial environmental nutrient reserves remained at extinction or censoring in both conditions. The difference in mean remaining nutrients was only +2.45 substrate units. Terminal stocks measured at different observation times do not establish equivalent utilisation, accessibility or recoverable chemical energy.

### 8.5 Evidence integrity and reproduction

| Check | Recorded result |
| --- | --- |
| Execution revision | [842b23103f556c0022967c133c6e6fa686df9cde](https://github.com/kier2023/Microbial/commit/842b23103f556c0022967c133c6e6fa686df9cde) |
| Runtime | Node.js v24.22.3, Windows x64 |
| Random generator | LCG32 |
| Matched genesis | 20 pairs |
| Uninstrumented verification replays | 2 (seed 1, both conditions) |
| Original evidence SHA-256 hashes | 44 verified |
| Maximum substrate conservation error (control / experimental) | 1.35 × 10⁻¹⁰ / 1.09 × 10⁻¹⁰ |
| Maximum toxin accounting error (control / experimental) | 1.35 × 10⁻⁹ / 1.06 × 10⁻⁹ |
| Figure/CSV pairs | 5 |

Both maximum errors remained below the established numerical tolerance of 10⁻⁷. Verification replays were excluded from the primary cohort.

- [Execution metadata](data/full/metadata.json), [matched summary](data/full/summary.json) and [SHA-256 manifest](data/full/SHA256SUMS.json)
- [Original run evidence](data/full/raw/) and [derived analysis](data/analysis.json)
- [Research Visualiser](../../tools/research-visualiser/README.md) for the derived analysis and figure composition.

From the archive checkout, verify original hashes, replay agreement and recompute the descriptive analysis:

```sh
node experiments/research/EXP-007/analyse.mjs
```

The optional `--export` flag writes a new analysis file only when the destination does not already exist. Preserve the existing analysis rather than overwrite it. The general archive checker covers EXP-001 through EXP-006; EXP-007 currently uses its dedicated analysis script.

To independently recreate the primary runs and verification replays from the recorded engine and runner revision, use a separate, clean worktree and a previously nonexistent output directory:

```sh
git worktree add --detach ../Microbial-exp007 842b23103f556c0022967c133c6e6fa686df9cde
cd ../Microbial-exp007
node experiments/research/EXP-007/run.mjs ../Microbial-exp007-replay
```

Execution metadata and manifest hashes may differ between independent collections. Original evidence remains unchanged. The five exported figure CSVs contain 95 numerical rows in total; these were checked against the archived derived analysis. This comparison verifies exported values, not the appearance of rendered PNG pixels.

### 8.6 Conclusion and onward research

Toxicity-aware gating did not reduce the primary unsuccessful reactivation share or mean unfed metabolic expenditure. It reduced recorded toxicity deaths during post-reactivation episodes, but more deaths occurred during dormancy, including after accounting for cumulative dormant exposure. Ecosystem persistence improved modestly on average, with mixed individual outcomes and five censored runs.

Dormancy was already food-dependent before this experiment: EXP-007 tested a further check on toxicity at the selected food location, not the introduction of food sensing or a general food-to-hazard optimisation mechanism. The gate does not assess alternative targets or route safety.

The results do not justify enabling toxicity-aware reactivation by default. Keep the optional mechanism disabled in the production configuration as a reproducible experimental intervention. No additional reactivation experiment is required to complete this investigation.

For [#23](https://github.com/kier2023/Microbial/issues/23), the relevant observation is the persistence of substantial nutrient reserves despite continued extinction. Future thermodynamic accounting must distinguish matter, usable chemical energy and spatial accessibility; this experiment does not establish which chemical or energetic mechanisms would resolve the remaining constraints.

## 9. Investigation boundaries

This investigation is restricted to toxicity-aware physiological reactivation within the existing biological model.

Thermodynamic accounting, alternative metabolic pathways, chemical substrate composition, nutrient recycling and metabolic specialisation are outside its scope.

Any remaining questions concerning these mechanisms will be documented within [#23 — Thermodynamic foundations, elemental conservation and reaction-based metabolism](https://github.com/kier2023/Microbial/issues/23).

Completion of this investigation does not require elimination of ecosystem extinction.

## 10. Acknowledgements

This investigation was inspired by feedback from Reddit contributor u/minh_27_ten in the r/alife community, who suggested investigating the relationship between environmental hazards, physiological reactivation and unsuccessful foraging expenditure.

## 11. Related documentation

- [EXP-005](../EXP-005/)
- [EXP-006 — Physiological dormancy and ecosystem persistence](../EXP-006/)
- [Scientific methodology](../../../docs/METHODOLOGY.md)
- [Biological model](../../../docs/BIOLOGY.md)
- [Testing and verification](../../../docs/TESTING.md)
- [Research archive](../../README.md)