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
| Substrate per food source | 1 |
| Initial substrate budget | 10,000 |
| Environmental cell size | 20 |
| Diffusion interval | 10 ticks |
| Biological ticks per day | 300 |
| Default simulation tick rate | 30 ticks per second |

The culture medium starts with 10,000 substrate units, distributed across 4,000 cells (20 × 20 spatial units). Founders and food particles draw from these reserves. Food formation is attempted periodically but requires an eligible cell with sufficient substrate; it does not create matter.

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

Living organisms may occupy either an active or dormant physiological state. Physiological dormancy is reversible and does not constitute biological death.

Each organism develops its own biological history through its interactions with the environment.

Organisms do not possess consciousness, intelligence, planning capabilities or an explicit understanding of survival.

Their behaviour emerges from local environmental information and predefined biological mechanisms.

<div align="center">
  <img src="../assets/branding/evolution.svg" alt="Illustration of artificial microbial organisms" width="100%">
</div>

## 4. Genetic model

### 4.1 Genome structure

Every organism possesses twelve inherited genetic traits.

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
| Toxicity | 0 | 1 | Fraction of unrecovered decomposition material released as toxins |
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
- Toxicity (expressed during decomposition).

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

Food targeting also accounts for geometric accessibility. Because an
organism's centre is constrained by its inherited size and the
environmental boundaries, some food positions may be physically
unreachable.

A food source is excluded from targeting when the minimum possible
distance between the organism's centre and the food exceeds their
combined feeding reach.

This correction prevents organisms from repeatedly pursuing
inaccessible food without changing inherited perception, feeding
reach or environmental substrate distribution.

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

The energy cost per normal active biological update is:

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

### 6.6 Physiological dormancy

Physiological dormancy is a reversible state of reduced biological activity introduced in Persistence (v1.3.0).

The mechanism provides an alternative to continuous active metabolism during periods of limited resource availability.

#### Configuration

| Parameter | Default value |
| --- | ---: |
| Dormancy enabled | Yes |
| Entry energy threshold | 25% of maximum energy |
| Baseline metabolic multiplier | 0.10 |
| Environmental sensing interval | 30 ticks |
| Ageing multiplier | 1.00 |
| Toxicity-aware reactivation (experimental) | Disabled |

#### Dormancy entry

An active organism becomes eligible for dormancy when both of the following conditions are satisfied:

- Its energy reserve is at or below 25% of its maximum energy capacity.
- No geometrically reachable food source is detectable within its inherited perception range.

Dormancy is a physiological response rather than an inherited genetic characteristic.

#### Dormant metabolism

Dormant organisms do not move, feed or reproduce.

Baseline metabolic expenditure is reduced according to:

$$
C_{\text{dormant}} = 0.10M\left(\frac{B}{5.5}\right)
$$

Periodic environmental sensing additionally incurs the normal perception energy cost on scheduled sensing ticks.

All metabolic expenditure remains subject to the existing fuel substrate accounting mechanism.

#### Reactivation

Dormant organisms periodically assess their local environment for eligible food sources.

Detection of eligible food permits reactivation, provided the organism survives the biological update and its associated expenditure.

Reactivated organisms resume normal active biological updates on subsequent ticks.

Detection of food does not guarantee successful consumption.

An organism may experience multiple dormancy and reactivation episodes throughout its lifetime.

#### Optional toxicity-aware reactivation

Persistence v1.3.1 introduces `CONFIG.dormancy.toxicityAwareReactivation`, disabled by default. On scheduled dormant sensing ticks, the existing food-selection mechanism identifies the target. If the organism survives local toxin exposure and physiological expenditure, the experimental gate checks toxicity at the selected food location.

When enabled, toxicity strictly greater than `CONFIG.toxicology.exposureThreshold` (0.01 by default) prevents reactivation. Toxicity equal to or below the threshold permits otherwise eligible reactivation. The organism remains dormant after a denied opportunity and continues its normal dormant metabolism, ageing and local toxicity exposure. The gate introduces no additional modelled energy charge, alternative target selection, route safety check or immunity.

Each denied sensing opportunity increments `Organism.preventedReactivations` and is accumulated in `World.totalPreventedReactivations`, which retains prior counts following mortality. These counts represent opportunities, not unique organisms or dormancy episodes. No new historical snapshot field is introduced.

[EXP-007](../experiments/research/EXP-007/README.md) did not support the predicted reduction in unsuccessful reactivation. Consequently, the existing food-dependent reactivation remains the default.

#### Biological consequences

Dormant organisms continue ageing and remain susceptible to starvation, toxicity and old-age mortality.

They remain living members of their founding lineages and contribute to the total living population.

Dormancy introduces a trade-off between reduced metabolic expenditure and the suspension of movement, feeding and reproductive activity.

It does not create energy, restore depleted substrate, reverse death or guarantee evolutionary persistence.

The mechanism was investigated in [EXP-006](../experiments/research/EXP-006/README.md).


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
- Its stored assimilated substrate must cover the offspring's structural biomass, including any mutation in body size.
- It must be physiologically active.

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
| Maximum pigmentation variation | 15 degrees |

Mutation assessment occurs independently across inherited traits
during reproduction.

Microbial implements four mutation mechanisms according to the
numerical representation and biological interpretation of each
genetic characteristic.

| Mechanism | Applicable characteristics |
| --- | --- |
| Multiplicative | Speed, size, metabolism, perception, fertility, lifespan, body ratio and tail length |
| Range-based additive | Toxicity |
| Discrete integer | Eye count and spike count |
| Circular additive | Pigmentation |

#### 8.2.1 Multiplicative mutation

Multiplicative mutation introduces genetic variation proportional
to the inherited value.

$$
g' = g(1 + v)
$$

Where:

- $g$ represents the inherited parental value.
- $g'$ represents the proposed offspring value.
- $v$ represents a uniformly sampled mutation variation.

The variation is calculated as:

$$
v = (2r - 1)s
$$

Where:

- $r$ is a pseudo-random value in the interval $[0,1)$.
- $s$ represents the configured mutation strength.

Under the default configuration, a continuous multiplicative trait
may therefore decrease by up to 15 percent or increase by almost
15 percent of its inherited value before boundary enforcement.

#### 8.2.2 Range-based additive mutation

Range-based additive mutation introduces variation proportional to
the permitted genetic range rather than the inherited value.

$$
g' = g + v(g_{\max} - g_{\min})
$$

Where:

- $g$ represents the inherited parental value.
- $g'$ represents the proposed offspring value.
- $v$ represents the sampled mutation variation.
- $g_{\max}$ represents the maximum permitted genetic value.
- $g_{\min}$ represents the minimum permitted genetic value.

Toxicity uses this mechanism because its permitted range includes
zero.

Under the original multiplicative mechanism, a genetic value of
exactly zero could not acquire a positive value through mutation.

Range-based additive mutation removes this absorbing numerical
boundary and permits previously absent toxicity to emerge through
undirected genetic variation.

| Parental toxicity | Mutation variation | Multiplicative result | Additive result |
| ---: | ---: | ---: | ---: |
| 0.00 | +10% | 0.00 | 0.10 |
| 0.10 | +10% | 0.11 | 0.20 |
| 0.50 | +10% | 0.55 | 0.60 |
| 0.90 | +10% | 0.99 | 1.00 |

These values are illustrative mathematical examples rather than
recorded experimental observations.

#### 8.2.3 Discrete integer mutation

Integer-valued genetic characteristics mutate through discrete
increments or decrements of one.

$$
g' = g + d
$$

Where:

$$
d \in \{-1, +1\}
$$

Both mutation directions have equal probability before genetic
boundary enforcement.

Integer characteristics retain their integer representation
throughout inheritance and mutation.

#### 8.2.4 Circular pigmentation mutation

When the sampled angular variation is exactly zero, the inherited
pigmentation value is preserved without performing circular
arithmetic.

This prevents floating-point rounding from introducing unintended
genetic variation and recording a mutation where no variation
was proposed.

Non-zero angular variations continue to use circular boundary
wrapping.

Pigmentation is represented within a circular hue space rather than
a bounded linear interval.

$$
h' = (h + \Delta h + 360) \bmod 360
$$

Where:

- $h$ represents the inherited pigmentation.
- $h'$ represents the resulting pigmentation.
- $\Delta h$ represents a sampled variation in the interval
  $[-15,15)$ degrees.

Pigmentation wraps across its circular boundaries.

For example, a mutation from 355 degrees by an additional 7.5
degrees produces a resulting pigmentation of 2.5 degrees.

#### 8.2.5 Genetic boundary enforcement

Non-circular genetic characteristics are constrained to their
configured minimum and maximum values.

$$
g_{\text{offspring}} =
\max(g_{\min}, \min(g_{\max}, g'))
$$

Boundary enforcement prevents genetic values from exceeding their
permitted numerical ranges.

However, clamping introduces asymmetry near genetic boundaries.
An attempted mutation may produce no inherited change, or a smaller
realised change than originally proposed.

Such boundary effects may influence genetic distributions independently
of natural selection and should be considered when interpreting
evolutionary observations.

```mermaid
flowchart TD
    A[Inherited genetic characteristic] --> B{Mutation attempted?}
    B -->|No| C[Preserve inherited value]
    B -->|Yes| D{Mutation mechanism}
    D -->|Multiplicative| E[Calculate proportional variation]
    D -->|Additive| F[Calculate range-based variation]
    D -->|Integer| G[Increment or decrement]
    D -->|Circular| H[Calculate angular variation]
    E --> I[Enforce genetic boundaries]
    F --> I
    G --> I
    H --> J[Wrap circular value]
    I --> K{Inherited value changed?}
    J --> K
    K -->|Yes| L[Record realised mutation]
    K -->|No| M[Do not record mutation]
    C --> N[Offspring genome]
    L --> N
    M --> N
```

Only actual inherited changes are recorded as genetic mutations.

Mutation probability, attempted mutation magnitude and realised
genetic variation are distinct concepts.

#### 8.2.6 Scientific interpretation

The selection of a mutation mechanism represents a computational
modelling decision rather than a molecular biological process.

Range-based additive mutation permits genetic characteristics to
emerge from zero without introducing environmentally directed
mutation.

The transition from multiplicative to additive toxicity mutation
intentionally changes the distribution of possible inherited
toxicity values.

Consequently, evolutionary trajectories produced under earlier
versions of the biological model may not be directly reproducible
under the revised implementation, even when equivalent random
sequences are used.

For further guidance on investigating biological mechanisms and
interpreting evolutionary outcomes, see the
[scientific methodology](./METHODOLOGY.md).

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

Microbial currently implements three primary causes of death:

| Cause | Description |
| --- | --- |
| Starvation | Energy reserves become depleted |
| Old age | Biological age reaches the inherited lifespan limit |
| Toxicity | Accumulated cellular damage reaches its maximum |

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

### 10.4 Substrate cycling and environmental toxicology

The finite substrate budget is the sum of culture nutrients, food mass, living structural biomass, assimilated substrate, living fuel substrate, necromass, ordinary waste and toxins. Structural biomass scales with body size (size / 5.5); energy corresponds to fuel substrate at 0.01 units per energy unit under the default configuration.

Each food particle provides one substrate unit and up to 25 energy units. Half the consumed substrate is retained for reproduction, up to one quarter is retained as fuel according to actual energy gained, and the remainder is deposited as ordinary waste. Energy expenditure releases the corresponding fuel mass as waste. Offspring receive biomass and fuel from their parent.

Necromass gradually releases its remaining mass over 900 ticks (three biological days). Sixty percent returns to local nutrient reserves; the remaining 40% is split between ordinary waste and toxins according to the deceased organism's inherited toxicity. For released mass M and toxicity g, toxic mass is M × 0.4 × g.

Every ten ticks, nutrients, waste and toxins diffuse to orthogonal neighbouring cells, with respective per-neighbour rates of 0.12, 0.06 and 0.04. Boundaries have no outward flux. Toxins degrade exponentially into ordinary waste with a half-life of 900 ticks; degradation does not remove substrate.

Each living organism samples its local toxin concentration after movement and before feeding. Above 0.01 substrate units per cell, damage increases by (concentration − 0.01) × 0.1 per tick. At or below the threshold it recovers by 0.0005 per tick, bounded below by zero. At damage 1, the organism dies from toxicity. Damage is physiological rather than inherited and does not consume energy in this implementation.

Inherited toxicity determines toxin yield, not susceptibility. All organisms currently share the same damage and recovery parameters. Resistance, immunity and detoxification are deferred.

<div align="center">
  <img src="../assets/screenshots/combined-environment.png" alt="Combined heatmap showing local toxin hotspots around visible remains" width="100%">
  <p><em>Spatial environmental consequences of decomposition: the combined view blends toxin concentration with ordinary waste and nutrient availability.</em></p>
</div>

For interpretation of the concentration scales, physiological readings and historical charts, see the [observation guide](./OBSERVATION.md#31-environmental-viewing-modes).

## 11. Biological lifecycle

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

Dormant organisms are included in the living population.

An ecosystem containing dormant organisms but no active organisms has not become extinct. Biological and environmental advancement continues while at least one living organism remains.

At this point:

- Biological reproduction ceases.
- Biological movement ceases.
- Simulation advancement terminates, including environmental diffusion, decomposition and degradation.
- Final historical observations are preserved.
- Genealogical records remain available.
- The evolutionary chronicle records complete extinction.

Microbial does not introduce replacement organisms or attempt to recover the ecosystem.

Extinction is a legitimate outcome of the simulation, not an application failure.

Restarting creates an entirely new ecosystem rather than resurrecting the previous one.

## 14. Historical observations

Microbial records biological observations throughout the evolution of an ecosystem.

Historical snapshots contain population statistics, resource availability, cumulative births and deaths (including toxicity deaths), mutation counts, surviving lineages, mean functional genetic characteristics, spatial substrate stocks, recycling, toxin coverage and population physiology. Empty-population means and shares are unavailable, not zero.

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

When physiological dormancy is enabled, historical observations additionally record active and dormant populations, dormant population share, cumulative dormancy entries, reactivations, dormant organism-ticks and dormant mortality by biological cause.

Dormant population share is undefined following complete extinction.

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
- Multicellular organisation.
- Physical fluid dynamics.

Its genetic traits are numerical parameters rather than representations of actual molecular genes. The model conserves substrate, not total thermodynamic energy: food formation supplies abstract energy without explicitly modelling a source. Toxin chemistry and damage are illustrative numerical mechanisms rather than calibrated microbial toxicology. Multiplicative mutation cannot introduce positive variation from an inherited value of exactly zero. Continuous characteristics whose permitted ranges include zero therefore require an appropriate alternative mutation mechanism.

Toxicity uses range-based additive mutation to address this
limitation. Genetic boundary clamping may nevertheless influence
trait distributions independently of natural selection.

Its biological days, energy units and spatial measurements are simulation-specific abstractions and should not be interpreted as directly corresponding to real-world biological measurements.

Microbial provides an environment for investigating emergent computational behaviour under explicitly defined rules.

It does not provide predictive biological, ecological or medical evidence.

Physiological dormancy is represented as a reversible numerical state. It does not simulate molecular signalling, gene expression, endospore formation or cellular restructuring.

## 17. Further reading within Microbial

- [Scientific methodology](./METHODOLOGY.md)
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

## Recorded ecological investigations

See the [research archive](../experiments/README.md) for observed extinction and the substrate fragmentation hypothesis. These findings describe the current model under specific seeded runs, not a new biological rule or a demonstrated sole cause of extinction.
