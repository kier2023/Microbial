# Microbial — Research archive

> Life finds its own way, or it doesn't.

Experiments are reproducible observations of an artificial biological model, not demonstrations of real-world biological accuracy. This archive preserves unexpected results and distinguishes evidence, hypotheses and proposed work.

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

![Observed environmental deterioration](research/EXP-002/figures/substrate.svg)

## Evidence policy

Original experimental evidence is preserved without modification.

- EXP-001 and EXP-002 preserve original exports under `data/raw/`.
- EXP-003 preserves original console observations and a JSON transcription at displayed precision.
- EXP-004 preserves pilot and full experimental evidence under `data/pilot/` and `data/full/`, including execution metadata, paired summaries and individual observations.
- EXP-005 preserves original pilot and full spatial observations, provenance, summaries and SHA-256 manifests. Derived window analysis, exploratory replay diagnostics, PNG figures and corresponding CSV data are separate from original evidence.
- EXP-006 preserves ten primary ecosystem runs, five instrumented diagnostic replays, execution metadata, matched summaries and a SHA-256 manifest under `data/full/`. Derived statistical analysis and seven PNG/CSV figure pairs are maintained separately.

- EXP-007 preserves 40 primary runs, two uninstrumented verification replays, execution metadata, matched summaries and 44 original evidence hashes under `data/full/`. The derived analysis and five PNG/CSV figure pairs are separate.

Derived diagnostic analyses and research figures are maintained separately from original experimental evidence. Figures may use SVG or PNG formats.

Record the engine revision, configuration, seeds, Node version and execution environment where available. Never overwrite prior evidence or silently substitute a replay for an original run. Numerical acceptance is independent of survival. Preserve failed predictions and limitations. Git history is not a substitute for an independent backup.

The EXP-001 checksum manifest was produced during the original evidence transfer. EXP-002 originals are tracked by Git; no contemporaneous SHA-256 manifest was supplied. Run the archive checker from the repository root:

```sh
node experiments/verify-archive.mjs
```

The checker verifies recorded provenance, snapshot invariants, the original EXP-001 SHA-256 manifest, historical snapshot prefixes, EXP-003 diagnostic consistency and EXP-004 paired experimental evidence.

EXP-004 verification additionally checks food-formation accounting, pre-intervention equivalence, historical control reproducibility, pilot replay consistency and diagnostic observations.

EXP-005 verification checks all 27 original evidence hashes, 20 recorded spatial runs, three byte-identical pilot replays, spatial and biological accounting, recomputed extinction-aligned analysis, source-linked diagnostic consistency, exported CSV values and PNG signatures/dimensions.

EXP-006 verification checks all 17 original evidence hashes, ten primary ecosystem runs, five matching diagnostic replays, population and substrate accounting, physiological transition accounting, recomputed statistical analysis and seven figure/CSV pairs.

EXP-007 currently uses its own evidence verification and analysis procedure: `node experiments/research/EXP-007/analyse.mjs`. See the [experiment report](research/EXP-007/README.md) for independent reproduction instructions. It is not yet included in the general archive checker.

The checker does not run the biological engine or independently establish the authenticity of the original observations or rendered figure pixels. The individual experiment report gives instructions for deterministic replays.

## Reproduce the experiments

The reference engine is [`b4b9f19`](https://github.com/kier2023/Microbial/commit/b4b9f19136f704ecef2acae76e081e46d302b0dd). Use Node.js v24.22.3 (the recorded environment). Create a detached worktree so the archive remains accessible from your original checkout:

```sh
git worktree add --detach ../Microbial-exp-baseline b4b9f19136f704ecef2acae76e081e46d302b0dd
cd ../Microbial-exp-baseline
node --test
node experiments/run.mjs 1 100
node experiments/run.mjs 1 1000
```

Repeat with seeds 1–5 for EXP-001 and 1–10 for EXP-002. Supply a new output filename outside the repository to export JSON. The runner overwrites existing output paths; keep originals separate.

The diagnostic replay script was added after the reference revision. Return to the archive checkout to run it against the historical engine:

```sh
node experiments/diagnostics/substrate-fragmentation.mjs ../Microbial-exp-baseline diagnostic-replay.json
```

Alternatively omit arguments to use the archive checkout's engine and print observations only. The script asserts the historical terminal ticks, so later biological changes may legitimately make it fail. It will not overwrite an existing output file. Execution times may differ. See [testing](../docs/TESTING.md) for runner limitations.

## Contributing research

Use the [6Q Model](../docs/METHODOLOGY.md). Provide a distinct experiment identifier, question, protocol, predicted observations, actual findings, original evidence and limitations. Separate interventions from observations. Proposed experiments are invitations rather than release commitments.

[Biological model](../docs/BIOLOGY.md) · [Contribution guidelines](../CONTRIBUTING.md)
