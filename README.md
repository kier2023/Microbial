<div align="center">

  <img src="./assets/branding/logo.png" alt="Microbial logo" width="180">

  <h1>MICROBIAL</h1>

  <p><em>Life finds its own way.</em></p>

  <p>An autonomous artificial life and evolutionary simulation.</p>

  <img src="https://img.shields.io/badge/Release-1.3.1-80c9a3?style=flat-square" alt="Version">
  <img src="https://img.shields.io/badge/JavaScript-ES6%2B-c5af76?style=flat-square" alt="JavaScript">
  <img src="https://img.shields.io/badge/Rendering-HTML5%20Canvas-395b4d?style=flat-square" alt="Canvas">
  <img src="https://img.shields.io/badge/Dependencies-0-80c9a3?style=flat-square" alt="Zero dependencies">

  <a href="./LICENSE">
  <img src="https://img.shields.io/badge/License-MIT-80c9a3?style=flat-square" alt="MIT License">
  </a>

  <br><br>

  <a href="#getting-started">Getting Started</a> ·
  <a href="#features">Features</a> ·
  <a href="#research-archive">Research</a> ·
  <a href="https://kier2023.github.io/Microbial/experiments/tools/research-visualiser/">Research Visualiser</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#performance">Performance</a>

  <br><br>

  <img src="./assets/branding/evolution.svg" alt="Animated illustration of a microbial ecosystem" width="100%">

</div>

## What is Microbial?

Microbial is an autonomous digital ecosystem in which artificial organisms survive, compete, reproduce, mutate and evolve across generations.

Each organism possesses an inherited genome that determines its biological characteristics, physical appearance and ability to survive within its environment.

Food is finite. Energy is essential. Reproduction comes at a cost. Every organism eventually dies.

There is no predetermined evolutionary outcome, artificial population correction or guaranteed survival.

As generations pass, successful genetic characteristics may become more prevalent, entire founding lineages may disappear, and complex evolutionary histories emerge through the interactions of relatively simple biological rules.

**Microbial is not a game about controlling life. It is an experiment in observing it.**

<br>
<br>

<p align="center">
  <a href="https://kier2023.github.io/Microbial/">
    <img src="https://img.shields.io/badge/LAUNCH_MICROBIAL-Explore_the_ecosystem-395b4d?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Launch Microbial">
  </a>

  <a href="https://kier2023.github.io/Microbial/experiments/tools/research-visualiser/">
    <img src="https://img.shields.io/badge/RESEARCH_VISUALISER-Explore_the_evidence-395b4d?style=for-the-badge" alt="Launch Research Visualiser">
  </a>
</p>

<br>
<br>

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

## Get involved

I'm opening Microbial to contributors interested in artificial life, JavaScript, evolutionary systems, visualisation and computational experiments. You don't need a scientific background or previous open-source experience.

[Join the discussion](https://github.com/kier2023/Microbial/discussions) · [Suggest an improvement](https://github.com/kier2023/Microbial/issues) · [Open development roadmap](./ROADMAP.md)

You can also contribute by running an experiment, sharing observations or proposing a biological mechanism. I'm interested in what emerges, including unexpected or unsuccessful outcomes.

## Philosophy

Microbial is built around five fundamental principles:

- **Autonomy** — Organisms behave independently of the observer.
- **Emergence** — Evolutionary outcomes arise from interactions rather than predetermined scripts.
- **Inheritance** — Biological characteristics pass between generations.
- **Consequence** — Every biological advantage may introduce an associated cost.
- **Finality** — Death and extinction are permanent within an ecosystem.

The simulation does not intervene to rescue struggling populations, restore extinct lineages or manufacture successful evolutionary outcomes.

Life finds its own way, or it doesn't.

## Microbial in action

<div align="center">

  <img src="./assets/screenshots/combined-environment.png" alt="Adaptation combined environmental view showing purple toxin hotspots, blue nutrient depletion and amber waste" width="100%">

  <p><em>Adaptation, biological day 4. Thirty-nine living organisms share an environment shaped by resource consumption, decomposition and diffusing toxins.</em></p>

</div>

### An evolving environment

<div align="center">
  <img src="./assets/screenshots/mature-ecosystem-overview.png" alt="Living organisms and fading necromass in the normal ecosystem view on day 25" width="100%">
  <p><em>Biological day 25: 116 recorded lives, 97 deaths, 19 survivors and six generations. Remains gradually decompose within the ecosystem.</em></p>
</div>

<table>
  <tr>
    <td align="center" width="50%">
      <a href="./assets/screenshots/nutrient-distribution.png"><img src="./assets/screenshots/nutrient-distribution.png" alt="Blue nutrient depletion across the ecosystem at day 28" width="100%"></a>
      <br>
      <strong>Nutrient distribution</strong>
      <br>
      <sub>Observe local nutrient depletion and recovery.</sub>
    </td>
    <td align="center" width="50%">
      <a href="./assets/screenshots/waste-distribution.png"><img src="./assets/screenshots/waste-distribution.png" alt="Amber waste deposits at day 2, before the first death" width="100%"></a>
      <br>
      <strong>Waste distribution</strong>
      <br>
      <sub>Trace ordinary waste released by living organisms.</sub>
    </td>
  </tr>
</table>

The combined view above also reveals purple toxin hotspots produced by decomposition. Individual environmental modes use fixed concentration scales; combined colours provide a qualitative overview.

### Observation workspaces

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./assets/screenshots/toxicity-specimen-inspector.png" alt="Specimen inspector showing organism 65 recovering from cellular damage" width="65%">
      <br>
      <strong>Specimen Inspector</strong>
      <br>
      <sub>Inspect inherited toxicity, local exposure and cellular damage alongside biological characteristics.</sub>
    </td>
    <td align="center" width="50%">
      <img src="./assets/screenshots/ancestory-explorer.png" alt="Ancestry explorer" width="100%">
      <br>
      <strong>Ancestry Explorer</strong>
      <br>
      <sub>Discover the relationships connecting generations.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./assets/screenshots/ecosystem-analytics.png" alt="Historical ecosystem analytics" width="100%">
      <br>
      <strong>Historical Analytics</strong>
      <br>
      <sub>Observe population dynamics, resource competition and evolutionary trends.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./assets/screenshots/environmental-ecology.png" alt="Environmental ecology summary, nutrient reserves, ordinary waste and biological substrate stocks" width="100%">
      <br>
      <strong>Environmental Ecology</strong>
      <br>
      <sub>Track the finite substrate budget and the distribution of matter through the ecosystem.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./assets/screenshots/substrate-charts.png" alt="Toxin lifecycle, decomposition, nutrient recycling, harmful coverage and peak toxicity charts" width="100%">
      <br>
      <strong>Environmental Chemistry</strong>
      <br>
      <sub>Investigate toxin generation, degradation and harmful environmental coverage.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./assets/screenshots/physiology-and-substrate-charts.png" alt="Population physiology and substrate conservation error charts" width="100%">
      <br>
      <strong>Physiology and Conservation</strong>
      <br>
      <sub>Observe population health and the floating-point accuracy of substrate accounting.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./assets/screenshots/lineage-archive.png" alt="Founding lineage archive" width="100%">
      <br>
      <strong>Lineage Explorer</strong>
      <br>
      <sub>Investigate the rise, survival and extinction of founding dynasties.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./assets/screenshots/historical-timelines.png" alt="Evolutionary chronicle" width="100%">
      <br>
      <strong>Evolutionary Chronicle</strong>
      <br>
      <sub>Discover the significant biological events that shaped an ecosystem.</sub>
    </td>
  </tr>
</table>

<sub>Actual application screenshots from different stages of development. The environmental views and new ecology charts are Adaptation captures; the ancestry, historical analytics, lineage and chronicle images are retained from Genesis. Screenshots are not necessarily from the same ecosystem or tick.</sub>

<details>
  <summary>Genesis — original ecosystem and specimen inspection</summary>

  <p align="center">
    <img src="./assets/screenshots/ecosystem-overview.png" alt="Genesis ecosystem at biological day 100" width="100%">
    <br>
    <em>One hundred biological days, 342 recorded organisms and 19 generations in the original release.</em>
  </p>
  <p align="center">
    <img src="./assets/screenshots/specimen-inspection.png" alt="Original Genesis specimen inspector" width="40%">
  </p>
</details>

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

## Features

### Autonomous ecosystem

- Independent organism movement and environmental perception.
- Finite food resources and competition.
- Energy consumption and metabolic costs.
- Biological maturity and reproduction.
- Inherited genetic characteristics.
- Random genetic mutations.
- Death through starvation, old age or accumulated cellular damage.
- Permanent lineage extinction.
- Complete ecosystem extinction.
- Reversible physiological dormancy during resource scarcity.
- Reduced dormant metabolism and periodic environmental sensing.
- Food-dependent reactivation and continued biological ageing.

### Genetic inheritance

Every organism possesses twelve inherited genetic traits.

| Trait | Biological influence |
| --- | --- |
| Speed | Movement capability and associated energy expenditure |
| Size | Physical dimensions, feeding reach and metabolic cost |
| Metabolism | Baseline energy consumption |
| Perception | Environmental detection range |
| Fertility | Probability of reproduction |
| Lifespan | Maximum biological lifespan |
| Toxicity | Fraction of decomposition waste released as toxic substrate |
| Body ratio | Physical body proportions |
| Eye count | Visual morphology |
| Spike count | Visual morphology |
| Tail length | Flagellum morphology |
| Hue | Inherited pigmentation |

Mutations introduce variation during reproduction, allowing populations to develop distinct biological and morphological characteristics over time.

### Environmental ecology

- Finite spatial nutrient reserves, with food formation drawing from local substrate.
- Biomass and fuel accounting, nutrient assimilation and metabolic waste.
- Visible necromass, gradual decomposition and nutrient recycling.
- Inherited toxicity, toxin diffusion and chemical degradation.
- Cellular damage, recovery and environmental mortality.
- Nutrient, waste, toxicity and combined heatmaps with fixed colour scales.

The environment is not a source of unlimited matter. Substrate is transferred among environmental reserves, food, living organisms, remains, ordinary waste and toxins.

### Specimen inspection

Select individual organisms to observe their biological characteristics, including:

- Age and lifespan.
- Energy reserves.
- Generation and founding lineage.
- Biological maturity.
- Reproductive history.
- Food consumption.
- Distance travelled.
- Inherited genetic traits.
- Genetic toxicity, local toxin exposure and cellular damage.
- Active, dormant or deceased physiological status.
- Current and cumulative dormancy duration.
- Lifetime dormancy entries and reactivations.

Deceased specimens remain inspectable after death, preserving their final biological statistics.

### Genealogy and lineage exploration

Microbial maintains a historical genealogy of every organism born within the ecosystem.

Explore:

- Founding ancestors.
- Direct ancestral chains.
- Biological siblings.
- Direct offspring.
- Complete descendant collections.
- Archived genomes.
- Recorded genetic mutations.
- Surviving and extinct lineages.

Historical records remain available throughout the current simulation, even after their corresponding organisms have died.

### Historical analytics

Observe evolutionary trends through the five foundational historical charts:

- Population.
- Food availability.
- Births and deaths.
- Surviving lineages.
- Mean inherited genetic characteristics.

The genetics workspace allows observers to examine changes in speed, size, metabolism, perception, fertility, lifespan and toxicity across the living population. A separate Environmental Ecology workspace contains nine charts tracking substrate stocks, recycling, toxin production and degradation, harmful coverage, peak concentration, cellular damage and conservation error. Mortality analytics identify toxicity deaths as a subset of all deaths.

Persistence introduces a separate Physiological Dormancy workspace with four historical charts:

- Active and dormant population dynamics.
- Dormant population share.
- Cumulative physiological transitions.
- Dormant mortality by biological cause.

Dormant organisms remain part of the living population. An ecosystem containing only dormant organisms continues advancing biological time.

### Evolutionary chronicle

Significant biological events are automatically recorded in a chronological historical archive.

These include:

- Ecosystem genesis.
- First reproduction.
- First genetic mutation.
- First death.
- Lineage extinctions.
- Evolutionary bottlenecks.
- Generation milestones.
- Population records.
- Historical day milestones.
- Complete extinction.
- First physiological dormancy.
- First reactivation.

Every ecosystem develops its own unique history.

### Observation controls

Microbial provides controls for observation rather than biological intervention.

Observers can adjust simulation speed, pause and resume the ecosystem, advance individual biological ticks and restart the experiment.

There are no tools for spawning organisms, modifying genomes or artificially sustaining populations.

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

## Biological lifecycle


```mermaid
flowchart TD
    A[Birth and inherited genome] --> B[Advance biological age]
    B --> C{Lifespan reached?}
    C -->|Yes| D[Death]
    C -->|No| E{Physiological state}

    E -->|Active| F[Environmental perception]
    F --> G{Low energy and no eligible food?}
    G -->|Yes| H[Enter dormancy]
    G -->|No| I[Active biological update]

    E -->|Dormant| J[Dormant biological update]
    H --> J

    J --> K[Reduced metabolism and environmental exposure]
    K --> L{Alive?}
    L -->|No| D
    L -->|Yes| M{Scheduled sensing detects eligible food?}
    M -->|No| B
    M -->|Yes| N[Reactivate]
    N --> B

    I --> O{Alive?}
    O -->|No| D
    O -->|Yes| P{Successful reproduction?}
    P -->|No| B
    P -->|Yes| Q[Inheritance and mutation]
    Q --> A
    Q --> B

    D --> R[Permanent historical record]
    D --> S[Necromass and decomposition]
    S --> T[Nutrients, waste and toxins]
```

Every organism participates in a continuous biological lifecycle governed by its genome, available resources and the conditions of its environment.

Evolution is an emergent consequence of reproduction, inheritance, mutation and differential survival.

## Getting started

### Requirements

- A modern web browser with JavaScript and HTML5 Canvas support.
- A local static HTTP server when running from source.

Microbial requires no package manager, build process, backend service, database or third-party JavaScript library.

### Launch online

[Launch Microbial](https://kier2023.github.io/Microbial/)

No installation, registration or configuration is required.
Open the application in a modern browser and begin observing
your own autonomous ecosystem.

### Run locally

Download or clone the repository and open its root directory in your development environment.

Serve the directory using a static HTTP server.

For example, if Python is installed:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:8000
```

Alternatively, Visual Studio Code users can launch `index.html` using the Live Server extension.

Opening `index.html` directly through the filesystem is not recommended because browser security restrictions may prevent JavaScript modules from loading.

### Observe the ecosystem

Once launched, Microbial automatically establishes a founding population of organisms and begins the simulation.

There is nothing you need to configure.

Watch what happens.

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

## Architecture

Microbial is developed entirely using native browser technologies.

| Technology | Purpose |
| --- | --- |
| JavaScript ES modules | Application and biological engine |
| HTML5 Canvas | Ecosystem and historical chart rendering |
| HTML5 | Application structure |
| CSS3 | Responsive interface and visual presentation |
| SVG | Documentation illustrations and branding |

The architecture separates biological simulation, historical record keeping, rendering and interface management.

```text
Microbial/
├── assets/
│   └── branding/
├── docs/
├── experiments/
├── tests/
├── src/
│   ├── engine/
│   ├── rendering/
│   ├── simulation/
│   ├── ui/
│   │   └── components/
│   ├── config.js
│   └── main.js
├── styles/
├── favicon.ico
├── index.html
└── README.md
```

The biological engine operates independently of the presentation layer, allowing simulation behaviour and performance to be investigated without rendering the interface.

## Performance

Microbial has undergone extensive optimisation and controlled comparative performance evaluation.

| Benchmark | Measured improvement |
| --- | ---: |
| Biological engine execution | 8.71× faster |
| Active ecosystem rendering | 3.23× faster |
| Evolving historical archive | 9.20× faster |
| Historical sorting | 31.91× faster |
| Overview and controls DOM mutations | 90.59% reduction |
| Combined canvas redraws | 83.33% reduction |
| Retained physical organism instances at day 1,000 | 99.29% reduction |

Performance improvements include:

- Active population lifecycle management.
- Incremental genealogical statistics.
- Optimised food collision detection.
- Immutable historical records.
- Conditional canvas rendering.
- Selective chart redraws.
- Historical DOM reconciliation.
- Conditional interface updates.
- Finalisation of deceased specimen statistics.

These results are historical Genesis benchmarks, not measurements of the Adaptation engine. They represent separate controlled development benchmarks against the corresponding earlier implementations. They are not cumulative speedups or guarantees of equivalent performance on every device.

Further methodology, verification results and limitations are available in the [performance documentation](./docs/PERFORMANCE.md).

## Research archive

Seven formal investigations document baseline verification, ecosystem extinction, substrate fragmentation, local substrate aggregation, the spatial coupling of resource availability and environmental toxicity, physiological dormancy, and toxicity-aware physiological reactivation.

EXP-004 evaluated 20 matched random seed pairs across 40 ecosystem runs. Experimental aggregation increased mean ecosystem survival by 24.39%, although every ecosystem eventually became extinct.

EXP-005 observed 20 seeded ecosystems and identified a consistent increase in the spatial concentration of food within harmful environmental regions preceding extinction. Exploratory diagnostics also identified starvation despite remaining food resources outside harmful cells.

[EXP-006](./experiments/research/EXP-006/README.md) investigated physiological dormancy across five matched seed pairs. Mean observed ecosystem persistence increased by 16.89%, and two experimental ecosystems survived the complete 220-day observation horizon. Both retained a single living dormant organism.

The surviving ecosystems were right-censored. Dormancy prolonged observed persistence but did not eliminate extinction or resolve all ecological constraints.

![EXP-006 ecosystem persistence under physiological dormancy](./experiments/research/EXP-006/figures/ecosystem-persistence-under-physiological-dormancy.png)

[EXP-007](./experiments/research/EXP-007/README.md) compared toxicity-aware reactivation against ordinary food-dependent reactivation across 20 matched seed pairs. Mean observed persistence increased by 3.66% within 220 days, but the primary mean seed-level unfed reactivation share increased from 38.60% to 38.73%. Recorded post-reactivation toxicity deaths fell while dormant mortality increased. The experimental gate remains disabled by default.

These findings support multiple potential ecological constraints without establishing a single definitive cause of extinction.

### Research Visualiser

Introduced in Observation (v1.2.0), the Research Visualiser provides a dedicated scientific workspace for exploring archived experimental evidence and producing publication-ready figures.

- Import supported research JSON datasets directly.
- Compose line, bar, scatter and step charts.
- Generate Kaplan–Meier survival curves with right-censoring support.
- Examine distributions using box-and-whisker plots.
- Compare matched experimental outcomes.
- Add reference thresholds and event annotations.
- Export high-resolution PNG figures and CSV data.
- Compare matched observational windows and spatial measurements.
- Investigate individual-organism foraging and energy depletion.
- Investigate physiological dormancy, reactivation and feeding outcomes.

Research data is processed locally within the browser without modifying the biological engine or original experimental evidence.

[Launch Research Visualiser](https://kier2023.github.io/Microbial/experiments/tools/research-visualiser/) · [User guide](./experiments/tools/research-visualiser/README.md)

![EXP-004 ecosystem survival curves](./experiments/research/EXP-004/figures/ecosystem-survival-curves.png)
![EXP-005 pre-extinction spatial enrichment](./experiments/research/EXP-005/figures/pre-extinction-spatial-enrichment.png)

## Documentation

| Document | Description |
| --- | --- |
| [Biological model](./docs/BIOLOGY.md) | Genetics, energy, reproduction, selection and extinction |
| [Scientific methodology](./docs/METHODOLOGY.md) | The Microbial 6Q Model, experimental design and scientific integrity |
| [Technical architecture](./docs/ARCHITECTURE.md) | Application structure, engine design and data management |
| [Testing and Verification](./docs/TESTING.md) | Automated regression testing, deterministic experimentation, biological invariants and verification limitations. |
| [Performance and verification](./docs/PERFORMANCE.md) | Comparative benchmarks and development verification |
| [Observation guide](./docs/OBSERVATION.md) | Observing and interpreting evolutionary behaviour |
| [Research archive](./experiments/README.md) | Original evidence, reproducible experiments and research findings |
| [Changelog](./CHANGELOG.md) | Project releases and development history |
| [Contributing](./CONTRIBUTING.md) | Development and contribution guidelines |

## Scientific scope

Microbial is an artificial life model inspired by biological and evolutionary principles.

It is not a scientifically validated microbiological simulator and does not attempt to reproduce the molecular, biochemical or ecological complexity of real microorganisms.

Its organisms, genetic traits, environmental conditions and evolutionary mechanisms are computational abstractions designed to explore emergent behaviour.

Observations made within Microbial should be interpreted within the context of its underlying simulation rules.

Biological development is guided by the [Microbial 6Q Model](./docs/METHODOLOGY.md), a scientific framework establishing six fundamental questions concerning rationale, mechanism, biological trade-offs, hypotheses, experimental verification and scientific limitations.

Experimental findings are evaluated according to the available evidence, including observations that contradict anticipated evolutionary outcomes.

## Known limitations

- Ecosystem state is maintained in memory and is not currently persistent between browser sessions.
- Long-running genealogical and historical archives continue to accumulate.
- Exact evolutionary outcomes vary between independently generated ecosystems.
- Performance depends on the device, browser, ecosystem population and historical archive size.
- The simulation does not model real molecular genetics or microbial biochemistry.
- Substrate is conserved, but chemical energy is abstracted: food formation assigns energy without an explicit external energy source.
- Toxin resistance, immunity and multiple toxin chemistries are not yet implemented.
- Environmental evolution freezes at complete extinction along with biological time.
- Ordinary waste is not recycled into nutrients; food formation requires sufficient substrate in a single environmental cell. Extended seeded runs show a local nutrient bottleneck, but the causes of extinction are not fully isolated.

These limitations form part of the project's continuing development.

## Contributing

Contributions, technical discussions, bug reports and ideas are welcome.

Proposed changes should respect Microbial's core principles of autonomous behaviour, emergent evolution and biological consequence.

See the [contribution guidelines](./CONTRIBUTING.md), [community conduct](./CODE_OF_CONDUCT.md) and [development roadmap](./ROADMAP.md). Browse the [open issues](https://github.com/kier2023/Microbial/issues) or start a conversation in [Discussions](https://github.com/kier2023/Microbial/discussions).

## Licence

Microbial's software and associated documentation are released under the [MIT License](./LICENSE), except for separately identified reserved branding assets.

You are free to use, study, modify and redistribute the licensed software, including for commercial purposes, subject to the terms of the licence.

The official Microbial branding is governed separately by the [Branding and Project Identity Policy](./BRANDING.md).

Independent experimentation is encouraged. I review contributions before including them in official Microbial releases.

Copyright © 2026 Kieron Skelton.

## Author

Microbial is created and developed by **Kieron Skelton**.

An independent exploration of artificial life, emergent systems and computational evolution.

<div align="center">

  <img src="./assets/branding/divider.svg" alt="" width="100%">

  <img src="./assets/branding/logo.png" alt="Microbial" width="80">

  <h3>Life finds its own way.</h3>

  <p><em>Observe. Evolve. Discover.</em></p>

</div>
