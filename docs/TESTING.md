# Testing and verification

Microbial uses the native Node.js test runner with no external packages. The suite verifies the implementation against its computational rules; it does not establish real-world biological validity.

## Run tests

Use a modern Node.js version supporting native test mocking (recorded environment: v24.22.3). From the repository root:

```sh
node --test
node --test tests/engine/World.test.mjs tests/engine/Dormancy.test.mjs
```

Use individual test files to isolate a mechanism; execute the full suite before submitting changes. See `tests/` for available coverage.

## Regression coverage

| Area | Expected invariants |
| --- | --- |
| Inheritance | Immutable genomes; bounded traits; correct mutation records and parent identity |
| Physiology | Food eligibility, energy expenditure, reproduction, ageing, irreversible mortality and toxin exposure |
| Dormancy | Reduced metabolism, scheduled sensing, food-dependent reactivation, optional toxicity gating, counts and mortality |
| Substrate | Non-negative finite stocks, conserved total, toxin accounting, decomposition and substrate transfer |
| Population | Living population equals births minus deaths and active plus dormant counts |
| Genealogy | Unique identities, valid parentage, lineage accounting and historical immutability |
| Historical data | Chronological observations, terminal snapshot, immutable nested values, appropriate null values |
| Research and observation | Analysis, statistics, validated imports, censoring, paired identity and CSV data |

Check biological invariants at relevant tick boundaries. The established absolute numerical tolerance for substrate and toxin accounting checks is 10⁻⁷ substrate units. A passing finite sample does not prove the invariant for all possible states.

Dormancy transition accounting requires entries = reactivations + dormant deaths + current dormant population. Denied reactivation opportunities are counted per scheduled opportunity and are retained after mortality; they do not represent distinct organisms.

## Deterministic experiments

Seeded tests use the helper in `tests/helpers/random.mjs` to control the random sequence. Isolate configuration overrides and restore them after tests. Compare observations, genealogy and relevant counters for equivalent initial conditions. Identical seeds alone are insufficient when engine revision, random-number usage or configuration differs.

## Headless runner and research verification

```sh
node experiments/run.mjs 1 100
node experiments/verify-archive.mjs
```

The first command runs the general headless baseline for seed 1 and up to 100 biological days. The archive checker verifies preserved evidence for the investigations it supports, not real-world validity or independent engine execution. Some experiments use dedicated analysis or verification scripts; follow the [research archive](../experiments/README.md) and individual protocols for the applicable commands. Keep original evidence separate from replays and derived analysis.

## Interpreting failures and acceptance

Fix violations of the model and record observed outcomes even when hypotheses fail. Extinction and population decline are valid biological outcomes. A failure in a seeded replay can indicate a changed implementation rather than numerical corruption; investigate before updating expected fixtures.

Run automated checks, applicable research evidence verification and browser acceptance for changes affecting the interface. Check controls, chart appearance, selection, restart, rendering and exports manually where relevant.

Automated tests do not establish complete cross-platform equivalence, exhaustive conservation, absence of memory leaks, statistical significance or browser pixel correctness. Timing from a test run is not a performance benchmark.

Historical test counts and acceptance records are preserved in [the verification archive](archive/VERIFICATION-HISTORY.md) and [changelog](../CHANGELOG.md). See [methodology](METHODOLOGY.md) and [performance](PERFORMANCE.md).
