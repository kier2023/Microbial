<div align="center">

  <img src="../assets/branding/logo.png" alt="Microbial logo" width="120">

  <h1>Biological Model</h1>

  <p><em>The mechanics of artificial life, inheritance and evolutionary consequence.</em></p>

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 1. Introduction

Microbial is an artificial life simulation in which autonomous digital organisms interact within a resource-constrained environment.

Rather than prescribing evolutionary outcomes, the simulation establishes a collection of biological rules governing movement, metabolism, environmental perception, reproduction, inheritance and mortality.

Evolutionary outcomes emerge from the cumulative consequences of these rules across successive generations.

The biological model is designed around three fundamental requirements:

- Organisms must acquire sufficient energy to survive.
- Organisms must survive and accumulate sufficient energy to reproduce.
- Reproduction must transmit inherited characteristics while permitting genetic variation.

There is no predetermined evolutionary objective, target population or universally optimal genome.

## 2. Environmental model

The ecosystem consists of a bounded, two-dimensional environment inhabited by autonomous organisms and consumable food resources.

### 2.1 Default environmental parameters

| Parameter | Default value |
| --- | ---: |
| World width | 1,600 units |
| World height | 1,000 units |
| Founding population | 50 organisms |
| Initial food availability | 250 |
| Maximum food availability | 500 |
| Food replenishment interval | 30 ticks |
| Food replenishment quantity | 5 |
| Energy per food source | 25 |
| Biological ticks per day | 300 |
| Default simulation tick rate | 30 ticks per second |

Environmental resources are finite at any given moment but replenish periodically.

Food availability is not adjusted according to population requirements. Consequently, populations may encounter periods of scarcity, abundance or intense competition.

### 2.2 Biological time

The fundamental unit of biological time is the simulation tick.

Elapsed biological time is calculated as:

$$
D = \frac{T}{300}
$$

Where:

- $D$ represents elapsed biological days.
- $T$ represents completed simulation ticks.

At the default simulation rate, one biological day corresponds to approximately ten seconds of uninterrupted execution, subject to browser scheduling and device performance.

Changing simulation speed alters the rate at which biological ticks are executed. It does not directly modify biological rules or genetic characteristics.

## 3. Organism model

Each organism represents an autonomous biological agent.

An organism possesses:

- A unique identifier.
- A spatial position and direction.
- An inherited genome.
- An energy reserve.
- A biological age.
- A generation number.
- A founding lineage identifier.
- A biological parent identifier, where applicable.
- Reproductive and feeding statistics.
- A living or deceased state.

Each organism develops its own biological history through its interactions with the environment.

Organisms do not possess consciousness, intelligence, planning capabilities or an explicit understanding of survival.

Their behaviour emerges from local environmental information and predefined biological mechanisms.

<div align="center">
  <img src="../assets/branding/evolution.svg" alt="Illustration of artificial microbial organisms" width="100%">
</div>

## 4. Genetic model

### 4.1 Genome structure

Every organism possesses eleven inherited genetic traits.

The genome is immutable throughout an organism's lifetime. Genetic variation occurs during reproduction rather than through adaptation of an existing organism's genome.

This distinction separates individual biological behaviour from population-level genetic evolution.

### 4.2 Genetic trait boundaries

| Genetic trait | Minimum | Maximum | Primary influence |
| --- | ---: | ---: | --- |
| Speed | 0.5 | 3.0 | Movement and energy expenditure |
| Size | 3.0 | 8.0 | Body dimensions, feeding reach and energy capacity |
| Metabolism | 0.05 | 0.20 | Baseline metabolic expenditure |
| Perception | 30 | 150 | Food detection range |
| Fertility | 0.5 | 1.5 | Reproductive probability |
| Lifespan | 3,000 | 12,000 | Maximum biological age in ticks |
| Body ratio | 0.65 | 1.35 | Body proportions |
| Eye count | 1 | 4 | Visual morphology |
| Spike count | 0 | 8 | Visual morphology |
| Tail length | 0.25 | 2.5 | Flagellum morphology |
| Hue | 0 | 360 | Pigmentation |

Genetic trait boundaries prevent unrestricted numerical growth and maintain the intended operating conditions of the simulation.

Pigmentation is treated as a circular hue value.

### 4.3 Functional and morphological traits

Microbial distinguishes between traits that directly influence biological performance and traits that primarily influence visual appearance.

Functional traits include:

- Speed.
- Size.
- Metabolism.
- Perception.
- Fertility.
- Lifespan.

Primarily morphological traits include:

- Body ratio.
- Eye count.
- Spike count.
- Tail length.
- Hue.

Morphological characteristics are inherited and may change through mutation, but their visual prominence does not necessarily indicate a biological advantage.

For example, an organism with more eyes does not automatically possess greater environmental perception. Perception is governed by its own genetic trait.

Similarly, spikes do not currently provide defensive capabilities, and tail length does not independently determine movement speed.

### 4.4 Founding genomes

At ecosystem genesis, founding organisms receive randomly generated genomes within the configured genetic boundaries.

This establishes an initial population containing biological and morphological diversity.

Founding organisms have no biological parents and establish independent founding lineages.

Their descendants inherit genetic characteristics through reproduction.

<div align="center">
  <img src="../assets/branding/divider.svg" alt="" width="100%">
</div>

## 5. Environmental perception and movement

### 5.1 Environmental perception

Organisms detect food sources within their inherited perception range.

Food detection is based on spatial distance rather than global knowledge of the environment.

The distance between an organism and a food source can be represented as:

$$
d = \sqrt{(x_f-x_o)^2+(y_f-y_o)^2}
$$

Where:

- $(x_o,y_o)$ represents the organism's position.
- $(x_f,y_f)$ represents the food source's position.

A food source is detectable when its distance falls within the organism's perception range, subject to the implementation's distance comparison.

When multiple food sources are detectable, the organism targets the nearest eligible source.

### 5.2 Movement

Organisms orient towards detectable food sources.

When no food is detected, movement incorporates random directional variation, allowing organisms to explore their surroundings.

Movement is determined by inherited speed and current direction:

$$
\Delta x = S\cos(\theta)
$$

$$
\Delta y = S\sin(\theta)
$$

Where:

- $S$ represents inherited movement speed.
- $\theta$ represents movement direction.

The environment has physical boundaries. Organisms cannot leave the simulated ecosystem.

Boundary handling redirects organisms and constrains their positions within the world.

### 5.3 Competition

Competition emerges because food resources are shared.

When an organism consumes a food source, that source is removed from the environment.

Other organisms must locate alternative resources.

Organism processing order is randomised within each biological tick to reduce systematic advantages associated with insertion order or organism identifiers.

Competition does not require deliberate aggression or direct organism-to-organism combat.

## 6. Energy and metabolism

### 6.1 Energy reserves

Energy is the central resource governing biological survival and reproduction.

| Parameter | Default value |
| --- | ---: |
| Founding organism energy | 100 |
| Reference maximum energy | 200 |
| Energy gained per food source | 25 |
| Reproductive energy threshold | 150 |
| Reproductive energy cost | 75 |

Founding organisms begin with an initial energy reserve.

Descendants receive an initial energy allocation through reproduction.

Energy is subsequently accumulated through feeding and depleted through biological activity.

### 6.2 Maximum energy capacity

An organism's maximum energy capacity scales with its inherited size.

$$
E_{\max} = 200 \times \frac{B}{5.5}
$$

Where:

- $E_{\max}$ represents maximum energy capacity.
- $B$ represents inherited body size.

Larger organisms can therefore possess greater energy reserves.

However, increased size also introduces additional metabolic expenditure.

### 6.3 Metabolic expenditure

Energy expenditure is determined by several inherited biological characteristics.

The energy cost per normal biological update is:

$$
C = M\left(\frac{B}{5.5}\right)+0.015S^2+0.0003P
$$

Where:

- $C$ represents energy expenditure per tick.
- $M$ represents inherited metabolism.
- $B$ represents inherited body size.
- $S$ represents inherited movement speed.
- $P$ represents inherited perception range.

The equation establishes explicit biological trade-offs.

Increasing movement speed may improve access to resources, but its associated energy cost increases quadratically.

Increasing environmental perception may improve food discovery, but also introduces additional energy expenditure.

Increasing body size may improve feeding reach and energy capacity, while increasing baseline metabolic costs.

### 6.4 Feeding

An organism may consume food when it enters the applicable feeding distance.

Consumption increases the organism's energy reserve, subject to its maximum energy capacity.

$$
E_{\text{new}} = \min(E_{\max},E_{\text{current}}+25)
$$

Consumed food is removed from the environment.

An organism consumes at most one food source during an individual feeding update.

### 6.5 Starvation

An organism dies when its energy reserve is depleted.

Starvation is an irreversible biological event.

No emergency energy allocation, automatic recovery or population protection mechanism is applied.

## 7. Reproduction

### 7.1 Biological maturity

Organisms must reach biological maturity before they become eligible to reproduce.

The default maturity threshold is 300 ticks, equivalent to one biological day.

Biological maturity alone does not guarantee reproductive eligibility.

### 7.2 Reproductive eligibility

An organism must satisfy all of the following conditions:

- It must be alive.
- It must have reached biological maturity.
- Its energy reserve must meet the reproductive energy threshold.

The default reproductive energy threshold is 150.

### 7.3 Reproductive probability

Eligible organisms undergo a probabilistic reproductive assessment.

The default reproductive rate is modified by inherited fertility and normalised to the configured simulation tick rate.

$$
p = \min\left(1,\frac{R \times F}{30}\right)
$$

Where:

- $p$ represents reproductive probability per eligible tick.
- $R$ represents the configured reproductive rate of 0.2.
- $F$ represents inherited fertility.

Higher fertility increases the probability of reproduction when eligibility conditions are satisfied.

It does not remove the requirements for biological maturity or sufficient energy.

### 7.4 Reproductive energy transfer

Successful reproduction carries an energy cost.

The parent transfers an energy allocation of 75 to its offspring.

$$
E_{\text{parent,new}} = E_{\text{parent,old}}-75
$$

The offspring begins with an energy allocation of 75.

Reproduction therefore introduces an immediate biological consequence for the parent.

An organism that reproduces frequently may generate a successful lineage, but repeated reproduction can reduce its available energy reserves.

### 7.5 Offspring creation

Each offspring receives:

- A new unique organism identifier.
- Its parent's founding lineage identifier.
- Its parent's generation number incremented by one.
- An inherited genome with potential mutations.
- An initial energy allocation.
- A position near its biological parent.

Newborn organisms begin participating in normal biological updates on subsequent ticks rather than being inserted into the current processing sequence.

Microbial models asexual reproduction through a single biological parent. It does not currently implement sexual reproduction, genetic recombination or horizontal gene transfer.

<div align="center">
  <img src="../assets/branding/divider.svg" alt="" width="100%">
</div>

## 8. Mutation and inheritance

### 8.1 Inheritance

Offspring genomes are derived from the genome of their biological parent.

Most inherited characteristics remain unchanged during reproduction.

Genetic inheritance preserves continuity between generations while allowing successful and unsuccessful biological characteristics to propagate.

### 8.2 Mutation

The default genetic mutation parameters are:

| Parameter | Default value |
| --- | ---: |
| Mutation probability per trait | 0.10 |
| Mutation strength | 0.15 |

Mutation assessment occurs independently across inherited traits during reproduction.

A mutation may increase or decrease a genetic value, subject to its configured boundaries and numerical representation.

Integer-valued morphological traits retain integer representations, while pigmentation wraps around its circular hue range.

A mutation attempt does not necessarily produce a different inherited value. Rounding and trait boundaries may prevent an attempted alteration from changing the resulting genome.

Only actual inherited changes are recorded as genetic mutations.

### 8.3 Mutation records

Recorded mutations contain:

- The affected genetic trait.
- The previous inherited value.
- The resulting inherited value.

These records are retained within the offspring's genealogical archive.

Mutation history allows observers to investigate precisely which genetic characteristics changed between a biological parent and its offspring.

### 8.4 Mutation is not directed

Mutation does not respond intelligently to environmental conditions.

An organism experiencing starvation does not automatically produce offspring with improved metabolism.

An organism struggling to locate food does not intentionally increase the perception of its offspring.

Genetic variation occurs probabilistically, independently of whether a particular alteration will prove advantageous.

Environmental conditions subsequently influence the survival and reproductive success of organisms carrying those characteristics.

## 9. Natural selection and evolutionary pressure

Natural selection in Microbial emerges through differential survival and reproduction.

The simulation does not assign an explicit fitness score to individual organisms.

Instead, biological fitness is reflected indirectly through an organism's ability to survive, reproduce and establish descendants.

### 9.1 Biological trade-offs

| Characteristic | Potential advantage | Associated constraint |
| --- | --- | --- |
| Higher speed | Faster access to resources | Greater energy expenditure |
| Larger body size | Greater energy capacity and feeding reach | Increased baseline metabolic cost |
| Greater perception | Improved resource detection | Additional energy expenditure |
| Lower metabolism | Reduced baseline energy consumption | Does not independently improve food acquisition |
| Greater fertility | Increased reproductive probability | More opportunities to incur reproductive energy costs |
| Longer lifespan | Greater potential reproductive opportunity | Survival still depends on energy availability |

The existence of a potential advantage does not guarantee evolutionary success.

An organism's overall genetic composition and surrounding environmental conditions determine how effectively its characteristics function together.

### 9.2 Environmental selection

Resource scarcity creates selection pressure.

Organisms that expend energy more rapidly than they acquire it are less likely to survive long enough to reproduce.

Organisms that maintain sufficient energy may reproduce more successfully, increasing the representation of their inherited characteristics within subsequent generations.

### 9.3 Genetic drift

Not every inherited characteristic becomes prevalent because it provides a direct biological advantage.

Random variation in reproduction, survival and lineage continuity may alter the prevalence of inherited traits.

Primarily morphological characteristics may become common through genetic drift or through inheritance alongside successful functional characteristics.

This is particularly relevant when interpreting changes in pigmentation, eye count, spikes and flagellum morphology.

### 9.4 No universal optimum

Microbial does not define a universally successful genome.

A combination of traits that performs well under one set of ecological circumstances may perform poorly under another.

Evolutionary success remains conditional on the environment and the historical circumstances of each ecosystem.

## 10. Mortality

### 10.1 Biological ageing

An organism ages through the accumulation of biological ticks.

Its maximum lifespan is determined by its inherited lifespan trait.

The configured lifespan boundaries correspond to approximately 10 to 40 biological days.

An organism may die before reaching its inherited maximum lifespan if it experiences starvation.

### 10.2 Causes of death

Microbial currently implements two primary causes of death:

| Cause | Description |
| --- | --- |
| Starvation | Energy reserves become depleted |
| Old age | Biological age reaches the inherited lifespan limit |

Old-age mortality is assessed before normal movement, feeding and metabolic expenditure during an organism's biological update.

### 10.3 Biological finality

Death is irreversible.

Deceased organisms cannot:

- Move.
- Feed.
- Reproduce.
- Recover energy.
- Return to the living population.

Deceased organisms are removed from the active biological population.

Their historical genealogical records remain available for inspection.

A specimen that is already selected when death occurs may also retain its final detailed biological statistics within the specimen inspector.

## 11. Biological lifecycle

```mermaid
flowchart TD
    A[Organism born] --> B[Inherited genome]
    B --> C[Advance biological age]
    C --> D{Lifespan reached?}
    D -->|Yes| E[Death by old age]
    D -->|No| F[Environmental perception]
    F --> G[Movement]
    G --> H[Feeding opportunity]
    H --> I[Metabolic expenditure]
    I --> J{Energy depleted?}
    J -->|Yes| K[Death by starvation]
    J -->|No| L{Mature and sufficient energy?}
    L -->|No| C
    L -->|Yes| M{Reproductive assessment}
    M -->|Unsuccessful| C
    M -->|Successful| N[Reproductive energy cost]
    N --> O[Inheritance and mutation]
    O --> P[Create offspring]
    P --> A
    N --> C
    E --> Q[Permanent genealogical record]
    K --> Q
```

The lifecycle continues until the organism experiences an irreversible biological death.

Each reproductive event introduces another autonomous organism into the ecosystem.

<div align="center">
  <img src="../assets/branding/divider.svg" alt="" width="100%">
</div>

## 12. Genealogy and founding lineages

### 12.1 Genealogical identity

Every organism possesses a unique genealogical identity.

Genealogical records preserve:

- Organism identity.
- Biological parent.
- Founding lineage.
- Generation.
- Birth timestamp.
- Death timestamp.
- Cause of death.
- Age at death.
- Archived genome.
- Recorded inherited mutations.

Historical records remain accessible throughout the lifetime of the current ecosystem.

### 12.2 Founding lineages

Each founding organism establishes an independent lineage.

All subsequent descendants inherit the founding lineage identifier of their biological parent.

```mermaid
flowchart TD
    A[Founder - Generation 1] --> B[Generation 2]
    A --> C[Generation 2]
    B --> D[Generation 3]
    B --> E[Generation 3]
    C --> F[Generation 3]
    D --> G[Generation 4]
```

A lineage may continue long after its founding organism has died.

Its survival depends on the continued existence of at least one living member.

### 12.3 Lineage statistics

Microbial maintains historical statistics for every founding lineage, including:

- Total organisms born.
- Living members.
- Deceased members.
- Total descendants.
- Living descendants.
- Direct offspring of the founder.
- Highest recorded generation.
- Recorded mutations.
- Founder survival status.
- Lineage extinction status.

These statistics allow observers to investigate the relative historical success of different founding lineages.

### 12.4 Lineage extinction

A lineage becomes extinct when its final living member dies.

Once extinct, that lineage cannot recover because no living organism remains capable of transmitting its founding lineage identifier.

Its historical records remain accessible.

### 12.5 Evolutionary bottlenecks

As founding lineages disappear, the surviving population may descend from progressively fewer founding organisms.

Microbial records significant reductions in the number of surviving lineages.

However, a reduction in founding lineage diversity does not necessarily represent an equivalent reduction in genetic variation. Mutation may continue introducing variation within surviving lineages.

## 13. Ecosystem extinction

Complete ecosystem extinction occurs when the living population reaches zero.

At this point:

- Biological reproduction ceases.
- Biological movement ceases.
- Simulation advancement terminates.
- Final historical observations are preserved.
- Genealogical records remain available.
- The evolutionary chronicle records complete extinction.

Microbial does not introduce replacement organisms or attempt to recover the ecosystem.

Extinction is a legitimate outcome of the simulation, not an application failure.

Restarting creates an entirely new ecosystem rather than resurrecting the previous one.

## 14. Historical observations

Microbial records biological observations throughout the evolution of an ecosystem.

Historical snapshots contain population statistics, resource availability, cumulative births and deaths, mutation counts, surviving lineages and mean functional genetic characteristics.

Observations are recorded at genesis, at regular biological day intervals and upon complete extinction.

Historical analytics allow observers to investigate:

- Population growth and decline.
- Resource availability.
- Reproductive activity.
- Mortality.
- Lineage survival.
- Changes in mean genetic characteristics.

Significant biological events are separately recorded within the evolutionary chronicle.

Historical observations describe the behaviour of the simulated ecosystem. They do not directly establish the causes of individual evolutionary outcomes.

## 15. Stochastic behaviour and reproducibility

Microbial incorporates stochastic behaviour throughout the biological model.

Randomness influences:

- Founding genomes.
- Initial organism placement.
- Food placement.
- Exploratory movement.
- Organism processing order.
- Reproductive assessments.
- Genetic mutations.
- Offspring placement.

Independently generated ecosystems may consequently develop substantially different evolutionary histories despite operating under identical configuration parameters.

Controlled development benchmarks have used deterministic pseudo-random number generators to facilitate comparative verification.

The public application currently uses the browser's standard random number generation mechanism. User-configurable deterministic seeds are not currently exposed through the observation interface.

## 16. Scientific limitations

Microbial is a computational artificial life model rather than a scientifically validated representation of real microbial biology.

Its abstractions deliberately simplify biological and ecological processes.

The current model does not implement:

- Molecular DNA or RNA.
- Cellular biochemical reactions.
- Realistic nutrient chemistry.
- Sexual reproduction.
- Genetic recombination.
- Horizontal gene transfer.
- Predation or parasitism.
- Chemical signalling.
- Immune systems.
- Disease transmission.
- Environmental toxicity.
- Multicellular organisation.
- Physical fluid dynamics.

Its genetic traits are numerical parameters rather than representations of actual molecular genes.

Its biological days, energy units and spatial measurements are simulation-specific abstractions and should not be interpreted as directly corresponding to real-world biological measurements.

Microbial provides an environment for investigating emergent computational behaviour under explicitly defined rules.

It does not provide predictive biological, ecological or medical evidence.

## 17. Further reading within Microbial

- [Technical architecture](./ARCHITECTURE.md)
- [Performance and verification](./PERFORMANCE.md)
- [Observation guide](./OBSERVATION.md)
- [Return to project overview](../README.md)

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

  <img src="../assets/branding/logo.png" alt="Microbial" width="80">

  <h3>Life finds its own way.</h3>

  <p><em>Evolution is an outcome, not an instruction.</em></p>

</div>