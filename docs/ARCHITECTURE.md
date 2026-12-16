<div align="center">

  <img src="../assets/branding/logo.png" alt="Microbial logo" width="120">

  <h1>Technical Architecture</h1>

  <p><em>Engineering autonomous life, emergent behaviour and historical continuity.</em></p>

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 1. Architectural overview

Microbial is a client-side artificial life simulation developed entirely using native browser technologies.

The application operates independently of backend infrastructure, external databases, third-party JavaScript libraries and application frameworks.

Its architecture separates biological simulation, historical data management, application lifecycle management, graphical rendering and user interaction.

This separation allows biological behaviour to be developed and evaluated independently of the presentation layer.

### 1.1 Technology stack

| Technology | Responsibility |
| --- | --- |
| JavaScript ES modules | Application logic and modular architecture |
| HTML5 | Application structure |
| HTML5 Canvas | Ecosystem, specimen and historical chart rendering |
| CSS3 | Interface presentation and layout |
| SVG | Documentation illustrations and branding |
| Git | Source control and development history |
| GitHub Pages | Intended static application hosting |

Microbial does not require dependency installation, application compilation, bundling or server-side execution.

### 1.2 Architectural principles

The application is designed around the following engineering principles:

- **Separation of concerns:** Biological rules remain independent of presentation logic.
- **Explicit state ownership:** Each component manages a clearly defined area of application state.
- **Historical integrity:** Biological events and genealogical records preserve historical information.
- **Controlled mutability:** Active biological state may change, while archived records and genetic characteristics remain immutable.
- **Incremental computation:** Previously calculated information is retained where appropriate.
- **Conditional rendering:** Interface updates occur when relevant underlying information changes.
- **Minimal dependencies:** Native browser capabilities are preferred over external abstractions.
- **Behavioural preservation:** Performance improvements must not unintentionally alter biological rules.

## 2. Repository structure

```text
Microbial/
├── assets/
│   └── branding/
│       ├── logo.png
│       ├── microbial.png
│       ├── evolution.svg
│       └── divider.svg
├── docs/
│   ├── ARCHITECTURE.md
│   ├── BIOLOGY.md
│   ├── OBSERVATION.md
│   └── PERFORMANCE.md
├── src/
│   ├── engine/
│   │   ├── CultureMedium.js
│   │   ├── Diffusion.js
│   │   ├── Environment.js
│   │   ├── Food.js
│   │   ├── Genealogy.js
│   │   ├── Genome.js
│   │   ├── Necromass.js
│   │   ├── Organism.js
│   │   ├── World.js
│   │   ├── WorldChronicle.js
│   │   └── WorldHistory.js
│   ├── rendering/
│   │   ├── ChartRenderer.js
│   │   ├── EnvironmentalHeatmap.js
│   │   └── Renderer.js
│   ├── simulation/
│   │   └── SimulationController.js
│   ├── ui/
│   │   ├── components/
│   │   ├── Analytics.js
│   │   ├── AnalyticsSummary.js
│   │   ├── AncestryExplorer.js
│   │   ├── App.js
│   │   ├── Chronicle.js
│   │   ├── ChronicleFormatter.js
│   │   ├── ConfirmationDialog.js
│   │   ├── EcosystemView.js
│   │   ├── EnvironmentalAnalytics.js
│   │   ├── LineageExplorer.js
│   │   ├── OrganismSelection.js
│   │   ├── SimulationControls.js
│   │   ├── SpecimenInspector.js
│   │   └── WorldOverview.js
│   ├── config.js
│   └── main.js
├── styles/
│   ├── components/
│   ├── base.css
│   └── main.css
├── .gitattributes
├── CHANGELOG.md
├── CONTRIBUTING.md
├── favicon.ico
├── index.html
└── README.md
```

### 2.1 Directory responsibilities

| Directory | Responsibility |
| --- | --- |
| `src/engine/` | Biological simulation and historical data |
| `src/rendering/` | Canvas drawing and graphical presentation |
| `src/simulation/` | Execution scheduling and simulation lifecycle |
| `src/ui/` | Interface state, observation and interaction |
| `src/ui/components/` | Application markup and structural components |
| `styles/` | Global and component-specific presentation |
| `assets/` | Static graphical and branding assets |
| `docs/` | Technical and biological documentation |

## 3. System architecture

```mermaid
flowchart TD
    HTML[index.html] --> MAIN[main.js]
    MAIN --> APP[Application composition]
    MAIN --> CONTROLLER[SimulationController]
    MAIN --> UI[Interface components]

    CONTROLLER --> WORLD[World]

    WORLD --> ORGANISM[Organism]
    WORLD --> FOOD[Food]
    WORLD --> GENEALOGY[Genealogy]
    WORLD --> HISTORY[WorldHistory]
    WORLD --> CHRONICLE[WorldChronicle]

    ORGANISM --> GENOME[Genome]

    UI --> OVERVIEW[WorldOverview]
    UI --> ECOSYSTEM[EcosystemView]
    UI --> LINEAGES[LineageExplorer]
    UI --> ANALYTICS[Analytics]
    UI --> EVENTS[Chronicle]
    UI --> CONTROLS[SimulationControls]

    ECOSYSTEM --> RENDERER[Renderer]
    ECOSYSTEM --> INSPECTOR[SpecimenInspector]
    ECOSYSTEM --> ANCESTRY[AncestryExplorer]

    ANALYTICS --> CHARTS[ChartRenderer]

    GENEALOGY -. Historical records .-> LINEAGES
    GENEALOGY -. Relationships .-> ANCESTRY
    HISTORY -. Historical snapshots .-> ANALYTICS
    CHRONICLE -. Historical events .-> EVENTS
```

The biological engine owns the authoritative simulation state.

Interface components consume biological information and expose observation controls without independently defining biological behaviour.

The rendering layer translates simulation state into graphical output.

## 4. Application entry point

**Source:** `index.html`, `src/main.js`, `src/ui/App.js`

The HTML entry point loads the application's stylesheet and JavaScript module entry point.

The main application module coordinates initialisation and establishes relationships between independently managed components.

Its responsibilities include:

1. Mounting the application interface.
2. Initialising the confirmation dialog.
3. Creating the simulation controller.
4. Initialising observation and analytical components.
5. Connecting interaction callbacks.
6. Starting biological execution.
7. Performing the initial interface refresh.
8. Starting the graphical rendering loop.

Application orchestration remains separate from the biological engine.

The entry point does not independently implement organism behaviour, genetic mutation, food consumption or historical recording.

### 4.1 Structural components

The modules within `src/ui/components/` define the structural markup of individual application sections.

These include:

- Header and footer.
- World overview.
- Simulation controls.
- Ecosystem canvas.
- Specimen inspector.
- Analytics workspace.
- Lineage explorer.
- Evolutionary chronicle.
- Restart confirmation dialog.

Structural components are distinct from their associated behavioural controllers.

This approach provides a lightweight component architecture without introducing a virtual DOM or frontend framework.

<div align="center">
  <img src="../assets/branding/divider.svg" alt="" width="100%">
</div>

## 5. Configuration architecture

**Source:** `src/config.js`

The central configuration module defines the default operating parameters of the simulation.

Configuration categories include:

| Category | Examples |
| --- | --- |
| World | Dimensions, founding population and biological time |
| Food | Initial availability, replenishment and energy |
| Organism | Energy capacity, maturity and reproductive requirements |
| Genetics | Trait boundaries, mutation probability and mutation strength |

Centralised configuration reduces the duplication of biological constants across the application.

Changes to configuration parameters can substantially alter evolutionary behaviour.

Configuration changes should therefore be treated as modifications to the biological model rather than purely cosmetic application adjustments.

The current public interface does not expose arbitrary configuration editing.

## 6. Biological engine

The biological engine consists of independent modules responsible for active simulation state, genetic inheritance and permanent historical information.

### 6.1 World

**Source:** `src/engine/World.js`

The `World` class is the authoritative owner of an individual ecosystem.

Its responsibilities include:

- Initialising the founding population.
- Initialising environmental food resources.
- Managing the active organism collection.
- Allocating unique organism identifiers.
- Advancing biological time.
- Randomising organism processing order.
- Coordinating organism reproduction.
- Managing food replenishment.
- Recording births, deaths and mutations.
- Maintaining cumulative population statistics.
- Coordinating genealogical and historical archives.
- Detecting complete ecosystem extinction.

Each world owns its own genealogy, historical snapshots and evolutionary chronicle.

Creating a new world establishes an independent ecosystem with no inherited state from previous experiments.

### 6.2 Organism

**Source:** `src/engine/Organism.js`

The `Organism` class represents an active biological agent.

It encapsulates the mutable state required for individual biological behaviour, including:

- Position and movement direction.
- Age and energy.
- Living or deceased status.
- Biological identity.
- Reproductive statistics.
- Feeding statistics.
- Distance travelled.

Its inherited genome provides the characteristics used by biological calculations.

Organism behaviour includes environmental perception, movement, boundary handling, feeding, energy consumption, reproductive eligibility and mortality.

Organisms do not directly manage the overall population or historical archive. These responsibilities belong to the world.

### 6.3 Genome

**Source:** `src/engine/Genome.js`

The `Genome` class encapsulates inherited genetic characteristics.

Its responsibilities include:

- Generating founding genomes.
- Preserving immutable inherited traits.
- Producing inherited offspring genomes.
- Applying probabilistic genetic mutations.
- Enforcing configured trait boundaries.
- Recording actual inherited changes.

Genomes are immutable during an organism's lifetime.

Reproduction creates a new inherited genome rather than modifying the existing parental genome.

This distinction is essential to preserving the integrity of genealogical records.

### 6.4 Food

**Source:** `src/engine/Food.js`

The food module represents individual consumable environmental resources.

Food resources possess spatial positions and provide energy when consumed.

The world controls their creation and replenishment, while organisms locate and consume eligible resources through their biological behaviour.

Food does not implement independent movement, reproduction or metabolism.

### 6.5 Environmental resources and chemistry

CultureMedium owns nutrient reserves in double-buffered Float64Array grids. Environment owns the waste and toxin grids and coordinate validation. Diffusion.js implements a conservative four-neighbour stencil with no outward flux. Aggregate totals are maintained alongside local reserves. Food creation and founder allocation require actual local substrate; food placement uses random sampling with a full-grid reservoir-sampling fallback.

Necromass snapshots position, genome and retained material at death, independently of the genealogy archive. World transfers released matter into the culture medium and the two waste layers, then schedules diffusion and chemical degradation. Fully decomposed remains are removed. Living Organism instances sample toxin concentration before feeding, preserving their latest sampled exposure and accumulating or recovering cellular damage.

The [environmental viewing modes](./OBSERVATION.md#31-environmental-viewing-modes) show how the grid layers are exposed to observers, and the [ecology workspace](./OBSERVATION.md#97-environmental-ecology) illustrates the historical snapshot output. These visualisations read engine state rather than modify it.

## 7. Biological execution lifecycle

A biological tick represents a single advancement of the ecosystem.

```mermaid
flowchart TD
    A[World step requested] --> B{World extinct?}
    B -->|Yes| Z[Return without advancement]
    B -->|No| C[Increment world tick]
    C --> D[Capture and shuffle living population]
    D --> E[Process next organism]
    E --> F[Update organism biology]
    F --> G{Organism alive?}
    G -->|No| H[Register death]
    G -->|Yes| I{Reproduction succeeds?}
    I -->|Yes| J[Create and register offspring]
    I -->|No| K{More organisms?}
    H --> K
    J --> K
    K -->|Yes| E
    K -->|No| L[Remove deceased active organisms]
    L --> R[Decompose necromass]
    R --> S[Diffuse and degrade toxins if scheduled]
    S --> M[Replenish food if scheduled]
    M --> N[Evaluate historical milestones]
    N --> O[Record history when required]
    O --> P[Complete biological tick]
```

### 7.1 Population processing

The active population is processed using a snapshot of living organisms.

The snapshot is shuffled before biological processing begins.

This reduces systematic advantages associated with collection order and ensures that offspring created during a tick do not receive a biological update until a subsequent tick.

### 7.2 Active organism retention

Deceased organisms are removed from the active biological collection following mortality processing.

Historical information is preserved independently in the genealogical archive.

Consequently, the active organism collection is proportional to the living population rather than the total number of organisms that have ever existed.

This prevents historical population growth from unnecessarily increasing the cost of ordinary biological updates.

An individual deceased organism may remain referenced by an active specimen selection until that selection is cleared.

### 7.3 Population accounting

The world maintains cumulative biological statistics independently of the active organism collection.

These include:

- Total births.
- Total deaths.
- Total recorded mutations.
- Highest generation reached.
- Next organism identifier.

At completed tick boundaries, the active organism count represents the living population.

Historical generation records remain valid even when the organisms responsible for those records are deceased.

### 7.4 Terminal state

Once the living population reaches zero, the world enters a terminal extinction state.

Further requests to advance biological time do not progress the extinct ecosystem.

Historical records remain available until the world is replaced or the application session ends.

<div align="center">
  <img src="../assets/branding/divider.svg" alt="" width="100%">
</div>

## 8. Historical data architecture

Microbial separates historical data into three complementary systems.

| System | Historical responsibility |
| --- | --- |
| Genealogy | Individual identities, relationships and inherited characteristics |
| WorldHistory | Periodic aggregate biological observations |
| WorldChronicle | Significant evolutionary events |

These systems preserve different perspectives of the same ecosystem.

Genealogy provides individual-level history, WorldHistory provides statistical history, and WorldChronicle provides event-based history.

### 8.1 Genealogy

**Source:** `src/engine/Genealogy.js`

The genealogy maintains an authoritative historical record of every organism born within the ecosystem.

Records are indexed by organism identifier.

Parent-child relationships are maintained through an additional child index.

This enables direct record retrieval and structured genealogical traversal without retaining every deceased organism as an active biological object.

#### Genealogical record structure

```javascript
{
    id,
    parentId,
    lineageId,
    generation,
    birthTick,
    deathTick,
    deathCause,
    ageAtDeath,
    alive,
    genome,
    mutations
}
```

Genealogical records preserve inherited characteristics independently of active organism state.

Birth registration creates an immutable record.

Death registration replaces the existing record with a new immutable representation containing the final mortality information.

Previously returned record objects are not modified.

#### Relationship queries

The genealogy provides operations for retrieving:

- Individual records.
- Biological parents.
- Direct offspring.
- Siblings.
- Ancestors.
- Descendants.
- All recorded organisms.
- Individual lineage statistics.
- All lineage statistics.

Ancestor traversal follows parent relationships towards the founding organism.

Descendant traversal follows indexed child relationships using breadth-first exploration.

### 8.2 Genealogical integrity

Genealogical registration enforces structural consistency.

Validation includes:

- Unique organism identifiers.
- Valid birth and death timestamps.
- Valid parent relationships.
- Consistent founding lineage identifiers.
- Consistent generation progression.
- Prevention of duplicate death registration.
- Prevention of registration of a living organism as deceased.

These constraints protect historical data from invalid lifecycle transitions.

### 8.3 Incremental lineage statistics

Lineage statistics are maintained incrementally during birth and death registration.

Each founding lineage has an indexed statistical representation.

Its recorded information includes:

```javascript
{
    lineageId,
    founderAlive,
    totalBorn,
    totalDescendants,
    living,
    deceased,
    livingDescendants,
    directOffspring,
    highestGeneration,
    totalMutations,
    extinct,
    extinctionTick
}
```

When a biological event affects a lineage, its statistical representation is replaced with a new immutable summary.

Unaffected lineages retain their existing summary objects.

This provides two important architectural benefits:

1. Lineage statistics can be retrieved without repeatedly scanning the entire genealogical archive.
2. Interface components can identify changed lineages through summary object identity.

The identity of an unchanged summary therefore serves as an efficient indicator that its corresponding interface card does not require reconstruction.

### 8.4 World history

**Source:** `src/engine/WorldHistory.js`

WorldHistory maintains periodic immutable snapshots of aggregate biological state.

Snapshots are recorded at:

- Ecosystem genesis.
- Regular biological day boundaries.
- Complete ecosystem extinction.

A historical snapshot contains:

```javascript
{
    tick,
    day,
    population,
    food,
    births,
    deaths,
    toxicityDeaths,
    mutations,
    highestGeneration,
    lineages,
    averageTraits,
    environment,
    physiology,
    extinct
}
```

Historical statistical aggregation uses a single traversal of active organisms plus food, necromass and environmental grid scans at snapshot time. The immutable environment object contains individual substrate stocks, cumulative fluxes, peak toxin concentration, harmful cell percentage and conservation error. The physiology object contains population mean damage and damaged/exposed shares.

The same traversal accumulates functional genetic characteristics and identifies surviving founding lineages.

When no living population remains, mean genetic characteristics are represented as unavailable rather than incorrectly reporting a mean of zero.

### 8.5 World chronicle

**Source:** `src/engine/WorldChronicle.js`

The evolutionary chronicle maintains significant biological events in chronological order.

Its responsibilities include:

- Recording ecosystem genesis.
- Recording first biological events.
- Tracking lineage extinction.
- Identifying generational milestones.
- Identifying population records.
- Identifying surviving-lineage milestones.
- Recording elapsed biological time milestones.
- Recording complete ecosystem extinction.

Chronicle events are immutable historical records with unique event identities and keys.

The event registry prevents duplicate registration of the same historical milestone.

The chronicle also maintains incremental information about living lineage membership to identify extinction and lineage bottlenecks without repeatedly reconstructing complete genealogical history.

### 8.6 Historical relationships

```mermaid
flowchart LR
    A[Biological birth or death] --> B[Genealogical registration]
    A --> C[Chronicle observation]

    B --> D[Immutable organism record]
    B --> E[Incremental lineage summary]

    F[Completed biological tick] --> G{Historical recording required?}
    G -->|Yes| H[WorldHistory snapshot]

    E --> I[Lineage Explorer]
    D --> J[Ancestry Explorer]
    H --> K[Historical Analytics]
    C --> L[Evolutionary Chronicle]
```

Each historical system operates at an appropriate level of detail and recording frequency.

Microbial does not retain a complete world-state snapshot for every biological tick.

## 9. Simulation controller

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

### 9.1 Biological scheduling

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

### 9.2 Pause and suspension

The controller distinguishes between an explicitly paused simulation and a temporarily suspended simulation.

Pause represents the observer's decision to stop continuous biological progression.

Suspension represents a temporary application-level condition, such as an open restart confirmation dialog.

Manual tick advancement is permitted only when the simulation is paused, not suspended and not extinct.

### 9.3 Simulation restart

Restart replaces the current world with a new world instance.

The controller resets its paused state and tick accumulator while retaining the selected simulation speed.

Interface components refresh against the replacement world and reset world-specific historical caches.

A restart does not continue or restore the previous ecosystem.

### 9.4 Execution states

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> Paused: Pause
    Paused --> Active: Resume
    Paused --> Paused: Advance one tick
    Active --> Extinct: Final organism dies
    Paused --> Extinct: Final organism dies during manual advancement
    Active --> Suspended: Confirmation dialog opens
    Paused --> Suspended: Confirmation dialog opens
    Suspended --> Active: Cancel from active state
    Suspended --> Paused: Cancel from paused state
    Suspended --> Active: Confirm restart
    Extinct --> Active: Confirm restart
```

Temporary suspension does not replace the underlying paused state.

<div align="center">
  <img src="../assets/branding/divider.svg" alt="" width="100%">
</div>

## 10. Rendering architecture

The rendering layer is responsible for graphical representation rather than biological decision-making.

Microbial uses HTML5 Canvas for graphical content that changes frequently or requires custom data visualisation.

### 10.1 Ecosystem rendering

**Source:** `src/rendering/Renderer.js`

The renderer translates world state into a two-dimensional graphical representation.

Rendering responsibilities include:

- Environmental background and optional environmental heatmap.
- Food resources and fading necromass.
- Living organisms.
- Inherited body proportions.
- Pigmentation.
- Eyes and spikes.
- Animated flagellum appearance.
- Specimen selection markers.

The renderer reads biological information without independently advancing biological time.

Visual animation is derived from biological state and rendering parameters rather than introducing additional biological behaviour.

### 10.2 Graphical and biological execution separation

Microbial uses two distinct scheduling mechanisms.

| Execution mechanism | Responsibility |
| --- | --- |
| Interval scheduler | Biological tick advancement |
| `requestAnimationFrame` | Graphical rendering opportunities |

Biological advancement is not directly dependent on the number of display frames rendered.

Similarly, a display frame does not automatically represent a biological tick.

This prevents differences in display refresh rate from directly altering the biological rules of the simulation.

Both execution mechanisms currently operate on the browser's main JavaScript thread.

### 10.3 Conditional ecosystem redraws

The ecosystem view maintains a representation of the most recently rendered world state.

Its rendering dependencies include:

- World instance identity.
- Biological tick.
- Selected organism identity.
- Canvas width.
- Canvas height.

When these values remain unchanged, the existing canvas image is retained.

This eliminates repeated drawing of stationary biological states during paused and extinct conditions.

It also avoids redundant rendering opportunities between biological ticks during active execution.

The optimisation assumes that normal biological changes occur through completed simulation updates or explicit interface actions that alter the rendering dependencies.

### 10.4 Specimen preview rendering

The specimen inspector maintains a separate canvas representation of the selected organism.

The preview presents an enlarged, orientation-normalised representation of its inherited morphology.

Preview redraws are conditional on the state relevant to its visual representation, including organism identity, genome, age, position, orientation and canvas dimensions.

Deceased or stationary specimens do not require continuous reconstruction of an unchanged preview.

### 10.5 Historical chart rendering

**Source:** `src/rendering/ChartRenderer.js`

The chart renderer provides reusable graphical primitives for historical line charts.

Its responsibilities include:

- Canvas dimension preparation.
- Device pixel ratio scaling.
- Axis and grid rendering.
- Data range calculation.
- Historical line rendering.
- Data point rendering.
- Handling unavailable historical values.

Historical analytics determine which data should be displayed. The chart renderer determines how that data is presented.

## 11. Interface architecture

Interface components maintain observation-specific state and respond to biological or user-driven changes.

### 11.1 Component responsibilities

| Component | Responsibility |
| --- | --- |
| `App` | Initial application composition |
| `WorldOverview` | Current ecosystem statistics and status |
| `SimulationControls` | Playback, speed, advancement and restart interaction |
| `ConfirmationDialog` | Explicit restart confirmation |
| `EcosystemView` | Ecosystem canvas and specimen selection coordination |
| `OrganismSelection` | Pointer-based organism identification |
| `SpecimenInspector` | Individual biological and genetic observation |
| `AncestryExplorer` | Historical genealogical navigation |
| `LineageExplorer` | Founding lineage summaries and filtering |
| `Analytics` | Historical chart management |
| `AnalyticsSummary` | Aggregate historical summary calculations |
| `Chronicle` | Historical event presentation and filtering |
| `ChronicleFormatter` | Human-readable historical event formatting |

### 11.2 Application refresh

Application refreshes propagate the current simulation state to relevant interface components.

The main application module coordinates refreshes following biological advancement and user interactions.

Each component determines whether its underlying information has changed sufficiently to require presentation updates.

This avoids the need for a global virtual DOM, reactive framework or application-wide state management library.

### 11.3 World overview

The world overview presents current biological statistics and simulation status.

Text and status attributes are updated only when their resulting values differ from the existing interface.

Unchanged statistical values do not require repeated DOM writes.

### 11.4 Simulation controls

Simulation controls communicate observer actions to the simulation controller.

The component conditionally updates button text, disabled states and speed selection attributes.

Control presentation reflects the authoritative controller state rather than independently maintaining biological execution state.

### 11.5 Ecosystem selection

Pointer-based specimen selection is implemented separately from graphical rendering.

The selection mechanism converts organism positions into the canvas's displayed coordinate space and identifies eligible nearby living organisms.

The ecosystem view coordinates the selected organism, specimen inspector and genealogical explorer.

Changing or clearing a selection resets associated observation state as appropriate.

### 11.6 Specimen inspector

The specimen inspector maintains information about the currently selected organism.

Its responsibilities include:

- Displaying current biological statistics.
- Displaying inherited genetic characteristics.
- Rendering the enlarged specimen preview.
- Tracking the specimen's displayed position.
- Positioning the inspection panel.
- Connecting the inspection panel to the selected organism.
- Providing access to historical genealogy.

Positioning information is recalculated when necessary to follow organism movement and layout changes.

Repeated layout-related writes are avoided when the calculated positioning state remains unchanged.

Once a selected organism dies, its final biological statistics are captured and no longer repeatedly recalculated.

### 11.7 Ancestry explorer

The ancestry explorer provides navigation through archived genealogical records.

Supported relationship categories include:

- Ancestors.
- Children.
- Siblings.
- Descendants.

Navigation history allows observers to move between related specimens and return to the originally inspected organism.

The explorer maintains cached information about the current specimen, relationship category and relevant genealogical state.

When the world and biological event counters remain unchanged, unnecessary relationship queries can be skipped.

When a query is required, the component separately evaluates whether specimen information, genetics or relationship presentation requires reconstruction.

### 11.8 Lineage explorer

The lineage explorer presents statistical information about founding lineages.

It supports filtering, sorting, expandable lineage profiles and navigation into genealogical records.

The component maintains a registry of currently displayed lineage cards.

When a lineage summary retains its existing immutable object identity, its corresponding card may be reused.

Changed lineage summaries cause their corresponding cards to be reconstructed.

Sorting is implemented through DOM node reconciliation, allowing existing cards to move into the required presentation order without being recreated.

Cards removed by filtering are not retained indefinitely in the visible-card registry.

### 11.9 Historical analytics

The analytics component transforms historical snapshots into chart-specific data and aggregate observations.

It maintains a collection of pending chart redraw requests.

Multiple redraw requests within the same graphical scheduling interval can be consolidated.

Changes to historical data and canvas dimensions may require all charts to be redrawn.

Changing the selected genetic characteristic requires only the genetics chart to be redrawn.

The component avoids redundant summary updates when the underlying historical information remains unchanged. EnvironmentalAnalytics.js builds ecology datasets and summaries from the same daily snapshots. ChartRenderer supports fractional automatic axes and scientific notation for very small conservation errors. EnvironmentalHeatmap.js reuses offscreen image buffers, invalidating on world identity, tick or mode changes.

### 11.10 Evolutionary chronicle

The chronicle interface presents immutable historical events through filterable and sortable event cards.

Like the lineage explorer, it maintains a registry of currently displayed cards.

Existing event cards can be reused when their historical records remain unchanged.

Sorting moves existing DOM nodes instead of reconstructing the entire timeline.

Human-readable event descriptions are produced by a dedicated formatting module.

<div align="center">
  <img src="../assets/branding/divider.svg" alt="" width="100%">

  <img src="../assets/branding/evolution.svg" alt="Illustrative microbial ecosystem" width="100%">

</div>

## 12. State ownership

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

### 12.1 Mutable state

Mutable state is used where biological or application behaviour requires continuous change.

Examples include organism positions, energy reserves, biological age, food collections, simulation speed and observation selections.

### 12.2 Immutable state

Immutable state is used for information that represents inherited characteristics or historical observations.

Examples include genomes, genealogical record versions, lineage summaries, historical snapshots and chronicle events.

JavaScript object freezing is used where appropriate to prevent accidental modification.

Nested historical structures are explicitly preserved where required; shallow object freezing should not be assumed to provide automatic deep immutability.

### 12.3 Identity-based invalidation

Immutable object identity is used as an efficient invalidation mechanism.

An unchanged historical record can retain its existing object reference.

A replacement object indicates that relevant historical information has changed.

Interface components can use this distinction to determine whether associated presentation requires reconstruction.

## 13. Data flow

### 13.1 Biological update flow

```mermaid
sequenceDiagram
    participant S as SimulationController
    participant W as World
    participant O as Organism
    participant G as Genealogy
    participant C as WorldChronicle
    participant H as WorldHistory
    participant A as Application

    S->>W: Advance biological tick
    loop Living organism snapshot
        W->>O: Update biological state
        opt Birth or death
            W->>G: Register biological event
            W->>C: Observe biological event
        end
    end
    W->>W: Complete population and resource updates
    W->>C: Evaluate evolutionary milestones
    opt Historical recording required
        W->>H: Record immutable snapshot
    end
    W-->>S: Complete tick
    S-->>A: Notify successful advancement
    A->>A: Refresh observation components
```

### 13.2 Graphical update flow

```mermaid
sequenceDiagram
    participant B as Browser animation scheduler
    participant E as EcosystemView
    participant R as Renderer
    participant I as SpecimenInspector

    B->>E: Animation frame
    E->>E: Evaluate world rendering dependencies
    opt World rendering state changed
        E->>R: Draw ecosystem
    end
    E->>I: Evaluate preview rendering
    opt Preview state changed
        I->>I: Redraw specimen
    end
    E->>I: Evaluate inspection panel positioning
    E->>B: Request next animation frame
```

Graphical updates consume the existing biological state rather than creating new biological events.

## 14. Performance architecture

Microbial's performance architecture is designed around the distinction between active biological complexity and accumulating historical complexity.

The optimisation programme prioritised removing unnecessary repeated work while preserving intended biological and interface behaviour.

### 14.1 Active population management

The active organism collection retains living organisms rather than the complete historical population.

This reduces the number of objects involved in ordinary population processing.

Historical information remains available through dedicated archival structures.

### 14.2 Incremental statistical aggregation

Cumulative biological counters and lineage statistics are maintained as biological events occur.

Historical aggregate observations are calculated when required rather than continuously reconstructed.

This reduces repeated traversal of historical data.

### 14.3 Food collision optimisation

Food collision checks use axis-aligned distance prechecks before performing the complete Euclidean distance calculation.

A candidate whose horizontal or vertical separation already exceeds the feeding distance cannot satisfy the final collision condition.

This allows ineligible food sources to be rejected without unnecessary distance calculations.

The final collision condition and original resource processing order are retained.

### 14.4 DOM reconciliation

Historical interface components retain currently visible card elements when their underlying immutable data remains unchanged.

Changed cards are selectively reconstructed.

Existing cards are moved into their required presentation order when sorting changes.

This reduces element construction and destruction, although individual DOM movement operations may increase the number of recorded mutations compared with replacing a collection in a single operation.

DOM mutation counts should therefore be interpreted alongside execution timing and element creation counts.

### 14.5 Conditional canvas rendering

Canvas rendering is skipped when the relevant graphical state remains unchanged.

This is particularly beneficial during paused and extinct conditions.

Conditional redraw behaviour also reduces unnecessary graphical work between active biological ticks.

### 14.6 Deferred and selective chart rendering

Historical chart redraw requests are consolidated through the browser animation scheduler.

Individual chart invalidation is used when only a subset of the historical presentation requires modification.

This reduces repeated rendering without preventing historical data from being updated.

### 14.7 Performance verification

Performance improvements have been evaluated through controlled development benchmarks using:

- Deterministic biological workloads.
- Historical record comparisons.
- Interface output equivalence comparisons.
- DOM mutation instrumentation.
- Canvas redraw instrumentation.
- Comparative execution timing.
- Repeated measured runs.

Detailed results, methodology and limitations are documented in [Performance and Verification](./PERFORMANCE.md).

## 15. Computational complexity

The computational cost of Microbial depends on the living population, available environmental resources and accumulated historical information.

Let:

- $P$ represent the living population.
- $F$ represent available food resources.
- $N$ represent the total number of genealogical records.
- $L$ represent the number of founding lineages.
- $H$ represent recorded historical snapshots.
- $E$ represent historical chronicle events.
- $C$ represent environmental cells and $R$ retained necromass objects.

| Operation | General complexity |
| --- | --- |
| Active population traversal | $O(P)$ |
| Food detection and feeding per organism | $O(F)$ |
| Population-wide food searching | $O(PF)$ |
| Genealogical record retrieval | Expected $O(1)$ |
| Individual lineage summary retrieval | Expected $O(1)$ |
| All lineage summaries retrieval | $O(L)$ |
| Ancestor traversal | Proportional to ancestral depth |
| Descendant traversal | Proportional to descendant collection size |
| Complete genealogical record retrieval | $O(N)$ |
| Scheduled environmental diffusion/degradation | $O(C)$ |
| Necromass update | $O(R)$ |
| Nutrient location fallback | $O(C)$ |
| Environmental heatmap redraw | $O(C)$ |
| Historical statistical aggregation | $O(P+F+C+R)$ |
| Historical snapshot storage | $O(H)$ |
| Chronicle event storage | $O(E)$ |
| Historical chart reconstruction | Generally proportional to relevant historical data size |

These descriptions represent broad algorithmic characteristics rather than guaranteed execution times.

Browser implementation details, memory allocation, garbage collection, graphical complexity and interface behaviour also influence observed performance.

### 15.1 Historical growth

Removing deceased organisms from the active biological collection does not eliminate historical memory growth.

Genealogical records, historical observations and significant events remain available throughout the current ecosystem.

Consequently, a stable living population does not guarantee a constant overall memory footprint.

## 16. Error handling and defensive boundaries

Microbial employs defensive validation where invalid state transitions could compromise historical or application integrity.

Examples include:

- Rejecting duplicate genealogical identifiers.
- Rejecting invalid parent-child relationships.
- Rejecting invalid mortality registration.
- Preventing biological advancement after complete extinction.
- Preventing manual advancement under invalid controller conditions.
- Rejecting unsupported interface filter and sorting values.
- Requiring explicit confirmation before restarting an ecosystem.

Biological extinction is treated as an expected terminal state rather than an application exception.

Unexpected programming errors remain distinct from legitimate biological outcomes.

## 17. Deployment architecture

Microbial is distributed as a static browser application.

Its deployment consists of the HTML entry point, JavaScript modules, stylesheets and static assets.

```mermaid
flowchart LR
    A[Git repository] --> B[Static hosting]
    B --> C[Browser]
    C --> D[JavaScript simulation engine]
    C --> E[HTML and Canvas interface]
    D --> F[In-memory historical archives]
```

No application server is required.

No biological simulation data needs to be transmitted to an external service for the core application to operate.

All biological processing and historical data management occur within the browser session.

Relative asset and module references allow the application to be hosted within a static project directory, including a GitHub Pages repository site.

### 17.1 Persistence

The current architecture maintains ecosystem state in browser memory.

It does not implement:

- Persistent ecosystem storage.
- Cloud synchronisation.
- Database-backed historical archives.
- Simulation save and restore functionality.
- Shared multi-user ecosystems.

Refreshing or closing the application discards the current in-memory ecosystem.

### 17.2 Runtime dependencies

Microbial's application runtime does not depend on third-party JavaScript packages or remote application services.

Documentation may reference externally hosted presentation assets, such as repository badges, without introducing dependencies into the biological simulation.

## 18. Architectural limitations

The current architecture deliberately prioritises simplicity, inspectability and native browser capabilities.

Known architectural limitations include:

- Biological execution and interface rendering share the browser's main JavaScript thread.
- Large historical archives continue to accumulate in memory.
- Food detection uses linear resource searches rather than spatial indexing.
- Historical chart preparation may reconstruct data from the accumulated snapshot collection.
- Changed historical cards may require full card reconstruction.
- Canvas redraw caching relies on tracked rendering dependencies.
- Browser scheduling may be throttled while the application is inactive.
- The public interface does not currently expose deterministic random seeds.
- Simulation state cannot currently be exported and restored.

These limitations do not necessarily require immediate architectural changes.

Further optimisation should be guided by measured workloads rather than anticipated complexity alone.

## 19. Future architectural considerations

Potential areas of future development include:

| Area | Potential benefit |
| --- | --- |
| Spatial indexing | More efficient resource searches at larger environmental densities |
| Web Workers | Separation of biological processing from interface execution |
| Seeded simulation controls | Reproducible biological experiments |
| State serialisation | Save, restore and exchange ecosystem states |
| Historical data export | External statistical investigation |
| Incremental chart preparation | Reduced processing of growing historical datasets |
| Automated regression tooling | Repeatable verification of biological and historical integrity |

These are possible development directions rather than implemented functionality or committed release requirements.

Future architectural changes should preserve the project's fundamental distinction between observing biological outcomes and manipulating them.

## 20. Engineering principles for contributors

Contributors should preserve the following architectural boundaries:

- Biological rules belong within the biological engine.
- Scheduling and execution controls belong within the simulation controller.
- Rendering must not independently alter biological outcomes.
- Historical records must retain their integrity.
- Interface components should consume authoritative state.
- Performance improvements should be supported by evidence.
- Changes to randomness or processing order must be treated as potentially behaviour-altering.
- Historical information must not be discarded merely to improve active simulation performance.
- New functionality should justify any additional runtime dependency.

Changes should favour clarity and maintainability unless measured evidence demonstrates a meaningful reason for additional complexity.

Further development guidance is available in the [contribution guidelines](../CONTRIBUTING.md).

## 21. Related documentation

- [Biological model](./BIOLOGY.md)
- [Performance and verification](./PERFORMANCE.md)
- [Observation guide](./OBSERVATION.md)
- [Contribution guidelines](../CONTRIBUTING.md)
- [Return to project overview](../README.md)

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

  <img src="../assets/branding/logo.png" alt="Microbial" width="80">

  <h3>Life finds its own way.</h3>

  <p><em>Complexity through interaction. Integrity through design.</em></p>

</div>
