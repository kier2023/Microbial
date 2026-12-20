<div align="center">

  <img src="./assets/branding/logo.png" alt="Microbial logo" width="120">

  <h1>Changelog</h1>

  <p><em>The evolution of Microbial itself.</em></p>

  <img src="./assets/branding/divider.svg" alt="" width="100%">

</div>

## About this changelog

This document records significant changes to official Microbial releases.

Microbial follows Semantic Versioning (SemVer), with release numbers structured as `MAJOR.MINOR.PATCH`.

| Version component | Purpose |
| --- | --- |
| Major | Significant architectural changes, incompatible changes or fundamental revisions to the biological model |
| Minor | New functionality and backwards-compatible improvements |
| Patch | Bug fixes, minor corrections and compatible maintenance improvements |

The biological implications of a change may be documented separately from its software compatibility implications.

Changes that alter evolutionary behaviour will be explicitly identified where appropriate.

## [1.3.1] — 2026-12-20

**Release designation:** Persistence — research and maintenance update

The default biological behaviour remains that of v1.3.0. Toxicity-aware reactivation is an opt-in experimental mechanism, not a new default survival intervention.

### Added — Experimental biological mechanism

- Introduced a configurable toxicity check for an otherwise eligible dormant reactivation target, reusing the existing environmental exposure threshold.
- Added organism-level and cumulative world accounting for prevented reactivation opportunities, including after organism mortality.
- Retained existing sensing, metabolic expenditure, ageing, toxicity and substrate conservation; no alternative target selection or pathfinding was added.

### Added — Scientific research

- Completed [EXP-007](./experiments/research/EXP-007/README.md) across 20 matched seed pairs, 40 primary runs and two verification replays with a 220-day observation horizon.
- Preserved original evidence with 44 SHA-256 hashes, the derived analysis and five PNG/CSV figure pairs.
- Mean observed persistence increased from 196.86 to 204.05 biological days (+3.66%); five runs were right-censored.
- The primary mean seed-level unsuccessful reactivation share increased from 38.60% to 38.73%. The predicted reduction in unfed episodes and expenditure was not supported.
- Post-reactivation toxicity deaths decreased, while dormant mortality increased.

### Improved — Research Visualiser and verification

- Added validation and import support for EXP-007 reactivation analysis, including matched outcomes, mortality by physiological state and outcomes of affected dormancy episodes.
- Extended regression coverage for toxicity-aware reactivation, threshold behaviour, prevented-opportunity accounting and deterministic conservation.
- Recorded 231 passing automated tests during implementation. The five figure CSVs were subsequently compared with derived analysis; final release acceptance remains subject to review.

This maintenance version preserves the evidence without implying statistical significance, indefinite persistence or real-world biological validity.

## [1.3.0] — 2026-12-20

**Release designation:** Persistence

Persistence introduces reversible physiological dormancy, allowing organisms to temporarily reduce biological activity when available energy is low and detectable food is absent.

This release changes the biological behaviour of the production engine.

### Added — Physiological dormancy

- Introduced active and dormant physiological states.
- Enabled dormancy entry in response to low energy reserves and the absence of detectable, geometrically reachable food.
- Reduced dormant baseline metabolic expenditure to 10% of its normal value.
- Introduced periodic environmental sensing and food-dependent reactivation.
- Prevented movement, feeding and reproduction during dormancy.
- Preserved biological ageing, toxicity exposure and irreversible mortality.
- Maintained existing fuel substrate and environmental accounting.
- Enabled physiological dormancy by default.

### Added — Observation and historical analytics

- Introduced a distinct visual representation of dormant organisms.
- Added active and dormant population counts to the world overview.
- Extended specimen inspection with physiological state and dormancy statistics.
- Introduced four historical dormancy charts covering population activity, dormant population share, physiological transitions and dormant mortality.
- Recorded the first dormancy and first reactivation within the evolutionary chronicle.
- Preserved dormant organisms as living members of their founding lineages.

### Added — Scientific research

- Completed EXP-006 using five matched seed pairs across ten primary ecosystem runs.
- Performed five matching instrumented diagnostic replays.
- Recorded 17,804 dormancy episodes and 16,949 reactivation episodes.
- Investigated feeding outcomes and metabolic expenditure following reactivation.
- Published seven research figures and corresponding CSV datasets.
- Preserved original experimental evidence and reproducible statistical analysis.

### Improved — Research Visualiser and verification

- Added support for EXP-006 physiological dormancy analysis.
- Introduced fourteen research datasets covering experimental comparisons, survival, physiological outcomes and historical population activity.
- Extended regression coverage for dormancy, historical accounting, analytics and research data imports.
- Extended research archive verification to include EXP-006 original evidence, derived analysis, diagnostic replays and figure data.

### Experimental findings

Mean observed ecosystem persistence increased from 171.83 to 200.85 biological days, an improvement of 29.02 days (16.89%) within the 220-day observation horizon.

All five matched experimental ecosystems demonstrated increased observed persistence.

Two experimental ecosystems remained alive at the observation limit, each containing a single dormant organism. These ecosystems were right-censored rather than recorded as extinct.

Three experimental ecosystems nevertheless became extinct despite remaining environmental resources.

Approximately 40.70% of completed reactivation episodes ended without food consumption, identifying a measurable energetic cost associated with unsuccessful reactivation.

### Verification and limitations

All 223 automated regression tests and the expanded research archive verification passed.

Physiological dormancy does not prevent ageing, guarantee survival or restore extinct ecosystems.

The experimental cohort is limited to five matched seed pairs, and two experimental durations are right-censored. The results do not establish indefinite survival, statistical significance or equivalent behaviour in natural microorganisms.

See [EXP-006](./experiments/research/EXP-006/README.md) for the original protocol, experimental evidence, research figures and scientific limitations.

## [1.2.1] — 2026-12-18

**Release designation:** Observation (maintenance)

This release expands Microbial's observational research capabilities
following the completion of EXP-005, an investigation into the spatial
relationship between resource availability and environmental toxicity.

### Added — Scientific research

- Completed EXP-005 across 20 reproducible seeded ecosystems.
- Recorded 1,025,986 biological ticks and 3,448 historical observations.
- Verified instrumented observations against uninstrumented baseline runs.
- Identified consistent increases in spatial food-to-toxicity enrichment
  preceding extinction.
- Investigated terminal resource isolation through an exploratory
  individual-organism replay of seed 15.
- Published six research figures with their underlying CSV datasets.
- Preserved original evidence, execution provenance and derived analysis.

### Improved — Research Visualiser

- Added support for EXP-005 observational research datasets.
- Added matched observation window comparisons.
- Added seed-level changes and terminal spatial observations.
- Added historical spatial time series.
- Added individual-organism foraging and energy depletion diagnostics.
- Extended observational dataset validation and CSV exports.
- Documented statistical conventions and interpretation limitations.

### Improved — Research integrity

- Extended research archive verification to include EXP-005.
- Verified 27 original evidence checksums.
- Verified three byte-identical pilot replays.
- Verified derived measurements and figure CSV data.
- Added regression tests rejecting corrupted research archives.

### Verification and limitations

All 181 automated tests and the expanded research archive
verification passed.

Mean spatial enrichment increased from 7.60 to 46.87 percentage
points between the earlier and later pre-extinction observation
windows. All 20 ecosystems exhibited an increase.

These findings establish a consistent spatial association within
the investigated ecosystems, but do not establish causation.

The exploratory seed-15 investigation identified starvation
despite remaining food outside harmful environmental cells.

No changes were introduced to the production biological engine.
The complete causes of ecosystem extinction remain unresolved.

## [1.2.0] — 2026-12-18

**Release designation:** Observation

Observation expands Microbial's scientific capabilities beyond
the living ecosystem, introducing a dedicated workspace for
examining experimental evidence, comparing outcomes and
communicating research findings.

### Added — Research Visualiser

- Introduced a dependency-free scientific figure composer.
- Added validated research JSON imports.
- Added configurable numerical and categorical chart variables.
- Introduced line, bar, scatter and step charts.
- Implemented Kaplan–Meier survival estimates with right-censoring.
- Introduced box-and-whisker distribution plots with Tukey fences.
- Introduced paired experimental comparison plots.
- Added configurable figure titles, labels, reference lines and annotations.
- Added publication-light and Microbial-dark figure themes.
- Added configurable high-resolution PNG exports.
- Added CSV exports preserving underlying plotted observations.
- Published the Research Visualiser through GitHub Pages.

### Added — Scientific research

- Completed EXP-004, a controlled investigation into substrate
  fragmentation and local substrate aggregation.
- Evaluated 20 matched seed pairs across 40 ecosystem runs.
- Recorded 2,302,193 biological ticks and 7,732 historical observations.
- Preserved experimental evidence, execution provenance and diagnostics.
- Published six PNG research figures and the associated scientific report.
- Extended research archive verification to include EXP-004.

### Fixed — Biological engine

- Corrected food targeting near environmental boundaries.
- Prevented organisms from pursuing geometrically unreachable food.
- Preserved targeting of reachable food within inherited perception.
- Added seven regression tests covering geometric accessibility,
  boundary conditions and alternative food selection.

### Fixed — Research integrity

- Recovered the original byte representation of two EXP-001 exports
  affected by Git line-ending conversion.
- Verified the recovered evidence against the original SHA-256 manifest.
- Protected original research exports against further line-ending
  normalisation.

### Verification and limitations

All 142 automated tests passed under Node.js v24.22.3.

The expanded research archive verification passed, including the
original EXP-001 hashes, 40 EXP-004 ecosystem runs, 7,732 observations
and 3,341 matching pre-intervention observations.

A separate replay comparison using the corrected targeting mechanism
reproduced the checked summary measurements of all 40 EXP-004 runs.

Production browser verification confirmed JSON import, paired
comparison bar chart rendering, survival curve rendering, figure
customisation, PNG downloads and CSV downloads.

EXP-004 found a 24.39% increase in mean ecosystem survival under
experimental aggregation. All ecosystems eventually became extinct.

The aggregation mechanism remains isolated from the production
biological engine. Resource fragmentation is a contributing ecological
constraint, but the complete causes of extinction remain unresolved.

The targeting correction may affect future evolutionary trajectories
when physically inaccessible food is encountered.

## [1.1.1] — 2026-12-17

**Release designation:** Adaptation (maintenance)

This maintenance release corrects genetic mutation boundaries and accounting,
introduces reproducible verification and preserves the first three formal
research investigations. It adds no new physiological or ecological mechanisms.

### Added — Scientific methodology

- Established the Microbial 6Q Model for investigating biological
  and ecological mechanisms.
- Added dedicated scientific methodology documentation.
- Integrated scientific assessment into contribution guidelines,
  biological research proposals and pull request templates.

### Added — Regression infrastructure

- Introduced dependency-free automated regression testing using
  the native Node.js test runner.
- Established 64 automated tests across ten test suites.
- Introduced reusable seeded experimental randomness utilities.
- Verified genetic inheritance and mutation mechanisms.
- Verified environmental diffusion and substrate accounting.
- Verified feeding, metabolism, toxic exposure and cellular recovery.
- Verified death, necromass and decomposition.
- Verified reproductive resource conservation.
- Verified genealogical relationships and lineage extinction.
- Verified historical observations and evolutionary event recording.
- Introduced dedicated testing and verification documentation.

### Added — Experimental infrastructure

- Introduced a dependency-free headless ecosystem experiment runner.
- Added configurable experimental seeds and biological durations.
- Added machine-readable JSON evidence export.
- Introduced experimental provenance through Git revision,
  configuration and execution environment metadata.
- Added sampled substrate, toxin and population accounting
  verification.
- Added simulation execution duration and throughput measurements.
- Archived EXP-001–003 with original evidence, derived datasets, SVG
  figures, diagnostic replay tooling and scientific interpretations.

### Fixed — Genetic integrity

- Corrected pigmentation mutation accounting so that unchanged
  inherited pigmentation is not recorded as a genetic mutation.
- Resolved the zero-value toxicity mutation limitation through
  range-based additive mutation.
- Prevented floating-point circular arithmetic from introducing
  unintended pigmentation changes when sampled variation is zero.

### Changed — Biological behaviour

- Introduced trait-specific continuous mutation mechanisms.
- Toxicity mutations are now proportional to the permitted genetic
  range rather than the inherited parental value.
- Multiplicative and integer mutation calculations are unchanged. Circular
  pigmentation wrapping is unchanged for non-zero variation; zero variation
  now preserves the inherited value exactly.

### Verification and limitations

The post-archive acceptance run at revision `d6c678e` on 17 December
2026 passed all 64 tests under Node.js v24.22.3 (1544.8986 ms).
The archive checker verified 15 original runs, 2,228 snapshots,
seven original SHA-256 hashes, five matching snapshot prefixes and
72 diagnostic observations. All three diagnostic replays reproduced
their historical extinction ticks. Git whitespace validation passed.

EXP-001 completed 150,000 ticks across five seeds. EXP-002 completed
512,239 ticks across ten seeds, all reaching extinction between
166.34 and 177.11 elapsed biological days. Both programmes passed
sampled numerical acceptance criteria. Seeds 1–5 are shared
trajectories, not additional independent trials.

EXP-003 observed a decline in local food-producing nutrient cells and
subsequent food formation failures, supporting the substrate fragmentation
hypothesis. This does not establish the sole cause of extinction.

The genetic corrections intentionally change possible evolutionary
trajectories. Manual browser acceptance testing was completed on 17
December 2026, as confirmed by the author. Detailed browser-specific
results were not supplied.

Visual inspection of all eight published research SVG charts was also
completed on 17 December 2026, as confirmed by the author.
Controlled causal comparisons, longer surviving trajectories, formal
performance benchmarking and memory profiling remain outstanding.
See the [research archive](./experiments/README.md).


## [1.1.0] — 2026-12-16

**Release designation:** Adaptation

With Adaptation, I have expanded Microbial into a spatially distributed ecological system. Organisms now reshape the environment through resource consumption, metabolism and decomposition, leaving consequences that persist beyond their own lifetimes.

### Added — Environmental engine

- Finite 10,000-unit substrate budget and spatial nutrient reserves.
- Local food formation and substrate-aware reproduction.
- Structural biomass, retained substrate, fuel and metabolic waste accounting.
- Visible necromass, progressive decomposition and nutrient recycling.
- Conservative nutrient, waste and toxin diffusion.
- Inherited toxicity, decomposition-driven toxin generation and exponential degradation into ordinary waste.
- Cellular damage, recovery and toxicity-related mortality.

### Added — Observation

- Fixed-scale nutrient, waste, toxicity and combined environmental heatmaps.
- Specimen toxicology, last sampled exposure after death and damage indicators.
- Genetic toxicity in the inspector, ancestry archive and historical genetics.
- Toxicity mortality series and nine environmental ecology charts.
- Immutable historical substrate, exposure and physiology snapshots.
- Updated README gallery and observation documentation featuring actual Adaptation screenshots, with Genesis imagery retained for historical reference.

### Verification and limitations

Five deterministic headless runs completed 30,000 ticks each, with 505 sampled snapshots including genesis and 342 recorded toxicity deaths. Maximum sampled substrate error was 5.10e-11 units. Manual localhost checks and application captures demonstrate the new observation features; a complete final browser regression record and comparative performance benchmarking remain outstanding. Matter conservation does not imply energy conservation; explicit energy sourcing, evolved immunity and post-extinction environmental advancement remain future work.

## [1.0.0] — 2026-12-15

**Release designation:** Genesis

Microbial's first public release establishes the foundation of an autonomous artificial life and evolutionary simulation.

Originally developed under the name Afterlife, Microbial has evolved into a browser-based environment for observing biological competition, inherited variation, genealogical history and emergent evolutionary outcomes.

This release introduces the complete foundational biological engine, observation interface, historical workspaces and associated project documentation.

### Added — Biological engine

- Autonomous two-dimensional ecosystem.
- Randomly generated founding population.
- Independent organism identities and biological state.
- Environmental food generation and replenishment.
- Resource competition and consumption.
- Environmental perception and nearest-food detection.
- Autonomous organism movement.
- Environmental boundary handling.
- Biological ageing.
- Energy accumulation and expenditure.
- Size-dependent maximum energy capacity.
- Genetic influences on metabolic expenditure.
- Biological maturity.
- Probabilistic asexual reproduction.
- Reproductive energy expenditure.
- Offspring placement and identity allocation.
- Randomised living population processing.
- Starvation mortality.
- Old-age mortality.
- Permanent biological death.
- Complete ecosystem extinction.

### Added — Genetics and inheritance

Introduced eleven inherited genetic characteristics:

| Genetic trait | Classification |
| --- | --- |
| Speed | Functional |
| Size | Functional |
| Metabolism | Functional |
| Perception | Functional |
| Fertility | Functional |
| Lifespan | Functional |
| Body ratio | Morphological |
| Eye count | Morphological |
| Spike count | Morphological |
| Tail length | Morphological |
| Hue | Morphological |

Additional genetic functionality includes:

- Immutable organism genomes.
- Random founding genome generation.
- Parent-to-offspring genetic inheritance.
- Independent probabilistic mutation assessments.
- Configurable genetic trait boundaries.
- Integer-valued morphological characteristics.
- Circular pigmentation values.
- Historical records of actual inherited mutations.

### Added — Ecosystem visualisation

- HTML5 Canvas ecosystem rendering.
- Visually distinct inherited organism morphology.
- Genetically determined pigmentation.
- Organism eyes, spikes and body proportions.
- Animated flagellum representation.
- Environmental food visualisation.
- Pointer-based living organism selection.
- Selected organism identification markers.
- Deceased specimen selection representation.

### Added — World overview

Introduced a continuously updated overview of the ecosystem's current biological condition.

Displayed information includes:

- Biological day.
- Current population.
- Highest recorded generation.
- Available food.
- Total births.
- Total deaths.
- Total mutations.
- Current biological tick.
- Ecosystem execution and extinction status.

### Added — Simulation controls

- Adjustable biological execution speed.
- Simulation pause and resume.
- Individual tick advancement.
- Restart confirmation.
- Temporary execution suspension.
- Prevention of biological advancement after extinction.
- Independent biological scheduling and graphical rendering.

Observation controls do not introduce direct manipulation of individual genomes, environmental resources or population survival.

### Added — Specimen Inspector

- Interactive inspection of selected living organisms.
- Current biological statistics.
- Inherited genetic characteristics.
- Enlarged organism preview.
- Inspection panel positioning relative to the selected organism.
- Visual connector between the organism and its inspection panel.
- Reproductive and feeding statistics.
- Accumulated movement statistics.
- Preservation of final selected specimen statistics following death.
- Navigation into archived genealogical information.

### Added — Genealogical archive

- Permanent historical identity records.
- Biological parent-child relationships.
- Founding lineage identifiers.
- Generational progression.
- Archived inherited genomes.
- Recorded genetic mutations.
- Birth and death timestamps.
- Cause of death.
- Age at death.
- Immutable historical record representations.
- Validation of biological registration and genealogical consistency.
- Indexed parent-child relationships.

Deceased organisms are removed from active biological processing without discarding their genealogical histories.

### Added — Ancestry Explorer

- Historical specimen profiles.
- Direct ancestral chains.
- Direct offspring exploration.
- Biological sibling exploration.
- Complete descendant exploration.
- Archived genome inspection.
- Historical mutation inspection.
- Genealogical navigation history.
- Return to the originally inspected specimen.
- Inspection of deceased historical organisms.

### Added — Lineage Explorer

- Founding lineage statistics.
- Living and deceased lineage membership.
- Historical descendant counts.
- Direct founder offspring counts.
- Highest recorded lineage generation.
- Recorded lineage mutation totals.
- Founder survival status.
- Permanent lineage extinction status.
- Expandable lineage profiles.
- Surviving and extinct lineage filtering.
- Multiple statistical sorting options.
- Navigation into founding specimen archives.

### Added — Historical Analytics

Introduced five historical chart workspaces:

1. Population.
2. Food availability.
3. Births and deaths.
4. Surviving lineages.
5. Mean functional genetic characteristics.

Additional analytical functionality includes:

- Historical snapshot recording.
- Genesis observations.
- Regular biological day observations.
- Terminal extinction observations.
- Selectable genetic characteristics.
- Peak recorded population.
- Surviving lineage summaries.
- Natural birth totals.
- Recorded biological duration.
- Representation of unavailable genetic averages following extinction.

### Added — Evolutionary Chronicle

Introduced an autonomous historical event registry.

Recorded event categories include:

| Event | Description |
| --- | --- |
| Genesis | Establishment of a new ecosystem |
| First reproduction | Initial successful biological reproduction |
| First mutation | Initial recorded inherited variation |
| First death | Initial biological mortality |
| Lineage extinction | Permanent disappearance of a founding lineage |
| Lineage milestone | Significant reduction in surviving founding lineages |
| Generation milestone | Significant generational progression |
| Population milestone | Significant population record |
| Day milestone | Significant elapsed biological duration |
| Complete extinction | Termination of the living ecosystem |

Additional chronicle functionality includes:

- Immutable historical event records.
- Chronological event registration.
- Unique historical event keys.
- Duplicate milestone prevention.
- Incremental living lineage accounting.
- Historical event filtering.
- Chronological and reverse-chronological sorting.
- Human-readable event descriptions.
- Historical summary statistics.

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

### Improved — Biological engine performance

The initial release incorporates substantial engine optimisation completed during development.

Improvements include:

- Separation of active organisms from historical genealogical records.
- Removal of deceased organisms from ordinary biological processing.
- Living-only population shuffling.
- Incremental population and generation statistics.
- Single-pass historical statistical aggregation.
- Efficient food collision rejection using axis-aligned distance prechecks.
- Incremental immutable lineage summaries.
- Indexed statistical retrieval.

The transition to living-only population shuffling intentionally changes random-number consumption relative to earlier development implementations.

Subsequent engine optimisation was verified against a revised living-only biological reference.

### Improved — Interface performance

Interface optimisations include:

- Conditional world overview updates.
- Conditional simulation control updates.
- Reuse of unchanged lineage cards.
- Reuse of unchanged historical event cards.
- DOM reconciliation during historical sorting.
- Conditional specimen panel positioning writes.
- Conditional specimen preview rendering.
- Finalisation of deceased specimen biological statistics.
- Conditional ecosystem canvas redraws.
- Cached ancestry relationship queries.
- Selective genealogical presentation updates.
- Consolidated historical chart redraw requests.
- Individual genetics chart invalidation.

### Performance highlights

| Benchmark | Observed improvement |
| --- | ---: |
| Biological engine execution | 8.71× faster |
| Food collision workload | 2.82× faster |
| Genealogical registration and querying | 17.26× faster |
| Active ecosystem rendering | 3.23× faster |
| Evolving historical archive | 9.20× faster |
| Historical sorting | 31.91× faster |
| Overview and controls DOM mutations | 90.59% reduction |
| Combined canvas redraw operations | 83.33% reduction |

These measurements represent independent development benchmarks against their respective earlier implementations.

Full methodology, limitations and verification results are available in the [Performance and Verification documentation](./docs/PERFORMANCE.md).

### Added — Application architecture

- Native JavaScript ES module architecture.
- Independent biological engine.
- Dedicated simulation controller.
- Separate historical data systems.
- Independent canvas rendering modules.
- Component-based interface structure.
- Centralised biological configuration.
- Explicit application state ownership.
- Immutable historical data structures.
- Zero third-party runtime dependencies.
- Static browser application deployment architecture.

### Added — Verification and development evidence

Development verification investigated:

- Active organism lifecycle integrity.
- Biological population accounting.
- Genetic inheritance.
- Mutation records.
- Environmental resource consumption.
- Food collision boundaries.
- Genealogical relationship integrity.
- Incremental lineage statistics.
- Historical snapshot consistency.
- Evolutionary milestone registration.
- Lineage extinction accounting.
- Complete ecosystem extinction.
- Conditional interface updates.
- Historical card reconciliation.
- Canvas redraw behaviour.
- Deterministic biological output comparisons.

Completed verification activities and known gaps are documented separately.

The initial release does not claim exhaustive cross-browser compatibility, scientific validation or completion of every proposed stress-testing activity.

### Changed — Project identity

The application was renamed from **Afterlife** to **Microbial** before its initial public release.

The rebrand introduced:

- Microbial application identity.
- Updated application header.
- Updated browser title.
- Application favicon.
- Project branding assets.
- Scientific documentation presentation.
- Animated SVG microbial ecosystem artwork.
- Animated SVG DNA dividers.

The existing Git development history was preserved.

The project's established tagline remains unchanged:

**Life finds its own way.**

### Added — Project documentation

The initial public documentation includes:

- [Project overview](./README.md)
- [Biological model](./docs/BIOLOGY.md)
- [Technical architecture](./docs/ARCHITECTURE.md)
- [Performance and verification](./docs/PERFORMANCE.md)
- [The Observer's Guide](./docs/OBSERVATION.md)
- [Contribution guidelines](./CONTRIBUTING.md)
- Release history and changelog.

### Added — Open contribution model

Microbial welcomes contributions from anyone interested in artificial life, software engineering, computational biology or emergent evolutionary behaviour.

I review contributions for technical quality, biological integrity and compatibility with the project's direction before accepting them for official releases.

### Known limitations

The initial release does not currently implement:

- Persistent ecosystem storage.
- Simulation save and restore.
- User-configurable deterministic random seeds.
- Historical dataset export.
- Shared or multiplayer ecosystems.
- Spatial resource indexing.
- Web Worker-based biological execution.
- Sexual reproduction or genetic recombination.
- Predation, parasitism or direct organism combat.
- Real molecular genetics or cellular biochemistry.
- Comprehensive repository-based automated regression tooling.

Historical archives continue accumulating throughout the lifetime of an ecosystem.

Biological execution and interface rendering currently share the browser's main JavaScript thread.

Microbial is a computational artificial life model rather than a scientifically validated microbiological simulator.

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

## Development history

Before its initial public release, Microbial underwent a series of foundational development and optimisation stages.

Selected milestones are retained below for historical traceability.

| Commit | Milestone |
| --- | --- |
| `7e560d2` | Historical and genealogical development milestone |
| `01b69d8` | Evolutionary chronicle development milestone |
| `507a0de` | Active organism lifecycle optimisation |
| `df68ffb` | Population calculations and historical statistical aggregation |
| `45991fd` | Food collision detection optimisation |
| `7087313` | Immutable incremental lineage statistics |
| `5fcef73` | Interface rendering and historical workspace optimisation |
| `df991ec` | Rebranding from Afterlife to Microbial |

These commits represent development milestones rather than independently published software releases.

The complete development history remains available through the repository's Git commit history.

## Future releases

Future official releases may explore additional biological mechanisms, expanded observational functionality, ecosystem persistence, historical data analysis and further architectural improvements.

Potential development directions do not constitute release commitments or guaranteed functionality.

Each official release will document its significant changes, compatibility implications, biological consequences and known limitations.

## Release governance

I approve official Microbial releases.

Community contributions, experimental features and development changes may be considered for inclusion following appropriate review.

A merged contribution does not automatically guarantee inclusion in a particular official release.

Independent forks and experimental distributions should distinguish themselves from official Microbial releases.

<div align="center">

  <img src="./assets/branding/divider.svg" alt="" width="100%">

  <img src="./assets/branding/logo.png" alt="Microbial" width="80">

  <h3>Life finds its own way.</h3>

  <p><em>Every release is another generation.</em></p>

</div>
