# EXP-004 — Controlled investigation of substrate aggregation

**Recorded:** 17 December 2026  
**Engine revision:** [`b7e4d8b`](https://github.com/kier2023/Microbial/commit/b7e4d8b29648490df579f172acf24377feaaad36)  
**Status:** Completed

[Research index](../../README.md) · [6Q methodology](../../../docs/METHODOLOGY.md) · [Research discussion](https://github.com/kier2023/Microbial/discussions/12)

## Abstract

Previous investigations identified a potential ecological constraint
within Microbial whereby environmental nutrients become increasingly
fragmented across spatial cells, restricting food formation despite
substantial remaining substrate reserves.

EXP-004 investigated whether locally aggregating fragmented substrate
could improve resource accessibility and prolong ecosystem survival.

Twenty matched seed pairs were evaluated under control and experimental
conditions, producing 40 ecosystem runs and 7,732 historical observations.

Local substrate aggregation increased mean ecosystem survival from
171.00 to 212.70 biological days, an improvement of 24.39%.

However, the response varied considerably between seeds. Thirteen
ecosystems survived longer, four remained unchanged and three
experienced reduced survival.

All 40 ecosystems eventually became extinct.

The findings support substrate fragmentation as a contributing
ecological constraint, but do not establish it as the sole cause
of ecosystem extinction.

## 1. Why? — Scientific rationale

[EXP-002](../EXP-002/README.md) established that ecosystems could
become extinct while retaining substantial environmental nutrient
reserves.

[EXP-003](../EXP-003/README.md) subsequently identified a collapse
in the number of environmental cells capable of producing food.

Microbial's environment contains 4,000 nutrient cells. Ordinary
food formation requires one complete substrate unit within an
individual cell.

Environmental diffusion can distribute remaining substrate across
many cells, leaving substantial global reserves inaccessible to
the existing food-formation mechanism.

This phenomenon has provisionally been described as **substrate
fragmentation**.

EXP-004 investigates whether relaxing this local accessibility
constraint changes subsequent ecological outcomes.

## 2. How? — Experimental mechanism

The experimental mechanism introduces local substrate aggregation
as a fallback to ordinary food formation.

Ordinary food formation retains priority.

When ordinary formation fails because sufficient local substrate
is unavailable, the experimental mechanism evaluates environmental
neighbourhoods using a radius-one Von Neumann neighbourhood.

Each neighbourhood consists of:

- The centre cell.
- The northern neighbour.
- The eastern neighbour.
- The southern neighbour.
- The western neighbour.

Diagonal neighbours are excluded.

An eligible neighbourhood must collectively contain sufficient
substrate to form one ordinary food particle.

Where multiple eligible neighbourhoods exist, one is selected
using seeded randomness.

Substrate is withdrawn in the following order:

1. Centre.
2. North.
3. East.
4. South.
5. West.

Environmental boundaries are respected, and withdrawal is limited
to the available substrate within each contributing cell.

Aggregation planning does not modify environmental resources.
Execution validates the withdrawal plan before modifying the
environment and rolls back completed withdrawals if an unexpected
withdrawal failure occurs.

The mechanism does not:

- Introduce additional substrate.
- Increase food energy value.
- Increase maximum food capacity.
- Modify organism metabolism.
- Modify reproduction or genetic inheritance.
- Suppress mortality.
- Restore extinct organisms or lineages.

The experimental mechanism is isolated from the ordinary
production biological engine.

### Implementation

- [Substrate aggregation](SubstrateAggregation.mjs)
- [Experimental food formation](ExperimentalFood.mjs)

## 3. At what cost? — Ecological trade-offs

Aggregation does not create new environmental resources.

Each successfully aggregated food particle requires the same
substrate mass as an ordinarily formed food particle.

Improved accessibility therefore permits existing environmental
reserves to be consumed more extensively.

This may prolong ecosystem survival while accelerating nutrient
depletion and allowing further metabolic waste accumulation.

No additional physiological energy expenditure was introduced.
Aggregation represents an environmental food-formation mechanism,
not an inherited organism capability.

The fallback also introduces computational expenditure through
neighbourhood evaluation. Its isolated performance cost was not
quantified during this investigation.

## 4. What do we predict? — Experimental hypothesis

### Research hypothesis

Local substrate aggregation can reduce nutrient-related food
formation failures and prolong ecosystem survival by making
previously inaccessible environmental nutrients available.

### Null hypothesis

Local substrate aggregation produces no consistent improvement
in ecosystem survival under the specified experimental conditions.

### Predicted observations

- Control and experimental ecosystems remain equivalent before
  the first successful aggregation.
- Fragmented substrate becomes accessible in experimental ecosystems.
- Nutrient-related formation failures can be resolved without
  violating substrate conservation.
- Experimental ecosystems may survive longer than their matched controls.
- Aggregation does not necessarily prevent eventual extinction.

## 5. How do we verify it? — Experimental methodology

### 5.1 Configuration

| Parameter | Value |
| --- | --- |
| Seed range | 1–20 |
| Matched seed pairs | 20 |
| Total ecosystem runs | 40 |
| Requested duration per run | 1,000 biological days |
| Maximum ticks per run | 300,000 |
| Ticks per biological day | 300 |
| Random generator | LCG-32 |
| World dimensions | 1,600 × 1,000 |
| Environmental cell size | 20 |
| Environmental cells | 4,000 |
| Founding population | 50 |
| Initial substrate budget | 10,000 units |
| Initial food particles | 250 |
| Maximum food particles | 500 |
| Food substrate mass | 1 unit |
| Food energy value | 25 |
| Nutrient diffusion rate | 0.12 |
| Decomposition recovery efficiency | 0.60 |
| Node.js | v24.22.3 |
| Execution platform | Windows x64 |

The complete configuration is preserved in the experimental metadata.

### 5.2 Control and experimental groups

Each seed was executed twice from genesis.

| Group | Food-formation mechanism |
| --- | --- |
| Control | Existing single-cell food formation |
| Experimental | Existing formation with local aggregation fallback |

All unrelated biological and environmental parameters were held
constant between matched runs.

The first ten control seeds additionally reproduced historical
EXP-002 observations.

The experiment terminated at complete population extinction or
1,000 elapsed biological days, whichever occurred first.

The seed 1 pilot was subsequently repeated within the full
experiment and is not counted as an additional independent pair.

### 5.3 Numerical verification

Observations were recorded at genesis, daily intervals and
the terminal extinction tick.

The runner verified:

- Total substrate conservation.
- Environmental toxin accounting.
- Population and mortality accounting.
- Food-formation counter consistency.
- Historical control reproducibility where available.
- Exact equality of recorded paired observations before intervention.

| Verification | Result |
| --- | ---: |
| Biological ticks executed | 2,302,193 |
| Historical observations | 7,732 |
| Matching pre-intervention observations | 3,341 |
| Historical control replays verified | 10/10 |
| Maximum observed substrate conservation error | 1.58 × 10⁻¹⁰ |
| Maximum observed toxin accounting error | 2.98 × 10⁻⁹ |
| Numerical acceptance tolerance | 1 × 10⁻⁷ |

All recorded observations satisfied the configured numerical
acceptance criteria.

## 6. Results

### 6.1 Ecosystem survival

| Measurement | Control | Experimental |
| --- | ---: | ---: |
| Ecosystems | 20 | 20 |
| Extinct ecosystems | 20 | 20 |
| Mean survival (days) | 171.00 | 212.70 |
| Median survival (days) | 170.30 | 180.51 |
| Minimum survival (days) | 165.99 | 165.99 |
| Maximum survival (days) | 180.55 | 271.08 |

The mean paired improvement was 41.70 biological days.

The median paired improvement was 11.48 biological days.

Mean experimental survival was 24.39% greater than mean
control survival.

![Ecosystem survival curves for 20 matched seed pairs](figures/ecosystem-survival-curves.png)

*Figure 1 — Ecosystem survival throughout biological time. All control
ecosystems became extinct by day 180.55, while 45% of experimental
ecosystems remained alive at day 200.*

### 6.2 Variation between matched ecosystems

| Outcome | Seed pairs |
| --- | ---: |
| Improved survival | 13 |
| Unchanged survival | 4 |
| Reduced survival | 3 |

![Paired ecosystem survival](figures/paired-ecosystem-survival.png)

*Figure 2 — Each connecting line represents a matched seed pair.
Substantial improvements occurred in some ecosystems, while others
exhibited limited, unchanged or reduced survival.*

![Ecosystem lifetime distribution](figures/ecosystem-lifetime-distribution.png)

*Figure 3 — The distribution of ecosystem lifetimes demonstrates
substantially greater variability under experimental conditions.*

The experimental outcome was not a uniform extension of ecosystem
survival.

Nine seed pairs experienced improvements of at least 70 biological
days, ranging from 71.92 to 97.37 days.

Three seeds became extinct without successfully invoking substrate
aggregation.

### 6.3 Food formation

| Food-formation measurement | Control | Experimental |
| --- | ---: | ---: |
| Recorded attempts | 170,940 | 212,645 |
| Ordinary successes | 168,171 | 172,407 |
| Local substrate failures | 2,769 | 40,238 |
| Successful aggregations | 0 | 37,971 |
| Unresolved nutrient failures | 2,769 | 2,267 |
| Capacity-limited attempts | 0 | 0 |

Counters exclude food formation during world construction.

Aggregation successfully resolved 94.37% of recorded experimental
local substrate failures.

Experimental ecosystems generally operated for longer periods,
so aggregate event counts should not be interpreted as
duration-normalised rates.

### 6.4 Ecological outcomes

| Measurement | Control | Experimental |
| --- | ---: | ---: |
| Recorded organisms, including founders | 10,484 | 12,846 |
| Highest observed generation | 44 | 69 |
| Mean nutrients remaining at extinction | 3,885.98 | 2,434.30 |
| Mean remaining food at extinction | 92.75 | 108.20 |

Experimental ecosystems consumed more of their available
environmental substrate before extinction.

However, resources remained available at extinction in both
groups. Improved resource accessibility did not eliminate all
ecological constraints.

### 6.5 Illustrative matched seed — Seed 1

Seed 1 provides a detailed illustration of the experimental
mechanism. It is the original pilot seed and should not be
interpreted as representative of every experimental outcome.

| Measurement | Control | Experimental |
| --- | ---: | ---: |
| Survival duration (days) | 177.11 | 271.08 |
| Recorded organisms | 554 | 826 |
| Highest generation | 25 | 43 |
| Remaining nutrients | 3,840.77 | 685.71 |
| Remaining food | 23 | 3 |
| Successful aggregations | 0 | 4,316 |

The first successful aggregation occurred at tick 49,380,
corresponding to biological day 164.60.

All 165 recorded observations before this intervention were
identical between the paired ecosystems.

![Environmental nutrient depletion in matched seed 1](figures/environmental-nutrient-depletion.png)

*Figure 4 — Environmental nutrient trajectories diverge following
the first successful aggregation. The experimental ecosystem
continues accessing nutrient reserves after ordinary formation
becomes increasingly constrained.*

![Population through biological time in matched seed 1](figures/population-through-biological-time.png)

*Figure 5 — Population trajectories remain matched before
intervention. Experimental survival continues for approximately
94 additional biological days.*

![Cumulative successful aggregations in matched seed 1](figures/cumulative-successful-aggregations.png)

*Figure 6 — Sampled cumulative aggregation successes following
the first intervention. Each successful aggregation contributes
one ordinary food particle without introducing additional substrate.*

### 6.6 Exploratory investigation of variable outcomes

A subsequent diagnostic analysis classified the experimental
outcomes retrospectively.

| Classification | Seed pairs |
| --- | ---: |
| Substantial gain (at least 70 days) | 9 |
| Limited, unchanged or negative gain following intervention | 8 |
| No successful intervention | 3 |

The last recorded observation before successful intervention
revealed differences between the substantial-gain and
limited-gain groups.

| Pre-intervention measurement | Substantial gain | Limited or negative gain |
| --- | ---: | ---: |
| Mean living population | 12.67 | 7.25 |
| Mean available food | 51.11 | 79.75 |
| Mean cellular damage | 14.62% | 42.47% |
| Mean inherited toxicity | 0.392 | 0.664 |

A common pre-intervention observation at day 160 also revealed
differences in mean cellular damage:

- Substantial-gain ecosystems: 6.51%.
- Limited or negative-gain ecosystems: 16.12%.
- Ecosystems without successful intervention: 19.41%.

These observations suggest that the physiological condition
of a population before intervention may influence its ability
to benefit from improved resource accessibility.

However, individual outcomes contradict any simple population
threshold.

Seed 18 had only two living organisms at the last recorded
pre-intervention observation but subsequently gained 71.92
biological days.

Seed 9 had 15 living organisms at its corresponding observation
but experienced a reduction in survival of 1.81 biological days.

These findings are exploratory and do not establish a causal
relationship between cellular damage, inherited toxicity and
the effectiveness of substrate aggregation.

## 7. Interpretation

The evidence supports the research hypothesis within the
specified experimental configuration.

Environmental substrate fragmentation can restrict food
formation despite the persistence of substantial nutrient
reserves.

Relaxing this constraint allowed many ecosystems to continue
accessing resources and survive beyond their matched controls.

However, improved resource accessibility was not sufficient
to prevent extinction.

Some populations obtained little or no survival benefit,
including three whose survival decreased.

The findings indicate that ecosystem extinction cannot be
adequately understood solely through total environmental
nutrient availability.

Resource accessibility, physiological damage, reproduction,
population dynamics and other ecological interactions may
all contribute to the observed outcomes.

Aggregation should therefore be understood as a mechanism
that relaxes one ecological constraint, rather than a
general solution to ecosystem extinction.

## 8. What can't we conclude? — Scientific limitations

- The experiment does not establish indefinite ecosystem survival.
- Substrate fragmentation is not established as the sole cause
  of extinction.
- Twenty seed pairs represent a limited investigation under
  one biological configuration.
- No alternative aggregation radii or neighbourhood geometries
  were evaluated.
- No independent physiological cost of aggregation was modelled.
- Random-number consumption can diverge following intervention,
  producing different subsequent evolutionary trajectories.
- Longer ecosystem lifetimes complicate direct comparisons of
  cumulative biological events and terminal resource stocks.
- The diagnostic outcome classifications were established
  retrospectively.
- Associations with cellular damage and inherited toxicity
  do not demonstrate causation.
- No formal inferential statistical test was performed.
- Observed computational behaviour does not independently
  validate equivalent behaviour in real microbial populations.

The findings justify further investigation but do not establish
that aggregation should be introduced into the production
biological model.

## 9. Further research questions

1. Does inherited toxicity influence the capacity of populations
   to benefit from improved resource accessibility?
2. Can physiological damage become a limiting factor before
   substrate fragmentation occurs?
3. How does aggregation radius influence ecological outcomes
   and resource accessibility?
4. Would incorporating additional nutrient-recovery mechanisms
   change the eventual accumulation of ordinary waste?
5. Do the observed survival improvements persist across larger
   seed populations and alternative environmental configurations?

These questions represent proposed investigations rather than
implementation commitments.

## 10. Reproducibility

The full experiment was recorded using a clean working tree at
revision `b7e4d8b29648490df579f172acf24377feaaad36`.

To reproduce the experiment without replacing archived evidence,
create a separate worktree:

```sh
git worktree add --detach ../Microbial-exp004-replay b7e4d8b29648490df579f172acf24377feaaad36

cd ../Microbial-exp004-replay

node --test

node experiments/research/EXP-004/run.mjs 1 20 1000 ../EXP-004-replay-data
```

Use an output directory that does not already exist.

The diagnostic analysis can be executed from the research
archive checkout:

```sh
node experiments/research/EXP-004/analyse.mjs
```

Figures were generated from the archived experimental JSON
using the [Microbial Research Visualiser](../../tools/research-visualiser/README.md).

## 11. Evidence

- [Full experimental metadata](data/full/metadata.json)
- [Full paired experimental summary](data/full/summary.json)
- [Individual paired evidence — seeds 1–20](data/full/)
- [Seed 1 pilot evidence](data/pilot/)
- [Exploratory diagnostic results](data/diagnostics.json)
- [Experimental runner](run.mjs)
- [Diagnostic analysis](analyse.mjs)
- [Research figures](figures/)
- [Research discussion #12](https://github.com/kier2023/Microbial/discussions/12)
