# EXP-003 — Substrate fragmentation

**Recorded:** 17 December 2026 · **Engine revision:** [`b4b9f19136f704ecef2acae76e081e46d302b0dd`](https://github.com/kier2023/Microbial/commit/b4b9f19136f704ecef2acae76e081e46d302b0dd)

[Research index](../../README.md) · [6Q methodology](../../../docs/METHODOLOGY.md)

## Research question

Does the local food-production threshold help explain the narrow extinction window in EXP-002?

The 1,600 × 1,000 environment uses 20-unit cells (80 × 50 = 4,000 cells). Food formation withdraws one complete substrate unit from a single cell. A cell with less than one unit cannot generate food even if global stock is large. Diffusion and irreversible waste accumulation may reduce the number of eligible cells. The 4,000-unit line represents a mean of one unit per cell, **not a universal cutoff**.

## Method

Replay seeds 1, 2 and 4 from genesis with the same LCG-32 and configuration. Wrap the original spawnFood function to count attempts and outcomes without consuming extra randomness. Inspect each cell after daily steps from day 150 and at extinction. Constructor food spawning is excluded; the final partial interval is retained. Terminal ticks matched EXP-002 exactly in the original diagnostic run. Archived observations retain the precision displayed by the original console.

| Seed | Eligible cells at day 150 | First observed interval with nutrient failures (day) | Eligible cells at extinction | Verified terminal tick |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 3847 | 165 | 1 | 53134 |
| 2 | 3572 | 168 | 3 | 51209 |
| 4 | 2986 | 169.9 | 1 | 50971 |

![Eligible nutrient cells](figures/eligible-cells.svg)

![Food production success by observation interval](figures/food-success.svg)

![Population during diagnostic replay](figures/population.svg)

## Findings

- The 72 observations show a collapse in local eligibility. Seed 1 had zero eligible cells at the day-165 sample, seed 2 at day 168; seed 4 had one at day 169. Eligibility can recover between observations, so zero sampled cells does not imply an entire day without spawning.
- Nutrient-related spawn failures were directly observed; no capacity-limited attempts occurred in these recorded intervals. Seed 1 produced three of 50 attempted particles on day 177; seed 2 produced 20 of 50 on day 170; seed 4 produced ten of 45 in its final partial interval.
- Seed 4 had one living organism on day 166 even though all 50 food attempts succeeded. It had 126 food particles remaining at extinction. Food-production failure is not sufficient to explain all mortality.
- Matching terminal ticks supports replay consistency but does not establish complete internal state equivalence.

## 6Q assessment

| Question | Assessment |
| --- | --- |
| Why? | Test the proposed local nutrient bottleneck. |
| How? | Three observational replays; daily cell scans and interval spawn counters. |
| At what cost? | Additional cell scans and counters; overhead not measured separately. |
| Prediction | Eligible cells decline and unsuccessful food attempts emerge near extinction. |
| Verification | Original console transcript; 72 parsed rows, exact terminal ticks, counter identities and terminal nutrient values checked against EXP-002. |
| What cannot be concluded? | Sole cause of extinction, universal threshold or effectiveness of an intervention. |

## Future investigations (proposals, not commitments)

A controlled comparison could change resource aggregation or food-packet size while holding initial substrate, energy per substrate and unrelated settings constant. Predefine outcomes such as eligible cells, realised spawn rate, food consumption, lifespan and conservation. Grid resolution sensitivity warrants separate study because changing cell size also changes spatial diffusion and exposure. Include further seeds; retain extinction even if it contradicts the prediction. Do not change the model simply to force survival.

## Evidence

- [Original console output](data/console.txt)
- [Machine-readable observations](data/observations.json)
- [Diagnostic replay script](../../diagnostics/substrate-fragmentation.mjs)
- [Research index](../../README.md)
