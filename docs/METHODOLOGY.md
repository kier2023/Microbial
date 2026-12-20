# Scientific methodology

Microbial investigates the consequences of artificial biological rules. The model is not a validated representation of natural microorganisms. Scientific integrity requires explicit mechanisms, verifiable computational evidence and conclusions bounded by the model.

## The Microbial 6Q Model

Use the six questions for biological proposals, experiments and reporting. Exploratory or incomplete proposals are welcome.

| Question | Purpose |
| --- | --- |
| Q1 — Why? | What biological phenomenon or computational question motivates the investigation? |
| Q2 — How? | What mechanism, rules, inherited traits, physiological states and environmental interactions are proposed? |
| Q3 — At what cost? | What energetic, material, ecological and computational trade-offs or unintended consequences could arise? |
| Q4 — What do we predict? | What observations would support the hypothesis, and what alternative outcomes might occur? |
| Q5 — How do we verify it? | What controls, seeds, observation windows, measurements and invariants will be used? |
| Q6 — What can't we conclude? | What assumptions, uncertainties and limitations constrain interpretation and real-world relevance? |

### Example — inherited toxin resistance

A proposal might ask whether inherited resistance affects persistence in harmful environments. Specify how resistance affects damage, how it is inherited and what cost it imposes. Predict both a possible survival benefit and competing effects from increased energy expenditure, then compare matched controls and verify trait boundaries, substrate accounting and mortality. Even if observed persistence improves, that would demonstrate behaviour under the implemented rules, not equivalent biological mechanisms or indefinite survival. This is an illustrative proposal, not implemented functionality or experimental evidence.

## Scientific development lifecycle

```mermaid
flowchart TD
    A[Observation or research question] --> B[6Q proposal]
    B --> C[Define controls and protocol]
    C --> D[Implement and verify mechanism]
    D --> E[Collect and preserve evidence]
    E --> F[Analyse and report]
    F --> G[Review conclusions and limitations]
```

Discuss substantial biological changes before implementation. Record planned hypotheses and primary outcomes before collecting comparative evidence. Record protocol amendments transparently; do not silently redefine a failed hypothesis after seeing results.

## Experimental design

- Identify independent variables (the intended intervention), dependent variables (measured outcomes) and controlled conditions.
- Select comparison groups and equivalent initial conditions. Use matched seeds where appropriate, changing only the intended intervention.
- Repeat across independent seeds to examine variation between ecosystems. A replay of the same seed serves reproducibility rather than independent replication.
- Define the observation horizon, sampling interval, extinction criteria and planned exclusions. Extinction is a valid outcome.
- Distinguish a run still alive at the observation limit (right-censored) from an observed extinction. Observed persistence and unrestricted extinction lifetime are not interchangeable.
- Define the unit of analysis. Repeated events and organism episodes within one ecosystem are not independent ecosystem replicates; distinguish seed-level comparisons from pooled event statistics.
- Separate exploratory observations from confirmatory interventions. Descriptive differences alone do not establish significance, equivalence or causality.

## Evidence and reproducibility

Record exact engine revision, Node/browser environment, generator and seed, initial conditions, configuration, observation methodology and duration. Preserve original runs and provenance independently of derived analysis; where applicable include checksums, replay checks and verification results.

Identical seeds alone do not establish identical trajectories when code, timing, random consumption or configuration changes. Deterministic reproduction requires the same implementation and initial conditions. Browser observation is useful for exploration; headless runners support explicit controlled execution.

Store experimental protocols, raw data, analysis and figures in the [research archive](../experiments/README.md). Separate observational replays from primary evidence and never replace original evidence silently.

## Verification and biological integrity

Numerical and implementation acceptance are independent of a biological prediction. Verify conserved substrate stocks, population and genealogy accounting, bounded inherited traits, irreversible mortality, immutable observations and deterministic reproducibility where intended. See [testing](TESTING.md) for execution and numerical tolerances.

Separate performance from correctness. A faster implementation must not change biological behaviour inadvertently. Isolated test success does not establish validity under every possible state.

Interventions may isolate mechanisms, but must not be represented as naturally emergent events. Do not tune survival targets, create resources without accounting, or correct population decline merely to achieve a desired outcome.

## Reporting and interpretation

Each investigation should include:

- Question, hypothesis, protocol and exact revision.
- Original evidence, verification, planned measurements and derived results.
- All relevant observations, including failed predictions and contradictions.
- Effect magnitude, uncertainty, censoring and alternative explanations as appropriate.
- Limitations, conclusions and implications for the question being studied.

Distinguish direct observations, mathematical or implementation facts, hypotheses and scientific interpretations. Literature can inform model design, but similarity to a published biological mechanism does not establish equivalence. Cite relevant supporting literature where available and make computational abstractions explicit.

Microbial does not require guaranteed ecological persistence. A negative result is useful evidence when the intervention is adequately verified and the limitations are understood.

[Biological model](BIOLOGY.md) · [Research archive](../experiments/README.md) · [Contributing](../CONTRIBUTING.md)
