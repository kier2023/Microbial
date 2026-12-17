# EXP-001 — Post-correction Adaptation baseline

**Recorded:** 17 December 2026 · **Engine revision:** [`b4b9f19136f704ecef2acae76e081e46d302b0dd`](https://github.com/kier2023/Microbial/commit/b4b9f19136f704ecef2acae76e081e46d302b0dd)

[Research index](../../README.md) · [6Q methodology](../../../docs/METHODOLOGY.md)

## Question and protocol

Does the revised mutation implementation preserve sampled ecosystem invariants over the same scale as the original Adaptation verification? Five LCG-32 seeds (1–5), 100 elapsed biological days each, 300 ticks/day, default configuration, clean working tree. Survival is not an acceptance criterion.

## Results

| Seed | Final population | Births | Deaths | Toxicity deaths | Mutations | Highest generation | Surviving lineages |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 20 | 346 | 326 | 6 | 317 | 17 | 1 |
| 2 | 15 | 355 | 340 | 86 | 347 | 21 | 1 |
| 3 | 11 | 274 | 263 | 72 | 247 | 17 | 1 |
| 4 | 16 | 364 | 348 | 133 | 360 | 20 | 2 |
| 5 | 24 | 372 | 348 | 33 | 358 | 21 | 1 |

All five completed 30,000 ticks: 150,000 ticks and 505 observations. Total births (1,711) include the 250 founders; 1,625 deaths, 330 toxicity deaths and 1,629 realised mutations were recorded. Maximum sampled substrate and toxin errors were 5.093e-11 and 3.618e-10 respectively, below 1e-7. All 505 snapshots were independently checked against the eight-stock conservation equation, toxin accounting and population balance during archival.

![Population trajectories](figures/population.svg)

![Founding lineage trajectories](figures/lineages.svg)

Only six of 250 founding lineages survived (97.6% loss). Four ecosystems retained a single founding lineage, seed 4 retained two. This does not imply absence of genetic variation.

## Comparison with original Adaptation

| Measurement | Original 1.1.0 | Revised baseline |
| --- | ---: | ---: |
| Surviving ecosystems | 5/5 | 5/5 |
| Completed ticks | 150,000 | 150,000 |
| Toxicity deaths | 342 | 330 |
| Maximum substrate error | 5.10e-11 | 5.093e-11 |
| Maximum toxin error | 6.47e-10 | 3.618e-10 |

Original values come from [PERFORMANCE.md](../../../docs/PERFORMANCE.md). The difference of 12 toxicity deaths is descriptive, not evidence that additive mutation reduces mortality: multiple corrections differ, the sample is small and the original comparable death denominator is unavailable.

## 6Q assessment

| Question | Assessment |
| --- | --- |
| Why? | Re-establish the baseline after genetic corrections. |
| How? | Five deterministic 100-day runs. |
| At what cost? | 2462.3126 ms combined simulation time on the recorded machine; memory not measured. |
| Prediction | Sampled errors at most 1e-7; valid population accounting; no prescribed survival. |
| Verification | Runner assertions and archived original observations. |
| What cannot be concluded? | Causation, general survival probabilities, biological realism or cross-platform equivalence. |

## Evidence

- [Original exports and checksum manifest](data/raw/)
- [Derived per-seed summaries](data/summary.json)
- [Reproduction instructions](../../README.md#reproduce-the-experiments)
- [Follow-up: EXP-002](../EXP-002/README.md)
