
# EXP-006 — Physiological dormancy and ecosystem persistence

| Field | Value |
| --- | --- |
| Experiment identifier | EXP-006 |
| Status | Proposed |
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

Not yet available.

The proposed mechanism has not been implemented or experimentally evaluated at the time of protocol establishment.

## 9. Supporting literature

Lennon, J. T., & Jones, S. E. (2011). Microbial seed banks: the ecological and evolutionary implications
of dormancy. Nature Reviews Microbiology, 9, 119–130.

https://doi.org/10.1038/nrmicro2504

## 10. Related documentation

- [Scientific methodology](../../../docs/METHODOLOGY.md)
- [Biological model](../../../docs/BIOLOGY.md)
- [Testing and verification](../../../docs/TESTING.md)
- [Research archive](../../README.md)