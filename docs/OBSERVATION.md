# Observation guide

Microbial is an autonomous artificial ecosystem. Open the [live simulation](https://kier2023.github.io/Microbial/) or [run it locally](../README.md#getting-started). Observe how the population changes without directly managing organisms or guaranteeing survival.

![Ecosystem overview](../assets/screenshots/mature-ecosystem-overview.png)

## Workspaces

| Workspace | What to observe |
| --- | --- |
| World overview | Biological day, living population, active and dormant populations, births, deaths and resources |
| Ecosystem view | Organisms, food, decomposition and local environment |
| Specimen inspector | Individual state, genome, physiology and lifetime statistics |
| Lineage explorer | Founding families, descendants, survival and extinction |
| Ancestry explorer | Parent-child relationships and mutations |
| Historical analytics | Population and genetic trends |
| Environmental ecology | Substrate distribution, toxicity and population health |
| Physiological dormancy | Historical active/dormant dynamics, transitions and mortality |
| Evolutionary chronicle | Significant biological events |

## Controlling biological time

Adjust speed to explore long histories or individual behaviour. Pause before switching environmental views or inspecting statistics at the same tick. While paused, advance one tick for closer observation. Restarting requires confirmation and discards the current ecosystem and its history. It creates a new world, not an identical replay.

The simulation uses 300 ticks per day. Changing the speed does not change biological rules. Browser scheduling can affect actual execution speed.

<a id="31-environmental-viewing-modes"></a>

## Environmental viewing modes

Use the environment dropdown to switch between ecosystem, nutrient distribution, waste distribution, toxicity distribution and combined environment. Legends are displayed on the world.

| Layer | Interpretation |
| --- | --- |
| Nutrients | Blue at 1.5 or less, dark baseline at 2.5, green at 3.5 or more |
| Waste | Amber, saturating at 0.5 substrate units per cell |
| Toxicity | Non-linear purple scale; harmful threshold at 0.01, saturation at 0.1 |
| Combined | Blends layers; use individual scales for quantitative interpretation |

![Combined environmental view](../assets/screenshots/combined-environment.png)

Dead organisms fade as they decompose; toxins can remain after the body disappears. Trace toxin concentrations at or below the threshold do not cause damage. The toxicity legend midpoint represents the harmful threshold, not half the maximum concentration.

## Specimen inspection

Select a living organism to examine its current condition, inherited characteristics, parentage, reproduction and feeding history. Energy, age, lifespan, food consumed and offspring counts provide different perspectives on survival; no single value is a universal measure of success.

Inherited toxicity describes decomposition toxin yield, not current damage or immunity. Local exposure represents the current cell for a living specimen; after death the last actual sampled exposure is retained or shown as unavailable. Cellular damage increases in harmful environments and recovers in cleaner cells. A full damage bar is fatal, not full health.

Dormant organisms have reduced visual saturation and a dashed amber outline. Inspect physiological status, current and cumulative dormancy duration, entries and reactivations. Dormant organisms remain alive, age and can die from starvation, old age or toxicity. Food detection on a sensing tick can trigger reactivation but does not guarantee feeding. If all living organisms become dormant, biological time continues.

A selected organism's final physiological statistics remain available after death while the selection is retained. The genealogical archive preserves identity, inherited traits and cause of death, not a complete lifetime physiological trace.

![Specimen inspection](../assets/screenshots/specimen-inspection.png)

## Genealogy and lineages

Each founder establishes a lineage. Descendants retain the founding lineage identity even as new genetic variation arises. Use the lineage explorer to compare living members, historical descendants and generation depth; a large lineage is not necessarily more adapted. A lineage becomes extinct when its final living member dies.

The ancestry explorer lets you follow recorded parent-child relationships and mutation records. A realised mutation establishes that a trait changed, not whether that change improved fitness. Visual morphology such as eye or spike count does not directly indicate functional advantage.

## Historical analytics

- **Population and births/deaths:** a stable total can hide turnover or loss of lineage diversity.
- **Resources and environment:** remaining nutrients or food do not establish accessibility, safety or availability to an individual.
- **Genetic means:** population averages can mask distinct lineages and are unavailable when no organisms remain.
- **Physiological dormancy:** compare active/dormant population, dormant share, entries and reactivations, and dormant deaths by biological cause. A reactivation event does not demonstrate successful feeding.
- **Chronicle:** investigate significant milestones alongside historical trends, rather than assuming they explain a causal relationship.

![Historical analytics](../assets/screenshots/ecosystem-analytics.png)

## Observing extinction

Extinction occurs when the last living organism dies. Time stops advancing and historical records remain accessible until restart. Extinction is a valid outcome, not inherently a failed simulation. Examine remaining resources, environmental conditions, final organisms and lineages rather than assuming one cause.

## Keeping a research record

Record the revision, seed if known, configuration, observation time, population, lineages, resources, relevant charts, direct observations and alternative interpretations. The browser does not currently persist ecosystem state or expose full deterministic replay controls; use headless research tools for controlled reproduction.

Distinguish an observation from its explanation. For instance, a decline in mean metabolism may reflect selection, founder effects or random historical events. Use the [scientific methodology](METHODOLOGY.md) for controlled investigations and the [research archive](../experiments/README.md) for evidence.

[Biological model](BIOLOGY.md) · [Documentation index](README.md)
