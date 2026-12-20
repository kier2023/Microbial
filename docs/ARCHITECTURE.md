# Technical architecture

Microbial is a dependency-free static browser application written in JavaScript ES modules, HTML and CSS. Canvas renders ecosystems and historical charts. The biological engine does not depend on the DOM, allowing the same modules to run in headless Node.js experiments.

## Repository structure

| Location | Responsibility |
| --- | --- |
| `src/config.js` | Default biological and environmental parameters |
| `src/main.js` | Application entry point |
| `src/engine/` | Biological state, environment and historical records |
| `src/simulation/` | Scheduling and simulation lifecycle |
| `src/rendering/` | Canvas rendering and environmental heatmaps |
| `src/ui/` | Observation, selection, interaction and chart data |
| `src/ui/components/` | Interface markup |
| `styles/`, `assets/` | Presentation and static assets |
| `tests/` | Regression tests |
| `experiments/` | Headless runners, evidence and Research Visualiser |
| `docs/` | Documentation |

## System architecture

```mermaid
flowchart LR
    Entry[main.js / App] --> Controller[SimulationController]
    Controller --> World[World]
    World --> Physiology[Organism / Genome]
    World --> Environment[Environment / CultureMedium / Diffusion]
    World --> History[Genealogy / WorldHistory / WorldChronicle]
    World --> Interface[Observation components]
    History --> Interface
    Interface --> Renderer[Canvas and charts]
```

The interface observes existing biological state. Rendering speed, UI selection and chart updates must not create or modify evolutionary events.

## Configuration architecture

Configuration is imported from `src/config.js`. Tests and experiment runners may isolate and restore configuration overrides. UI speed changes affect scheduling, not biological rates. Changing parameters may change seeded trajectories; record configuration and revision with research evidence.

## Biological engine

| Module | Responsibilities |
| --- | --- |
| `World.js` | Ecosystem creation, tick progression, food and necromass collections, reproduction/mortality, cumulative counters, conservation and extinction |
| `Organism.js` | Immutable genome reference, perception, movement, feeding, physiological activity, energy, damage, ageing and mortality |
| `Genome.js` | Founding traits and mutation/inheritance |
| `Food.js` | Spatial consumable resource |
| `Environment.js` | Spatial nutrient, waste and toxin accounting and food eligibility |
| `CultureMedium.js`, `Diffusion.js` | Environmental substrate and spatial diffusion |
| `Necromass.js` | Decomposition of dead organisms and substrate release |
| `Genealogy.js` | Authoritative immutable historical identities and lineage data |
| `WorldHistory.js` | Immutable aggregate observations |
| `WorldChronicle.js` | Significant ecosystem milestones |

See [biology](BIOLOGY.md) for numerical parameters and rules. Organism state is mutable; inherited genomes and historical record versions are immutable.

## Biological execution lifecycle

Each world tick processes a shuffled snapshot of the living population. Newborn organisms are not processed until a subsequent tick. Mortality removes organisms from that population and transfers remaining mass to necromass; genealogy retains their identities and death information.

The organism update checks old-age mortality, then handles dormant or active physiology. Active updates sense food, move, sample toxin exposure, feed and metabolise. Dormant updates remain stationary, sample local toxicity, incur reduced maintenance and periodic perception costs, and may reactivate. A reactivated organism resumes active behaviour on a subsequent tick. World reproduction eligibility excludes organisms that remain dormant; the reproduction check occurs after the organism update.

All living organisms, including dormant ones, remain in the living collection. World counters distinguish active and dormant populations, dormancy entries, reactivations, dormant deaths and cumulative dormancy ticks. Optional denied reactivation opportunities are counted separately on the organism and accumulated by the world, including after death; they are not new historical snapshot fields.

Population accounting is living population = births − deaths = active population + dormant population. Complete extinction stops further biological advancement; an entirely dormant world is not extinct.

## Historical data architecture

Microbial separates historical data into three complementary systems.

| System | Historical responsibility |
| --- | --- |
| Genealogy | Individual identities, relationships and inherited characteristics |
| WorldHistory | Periodic aggregate biological observations |
| WorldChronicle | Significant evolutionary events |

These systems preserve different perspectives of the same ecosystem.

Genealogy provides individual-level history, WorldHistory provides statistical history, and WorldChronicle provides event-based history.

### Genealogy

**Source:** `src/engine/Genealogy.js`

The genealogy indexes records by organism ID and maintains parent-child relationships and incremental founding lineage summaries. Birth and mortality create new immutable record versions rather than mutating existing records. Only living organism objects are retained in the world, apart from a selected deceased specimen that may remain referenced by the interface.

Genealogical record fields include ID, parent and lineage IDs, generation, birth/death ticks, death cause, age at death, living flag, genome and mutations. Indexed child relationships support ancestor and breadth-first descendant traversal. Validate ID uniqueness, lineage and generation consistency, valid parentage and lifecycle timestamps; reject duplicate death registration. Per-lineage record versions maintain founder status, births, descendants, living/deceased counts, mutation totals, highest generation and extinction tick. Unaffected lineages retain their object identity.

World history records initial, periodic and terminal aggregate snapshots. Daily observations include population, birth/death and mutation counters, genetic means, environmental stock and toxicity summaries, and physiological dormancy statistics. Population means may be null when no living organisms remain. Nested historical structures must remain immutable. The snapshot's `environment` object includes substrate stocks, cumulative fluxes, peak toxicity, harmful coverage and conservation error. `physiology` records mean cellular damage and damaged/exposed shares. When dormancy is enabled, `dormancy` includes `activePopulation`, `dormantPopulation`, `dormantShare`, `entries`, `reactivations`, `totalTicks`, `deaths` and `deathsByCause`.

The chronicle stores significant events, including first dormancy and first reactivation. Its unique event registry prevents duplicated milestones and tracks lineage membership incrementally. The world runs necromass processing after living updates, diffusion and toxin degradation every configured diffusion interval, and food formation attempts each configured tick-rate interval; then it evaluates milestones and records observations when required. Historical statistical and event records serve different purposes and cannot replace the individual genealogical archive.

## Simulation controller

**Source:** `src/simulation/SimulationController.js`

The simulation controller manages the lifecycle and scheduling of biological execution.

It owns the current world and exposes application-level simulation controls.

Its responsibilities include:

- Starting and stopping scheduled execution.
- Managing the paused state.
- Evaluating temporary suspension.
- Managing simulation speed.
- Accumulating fractional tick advancement.
- Executing individual biological ticks.
- Replacing the current world during restart.
- Preventing advancement after complete extinction.

### Biological scheduling

Scheduled biological execution uses the browser's interval scheduling mechanism.

At the default configuration, the scheduler operates at a nominal frequency of 30 intervals per second.

The controller accumulates the configured speed multiplier and converts accumulated time into complete biological ticks.

Conceptually:

```javascript
tickAccumulator += speed;

const steps = Math.floor(tickAccumulator);

tickAccumulator -= steps;
```

This enables both fractional and accelerated simulation speeds while preserving whole biological ticks.

Browser scheduling may be affected by device performance, inactive tabs and operating-system resource management.

The application does not guarantee real-time scheduling accuracy.

### Pause and suspension

The controller distinguishes between an explicitly paused simulation and a temporarily suspended simulation.

Pause represents the observer's decision to stop continuous biological progression.

Suspension represents a temporary application-level condition, such as an open restart confirmation dialog.

Manual tick advancement is permitted only when the simulation is paused, not suspended and not extinct.

### Simulation restart

Restart replaces the current world with a new world instance.

The controller resets its paused state and tick accumulator while retaining the selected simulation speed.

Interface components refresh against the replacement world and reset world-specific historical caches.

A restart does not continue or restore the previous ecosystem.

 
## Rendering and interface

- `Renderer.js` draws the current ecosystem including dormant visual presentation and necromass; `EnvironmentalHeatmap.js` draws environmental distributions.
- `EcosystemView.js` manages world presentation, selection and conditional redraws; `SpecimenInspector.js` presents selected organism state, including frozen final details after death while selection is retained.
- `WorldOverview.js` presents counters, including active and dormant population.
- `LineageExplorer.js` and `AncestryExplorer.js` navigate authoritative genealogy.
- `Analytics.js` coordinates historical charts, `EnvironmentalAnalytics.js` derives ecological series and `DormancyAnalytics.js` derives physiological series and summary data. `ChartRenderer.js` draws charts without changing observations.
- `Chronicle.js` and `ChronicleFormatter.js` present recorded milestones.
- `SimulationControls.js` and `ConfirmationDialog.js` coordinate observer actions with scheduling.

The renderer and interface invalidate relevant state selectively rather than advancing biology. A world replacement resets world-specific selections, chart data and caches.

## State ownership

Microbial does not use a centralised external state management system.

State is distributed according to component responsibility.

| State category | Authoritative owner |
| --- | --- |
| Biological environment | `World` |
| Active organism state | `Organism` |
| Inherited genetic traits | `Genome` |
| Genealogical records | `Genealogy` |
| Lineage statistics | `Genealogy` |
| Historical snapshots | `WorldHistory` |
| Historical events | `WorldChronicle` |
| Execution and speed state | `SimulationController` |
| Selected organism | `EcosystemView` |
| Specimen presentation | `SpecimenInspector` |
| Genealogical navigation | `AncestryExplorer` |
| Lineage presentation preferences | `LineageExplorer` |
| Historical chart selection | `Analytics` |
| Event presentation preferences | `Chronicle` |

The distinction between biological state and presentation state allows user interface changes to remain independent of evolutionary outcomes.

Immutable object identity permits efficient invalidation. Preserve relevant nested structures explicitly; shallow freezing alone does not make all nested values immutable.

## Data flow

```mermaid
sequenceDiagram
    participant C as SimulationController
    participant W as World
    participant O as Organism
    participant H as Historical systems
    participant UI as Observation
    C->>W: Advance tick
    W->>O: Update shuffled living snapshot
    W->>W: Process reproduction, mortality and environment
    W->>H: Register identities, events and snapshots
    W-->>C: Completed tick
    C-->>UI: Refresh observations
```

Browser animation frames draw the existing state as needed, independently of biological tick progression.

## Performance and defensive boundaries

Keep living objects separate from historical data; use incremental lineage summaries, selective redraw and collision prechecks. Validate invalid genealogical operations, preserve terminal observations and distinguish missing values from zero. See [performance](PERFORMANCE.md) and [testing](TESTING.md) for benchmarking and verification.

## Deployment and limitations

Serve the repository as static assets over HTTP(S); no runtime backend or build step is required. Session state is in memory, and restart replaces the world. The public application does not expose full deterministic replay controls or persistent ecosystem state. Headless experiment runners provide explicit seeded execution and evidence exports independently of the browser.

See [documentation index](README.md).
