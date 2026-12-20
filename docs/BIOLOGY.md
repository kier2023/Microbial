# Biological model

This is the reference for the implemented artificial biological rules. All parameters below describe the default configuration unless otherwise stated; `src/config.js` is the executable source of configuration. Microbial is not a molecular or scientifically validated microbiological model.

## Environmental model

The ecosystem consists of a bounded, two-dimensional environment inhabited by autonomous organisms and consumable food resources.

### Default environmental parameters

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

### Biological time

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

## Organisms and inherited traits

Each organism has a unique identity, position, immutable genome, age, energy reserve, generation, founding lineage and parent identity where applicable. Living organisms are active or dormant. Physiology and behaviour change during life; an inherited genome does not.

## Genetic model

### Genetic trait boundaries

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

### Functional and morphological traits

Speed, size, metabolism, perception, fertility, lifespan and toxicity have functional consequences. Body ratio, eyes, spikes, tail length and hue primarily affect appearance; extra eyes do not improve perception, spikes do not defend organisms, and tail length does not independently change speed.

### Founding genomes

At ecosystem genesis, founding organisms receive randomly generated genomes within the configured genetic boundaries.

This establishes an initial population containing biological and morphological diversity.

Founding organisms have no biological parents and establish independent founding lineages.

Their descendants inherit genetic characteristics through reproduction.

## Environmental perception and movement

Food is detected within inherited perception range using Euclidean distance. The nearest eligible source is selected; a target is excluded if the minimum geometrically possible distance between organism centre and food exceeds their combined feeding reach. This prevents pursuit of unreachable boundary food without extending perception or reach.

Movement follows inherited speed $S$ and direction $\theta$, with displacement $\Delta x=S\cos\theta$, $\Delta y=S\sin\theta$. When no target exists, direction incorporates random variation. The environment constrains organism centres and redirects movement at boundaries.

Food is shared, consumed particles disappear, and organisms must compete for remaining food. Living organism processing order is randomised each tick.

## Energy and metabolism

| Parameter | Default |
| --- | ---: |
| Founder energy | 100 |
| Reference maximum energy | 200 |
| Energy provided per food source | 25 |
| Reproduction threshold | 150 |
| Reproduction cost | 75 |

An organism of inherited size $B$ has maximum energy $E_{\max}=200B/5.5$. The active update cost is:

$$
C=M(B/5.5)+0.015S^2+0.0003P
$$

Here $M$ is inherited metabolism, $S$ speed and $P$ perception. Larger size increases capacity and maintenance expenditure; speed incurs a quadratic cost and perception has a linear cost.

Feeding consumes at most one reachable food particle per update and increases energy by up to 25, bounded by maximum capacity. Energy reaching zero causes irreversible starvation. The relationship between energy and substrate is described under [substrate cycling and environmental toxicology](#substrate-cycling-and-environmental-toxicology).

### Physiological dormancy

Physiological dormancy is a reversible state of reduced biological activity.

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

The entry tick and periodic sensing ticks additionally incur the normal perception energy cost (0.0003 × perception).

All metabolic expenditure remains subject to the existing fuel substrate accounting mechanism.

#### Reactivation

Dormant organisms periodically assess their local environment for eligible food sources.

Detection of eligible food permits reactivation, provided the organism survives the biological update and its associated expenditure.

Reactivated organisms resume normal active biological updates on subsequent ticks.

Detection of food does not guarantee successful consumption.

An organism may experience multiple dormancy and reactivation episodes throughout its lifetime.

#### Optional toxicity-aware reactivation

The engine exposes `CONFIG.dormancy.toxicityAwareReactivation`, disabled by default. On scheduled dormant sensing ticks, the existing food-selection mechanism identifies the target. If the organism survives local toxin exposure and physiological expenditure, the experimental gate checks toxicity at the selected food location.

When enabled, toxicity strictly greater than `CONFIG.toxicology.exposureThreshold` (0.01 by default) prevents reactivation. Toxicity equal to or below the threshold permits otherwise eligible reactivation. The organism remains dormant after a denied opportunity and continues its normal dormant metabolism, ageing and local toxicity exposure. The gate introduces no additional modelled energy charge, alternative target selection, route safety check or immunity.

Each denied sensing opportunity increments `Organism.preventedReactivations` and is accumulated in `World.totalPreventedReactivations`, which retains prior counts following mortality. These counts represent opportunities, not unique organisms or dormancy episodes. No new historical snapshot field is introduced.

The gate is disabled by default and remains available for controlled investigation.

#### Biological consequences

Dormant organisms continue ageing and remain susceptible to starvation, toxicity and old-age mortality.

They remain living members of their founding lineages and contribute to the total living population.

Dormancy introduces a trade-off between reduced metabolic expenditure and the suspension of movement, feeding and reproductive activity.

It does not create energy, restore depleted substrate, reverse death or guarantee evolutionary persistence.

## Reproduction

Living, active organisms can reproduce after biological maturity (300 ticks), with at least 150 energy and sufficient stored assimilated substrate to form the offspring's structural biomass, including the effect of mutated size.

Per eligible tick, reproductive probability is $p=\min(1,RF/30)$, where $R=0.2$ is the configured reproduction rate and $F$ inherited fertility (30 is the default configured tick rate). A successful reproduction transfers 75 energy from parent to offspring, plus the required substrate. An offspring receives a unique identity, its parent's lineage, generation incremented by one, an inherited potentially mutated genome and a nearby position. It is first processed on a subsequent tick.

Reproduction is asexual; recombination and horizontal gene transfer are not implemented.

## Mutation and inheritance

Each trait is independently assessed with mutation probability 0.10. Default mutation strength is 0.15; maximum pigmentation variation is 15 degrees.

| Mutation mechanism | Traits | Rule |
| --- | --- | --- |
| Multiplicative | Speed, size, metabolism, perception, fertility, lifespan, body ratio, tail length | $g'=g(1+v)$ |
| Range-based additive | Toxicity | $g'=g+v(g_{\max}-g_{\min})$ |
| Discrete integer | Eye count, spike count | $g'=g\pm1$, equiprobable directions |
| Circular additive | Hue | $h'=(h+\Delta h+360)\bmod360$ |

For continuous non-circular traits, $v=(2r-1)s$, with uniform random $r\in[0,1)$ and mutation strength $s$. Clamp non-circular traits to configured boundaries. Toxicity can acquire a positive value from zero because additive mutation is based on the trait range, not the inherited value. Hue variation is sampled in $[-15,15)$ degrees and wraps rather than clamps; a zero variation preserves the original hue directly.

A realised mutation is recorded only when the inherited value actually changes. Boundary clamping can reduce or eliminate a proposed change and introduce asymmetry in the realised mutation distribution. Mutation records retain trait, previous value and resulting value. Mutations are probabilistic rather than directed by needs or environmental conditions.

## Natural selection and evolutionary pressure

Fitness is contextual rather than a single score. Greater speed, perception, size, fertility or lifespan may confer benefits, costs or no advantage under a given history. Organisms with more descendants can propagate traits; founder effects, genetic drift and environmental conditions also influence distributions. Morphological traits can spread without a direct functional advantage.

## Mortality and accounting

Age advances by one per biological tick, including during dormancy. Death is irreversible: inherited lifespan (3,000–12,000 ticks), depleted energy or fatal cellular damage determine old-age, starvation or toxicity mortality respectively. Old-age mortality is checked before normal activity. Dead organisms cannot move, feed, reproduce or recover. Their remaining mass transfers to necromass and genealogical identity persists.

### Substrate cycling and environmental toxicology

The finite substrate budget is the sum of culture nutrients, food mass, living structural biomass, assimilated substrate, living fuel substrate, necromass, ordinary waste and toxins. Structural biomass scales with body size (size / 5.5); energy corresponds to fuel substrate at 0.01 units per energy unit under the default configuration.

Each food particle provides one substrate unit and up to 25 energy units. Half the consumed substrate is retained for reproduction, up to one quarter is retained as fuel according to actual energy gained, and the remainder is deposited as ordinary waste. Energy expenditure releases the corresponding fuel mass as waste. Offspring receive biomass and fuel from their parent.

Necromass gradually releases its remaining mass over 900 ticks (three biological days). Sixty percent returns to local nutrient reserves; the remaining 40% is split between ordinary waste and toxins according to the deceased organism's inherited toxicity. For released mass M and toxicity g, toxic mass is M × 0.4 × g.

Every ten ticks, nutrients, waste and toxins diffuse to orthogonal neighbouring cells, with respective per-neighbour rates of 0.12, 0.06 and 0.04. Boundaries have no outward flux. Toxins degrade exponentially into ordinary waste with a half-life of 900 ticks; degradation does not remove substrate.

Active organisms sample local toxin concentration after movement and before feeding; dormant organisms sample in place before maintenance expenditure. Above 0.01 substrate units per cell, damage increases by (concentration − 0.01) × 0.1 per tick. At or below the threshold it recovers by 0.0005 per tick, bounded below by zero. At damage 1, the organism dies from toxicity. Damage is physiological rather than inherited and does not consume energy in this implementation.

Inherited toxicity determines toxin yield, not susceptibility. All organisms currently share the same damage and recovery parameters. Resistance, immunity and detoxification are deferred.

## Biological lifecycle

```mermaid
flowchart TD
    A[Living organism] --> B[Advance age]
    B --> C{Expired lifespan?}
    C -->|Yes| Z[Death and necromass]
    C -->|No| D{Dormant or entering dormancy?}
    D -->|Yes| E[Dormant update: exposure, maintenance, sensing]
    D -->|No| F[Active update: movement, exposure, feeding, metabolism]
    E --> G{Alive?}
    F --> G
    G -->|No| Z
    G -->|Yes| H[World checks reproductive eligibility]
    H --> I[Next tick]
    I --> A
```

Dormant organisms continue to count as living and can resume activity on a subsequent tick. The world removes deceased organisms from the living collection, retains their genealogy, advances environmental processes and preserves aggregate observations.

## Genealogy and extinction

Founders establish separate lineages; descendants retain the founder's lineage ID. A lineage is extinct when it has no living members. An ecosystem is extinct when its living population reaches zero, regardless of remaining nutrients or food. Biological time then stops advancing and historical observations remain available until restart.

## Scope and research

The current substrate budget is conserved matter accounting, not elemental chemistry or an independent thermodynamic energy model. Environmental concentration, inherited toxicity and cellular damage are distinct quantities; the simulation does not model immunity, resistance, external energy inputs or alternative metabolic pathways. Stochastic trajectories depend on the exact revision, configuration, initial conditions and random sequence.

See [scientific methodology](METHODOLOGY.md) and the [research archive](../experiments/README.md) for evidence and limitations; [architecture](ARCHITECTURE.md) describes software implementation.
