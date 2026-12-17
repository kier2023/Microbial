# EXP-002 — Extended ecosystem verification

**Recorded:** 17 December 2026 · **Engine revision:** [`b4b9f19136f704ecef2acae76e081e46d302b0dd`](https://github.com/kier2023/Microbial/commit/b4b9f19136f704ecef2acae76e081e46d302b0dd)

[Research index](../../README.md) · [6Q methodology](../../../docs/METHODOLOGY.md)

## Question and protocol

Can the revised model sustain extended autonomous trajectories while preserving numerical invariants? Ten LCG-32 seeds (1–10), 1,000 requested elapsed biological days each, default configuration and the same clean revision as EXP-001. Extinction terminates a run; it is not a verification failure. Seeds 1–5 extend the baseline trajectories and must not be counted as five additional independent samples.

## Results

| Seed | Terminal tick | Extinction day | Births/deaths (each) | Toxicity deaths | Mutations | Highest generation |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 53134 | 177.11 | 554 | 6 | 542 | 25 |
| 2 | 51209 | 170.70 | 577 | 197 | 583 | 35 |
| 3 | 49903 | 166.34 | 409 | 158 | 379 | 30 |
| 4 | 50971 | 169.90 | 582 | 233 | 590 | 36 |
| 5 | 52526 | 175.09 | 601 | 71 | 600 | 32 |
| 6 | 50476 | 168.25 | 578 | 119 | 575 | 27 |
| 7 | 50204 | 167.35 | 533 | 137 | 541 | 33 |
| 8 | 50862 | 169.54 | 561 | 18 | 518 | 30 |
| 9 | 51400 | 171.33 | 574 | 140 | 611 | 32 |
| 10 | 51554 | 171.85 | 462 | 41 | 474 | 24 |

| Metric | Result |
| --- | ---: |
| Surviving ecosystems | 0/10 |
| Completed ticks | 512,239 |
| Historical snapshots | 1723 |
| Total births and deaths (each) | 5431 |
| Toxicity deaths | 1120 (20.62%) |
| Realised mutations | 5413 |
| Highest generation | 36 |
| Maximum substrate error | 7.094e-11 |
| Maximum toxin error | 1.377e-9 |
| Combined simulation duration | 7308.88 ms |

All sampled accounting checks passed; none reached the requested horizon. Extinction occurred between 166.34 and 177.11 days (mean 170.75, sample standard deviation 3.34, median 170.30). The narrow window motivated a post-mortem instead of a longer run of the same configuration.

![Empirical survival](figures/survival.svg)

## Environmental post-mortem

![Mean population](figures/population.svg)

![Mean environmental stocks](figures/substrate.svg)

Mean nutrients fell from 9,649.47 at genesis to 4,109.58 on day 160, while mean ordinary waste rose to 5,640.55. All ten ecosystems were alive through day 160; the mean series ends there to avoid survivor-only averaging. Ordinary waste is a non-recyclable reservoir in the current model. Yet substantial nutrients and uneaten food remained at extinction.

| Seed | Nutrients | Food | Necromass | Ordinary waste | Toxins | Final death cause |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 3840.77 | 23 | 31.19 | 6103.97 | 1.06 | starvation |
| 2 | 3889.78 | 97 | 78.21 | 5894.67 | 40.34 | toxicity |
| 3 | 3947.47 | 73 | 109.82 | 5830.18 | 39.53 | toxicity |
| 4 | 3911.44 | 126 | 59.50 | 5857.30 | 45.76 | starvation |
| 5 | 3885.61 | 93 | 15.04 | 5990.39 | 15.97 | starvation |
| 6 | 3892.06 | 111 | 48.63 | 5897.75 | 50.56 | toxicity |
| 7 | 3895.31 | 103 | 89.03 | 5869.41 | 43.25 | toxicity |
| 8 | 3869.12 | 84 | 42.80 | 5979.47 | 24.62 | starvation |
| 9 | 3872.55 | 146 | 9.43 | 5930.33 | 41.68 | starvation |
| 10 | 3859.75 | 118 | 5.35 | 6006.21 | 10.69 | starvation |

Six final deaths were starvation, four toxicity. The terminal cause describes one organism, not the underlying cause of ecosystem collapse. Seed 1 had six toxicity deaths; seed 4 had 233. Both expired within the same broad window.

The model contains 4,000 cells, each requiring at least one nutrient unit to spawn food. Every terminal mean fell below one unit per cell, but a mean below one does not imply all cells are ineligible.

## 6Q assessment

| Question | Assessment |
| --- | --- |
| Why? | Investigate extended numerical integrity and autonomous outcomes. |
| How? | Ten seeded trajectories to extinction or 300,000 ticks; post-mortem from saved snapshots. |
| At what cost? | 7308.88 ms measured simulation time; memory not measured. |
| Prediction | Accounting within 1e-7; survival unspecified. |
| Verification | Original exports and independent recheck of finite, non-negative stocks, substrate and toxin equations and population balances at all 1723 snapshots. |
| What cannot be concluded? | Behaviour beyond terminal ticks, causation, general extinction probabilities or biological realism. |

## Interpretation

The working hypothesis is **substrate fragmentation**: diffusion and depletion leave local stocks too small to satisfy the food-formation rule, even when global nutrient reserves remain substantial. Toxicity, food accessibility and stochastic demographic decline may interact. [EXP-003](../EXP-003/README.md) investigates the mechanism directly. This is an observed model outcome, not an established software defect. No intervention guarantees survival.

## Evidence

- [Original full JSON exports](data/raw/)
- [Derived summary and terminal stocks](data/summary.json)
- [Sampled environmental means](data/timeline.json)
- [Reproduction instructions](../../README.md#reproduce-the-experiments)
