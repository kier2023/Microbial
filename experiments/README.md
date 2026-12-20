# Microbial research archive

Experiments are reproducible investigations of an artificial biological model. Findings, including negative results, remain within their individual research reports.

## Recorded investigations

| Record | Question | Outcome |
| --- | --- | --- |
| [EXP-001](research/EXP-001/README.md) | Revised Adaptation baseline, five seeds × 100 days | Numerical verification passed; all five survived |
| [EXP-002](research/EXP-002/README.md) | Extended verification, ten seeds × 1,000 requested days | Numerical verification passed; all extinct by day 178 |
| [EXP-003](research/EXP-003/README.md) | Substrate fragmentation, three diagnostic replays | Local eligibility collapse observed; causal attribution unresolved |
| [EXP-004](research/EXP-004/README.md) | Controlled substrate aggregation, 20 matched seed pairs | Mean survival increased by 24.39%; all ecosystems eventually became extinct |
| [EXP-005](research/EXP-005/README.md) | Observational spatial coupling of food and toxicity, 20 seeds | Mean pre-extinction enrichment increased by 39.27 percentage points in the cohort; causal attribution unresolved |
| [EXP-006](research/EXP-006/README.md) | Controlled physiological dormancy, five matched seed pairs | Mean observed persistence increased by 16.89%; two experimental ecosystems survived the 220-day observation limit |
| [EXP-007](research/EXP-007/README.md) | Controlled toxicity-aware reactivation, 20 matched seed pairs | Primary unfed share increased by 0.13 percentage points; mean observed persistence increased by 3.66% within 220 days; five runs right-censored |

## Evidence conventions

Each report records its protocol, engine revision, configuration, seeds, execution environment, observed outcomes and scientific limitations. Original evidence is preserved separately from derived analysis, figure exports and exploratory replays. Do not overwrite original runs or silently substitute replay data. Historical investigations may use different archive layouts; the individual report is authoritative for its evidence.

## Reproduce the experiments

From the repository root:

```sh
node experiments/verify-archive.mjs
```

The general checker covers EXP-001 through EXP-006. EXP-007 has a dedicated verification and analysis command:

```sh
node experiments/research/EXP-007/analyse.mjs
```

These checks verify archived evidence and derived measurements as implemented; they do not independently execute all biological runs or validate the appearance of rendered PNG pixels.

For independent reproduction, follow the individual report using the specified reference revision, configuration and seed. Collect replay output in a new location, preferably a separate clean worktree. Preserve the original archive.

For the original baseline and extended baseline records, use the recorded engine revision:

```sh
git worktree add --detach ../Microbial-exp-baseline b4b9f19136f704ecef2acae76e081e46d302b0dd
cd ../Microbial-exp-baseline
node --test
node experiments/run.mjs 1 100
node experiments/run.mjs 1 1000
```

Repeat with the applicable seeds in each report. Supply a new output filename for JSON export; the general runner overwrites existing output filenames. From the archive checkout, the historical diagnostic replay is available via `node experiments/diagnostics/substrate-fragmentation.mjs ../Microbial-exp-baseline diagnostic-replay.json`; its historical terminal-tick checks are specific to the reference revision and it will not overwrite an existing diagnostic output.

## Explore the evidence

Use the [Research Visualiser](tools/research-visualiser/README.md) to import supported datasets and export PNG/CSV figures. Its schema checks are not a substitute for evidence verification.

New research contributions should follow the [Microbial 6Q Model](../docs/METHODOLOGY.md). Unexpected outcomes and independent experiments are welcome.
