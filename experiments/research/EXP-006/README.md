
# EXP-006 — Physiological dormancy and ecosystem persistence

| Field | Value |
| --- | --- |
| Experiment identifier | EXP-006 |
| Status | Completed — numerical verification passed |
| Investigation completed | 20 December 2026 |
| Protocol established | 19 December 2026 |
| Target release | Persistence — 1.3.0 |
| Investigation type | Controlled comparative experiment |

## 1. Scientific rationale

Previous investigations identified substrate fragmentation, spatial resource accessibility and toxicity as potential contributors to ecosystem extinction.

The existing biological model requires living organisms to expend energy continuously through metabolism, movement and perception. Organisms cannot temporarily suspend normal biological activity.

This investigation proposes reversible physiological dormancy as an additional mechanism through which organisms may respond to resource scarcity.

The objective is not to prevent extinction, but to investigate whether metabolic suppression influences ecological persistence.

## 2. Microbial 6Q assessment

### Q1 — Why?

Investigate whether a reversible state of reduced metabolic activity influences individual survival, lineage persistence and ecosystem extinction under resource-constrained environmental conditions.

The mechanism is inspired by microbial dormancy and the ecological role of microbial seed banks.

### Q2 — How?

Living organisms may occupy one of two physiological states:

- Active.
- Dormant.

Mortality remains irreversible and is distinct from physiological dormancy.

An active organism becomes eligible to enter dormancy when its energy reserve reaches or falls below the configured proportion of its maximum energy capacity and no geometrically reachable food is detectable within its inherited perception range.

Dormant organisms:

- Do not move.
- Do not feed.
- Cannot reproduce.
- Retain reduced baseline metabolic expenditure.
- Periodically assess local food availability.
- Continue ageing.
- Remain susceptible to environmental toxicity.
- Remain living members of their founding lineage.

Detection of eligible food permits reactivation.

Dormancy does not modify inherited genetic characteristics.

### Q3 — At what cost?

Dormancy reduces metabolic expenditure at the expense of mobility, feeding and reproductive opportunities.

Dormant organisms continue to consume their existing energy reserves through physiological maintenance and periodic sensing.

All energy expenditure must remain subject to existing fuel substrate accounting.

Dormancy does not provide immunity to starvation, toxicity or old-age mortality.

### Q4 — What do we predict?

**Research hypothesis:** Physiological dormancy increases individual, lineage or ecosystem persistence during periods of temporary resource scarcity.

**Null hypothesis:** Physiological dormancy does not produce a detectable improvement in persistence under the specified experimental conditions.

Alternative outcomes include reduced reproductive success, increased mortality, earlier extinction or no meaningful difference between experimental conditions.

No particular outcome is required for experimental acceptance.

### Q5 — How do we verify it?

Compare matched seeded ecosystems with dormancy enabled and disabled under otherwise equivalent initial conditions.

Verify physiological state transitions, substrate conservation, population accounting, lineage integrity and deterministic reproducibility.

Record individual and ecosystem-level observations independently of their agreement with the research hypothesis.

### Q6 — What can't we conclude?

The proposed mechanism is a simplified computational abstraction.

It does not represent molecular signalling, cellular restructuring, endospore formation, gene expression or species-specific dormancy mechanisms.

Observations within Microbial do not establish equivalent behaviour in natural microbial populations.

## 3. Proposed biological configuration

| Parameter | Proposed value |
| --- | ---: |
| Dormancy entry energy threshold | 0.25 |
| Dormant baseline metabolic multiplier | 0.10 |
| Dormant environmental sensing interval | 30 ticks |
| Ageing multiplier | 1.00 |

These values are computational modelling assumptions rather than empirically derived biological measurements.

Any subsequent parameter changes must be documented.

Dormancy is disabled during initial development to preserve existing biological behaviour.

## 4. Proposed experimental protocol

| Parameter | Value |
| --- | --- |
| Control condition | Dormancy disabled |
| Experimental condition | Dormancy enabled |
| Independent seeds | 1–5 |
| Matched seed pairs | 5 |
| Total ecosystem runs | 10 |
| Maximum biological duration | 220 days |
| Maximum biological ticks | 66,000 per run |
| Early termination | Complete ecosystem extinction |
| Historical observation interval | One biological day |

The independent variable is the availability of physiological
dormancy.

All other biological and environmental configuration parameters should remain equivalent between conditions.

Identical seeds establish equivalent initial stochastic conditions but do not guarantee identical subsequent random-number consumption after biological trajectories diverge.

Ecosystems surviving the specified observation period must be recorded as right-censored rather than extinct.

## 5. Proposed measurements

- Completed biological ticks.
- Ecosystem extinction status.
- Living population.
- Active population.
- Dormant population.
- Cumulative dormancy entries.
- Cumulative reactivations.
- Dormant mortality by cause.
- Dormancy duration.
- Births and deaths.
- Surviving founding lineages.
- Environmental substrate distribution.
- Substrate conservation error.

## 6. Numerical and biological acceptance criteria

- Organism identities remain unique.
- Death remains irreversible.
- Dormant organisms remain part of the living population.
- Living population equals active plus dormant population.
- Dormant organisms cannot reproduce.
- Extinct founding lineages cannot reappear.
- Substrate remains conserved within established numerical tolerances.
- Environmental concentrations remain non-negative.
- Physiological state transitions do not create energy or substrate.
- Ecosystems continue advancing while living dormant organisms remain.
- Disabling dormancy preserves baseline biological behaviour.

Experimental acceptance is independent of ecosystem survival.

## 7. Evidence and provenance

Record the engine revision, biological configuration, experimental seeds, random generator, execution environment and observation methodology.

Preserve original evidence independently of derived analyses.

Report contradictory findings, unexpected observations and limitations without selectively excluding experimental runs.


## 8. Results

### 8.1 Execution and provenance

The investigation was completed on 20 December 2026 using the biological mechanism and experimental configuration described in the original protocol.

| Parameter | Recorded value |
| --- | --- |
| Reference revision | `143a5a1c76bbc2207bc8fed8cf6824cf99931175` |
| Random generator | LCG32 |
| Independent seeds | 1–5 |
| Primary ecosystem runs | 10 |
| Instrumented diagnostic replays | 5 |
| Maximum observation duration | 220 biological days |
| Ticks per biological day | 300 |
| Primary historical observations | 1,878 |
| Diagnostic replay observations | 1,011 |
| Original evidence hashes | 17 |
| Derived figure/CSV pairs | 7 |

The primary comparison consisted of five matched seed pairs. An additional instrumented replay was performed for each experimental ecosystem to examine
individual physiological transitions and post-reactivation feeding behaviour.

All matched genesis checks and diagnostic replay equivalence checks passed.

No biological parameters were adjusted in response to the experimental observations.

Original execution metadata, including the recorded Node.js version and execution environment, is preserved in [metadata.json](data/full/metadata.json).

### 8.2 Primary outcome — ecosystem persistence

Every experimental ecosystem demonstrated a longer observed duration than its matched control.

| Seed | Control (days) | Dormancy (days) | Observed difference (days) | Experimental outcome |
| --- | ---: | ---: | ---: | --- |
| 1 | 177.1133 | 220.0000 | +42.8867 | Right-censored |
| 2 | 170.6967 | 191.9200 | +21.2233 | Extinct |
| 3 | 166.3433 | 188.1033 | +21.7600 | Extinct |
| 4 | 169.9033 | 184.2200 | +14.3167 | Extinct |
| 5 | 175.0867 | 220.0000 | +44.9133 | Right-censored |

| Cohort measurement | Control | Dormancy |
| --- | ---: | ---: |
| Mean observed duration (days) | 171.8287 | 200.8487 |
| Extinct ecosystems | 5 | 3 |
| Ecosystems surviving the observation limit | 0 | 2 |
| Observed survival at day 220 | 0% | 40% |

The mean paired improvement in observed persistence was 29.02 biological days, equivalent to a 16.89% increase relative to the control mean.

The median paired improvement was 21.76 biological days.

These measurements describe persistence restricted to the 220-day observation horizon. Seeds 1 and 5 remained alive when observation ceased. Their recorded durations must not be interpreted as completed extinction lifetimes.

![Ecosystem persistence under physiological dormancy](figures/ecosystem-persistence-under-physiological-dormancy.png)

**Figure 1.** Kaplan–Meier ecosystem survival estimates across five matched seed pairs. The censoring marker at day 220 identifies the two experimental
ecosystems that remained alive at the observation limit.

[Figure 1 data](figures/ecosystem-persistence-under-physiological-dormancy.csv)

![Observed ecosystem persistence by seed](figures/observed-ecosystem-persistence-by-seed.png)

**Figure 2.** Observed ecosystem duration for each matched pair. Experimental durations for seeds 1 and 5 are restricted observations, not recorded
extinction times.

[Figure 2 data](figures/observed-ecosystem-persistence-by-seed.csv)

### 8.3 Physiological population dynamics

Across the experimental cohort, 17,804 dormancy episodes were recorded.

| Physiological outcome | Count |
| --- | ---: |
| Dormancy entries | 17,804 |
| Reactivations | 16,949 |
| Deaths during dormancy | 853 |
| Ongoing dormant episodes at the observation limit | 2 |
| Cumulative dormant organism-ticks | 6,226,959 |

Approximately 95.20% of observed dormancy entries resulted in reactivation before the respective ecosystem's observation ended.

The median duration of completed dormant episodes resulting in reactivation was 181 ticks, with a mean of approximately 300.03 ticks.

Dormancy episodes ending in biological death had a median duration of 342 ticks and a mean duration of approximately 1,331.41 ticks.

Both right-censored ecosystems contained a single living dormant organism at the final observation. Neither contained an active organism.

Each retained one surviving founding lineage.

This demonstrates that ecosystem persistence does not require continuous active population activity within the implemented biological model.

![Physiological population dynamics of seed 1](figures/physiological-population-dynamics-seed-1.png)

**Figure 3.** Sampled active and dormant populations within experimental seed 1. The remaining dormant organism at day 220 prevents the ecosystem
from satisfying the extinction condition.

[Figure 3 data](figures/physiological-population-dynamics-seed-1.csv)

### 8.4 Exploratory investigation — repeated physiological transitions

During manual observation of the developing mechanism, organisms were frequently observed returning to dormancy shortly after reactivation.

Instrumented diagnostic replays were used to investigate this behaviour without altering the biological trajectories of the primary experimental
ecosystems.

A completed reactivation episode was classified as involving successful feeding when at least one food particle was consumed before the episode
ended.

| Seed | Completed episodes | Fed | Unfed | Feeding success |
| --- | ---: | ---: | ---: | ---: |
| 1 | 5,528 | 3,008 | 2,520 | 54.41% |
| 2 | 3,152 | 1,933 | 1,219 | 61.33% |
| 3 | 2,211 | 1,327 | 884 | 60.02% |
| 4 | 2,597 | 1,649 | 948 | 63.50% |
| 5 | 3,461 | 2,133 | 1,328 | 61.63% |
| Total | 16,949 | 10,050 | 6,899 | 59.30% |

Of the 6,899 episodes without feeding, 6,703 ended in another dormancy entry.

Detection of an eligible food particle therefore did not guarantee its eventual consumption.

The recorded observations establish the frequency of unsuccessful feeding after reactivation, but do not independently identify the cause of each
individual feeding failure.

![Feeding outcomes following reactivation](figures/feeding-outcomes-following-reactivation.png)

**Figure 4.** Completed reactivation episodes distinguished by whether food was consumed during the subsequent active period.

[Figure 4 data](figures/feeding-outcomes-following-reactivation.csv)

### 8.5 Metabolic expenditure following reactivation

Reactivation without subsequent feeding represents a measurable energetic cost within the biological model.

| Measurement | Fed episodes | Unfed episodes |
| --- | ---: | ---: |
| Completed episodes | 10,050 | 6,899 |
| Mean active duration (ticks) | 295.97 | 19.77 |
| Median active duration (ticks) | 112 | 17 |
| Mean metabolic expenditure (energy units) | 65.94 | 4.29 |
| Median metabolic expenditure (energy units) | 24.06 | 3.60 |

Across the experimental cohort, completed unfed reactivation episodes accounted for approximately 29,571.58 cumulative energy units of metabolic
expenditure.

This represents cumulative biological activity rather than a loss of conserved substrate. Metabolic expenditure remains subject to the existing
fuel substrate accounting mechanism.

Short, unsuccessful reactivation episodes are consistent with the repeated physiological transitions observed during manual testing.

However, the independent contribution of those episodes to eventual ecosystem extinction has not been established.

![Metabolic expenditure without feeding](figures/metabolic-expenditure-without-feeding.png)

**Figure 5.** Mean metabolic expenditure per completed unfed reactivation episode, calculated separately for each experimental ecosystem.

[Figure 5 data](figures/metabolic-expenditure-without-feeding.csv)

### 8.6 Mortality during physiological dormancy

| Biological cause | Dormant deaths | Share |
| --- | ---: | ---: |
| Starvation | 183 | 21.45% |
| Old age | 489 | 57.33% |
| Toxicity | 181 | 21.22% |
| Total | 853 | 100% |

Old age was the most frequently recorded cause of mortality among dormant organisms across the experimental cohort.

Dormant organisms remained susceptible to starvation, ageing and environmental toxicity.

Physiological dormancy therefore prolonged persistence in the investigated ecosystems without removing the existing mechanisms of biological death.

These counts describe deaths occurring during dormancy. They do not establish comparative mortality rates between active and dormant organisms,
because exposure duration and biological characteristics may differ.

![Mortality during physiological dormancy](figures/mortality-during-physiological-dormancy.png)

**Figure 6.** Dormant mortality distinguished by recorded biological cause and experimental seed.

[Figure 6 data](figures/mortality-during-physiological-dormancy.csv)

### 8.7 Environmental resource availability

All ten primary ecosystems retained environmental nutrient reserves at their terminal observation.

| Seed | Control nutrients | Dormancy nutrients |
| --- | ---: | ---: |
| 1 | 3,840.77 | 3,781.21 |
| 2 | 3,889.78 | 3,820.62 |
| 3 | 3,947.47 | 3,850.85 |
| 4 | 3,911.44 | 3,860.57 |
| 5 | 3,885.61 | 3,774.61 |

Every experimental ecosystem retained less environmental nutrient substrate at its terminal observation than its matched control.

However, experimental ecosystems were observed for longer durations. These measurements were therefore collected at different biological ages.

They do not independently establish improved nutrient utilisation efficiency or resolve whether resource accessibility remains a contributing factor
to extinction.

Extinction in the presence of remaining resources continued to occur.

![Remaining environmental nutrient reserves](figures/remaining-environmental-nutrient-reserves.png)

**Figure 7.** Matched environmental nutrient reserves at extinction or the 220-day observation limit. Each connecting line represents one matched seed
pair. Terminal observations occurred at different biological ages.

[Figure 7 data](figures/remaining-environmental-nutrient-reserves.csv)

### 8.8 Reproductive activity and lineage persistence

Across the five control ecosystems, 2,723 organisms were recorded through the cumulative birth counter, including 250 founding organisms.

The experimental ecosystems recorded 1,723 organisms, also including their 250 founding organisms.

This corresponds to 2,473 natural births in the control condition and 1,473 in the experimental condition.

The experimental ecosystems exhibited longer observed persistence despite producing fewer offspring.

These observations are consistent with a trade-off between physiological persistence and reproductive activity. They do not independently establish
the magnitude or cause of that trade-off.

### 8.9 Numerical verification

| Acceptance measurement | Outcome |
| --- | --- |
| Matched genesis | 5/5 passed |
| Deterministic diagnostic replay equivalence | 5/5 passed |
| Primary population accounting | Passed |
| Physiological transition accounting | Passed |
| Substrate conservation | Passed |
| Toxin accounting | Passed |
| Original evidence checksum verification | 17/17 passed |
| Derived analysis recomputation | Passed |
| Figure CSV verification | 7/7 passed |
| PNG signature and dimension verification | 7/7 passed |

The maximum recorded substrate conservation error across the primary ecosystems was approximately `1.35e-10`.

The maximum recorded toxin accounting error was approximately `1.35e-9`.

Both remained within the established numerical tolerance of `1e-7`.

Experimental acceptance remains independent of survival.

### 8.10 Interpretation

The observations support the research hypothesis within the investigated experimental conditions.

Physiological dormancy increased observed ecosystem persistence across all five matched seed pairs, and two experimental ecosystems survived the
complete 220-day observation horizon.

The mechanism also introduced measurable physiological trade-offs, including reduced cumulative reproductive activity and metabolic expenditure
during unsuccessful reactivation episodes.

Dormancy did not eliminate ecosystem extinction. Three experimental ecosystems became extinct, despite retaining environmental resources.

The investigation therefore identifies physiological dormancy as a contributor to persistence within Microbial rather than a definitive
solution to ecosystem extinction.

### 8.11 Limitations

- Only five matched seed pairs were investigated.
- Two experimental ecosystems were right-censored at day 220.
- Observed persistence cannot establish indefinite survival.
- No inferential statistical significance or confidence interval is claimed.
- Repeated physiological episodes are not independent ecosystem replicates.
- Pooled episode statistics give greater weight to ecosystems experiencing more physiological transitions.
- Identical initial seeds do not guarantee identical subsequent stochastic trajectories after the experimental conditions diverge.
- Only one physiological dormancy configuration was investigated.
- The causes of unsuccessful individual feeding attempts remain unresolved.
- Terminal environmental observations occurred at different biological ages.
- Daily population observations do not capture every intermediate transition.
- Archive verification does not independently authenticate the experimental execution or validate the rendered pixels of research figures.
- Results represent observations of a simplified artificial biological model, not evidence of equivalent behaviour in natural microorganisms.

### 8.12 Future research

The following questions remain open:

- Would the observed persistence improvement be retained across a larger cohort and longer observation horizon?
- How sensitive are ecosystem outcomes to the metabolic suppression multiplier, energy threshold and sensing interval?
- Which environmental and physiological conditions contribute to unsuccessful reactivation?
- Does physiological dormancy alter the long-term distribution of inherited characteristics?
- Can dormant populations contribute to subsequent ecological recovery rather than solely prolonging the interval preceding extinction?

These questions are proposed investigations, not predetermined outcomes or release commitments.

### 8.13 Evidence and reproducibility

Original experimental evidence:

- [Execution metadata](data/full/metadata.json)
- [Matched experimental summaries](data/full/summary.json)
- [Original evidence](data/full/raw/)
- [SHA-256 checksum manifest](data/full/SHA256SUMS.json)

Derived research material:

- [Reproducible analysis](data/analysis.json)
- [Research figures and corresponding CSVs](figures/)
- [Statistical analysis module](DormancyAnalysis.mjs)
- [Diagnostic instrumentation](DormancyDiagnostics.mjs)
- [Experiment runner](run.mjs)
- [Archive verification module](VerifyArchive.mjs)

Verify archived evidence from the repository root:

```sh
node experiments/verify-archive.mjs
```

Recompute the derived analysis without modifying existing evidence:

```sh
node experiments/research/EXP-006/analyse.mjs
```

For deterministic experimental reproduction, use a detached worktree containing the recorded reference revision:

```sh
git worktree add --detach ../Microbial-exp006 143a5a1c76bbc2207bc8fed8cf6824cf99931175
cd ../Microbial-exp006
node experiments/research/EXP-006/run.mjs ../EXP-006-replay
```

Use the recorded Node.js version documented in the original metadata. The reproduction output directory must not already exist.

Replay evidence must be maintained separately from original experimental evidence. Execution timestamps and environment metadata may differ.

Research figures were generated using the Microbial Research Visualiser with `data/analysis.json` as the source, the light presentation theme and
2200 × 1200 pixel PNG exports. The corresponding numerical observations are preserved in CSV format alongside each figure.

## 9. Supporting literature

Lennon, J. T., & Jones, S. E. (2011). Microbial seed banks: the ecological and evolutionary implications
of dormancy. Nature Reviews Microbiology, 9, 119–130.

https://doi.org/10.1038/nrmicro2504

## 10. Related documentation

- [Scientific methodology](../../../docs/METHODOLOGY.md)
- [Biological model](../../../docs/BIOLOGY.md)
- [Testing and verification](../../../docs/TESTING.md)
- [Research archive](../../README.md)