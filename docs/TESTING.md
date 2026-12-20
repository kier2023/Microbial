# Microbial — Testing and Verification

## 1. Purpose

Microbial maintains a dependency-free automated regression suite
designed to verify the computational integrity of its biological,
environmental and observational mechanisms.

Testing establishes whether the implementation behaves according
to its documented rules. It does not establish whether those rules
accurately represent real biological systems.

Scientific interpretation and experimental design are governed by
the [Microbial 6Q Model](./METHODOLOGY.md).

## 2. Requirements

The automated regression suite requires:

- Node.js with support for the native test runner and test mocking.
- No external packages.
- No browser environment.
- No compilation or build process.

The suite was verified using Node.js v24.22.3.

## 3. Executing tests

Execute the complete regression suite from the repository root:

```sh
node --test
```

Individual biological components may be investigated independently:

```sh
node --test tests/Genome.test.mjs
node --test tests/Environment.test.mjs
node --test tests/Organism.test.mjs
node --test tests/Reproduction.test.mjs
node --test tests/Necromass.test.mjs
node --test tests/Genealogy.test.mjs
node --test tests/World.test.mjs
node --test tests/WorldHistory.test.mjs
node --test tests/WorldChronicle.test.mjs
node --test tests/Random.test.mjs
```

## 4. Testing architecture

```mermaid
flowchart TD
    A[Native Node.js test runner] --> B[Deterministic randomness]
    A --> C[Component verification]
    A --> D[Ecosystem integration]

    B --> E[Seeded experimental utilities]

    C --> F[Genetics]
    C --> G[Environmental chemistry]
    C --> H[Physiology]
    C --> I[Reproduction]
    C --> J[Decomposition]
    C --> K[Genealogy]
    C --> L[Historical observations]
    C --> M[Evolutionary chronicle]

    E --> D

    D --> N[Conservation invariants]
    D --> O[Experimental reproducibility]
    D --> P[Lifecycle integration]
```

## 5. Regression coverage

The following table records the historical Adaptation component-level regression baseline. Subsequent releases extend this coverage.

| Test suite | Tests | Primary responsibility |
| --- | ---: | --- |
| Genome | 18 | Genetic inheritance and mutation |
| Random | 6 | Experimental reproducibility |
| Environment | 7 | Diffusion and environmental chemistry |
| Necromass | 5 | Death and decomposition |
| Organism | 9 | Physiological integrity |
| Reproduction | 4 | Reproductive resource transfers |
| Genealogy | 5 | Ancestry and lineage integrity |
| World | 3 | Ecosystem-level integration |
| WorldHistory | 3 | Quantitative observations |
| WorldChronicle | 4 | Evolutionary event recording |
| **Total** | **64** | |

### 5.1 Genetic integrity

The genetic regression suite verifies:

- Inheritance without mutation.
- Trait immutability.
- Range-based additive mutation.
- Multiplicative mutation.
- Discrete integer mutation.
- Circular pigmentation.
- Genetic boundary enforcement.
- Mutation record integrity.
- Founding genome validity.
- Preservation of fractional pigmentation under zero variation.
- Prevention of false mutations caused by circular arithmetic rounding.

### 5.2 Environmental integrity

Environmental verification includes:

- Orthogonal substrate diffusion.
- Conservation at environmental boundaries.
- Uniform concentration equilibrium.
- Local nutrient withdrawal and recovery.
- Independent environmental grid accounting.
- Waste and toxin conservation.
- Conversion of toxic substrate into ordinary waste.

### 5.3 Physiological and reproductive integrity

Physiological verification includes:

- Food consumption and substrate assimilation.
- Maximum energy capacity.
- Metabolic fuel expenditure.
- Starvation.
- Toxic exposure and cellular damage.
- Cellular recovery.
- Biological death finality.

Reproductive verification additionally includes:

- Biological eligibility requirements.
- Parental resource expenditure.
- Offspring biomass allocation.
- Mutation-dependent reproductive failure.
- Successful reproduction with inherited genetic variation.

### 5.4 Death and decomposition

Decomposition verification includes:

- Transfer of living substrate into necromass.
- Preservation of biological identity.
- Linear decomposition kinetics.
- Prevention of duplicate substrate release.
- Environmental recycling according to inherited toxicity.

### 5.5 Historical and observational integrity

Historical verification includes:

- Parentage and ancestry.
- Descendant and sibling relationships.
- Historical genome immutability.
- Lineage accounting.
- Lineage extinction.
- Rejection of invalid genealogical records.
- Historical snapshot immutability.
- Physiological observation accuracy.
- Chronological event ordering.
- Evolutionary milestones.
- Terminal extinction observations.

### 5.6 Physiological dormancy

Persistence extends regression coverage to verify:

- Dormancy entry and reactivation eligibility.
- Disabled-dormancy compatibility.
- Dormant metabolic expenditure and substrate accounting.
- Suppression of dormant movement, feeding and reproduction.
- Scheduled environmental sensing.
- Continued ageing and susceptibility to biological mortality.
- Repeated physiological transitions.
- Living population and dormancy transition accounting.
- Immutable physiological historical observations.
- Deterministic seeded ecosystem reproduction.
- Dormancy analytics, missing observations and chronicle milestones.
- Research analysis and visualiser dataset imports.
- Correct treatment of right-censored observations.

## 6. Deterministic experimentation

Microbial's production engine currently uses the browser's
native random-number generator.

The testing infrastructure provides a seeded linear congruential
generator that temporarily replaces Math.random during controlled
experiments.

The generator uses the recurrence:

$$
X_{n+1} = (1664525X_n + 1013904223) \bmod 2^{32}
$$

The generated unsigned integer state is normalised into the
interval $[0,1)$.

Experimental randomness utilities are located in:

`tests/helpers/random.mjs`

Identical seeds reproduce identical random sequences.

Reproduction of complete ecosystem observations additionally
requires equivalent engine implementations, configuration,
execution environments and random-number consumption.

Seeded randomness does not guarantee equivalent outcomes between
different versions of the biological model.

Tests that replace global randomness must not execute concurrently
within the same process using conflicting random-number mocks.

## 7. Substrate conservation

Microbial maintains a finite substrate budget distributed across
eight material reservoirs:

- Environmental nutrients.
- Food substrate.
- Living structural biomass.
- Assimilated substrate.
- Living fuel substrate.
- Necromass.
- Ordinary waste.
- Toxic substrate.

The combined quantity must remain conserved within an appropriate
floating-point tolerance.

### 7.1 Numerical tolerances

| Experimental scope | Absolute tolerance |
| --- | ---: |
| Controlled component verification | 1e-9 |
| Ecosystem conservation verification | 1e-7 |

These tolerances accommodate floating-point arithmetic.

They are computational verification thresholds, not biological
measurements or permissions for systematic substrate loss.

## 8. Interpreting failures

```mermaid
flowchart TD
    A[Regression failure] --> B{Is the test expectation correct?}
    B -->|No| C[Investigate experimental design]
    B -->|Yes| D{Does implementation violate documented rules?}
    D -->|Yes| E[Investigate software defect]
    D -->|No| F{Are documented rules inadequate?}
    F -->|Yes| G[Investigate model limitation]
    F -->|No| H[Investigate interpretation]
    C --> I[Document evidence]
    E --> I
    G --> I
    H --> I
```

A regression failure must be investigated rather than concealed
through an arbitrary increase in numerical tolerance or removal
of an assertion.

Unexpected evolutionary outcomes are not automatically defects.

Extinction, population decline and loss of genetic diversity may
represent valid outcomes of the biological model.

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

## 10. Known verification limitations

The current regression suite does not establish:

- Biological realism.
- Statistical quality of the pseudo-random generator.
- Complete internal state equivalence between seeded ecosystems.
- Conservation at every tick of every possible experiment.
- Long-duration numerical stability.
- Absence of memory leaks.
- Cross-platform deterministic equivalence.
- Browser rendering or user-interface correctness.
- Statistical significance of evolutionary observations.

Several tests use deliberately constructed biological states to
isolate individual mechanisms.

These controlled interventions must not be interpreted as naturally
emergent evolutionary events.

The founding genome validity test also uses native randomness
rather than a fixed experimental seed.

## 11. Further experimental verification

Component-level verification provides the foundation for broader
scientific experiments, including:

- Multi-seed ecosystem verification.
- Long-duration substrate conservation.
- Toxin production and degradation accounting.
- Population and lineage consistency.
- Comparative evolutionary investigations.
- Performance and memory profiling.
- Browser acceptance testing.

Results must be recorded independently of their agreement with
the original experimental prediction.

## 12. Headless experimental runner

Microbial provides a dependency-free experimental runner for
conducting reproducible ecosystem investigations independently
of the browser environment.

The runner is located at:

`experiments/run.mjs`

### 12.1 Execution

```sh
node experiments/run.mjs <seed> <days> <output-path>
```

For example:

```sh
node experiments/run.mjs 1 100
```

An optional output path enables machine-readable JSON evidence
export.

```sh
node experiments/run.mjs 1 100 results.json
```

Existing files at the specified output path will be overwritten.

### 12.2 Experimental evidence

The runner records:

- Experimental seed and requested duration.
- Actual completed biological ticks.
- Population and lineage observations.
- Births, deaths and inherited mutations.
- Highest observed generation.
- Environmental substrate distribution.
- Toxic substrate production and degradation.
- Maximum sampled conservation errors.
- Historical observations.
- Evolutionary chronicle events.
- Final lineage statistics.
- Simulation execution duration and throughput.

Experimental metadata includes the Git revision, working tree
status, Node.js version, platform, architecture and simulation
configuration.

### 12.3 Experimental integrity

The runner verifies substrate conservation, toxin accounting,
population accounting and toxicity death accounting.

Both substrate conservation and toxin accounting use an absolute
numerical tolerance of 1e-7 substrate units.

Extinction is a valid experimental outcome and does not constitute
a failed experiment.

Experimental observations must not be selectively discarded
because they disagree with a prediction.

### 12.4 Experimental limitations

The runner verifies recorded historical observations rather than
every individual biological tick.

Reported population extrema are sampled extrema and may not
represent the absolute minimum or maximum population.

Execution duration includes ecosystem initialisation and simulation
advancement but excludes subsequent evidence analysis and JSON
serialization.

Formal experiments should be conducted against a clean and
identifiable Git revision.

The current runner terminates on an invariant assertion failure
without exporting the complete experimental evidence. Failure
diagnostics and partial evidence preservation remain opportunities
for further improvement.

Memory consumption is not currently measured by the runner.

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
See the [changelog](../CHANGELOG.md) for release scope and limitations.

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

Final regression execution after the visualiser patch and browser acceptance remain to be confirmed during release review. The figure CSV comparison does not validate rendered pixels.

Verify and recompute EXP-007 separately from the existing EXP-001–006 archive checker:

```sh
node --test
node experiments/verify-archive.mjs
node experiments/research/EXP-007/analyse.mjs
```

See [EXP-007](../experiments/research/EXP-007/README.md) for its protocol, evidence, reproduction procedure and limitations.

## 14. Related documentation

- [Biological model](./BIOLOGY.md)
- [Scientific methodology](./METHODOLOGY.md)
- [Performance and experimental verification](./PERFORMANCE.md)
- [Contribution guidelines](../CONTRIBUTING.md)

See the [research archive](../experiments/README.md) for recorded protocols, original evidence, figures and scientific limitations.
