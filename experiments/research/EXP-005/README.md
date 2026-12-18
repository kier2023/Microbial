# EXP-005 — Spatial coupling of resource availability and environmental toxicity

**Initiated:** 18 December 2026  
**Engine:** Observation (v1.2.0)  
**Engine revision:** `06abe26025e2af3ce5cf4193bc0637787b3aae66`  
**Status:** In progress  
**Classification:** Observational investigation

[Research index](../../README.md) · [Scientific methodology](../../../docs/METHODOLOGY.md) · [Research discussion](https://github.com/kier2023/Microbial/discussions/12)

## Abstract

Previous investigations established that Microbial ecosystems can become extinct despite retaining substantial environmental nutrient reserves.

EXP-004 demonstrated that improving local nutrient accessibility through experimental substrate aggregation increased mean ecosystem survival without preventing eventual extinction.

Subsequent observations identified concentrations of remaining food within regions of elevated environmental toxicity.

EXP-005 investigates whether resource availability and environmental toxicity become spatially coupled, and whether this relationship changes during ecosystem collapse.

No biological intervention is introduced.

## 1. Why? — Scientific rationale

Food formation, environmental toxicity and nutrient recovery are implemented as distinct but interacting ecological mechanisms.

Decomposition can release recoverable nutrients and toxic substrate within the same environmental region.

As environmental nutrient reserves become fragmented, locally recovered nutrients may become increasingly important to food formation.

This creates the possibility that resources capable of sustaining organisms become concentrated within environments that cause physiological damage.

The investigation seeks to distinguish resource scarcity from potentially harmful resource accessibility.

## 2. How? — Hypothesised mechanism

The following mechanism is proposed for investigation:

```mermaid
flowchart TD
    A["Organism dies"] --> B["Local decomposition"]
    B --> C["Nutrients recovered locally"]
    B --> D["Toxins released locally"]
    C --> E["Local food formation"]
    E --> F["Foraging organisms enter contaminated regions"]
    D --> F
    F --> G["Further cellular damage and mortality"]
    G -.-> A
```

This mechanism is a hypothesis, not an established experimental finding.

Spatial co-location could also arise because organisms die in regions where food is already concentrated.

## 3. At what cost? — Ecological trade-offs

Nutrient recycling may improve local resource availability while decomposition-associated toxicity increases environmental hazards.

Organisms may consequently encounter a trade-off between acquiring food and avoiding harmful exposure.

The investigation does not introduce toxin avoidance, toxin resistance, alternative feeding mechanisms or additional resource expenditure.

## 4. What do we predict? — Research hypotheses

### Research hypothesis

Food particles become disproportionately concentrated within harmful environmental cells, particularly during late ecosystem development.

### Null hypothesis

Food particles do not exhibit consistent enrichment within harmful environmental cells across the investigated ecosystems.

### Predicted observations

- A greater proportion of food particles than environmental cells occupies harmful regions.
- Spatial food-to-toxicity enrichment increases during late ecosystem development.
- Food may remain available while physiological condition deteriorates.
- The magnitude and timing of these relationships vary between seeds.

### Contradictory observations

- Food remains predominantly outside harmful environmental cells.
- Food concentration within harmful regions is comparable to or lower than background harmful environmental coverage.
- Spatial enrichment does not increase during late ecosystem development.
- Population decline occurs without detectable food-to-toxicity coupling.

## 5. How do we verify it? — Experimental methodology

### 5.1 Configuration

| Parameter | Value |
| --- | --- |
| Engine | Observation v1.2.0 |
| Seeds | 1–20 |
| Ecosystems | 20 |
| Requested duration | 1,000 biological days |
| Maximum ticks per ecosystem | 300,000 |
| Ticks per biological day | 300 |
| Observation interval | 300 ticks |
| World dimensions | 1,600 × 1,000 |
| Environmental cell size | 20 |
| Environmental cells | 4,000 |
| Founding population | 50 |
| Initial substrate budget | 10,000 units |
| Harmful exposure threshold | 0.01 substrate units per cell |
| Random generator | LCG-32 |
| Biological intervention | None |

The complete execution configuration and provenance will be recorded alongside the experimental evidence.

### 5.2 Observation boundaries

Observations will be recorded at:

- Ecosystem genesis.
- Each completed biological day.
- Complete ecosystem extinction, or the requested duration limit.

Terminal observations must not duplicate an existing observation tick.

### 5.3 Primary spatial measurements

For each observation, record:

- Total number of environmental cells.
- Number of harmful environmental cells.
- Number of food particles.
- Number of food particles within harmful cells.
- Number of distinct cells containing food.
- Number of distinct harmful cells containing food.
- Number of cells eligible for ordinary food formation.

A cell is classified as harmful when its toxin concentration exceeds the configured exposure threshold.

### 5.4 Derived spatial measurements

Harmful environmental coverage:

    harmful cells / total cells × 100

Harmful food share:

    food particles in harmful cells / total food particles × 100

Spatial enrichment difference:

    harmful food share - harmful environmental coverage

Spatial enrichment ratio: 

    harmful food share / harmful environmental coverage

An enrichment ratio greater than one indicates that food particles occupy harmful cells disproportionately relative to uniform spatial placement.

Undefined measurements must be recorded as null, rather than zero.

The uniform spatial reference is descriptive and does not represent a controlled counterfactual ecosystem.

### 5.5 Supporting biological measurements

Record the corresponding historical biological observations, including:

- Living population.
- Births and deaths.
- Toxicity-related deaths.
- Mean cellular damage.
- Proportion of damaged organisms.
- Proportion of currently exposed organisms.
- Available environmental nutrients.
- Active toxic substrate.
- Toxin production and degradation.
- Substrate conservation error.

### 5.6 Comparative analysis

Report trajectories separately for every seed.

For ecosystems reaching extinction, compare the final ten biological days before extinction with the preceding ten-day interval.

Record terminal observations separately from these living-population comparisons.

Report the seed-level enrichment measurements and their variation, rather than treating consecutive observations from the same ecosystem as independent experimental repetitions.

Duration-limited ecosystems must be identified separately.

### Pilot-informed analysis specification

Following pilot verification and before full evidence collection, the comparative analysis is specified as follows:

- Earlier window: elapsed time from extinction minus 20 biological days, inclusive, to extinction minus 10 biological days, exclusive.
- Later window: elapsed time from extinction minus 10 biological days, inclusive, to extinction, exclusive.
- Calculate arithmetic means of defined daily observations within each window.
- Use the change in mean spatial enrichment difference as the primary comparative measurement.
- Report enrichment ratios alongside absolute counts and percentage-point differences because ratios are sensitive to small harmful-coverage denominators.
- Report the number of valid observations contributing to each measurement. Undefined values must not be replaced with zero.
- Report ecosystems without sufficient observation history and duration-limited ecosystems separately.

Comparisons are conducted at the ecosystem (seed) level.

Pilot results are exploratory, and the full dataset includes the pilot seeds. The full investigation therefore does not constitute an independent replication of the pilot.

### 5.7 Verification

Before collecting full experimental evidence:

- Verify all spatial measurements using synthetic environments.
- Verify zero-denominator handling.
- Verify environmental boundary classification.
- Verify that observation does not modify ecosystem state.
- Verify that observation does not consume random numbers.
- Compare instrumented trajectories with uninstrumented trajectories under identical seeds and configuration.
- Verify substrate, toxin and population accounting.

Pilot replays will use seeds 1, 2 and 4.

All 20 full experimental runs will be retained, including results that contradict the research hypotheses.

### 5.8 Evidence preservation

Original observations will be recorded as machine-readable JSON.

Execution metadata, summaries, analysis and derived research figures will be maintained separately.

Existing research archives must not be modified or overwritten.

## 6. What can't we conclude? — Scientific limitations

Spatial correlation does not establish causation.

Food may attract organisms into contaminated regions, but mortality within previously resource-rich regions may itself create contamination.

Daily observations cannot establish the exact temporal ordering of individual feeding, exposure, death and decomposition events.

Further event-level diagnostics or controlled interventions may be necessary to distinguish competing explanations.

The selected seeds overlap with previous investigations and therefore do not constitute an independent validation cohort.

Microbial remains a computational abstraction. Findings cannot be directly generalised to real microbial ecosystems.

The objective is to understand extinction, not necessarily to prevent it.

## Results

Pending experimental execution.

## Conclusion

Pending experimental evaluation.