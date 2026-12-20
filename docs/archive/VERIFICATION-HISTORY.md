# Historical regression and release acceptance

These are historical records, not current test requirements or benchmarks. Preserved from the former testing guide at [37d05e3](https://github.com/kier2023/Microbial/commit/37d05e3857c53811bd305cfc9bed71b18f2ffaf7), with navigation links adjusted. See [Testing](../TESTING.md) for current instructions.

## 9. Verification baseline

The component-level regression suite was verified during the
Adaptation maintenance cycle.

| Measurement | Recorded result |
| --- | ---: |
| Tests executed | 64 |
| Tests passed | 64 |
| Tests failed | 0 |
| Tests skipped | 0 |
| Execution duration | 1539.4214 ms |
| Node.js version | v24.22.3 |
| External dependencies | 0 |

The recorded duration represents one local regression execution.
It is not a formal performance benchmark.


## 13. Adaptation maintenance acceptance

The post-archive acceptance run on 17 December 2026 used the archive
revision `d6c678ec5abbe5472a1b4a1166725d1505907103`.

| Check | Recorded result |
| --- | --- |
| `node --test` | 64 passed; 0 failed, skipped, cancelled or todo; 1544.8986 ms |
| `node experiments/verify-archive.mjs` | 15 runs, 2,228 snapshots, 7 original hashes, 5 matching prefixes, 72 diagnostic observations |
| `node experiments/diagnostics/substrate-fragmentation.mjs` | Seeds 1, 2 and 4 reproduced terminal ticks 53134, 51209 and 50971 |
| `git diff --check` | No diagnostics |
| Browser acceptance | Completed; confirmed by the author on 17 December 2026 |
| GitHub chart visual inspection | Completed; all eight SVGs confirmed by the author on 17 December 2026 |

The seven original hashes cover EXP-001 evidence only. EXP-002 original
exports are tracked in Git without a contemporaneous SHA-256 manifest.
Matching snapshot prefixes and terminal ticks support reproducibility
under the recorded conditions, not complete internal-state equivalence
or cross-platform guarantees. Execution duration is not a benchmark.

The browser acceptance result is author-confirmed; individual browser
versions and check-by-check results were not supplied. The author also
confirmed completion of visual inspection of the GitHub research charts.
See the [changelog](../../CHANGELOG.md) for release scope and limitations.

## 13.1 Persistence release acceptance

The Persistence acceptance run on 20 December 2026 recorded:

| Check | Recorded result |
| --- | --- |
| Automated tests | 223 passed |
| Failed tests | 0 |
| Cancelled tests | 0 |
| Skipped tests | 0 |
| Todo tests | 0 |
| Execution duration | 3840.9879 ms |
| Research archive verification | EXP-001 through EXP-006 passed |
| EXP-006 original evidence hashes | 17 verified |
| EXP-006 diagnostic replays | 5 matching replays |
| EXP-006 figure/CSV pairs | 7 verified |
| Browser acceptance | Completed by the author |

EXP-006 archive verification additionally recomputes derived analysis, checks physiological accounting and compares exported numerical figure observations against archived evidence.

The archive verifier does not execute the biological engine or independently authenticate original experimental execution.

The recorded execution duration is not a performance benchmark.

## 13.2 Persistence v1.3.1 — research and maintenance verification

Eight regression tests were added for toxicity-aware reactivation: six organism-level tests and two world-level tests. They cover disabled behaviour, harmful targets, the inclusive threshold boundary, scheduled denial counting, later reactivation when toxicity subsides, starvation during sensing, retention of counters after mortality, conservation and deterministic reproducibility.

| Check | Recorded result |
| --- | --- |
| Automated regression tests during implementation | 231 passed, 0 failed |
| EXP-007 original evidence hashes | 44 verified by the dedicated analysis script |
| Matched genesis | 20 pairs |
| Verification replays | 2 matching (seed 1, both conditions) |
| Figure CSV comparison | 5 files, 95 numerical rows matched derived analysis |
| Maximum substrate and toxin accounting error | Below 10⁻⁷ across both conditions |

At this implementation checkpoint, final regression execution after the visualiser patch and browser acceptance remained to be confirmed during release review. The figure CSV comparison does not validate rendered pixels.

Verify and recompute EXP-007 separately from the existing EXP-001–006 archive checker:

```sh
node --test
node experiments/verify-archive.mjs
node experiments/research/EXP-007/analyse.mjs
```

See [EXP-007](../../experiments/research/EXP-007/README.md) for its protocol, evidence, reproduction procedure and limitations.


## Final v1.3.1 regression check

The author's local console record on 20 December 2026 confirms 231 tests passed, zero failures, cancellations, skips or todos, in 5571.3201 ms. The general archive checker verified the existing EXP-001–006 evidence, and the dedicated EXP-007 analysis completed with source evidence hashes verified. This is a local acceptance record, not independent browser acceptance or a performance benchmark.
