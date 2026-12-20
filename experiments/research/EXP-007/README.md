# EXP-007 — Environmental toxicity and physiological reactivation

| Field | Value |
| --- | --- |
| Experiment identifier | EXP-007 |
| Status | Proposed |
| Protocol established | 20 December 2026 |
| Reference release | Persistence — v1.3.0 |
| Reference revision | 29de346 |
| Research proposal | [#24](https://github.com/kier2023/Microbial/issues/24) |
| Investigation type | Controlled comparative experiment |

## 1. Scientific rationale

EXP-005 identified increasing spatial enrichment of food within harmful environmental regions preceding ecosystem extinction.

EXP-006 demonstrated that physiological dormancy increased observed ecosystem persistence across five matched seed pairs. However, 40.70% of completed reactivation episodes ended without successful feeding.

The existing biological model already requires detectable and geometrically reachable food before physiological reactivation. However, environmental toxicity at the selected food location is not considered when determining whether reactivation should occur.

This investigation will determine whether incorporating environmental toxicity into physiological reactivation reduces unsuccessful feeding episodes and their associated energy expenditure.

The objective is to evaluate this mechanism, not to guarantee ecosystem survival.

## 2. Microbial 6Q assessment

### Q1 — Why?

Determine whether environmental toxicity contributes to unsuccessful physiological reactivation and whether toxicity-aware reactivation improves feeding outcomes and ecosystem persistence.

### Q2 — How?

Introduce an optional environmental toxicity assessment during existing dormant sensing behaviour.

An organism remains eligible for reactivation only when:

- Food is detectable within its inherited perception range.
- The selected food source is geometrically reachable.
- The organism remains alive following physiological expenditure.
- Environmental toxicity at the selected food location does not exceed the established exposure threshold.

Organisms prevented from reactivating remain dormant and continue their existing biological processes.

```mermaid
flowchart TD
    A[Dormant organism] --> B{Sensing interval reached?}
    B -->|No| A
    B -->|Yes| C{Reachable food detected?}
    C -->|No| A
    C -->|Yes| D{Target toxicity exceeds threshold?}
    D -->|Yes| E[Remain dormant]
    D -->|No| F[Reactivate if alive]
    E --> A
    F --> G[Existing active behaviour]
```

No alternative food selection, pathfinding, active foraging behaviour or inherited characteristics will be introduced.

### Q3 — At what cost?

Remaining dormant continues to incur baseline metabolic expenditure, periodic sensing expenditure, ageing and environmental toxicity exposure.

Preventing reactivation may reduce unsuccessful foraging expenditure but could also prevent organisms from exploiting food within harmful environments.

The mechanism must not create energy, substrate or additional protection against environmental toxicity.

### Q4 — What do we predict?

The primary hypothesis is that toxicity-aware reactivation reduces the proportion of completed reactivation episodes ending without feeding.

Secondary hypotheses include:

- Reduced cumulative energy expenditure during unsuccessful reactivation episodes.
- Changes in mortality during dormancy and following reactivation.
- Changes in observed ecosystem persistence.
- Changes in environmental resource utilisation.

Alternative outcomes include increased dormant starvation, reduced resource utilisation or no meaningful improvement in feeding outcomes.

Negative and contradictory findings will be preserved.

### Q5 — How do we verify it?

Conduct matched-seed comparative experiments with physiological dormancy enabled in both conditions.

The independent variable is whether environmental toxicity is considered during physiological reactivation.

Verify biological invariants, deterministic reproducibility, physiological transitions, population accounting and substrate conservation.

Preserve original evidence, derived analyses and experimental configuration.

### Q6 — What can't we conclude?

This investigation evaluates a simplified computational representation of environmental toxicity and physiological reactivation.

It does not establish equivalent sensory mechanisms or behaviour in natural microbial populations.

Toxicity at a selected food location does not establish the safety of the route towards that location.

The investigation does not establish that unsuccessful reactivation episodes are the sole cause of ecosystem extinction.

## 3. Proposed biological configuration

| Parameter | Control | Experimental |
| --- | --- | --- |
| Physiological dormancy | Enabled | Enabled |
| Toxicity-aware reactivation | Disabled | Enabled |
| Dormancy entry energy threshold | 0.25 | 0.25 |
| Dormant metabolic multiplier | 0.10 | 0.10 |
| Dormant sensing interval | 30 ticks | 30 ticks |
| Environmental toxicity threshold | 0.01 | 0.01 |
| Ageing multiplier | 1.00 | 1.00 |

All other biological and environmental parameters remain unchanged from the reference release.

The existing environmental toxicity exposure threshold will be reused rather than introducing an independently tuned threshold.

## 4. Experimental protocol

| Parameter | Value |
| --- | --- |
| Independent seeds | 1–20 |
| Matched seed pairs | 20 |
| Total ecosystem runs | 40 |
| Maximum biological duration | 220 days |
| Maximum biological ticks | 66,000 per run |
| Early termination | Complete ecosystem extinction |
| Historical observation interval | One biological day |

Ecosystems surviving the observation limit must be recorded as right-censored rather than extinct.

Individual reactivation episodes are not independent ecosystem replicates. Primary comparisons will therefore be performed across matched ecosystem pairs.

Incomplete reactivation episodes must be distinguished from completed episodes. Ecosystems without completed reactivation episodes must not be assigned an artificial feeding success rate.

## 5. Proposed measurements

### Primary measurements

- Completed reactivation episodes.
- Reactivation episodes resulting in feeding.
- Reactivation episodes ending without feeding.
- Proportion of completed reactivation episodes ending without feeding.

### Secondary measurements

- Cumulative dormancy entries.
- Cumulative physiological reactivations.
- Reactivation opportunities prevented by environmental toxicity.
- Energy expenditure during unsuccessful reactivation episodes.
- Dormancy and reactivation episode durations.
- Dormant mortality by biological cause.
- Mortality following physiological reactivation.
- Active and dormant population dynamics.
- Surviving founding lineages.
- Observed ecosystem persistence.
- Remaining environmental nutrient reserves.
- Substrate conservation error.

Prevented reactivation opportunities represent individual sensing observations rather than unique organisms or dormancy episodes.

## 6. Numerical and biological acceptance criteria

- Disabling toxicity-aware reactivation preserves existing biological behaviour.
- Reactivation remains dependent on detectable and geometrically reachable food.
- Toxicity exceeding the established threshold prevents reactivation.
- Toxicity equal to or below the threshold permits otherwise eligible reactivation.
- Prevented reactivation does not suspend ageing, metabolism or environmental toxicity exposure.
- Death remains irreversible.
- Living population equals active plus dormant population.
- Organism identities and lineage integrity remain preserved.
- Environmental concentrations remain non-negative.
- Substrate conservation remains within established numerical tolerances.
- Experimental runs remain deterministically reproducible.

Experimental acceptance is independent of improvements in ecosystem persistence or feeding outcomes.

## 7. Evidence and provenance

Record the engine revision, biological configuration, experimental seeds, random generator, execution environment and observation methodology.

Preserve original experimental evidence independently of derived analyses.

All completed experimental runs must be included in the reported findings.

Existing research evidence from EXP-005 and EXP-006 must remain unchanged.

## 8. Results

Not yet available.

## 9. Investigation boundaries

This investigation is restricted to toxicity-aware physiological reactivation within the existing biological model.

Thermodynamic accounting, alternative metabolic pathways, chemical substrate composition, nutrient recycling and metabolic specialisation are outside its scope.

Any remaining questions concerning these mechanisms will be documented within [#23 — Thermodynamic foundations, elemental conservation and reaction-based metabolism](https://github.com/kier2023/Microbial/issues/23).

Completion of this investigation does not require elimination of ecosystem extinction.

## 10. Acknowledgements

This investigation was inspired by feedback from Reddit contributor u/minh_27_ten in the r/alife community, who suggested investigating the relationship between environmental hazards, physiological reactivation and unsuccessful foraging expenditure.

## 11. Related documentation

- [EXP-005](../EXP-005/)
- [EXP-006 — Physiological dormancy and ecosystem persistence](../EXP-006/)
- [Scientific methodology](../../../docs/METHODOLOGY.md)
- [Biological model](../../../docs/BIOLOGY.md)
- [Testing and verification](../../../docs/TESTING.md)
- [Research archive](../../README.md)