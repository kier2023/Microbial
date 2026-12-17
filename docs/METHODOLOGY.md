<div align="center">

  <img src="../assets/branding/logo.png" alt="Microbial logo" width="120">

  <h1>Scientific Methodology</h1>

  <p><em>Question everything. Assume nothing. Observe what emerges.</em></p>

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 1. Introduction

Microbial is an experimental artificial life simulation developed to
investigate the emergence of evolutionary and ecological behaviour
through computationally defined biological mechanisms.

Its development is driven by curiosity, scientific reasoning,
experimentation and observation rather than predetermined biological
outcomes.

The purpose of this document is to establish a consistent methodological
framework for developing, investigating, verifying and evaluating the
biological mechanisms implemented within Microbial.

Scientific methodology applies not only to the behaviour of the
simulated ecosystem, but also to the development of the simulation itself.

**The experiment must be allowed to prove us wrong.**

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 2. Scientific principles

Microbial's development is guided by the following methodological
principles.

| Principle | Description |
| --- | --- |
| Curiosity | Biological mechanisms begin with questions rather than predetermined solutions. |
| Falsifiability | Experimental hypotheses must permit contradictory observations. |
| Reproducibility | Experimental conditions and methods should be sufficiently documented to permit repetition. |
| Transparency | Assumptions, limitations, implementation decisions and unsuccessful experiments must be documented honestly. |
| Empiricism | Conclusions should be supported by observations and measurable evidence. |
| Parsimony | Biological complexity should be introduced where it serves a meaningful investigative purpose. |
| Neutrality | The simulation must not favour an evolutionary outcome merely because it is desirable or anticipated. |
| Integrity | Experimental findings must not be selectively reported to support a preferred conclusion. |

These principles complement Microbial's foundational design philosophy:

- Autonomy.
- Emergence.
- Inheritance.
- Consequence.
- Finality.

The purpose of the simulation is not to manufacture successful
organisms, stable populations or indefinite ecosystem survival.

Extinction, evolutionary stagnation, genetic drift and unexpected
ecological behaviour are legitimate experimental outcomes.

<div align="center">

  <img src="../assets/branding/evolution.svg" alt="Illustration of an evolving artificial microbial ecosystem" width="100%">

</div>

## 3. The Microbial 6Q Model

The Microbial 6Q Model is a methodological framework for investigating
proposed biological and ecological mechanisms.

It establishes six fundamental questions that should be considered
before introducing a significant change to the biological model.

| Question | Scientific purpose |
| --- | --- |
| Why? | Scientific rationale |
| How? | Biological mechanism |
| At what cost? | Biological trade-offs |
| What do we predict? | Experimental hypothesis |
| How do we verify it? | Experimental methodology |
| What can't we conclude? | Scientific limitations |

The framework encourages investigation before implementation and
evaluation before conclusion.

It is not intended to discourage exploration or impose unnecessary
procedural requirements on minor contributions.

### 3.1 Why? — Scientific rationale

> What biological phenomenon are we attempting to represent, and why
> is it relevant to Microbial?

A proposed biological mechanism should begin with an identifiable
scientific or computational question.

The rationale should establish:

- The phenomenon being investigated.
- Its relationship to existing biological mechanisms.
- The limitations of the current implementation.
- The potential significance of introducing the mechanism.
- Relevant scientific observations or literature, where applicable.

A mechanism should not be introduced solely because it increases the
complexity of the simulation.

Complexity is not inherently equivalent to biological realism.

### 3.2 How? — Biological mechanism

> What rules and interactions produce the proposed biological behaviour?

The mechanism should be described explicitly enough to permit
implementation, inspection and independent evaluation.

This may include:

- Mathematical relationships.
- Genetic characteristics.
- Environmental interactions.
- Physiological processes.
- Resource transfers.
- Probabilistic events.
- Boundary conditions.
- Interactions with existing biological mechanisms.

Where practical, a mechanism should produce complex outcomes through
the interaction of relatively simple rules.

Evolutionary outcomes should emerge from these rules rather than being
directly prescribed by them.

### 3.3 At what cost? — Biological trade-offs

> What constraints, expenditures or disadvantages accompany the
> proposed biological advantage?

Biological characteristics may provide advantages under particular
environmental conditions while introducing disadvantages under others.

Relevant trade-offs may include:

- Energy expenditure.
- Substrate requirements.
- Reduced reproductive opportunities.
- Increased environmental susceptibility.
- Reduced mobility.
- Physiological maintenance.
- Competition for limited resources.

Trade-offs should have a defensible biological or computational
rationale.

Artificial disadvantages should not be introduced solely to force
population balance or preserve a preferred evolutionary outcome.

Not every inherited characteristic requires an explicit cost.
Neutral variation and genetic drift are legitimate components of
evolutionary behaviour.

### 3.4 What do we predict? — Experimental hypothesis

> What observable outcome do we expect, and why?

Before interpreting experimental results, a proposed mechanism should
have one or more identifiable hypotheses.

A hypothesis should be:

- Explicit.
- Testable.
- Open to contradiction.
- Relevant to the implemented mechanism.
- Associated with measurable observations.

Where appropriate, a null hypothesis should also be established.

For example:

| Hypothesis | Description |
| --- | --- |
| Research hypothesis | Environmental toxicity favours organisms possessing inherited toxin resistance. |
| Null hypothesis | Inherited toxin resistance does not produce a detectable reproductive or survival advantage under the specified experimental conditions. |

The purpose of an experiment is to investigate a hypothesis, not to
guarantee its confirmation.

### 3.5 How do we verify it? — Experimental methodology

> What evidence would support, contradict or fail to resolve the
> proposed hypothesis?

Experimental verification should establish how the behaviour of the
mechanism will be observed and evaluated.

Depending on the investigation, this may require:

- Controlled initial conditions.
- Deterministic random seeds.
- Independent experimental repetitions.
- Control and experimental groups.
- Defined observation intervals.
- Quantitative measurements.
- Qualitative observations.
- Regression checks.
- Statistical analysis.
- Explicit experimental termination conditions.

A single simulation may provide an interesting observation.

However, a single observation does not necessarily establish a
general relationship between a biological mechanism and an
evolutionary outcome.

### 3.6 What can't we conclude? — Scientific limitations

> Where do the implementation, experimental design and available
> observations limit our conclusions?

Every biological model is an abstraction.

Experimental conclusions should acknowledge:

- Simplified biological assumptions.
- Unmodelled mechanisms.
- Numerical limitations.
- Experimental sample sizes.
- Potential confounding variables.
- Stochastic variation.
- Uncertainty in interpretation.
- Differences between simulated and real biological systems.

Observed behaviour within Microbial does not independently establish
equivalent behaviour in real microbial populations.

Scientific limitations are not failures to be concealed. They define
the boundaries within which findings can be meaningfully interpreted.

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 4. The scientific development lifecycle

Biological development should operate as an iterative process of
investigation, implementation, experimentation and refinement.

```mermaid
flowchart TD
    A[Observation or scientific question] --> B[Why?]
    B --> C[How?]
    C --> D[At what cost?]
    D --> E[What do we predict?]
    E --> F[How do we verify it?]
    F --> G[What can't we conclude?]
    G --> H[Experimental implementation]
    H --> I[Controlled verification]
    I --> J{Implementation conforms to model?}
    J -->|No| K[Investigate software defect]
    K --> H
    J -->|Yes| L[Experimental observation]
    L --> M{Hypothesis supported?}
    M -->|Yes| N[Document supporting evidence]
    M -->|No| O[Document contradictory evidence]
    M -->|Inconclusive| P[Document uncertainty]
    N --> Q[Evaluate limitations]
    O --> Q
    P --> Q
    Q --> R[Publish findings]
    R --> A
```

This lifecycle is intentionally iterative.

New observations may challenge earlier assumptions, reveal limitations
or establish entirely new questions.

Scientific development does not terminate when a feature has been
implemented.

## 5. Experimental design

An experiment should establish a sufficiently defined relationship
between the mechanism being investigated and the observations used
to evaluate it.

### 5.1 Experimental variables

| Variable | Description |
| --- | --- |
| Independent variable | A condition or parameter deliberately varied between experiments. |
| Dependent variable | An observation measured in response to experimental conditions. |
| Controlled variable | A condition held consistent where appropriate. |
| Confounding variable | An additional influence that may complicate interpretation. |
| Stochastic variable | Variation arising from probabilistic simulation processes. |

For example, an investigation into inherited toxin resistance might
vary the availability of a resistance mechanism while measuring
toxicity-related mortality, reproductive success and the distribution
of inherited resistance.

Environmental substrate, founding population size and other biological
parameters may be controlled between experimental groups.

### 5.2 Control groups

A control group provides a reference against which experimental
observations can be interpreted.

Where practical, a proposed mechanism should be evaluated against an
otherwise equivalent implementation in which that mechanism is absent
or disabled.

```mermaid
flowchart TD
    A[Experimental configuration] --> B[Control group]
    A --> C[Experimental group]
    B --> D[Existing biological model]
    C --> E[Proposed biological mechanism]
    D --> F[Independent simulation runs]
    E --> G[Independent simulation runs]
    F --> H[Recorded observations]
    G --> I[Recorded observations]
    H --> J[Comparative analysis]
    I --> J
    J --> K[Interpretation and limitations]
```

Control groups should be selected according to the question being
investigated.

Not every experiment requires the same control conditions.

### 5.3 Independent repetitions

Microbial incorporates stochastic processes throughout its biological
model.

Independent ecosystems may produce substantially different outcomes
under identical biological configuration parameters.

Where general conclusions are being investigated, experiments should
include multiple independent repetitions.

The required number of repetitions depends on the variability of the
observations, the experimental question and the intended strength of
the conclusions.

No arbitrary number of repetitions should be treated as a universal
guarantee of statistical reliability.

### 5.4 Experimental duration

Experimental duration should be defined according to the biological
question rather than an expectation of ecosystem survival.

Possible termination conditions include:

- A predetermined number of biological ticks.
- A predetermined number of biological days.
- Complete population extinction.
- A defined observational milestone.
- An explicitly documented computational constraint.

Termination conditions should be established before evaluating
experimental outcomes wherever practical.

Experiments should not be terminated selectively because their
observations contradict an anticipated result.

### 5.5 Extinction as an experimental outcome

Complete population extinction is a legitimate biological outcome
within Microbial.

An extinct ecosystem must not be excluded from an experimental
dataset solely because it failed to sustain life.

Extinction may itself constitute an important dependent variable.

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 6. Reproducibility

Reproducibility is essential to the investigation of stochastic
computational systems.

Where supported by the experimental infrastructure, experimental
records should include:

| Record | Purpose |
| --- | --- |
| Engine version | Identifies the implemented biological model. |
| Commit identifier | Identifies the exact source revision. |
| Random seed | Identifies the initial pseudo-random sequence. |
| Random generator | Identifies the algorithm producing that sequence. |
| Configuration | Records biological and environmental parameters. |
| Initial conditions | Describes the starting ecosystem. |
| Experimental duration | Establishes the observation period. |
| Execution environment | Identifies relevant runtime characteristics. |
| Observation methodology | Establishes how findings were recorded. |

Identical random seeds alone do not guarantee equivalent experimental
conditions.

Changes to the random-number generator, execution order, biological
rules or random-number consumption may cause evolutionary trajectories
to diverge.

Deterministic execution should therefore be evaluated against a
specified engine version and configuration.

### 6.1 Repeated and independent experiments

Repeating an experiment with the same seed may establish deterministic
reproducibility.

Repeating an experiment across different seeds may establish the
degree to which observations persist across independent evolutionary
histories.

These are distinct investigative objectives.

### 6.2 Current implementation

Controlled development investigations have previously used deterministic
pseudo-random generators to evaluate Microbial's biological engine.

The public application does not currently expose complete experimental
reproduction controls or persistent experimental state.

The methodology described here establishes the intended standard
for future experimental infrastructure. It does not imply that all
supporting capabilities have already been implemented.

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 7. Verification and validation

Software verification and scientific validation are related but
distinct activities.

| Activity | Question |
| --- | --- |
| Software verification | Does the implementation behave according to its intended rules? |
| Model validation | Is the model adequate for its stated investigative purpose? |
| Experimental evaluation | What outcomes emerge under the specified conditions? |

A correctly implemented biological mechanism is not necessarily a
scientifically accurate representation of real biology.

Similarly, an unexpected experimental outcome does not necessarily
indicate incorrect software behaviour.

### 7.1 Classification of findings

```mermaid
flowchart TD
    A[Unexpected observation] --> B{Implementation violates intended rules?}
    B -->|Yes| C[Software defect]
    B -->|No| D{Model adequate for intended purpose?}
    D -->|No| E[Model limitation]
    D -->|Yes| F[Unexpected experimental result]
    C --> G[Correct implementation]
    E --> H[Investigate model assumptions]
    F --> I[Evaluate hypothesis]
```

| Finding | Interpretation |
| --- | --- |
| Software defect | The implementation violates its intended rules or invariants. |
| Model limitation | The intended rules inadequately represent the phenomenon being investigated. |
| Unexpected experimental result | The implementation behaves correctly, but observations contradict expectations. |

Where available evidence is insufficient to classify a finding, its
status should remain unresolved pending further investigation.

### 7.2 Biological invariants

Biological invariants are conditions that must remain true throughout
simulation execution under the applicable model.

Examples within the current model include:

- Organism identifiers remain unique.
- Deceased organisms cannot reproduce.
- Organisms cannot return to life after death.
- Inherited genomes remain unchanged throughout an organism's lifetime.
- Genetic characteristics remain within their defined boundaries.
- Genealogical relationships remain internally consistent.
- Substrate remains conserved within the applicable numerical tolerance.
- Environmental concentrations remain non-negative.
- Living cellular damage remains within valid physiological boundaries.
- Extinct founding lineages cannot spontaneously reappear.

Violations of established invariants should be investigated as
potential implementation defects.

### 7.3 Numerical precision

Microbial uses floating-point arithmetic throughout its biological
and environmental mechanisms.

Mathematical conservation does not necessarily imply exact
floating-point equality.

Verification should distinguish between:

- Expected numerical rounding error.
- Accumulated numerical drift.
- Incorrect resource accounting.
- Genuine violations of conservation rules.

Numerical tolerances should be documented and justified according
to the mechanism being evaluated.

### 7.4 Performance and biological integrity

Performance improvements must not silently alter intended biological
behaviour.

Where an optimisation affects execution order, stochastic processes
or numerical evaluation, its biological implications should be
explicitly investigated.

Performance benchmarks and biological regression checks should be
treated as complementary activities.

Faster execution does not establish scientific or biological correctness.

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 8. Scientific integrity

Microbial's development should distinguish evidence from interpretation
and interpretation from speculation.

Experimental records should not selectively omit observations that
contradict a preferred hypothesis.

### 8.1 Unsuccessful hypotheses

A hypothesis that is not supported by experimental observations is
not necessarily an unsuccessful experiment.

Contradictory observations may:

- Reveal incorrect assumptions.
- Identify previously unrecognised interactions.
- Expose model limitations.
- Suggest alternative hypotheses.
- Establish new investigative directions.

A lack of supporting evidence should also not automatically be
interpreted as evidence that a proposed relationship cannot exist.

### 8.2 Post hoc observations

Unexpected findings discovered during an experiment may provide
valuable opportunities for further investigation.

However, hypotheses developed after observing experimental outcomes
should be distinguished from hypotheses established beforehand.

Exploratory observations may inform subsequent controlled
investigations.

### 8.3 Artificial intervention

The biological engine should not intervene solely to preserve
desirable evolutionary outcomes.

Examples of prohibited outcome-driven intervention include:

- Artificially restoring extinct lineages.
- Increasing food availability in response to population decline.
- Introducing beneficial mutations because a population is struggling.
- Suppressing mortality to maintain population stability.
- Guaranteeing the emergence of a particular inherited characteristic.

Controlled experimental configurations may deliberately vary
environmental conditions or biological parameters.

Such configurations should be documented and distinguished from
undisclosed intervention during an autonomous simulation.

### 8.4 Scientific literature

Where biological mechanisms are inspired by real scientific phenomena,
relevant literature should be consulted where practical.

References should distinguish between:

- Established scientific observations.
- Proposed scientific explanations.
- Computational abstractions.
- Speculative mechanisms.
- Original observations within Microbial.

Scientific terminology should not be used to imply a level of
biological realism that the implementation does not possess.

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 9. Reporting experimental findings

Experimental findings should be documented in a manner that permits
inspection, interpretation and, where possible, reproduction.

A recommended experimental record contains the following information.

| Section | Contents |
| --- | --- |
| Title | Identification of the investigation. |
| Rationale | Scientific or computational question. |
| Hypothesis | Predicted observations and relevant null hypothesis. |
| Mechanism | Biological rules under investigation. |
| Configuration | Engine revision, parameters and initial conditions. |
| Method | Experimental procedure and control conditions. |
| Results | Recorded quantitative and qualitative observations. |
| Interpretation | Evaluation of the observations. |
| Limitations | Constraints on the conclusions. |
| Further questions | Opportunities for subsequent investigation. |

### 9.1 Observation and interpretation

An observation describes what occurred.

An interpretation proposes an explanation for what occurred.

For example:

| Classification | Statement |
| --- | --- |
| Observation | Mean inherited metabolism decreased during the experiment. |
| Interpretation | Reduced metabolic expenditure may have provided a reproductive advantage. |
| Alternative explanation | The observed change may have resulted from genetic drift or inheritance alongside other advantageous traits. |

An interpretation should not be presented as an established causal
relationship without sufficient supporting evidence.

### 9.2 Reporting uncertainty

Experimental uncertainty should be reported explicitly.

Where practical, reports should include:

- The number of independent experimental runs.
- Variation between runs.
- Extinction frequency.
- Relevant distributions and summary statistics.
- Missing or unavailable observations.
- Numerical error.
- Experimental anomalies.
- Potential confounding variables.

Graphs and visualisations should identify whether they represent
actual observations, theoretical relationships or illustrative examples.

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 10. Applying the 6Q Model

The following example illustrates how the framework may be applied
to a proposed biological mechanism.

It is a hypothetical investigation and does not represent an
implemented feature or completed experiment.

### 10.1 Example — Inherited toxin resistance

The current environmental model permits inherited variation in
decomposition toxicity, but organisms share common susceptibility
and cellular recovery parameters.

A potential extension would introduce inherited variation in
susceptibility to environmental toxicity.

| Question | Proposed investigation |
| --- | --- |
| Why? | Investigate whether environmental toxicity can select for inherited resistance. |
| How? | Introduce inherited variation in cellular susceptibility to toxic exposure. |
| At what cost? | Investigate whether resistance carries a physiological maintenance expenditure. |
| What do we predict? | Resistant organisms may achieve greater reproductive success under sustained toxic exposure. |
| How do we verify it? | Compare independent resistance-enabled and control ecosystems under documented experimental conditions. |
| What can't we conclude? | The numerical mechanism does not establish the behaviour of molecular resistance pathways in real microorganisms. |

### 10.2 Potential experimental observations

Relevant observations might include:

- Mean inherited resistance.
- Resistance distributions within founding lineages.
- Toxicity-related mortality.
- Reproductive success.
- Physiological maintenance expenditure.
- Environmental toxin concentrations.
- Population extinction frequency.

### 10.3 Alternative outcomes

Several evolutionary outcomes are possible.

```mermaid
flowchart TD
    A[Inherited resistance investigation] --> B[Environmental selection]
    B --> C[Resistance becomes more prevalent]
    B --> D[Resistance becomes less prevalent]
    B --> E[Multiple strategies persist]
    B --> F[No detectable directional change]
    B --> G[Population extinction]
    C --> H[Evaluate observations]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I[Document evidence and limitations]
```

None of these outcomes should be guaranteed by the implementation.

The purpose of the investigation would be to discover which outcomes
emerge under the specified biological and environmental conditions.

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

</div>

## 11. Limitations of Microbial

Microbial is an artificial life simulation rather than a scientifically
validated representation of real microbial populations.

Its biological mechanisms are computational abstractions.

The methodology established in this document is intended to improve
the transparency, reproducibility and investigative integrity of
those abstractions.

It does not establish:

- Molecular biological accuracy.
- Quantitative equivalence with real microbial populations.
- Predictive ecological validity.
- Clinical or medical applicability.
- Independent scientific validation.

The scope of any scientific conclusion must remain consistent with
the model, implementation and experimental evidence from which it
was derived.

## 12. Further reading within Microbial

- [Biological model](./BIOLOGY.md)
- [Technical architecture](./ARCHITECTURE.md)
- [Observation guide](./OBSERVATION.md)
- [Performance and verification](./PERFORMANCE.md)
- [Contribution guidelines](../CONTRIBUTING.md)
- [Open development roadmap](../ROADMAP.md)
- [Return to project overview](../README.md)

<div align="center">

  <img src="../assets/branding/divider.svg" alt="" width="100%">

  <img src="../assets/branding/logo.png" alt="Microbial logo" width="80">

  <h3>Life finds its own way.</h3>

  <p><em>The purpose of science is not to be right. It is to find out.</em></p>

</div>

See the [research archive](../experiments/README.md) for recorded protocols, original evidence, figures and scientific limitations.
