<div align="center">
  <img src="./assets/branding/logo.png" alt="Microbial logo" width="180">
  <h1>MICROBIAL</h1>
  <p><em>Life finds its own way.</em></p>
  <p>An autonomous artificial life and evolutionary simulation.</p>
  <img src="https://img.shields.io/badge/Release-1.3.1-80c9a3?style=flat-square" alt="Version">
  <img src="https://img.shields.io/badge/JavaScript-ES6%2B-c5af76?style=flat-square" alt="JavaScript">
  <img src="https://img.shields.io/badge/Dependencies-0-80c9a3?style=flat-square" alt="Zero dependencies">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-80c9a3?style=flat-square" alt="MIT License"></a>
  <p><a href="https://kier2023.github.io/Microbial/">Launch Microbial</a> · <a href="https://kier2023.github.io/Microbial/experiments/tools/research-visualiser/">Research Visualiser</a> · <a href="./docs/README.md">Documentation</a></p>
</div>

![Microbial ecosystem and observation controls](./assets/screenshots/combined-environment.png)

## What is Microbial?

Microbial is an autonomous digital ecosystem where artificial organisms survive, compete, reproduce, mutate, age and die. Each inherits a genome influencing biological behaviour and appearance. Finite environmental resources, metabolic costs and environmental hazards shape evolutionary outcomes.

There is no predetermined outcome, population correction or guaranteed survival. The simulation is an experiment in observing life rather than controlling it.

## Features

- Autonomous organisms with inherited genetic traits, mutation and asexual reproduction.
- Spatial substrate cycling, feeding, decomposition, waste and toxicity.
- Reversible physiological dormancy and food-dependent reactivation.
- Interactive specimen inspection, genealogy and founding lineage exploration.
- Historical population, genetic, environmental and physiological analytics.
- An evolutionary chronicle, environmental heatmaps and time controls.

See the [observation guide](./docs/OBSERVATION.md) for help interpreting the interface and the [biological model](./docs/BIOLOGY.md) for the implemented rules.

## Getting started

[Run Microbial online](https://kier2023.github.io/Microbial/) or clone the repository:

```sh
git clone https://github.com/kier2023/Microbial.git
cd Microbial
```

Serve the repository with a local static HTTP server, for example VS Code Live Server or Python:

```sh
python -m http.server 5500
```

Open http://localhost:5500/ in a modern browser. No runtime packages, build step or backend are required. Node.js is used for headless experiments and automated tests.

## Research archive

Microbial is an open computational investigation. The [research archive](./experiments/README.md) preserves experiment protocols, original observations, analyses, figures, negative findings and limitations.

The [Research Visualiser](https://kier2023.github.io/Microbial/experiments/tools/research-visualiser/) enables browser-based analysis of archived research JSON and export of PNG figures and CSV data. See its [user guide](./experiments/tools/research-visualiser/README.md).

Biological development follows the [Microbial 6Q Model](./docs/METHODOLOGY.md). Microbial is biologically inspired, not a scientifically validated model of real microorganisms.

## Documentation

[Browse the documentation index](./docs/README.md) for the biological model, engineering architecture, observation, performance, testing and scientific methodology. See the [changelog](./CHANGELOG.md) for release history.

## Get involved

Contributions are welcome in any form: code, forks, issues, observations, hypotheses, independent experiments, documentation or feedback. No scientific qualifications are required.

- [Join a discussion](https://github.com/kier2023/Microbial/discussions)
- [Open or browse issues](https://github.com/kier2023/Microbial/issues)
- [Contribution guide](./CONTRIBUTING.md)
- [Open development roadmap](./ROADMAP.md)

## Licence

Software and documentation are released under the [MIT License](./LICENSE), except for separately identified reserved branding assets. See the [branding policy](./BRANDING.md).

Created and developed by **Kieron Skelton**. Copyright © 2026.

*Life finds its own way, or it doesn't.*
