<div align="center">

  <img src="./assets/branding/logo.png" alt="Microbial logo" width="120">

  <h1>Contributing to Microbial</h1>

  <p><em>Open participation. Thoughtful engineering. Meaningful evolution.</em></p>

  <img src="./assets/branding/divider.svg" alt="" width="100%">

</div>

## 1. Everyone is welcome

Microbial welcomes contributions from anyone interested in artificial life, computational biology, evolutionary systems, software engineering or emergent behaviour.

You do not need professional qualifications, extensive development experience or a scientific background to contribute.

Whether you are an experienced software engineer, a student, an independent researcher or someone who simply enjoys watching digital organisms evolve, your participation is welcome.

Contributions are assessed on their merit, not the professional background of the contributor.

However, submitting a contribution does not guarantee its inclusion in Microbial's official distribution or future releases.

## 2. Ways to contribute

Contributions are not limited to writing code.

| Contribution | Examples |
| --- | --- |
| Software development | New functionality, bug fixes and architectural improvements |
| Biological modelling | Proposals for new biological mechanisms and evolutionary pressures |
| Performance engineering | Evidence-led computational improvements |
| Scientific discussion | Constructive analysis of the simulation's biological assumptions |
| Documentation | Technical explanations, observation guides and corrections |
| Accessibility | Improvements to interface accessibility and usability |
| Visual design | Interface presentation, organism morphology and data visualisation |
| Verification | Reproducible testing and investigation of unexpected behaviour |
| Observational research | Interesting ecosystem histories and evolutionary findings |

Small, thoughtful improvements are just as welcome as substantial technical contributions.

### 2.1 Finding a contribution

Start with [GitHub Discussions](https://github.com/kier2023/Microbial/discussions) or the [open development roadmap](./ROADMAP.md). Bring your own ideas, observations and questions; you don't need to choose from a predefined backlog. If any [good first issues](https://github.com/kier2023/Microbial/labels/good%20first%20issue) or [help wanted](https://github.com/kier2023/Microbial/labels/help%20wanted) issues are available, those are also useful starting points. Open an issue for a concrete defect or focused improvement. Roadmap ideas are suggestions, not approved work or release commitments.

Comment on an issue before starting substantial work so we can agree its scope and avoid duplication. An unassigned issue is not an exclusive reservation. Small fixes are welcome without a lengthy approval process.

### 2.2 Issue labels

| Group | Purpose |
| --- | --- |
| `bug`, `enhancement`, `documentation`, `accessibility` | Nature of the contribution |
| `research`, `performance`, `testing`, `refactoring`, `discussion` | Engineering or investigative approach |
| `area: ...` | Biological engine, genetics, ecology, toxicology, rendering, interface, analytics, genealogy or infrastructure |
| `difficulty: ...` | Beginner, intermediate or advanced; an estimate, not an eligibility requirement |
| `good first issue`, `help wanted` | Discoverable contribution opportunities |
| `status: ...` | Current stage of consideration or development |
| `question`, `duplicate`, `invalid`, `wontfix` | Clarification or issue disposition |

I use the status labels as follows:

- **Proposed:** open for consideration; implementation is not yet agreed.
- **Approved:** scope agreed and suitable for implementation.
- **In progress:** someone is actively working on the agreed scope.
- **Blocked:** a dependency or decision is outstanding.
- **Needs verification:** further evidence or testing is needed.
- **Deferred:** retained for later consideration without a delivery commitment.

An issue can have several area or type labels. Difficulty describes the anticipated scope of the issue as written; research and architecture proposals are welcome before implementation. Status labels are updated as the work changes.

## 3. Project philosophy

Microbial is built around autonomous artificial life.

Its fundamental purpose is to observe evolutionary outcomes rather than prescribe them.

Contributions should respect the following principles:

- Organisms behave autonomously.
- Evolutionary outcomes emerge from biological interactions.
- Inherited characteristics influence biological behaviour.
- Biological advantages may introduce associated costs.
- Death and extinction remain meaningful consequences.
- The observer does not determine evolutionary success.

Proposals that challenge or extend these principles are welcome for discussion.

However, features that fundamentally contradict the project's identity may be unsuitable for inclusion in the official application.

For example, automatically rescuing a declining population would undermine the biological autonomy that Microbial is designed to preserve.

The freedom to experiment with alternative approaches remains an important part of open-source development.

## 4. Getting started

### 4.1 Fork the repository

Create a fork of the Microbial repository through GitHub.

Clone your fork to your local development environment and open the project directory.

### 4.2 Run Microbial locally

Microbial requires no dependency installation or build process.

Serve the project directory using a local static HTTP server.

For example:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Alternatively, use the Live Server extension in Visual Studio Code.

### 4.3 Create a development branch

Create a dedicated branch for your contribution.

```bash
git switch -c feature/your-feature-name
```

For bug fixes:

```bash
git switch -c fix/your-bug-description
```

Avoid combining unrelated changes within a single contribution.

### 4.4 Understand the relevant architecture

Before making substantial changes, review the relevant documentation:

- [Biological model](./docs/BIOLOGY.md)
- [Scientific methodology](./docs/METHODOLOGY.md)
- [Technical architecture](./docs/ARCHITECTURE.md)
- [Performance and verification](./docs/PERFORMANCE.md)
- [Observation guide](./docs/OBSERVATION.md)

Understanding the existing implementation helps ensure that contributions preserve established biological and architectural behaviour.

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

## 5. Development standards

Microbial prioritises clear, maintainable and inspectable software.

Contributors should favour straightforward implementations over unnecessary architectural complexity.

### 5.1 Code style

Use the established conventions throughout the repository:

- Four-space indentation.
- Descriptive variable, function and class names.
- JavaScript ES modules.
- Double quotes for strings where consistent with existing code.
- Semicolons following statements.
- Strict equality comparisons.
- Standard spacing around operators and assignments.
- Clear separation of component responsibilities.
- Comments that explain meaningful decisions rather than restating obvious code.

Avoid unnecessary formatting, decorative whitespace and abstractions that make straightforward logic more difficult to understand.

### 5.2 Architectural boundaries

Maintain the established separation between application responsibilities.

| Area | Responsibility |
| --- | --- |
| Biological engine | Organism behaviour and environmental interactions |
| Simulation controller | Execution scheduling and biological time |
| Historical systems | Genealogy, statistical observations and evolutionary events |
| Rendering | Graphical representation of existing state |
| Interface | Observation controls and information presentation |
| Configuration | Default biological and environmental parameters |

Rendering and interface code must not introduce unintended changes to biological outcomes.

### 5.3 Dependency policy

Microbial currently operates without third-party runtime dependencies.

This is an intentional architectural decision.

New dependencies are not categorically prohibited, but their introduction requires a clear justification.

Proposals should explain:

- What problem the dependency solves.
- Why native browser capabilities are insufficient.
- Its performance and maintenance implications.
- Its licensing and security implications.
- Whether a simpler alternative exists.

Convenience alone may not justify introducing a permanent dependency.

## 6. Changes to biological behaviour

Changes to Microbial's biological rules require particular consideration.

Even relatively small modifications can produce substantially different evolutionary trajectories.

Examples include changes to:

- Mutation probability or strength.
- Genetic trait boundaries.
- Food distribution and replenishment.
- Metabolic expenditure.
- Reproductive eligibility.
- Mortality conditions.
- Organism processing order.
- Random-number consumption.

Contributors should clearly identify whether a proposed change:

1. Preserves existing biological behaviour.
2. Corrects unintended biological behaviour.
3. Intentionally introduces a new biological mechanism.
4. Alters the balance of an existing biological mechanism.

A performance optimisation that changes the sequence of random-number consumption should not automatically be described as behaviourally equivalent.

Such changes may be appropriate, but their consequences must be acknowledged.

### 6.1 Scientific proposals

Proposals for new biological mechanisms should explain the underlying concept and how it would function within Microbial's existing model.

Where applicable, include:

- The biological principle being represented.
- The intended computational abstraction.
- Potential evolutionary consequences.
- Associated biological trade-offs.
- Relevant scientific references.
- Known limitations of the proposed model.

Scientific accuracy is valuable, but Microbial is not intended to reproduce every aspect of real microbial biology.

The suitability of a proposal also depends on its computational cost, compatibility with existing mechanisms and contribution to emergent behaviour.

#### The Microbial 6Q Model

Substantial proposals affecting biological or ecological behaviour should
consider the six fundamental questions established by Microbial's
scientific methodology.

| Question | Consideration |
| --- | --- |
| Why? | Scientific rationale and investigative purpose |
| How? | Biological or computational mechanism |
| At what cost? | Biological trade-offs and associated constraints |
| What do we predict? | Testable experimental hypotheses |
| How do we verify it? | Experimental design and supporting evidence |
| What can't we conclude? | Scientific limitations and uncertainty |

The framework encourages thoughtful biological development rather
than imposing formal academic requirements on contributors.

Contributors do not require scientific qualifications, and proposals
may begin with incomplete hypotheses or exploratory questions.

Minor corrections, documentation improvements and ordinary software
maintenance do not require a complete 6Q assessment.

See the [scientific methodology](./docs/METHODOLOGY.md) for the
complete framework and guidance on experimental investigation.

### 6.2 Avoid predetermined evolutionary outcomes

New biological mechanisms should introduce rules, constraints and opportunities rather than guarantee particular evolutionary results.

For example, a new environmental pressure may influence survival, but it should not explicitly select a designated winning lineage.

The consequences of a biological mechanism should emerge from the simulation itself.

## 7. Historical integrity

Microbial maintains historical information throughout the lifetime of an ecosystem.

Contributions must respect the integrity of:

- Organism identities.
- Parent-child relationships.
- Founding lineage identities.
- Inherited genomes.
- Recorded mutations.
- Birth and death timestamps.
- Historical statistical observations.
- Evolutionary chronicle events.

Archived information should not be modified or discarded without a clear architectural justification.

Where historical records are immutable, contributions should preserve that immutability.

Performance improvements must not silently compromise the accuracy or availability of historical information.

## 8. Performance contributions

Performance improvements are particularly welcome when supported by meaningful evidence.

Microbial has already undergone extensive comparative performance evaluation.

Further optimisation should be guided by actual computational workloads rather than assumptions about which operations might be expensive.

### 8.1 Recommended evidence

Where practical, performance-related contributions should include:

- A description of the computational problem.
- The original implementation's behaviour.
- The proposed optimisation.
- A clearly defined benchmark workload.
- Baseline and optimised measurements.
- Evidence of preserved intended behaviour.
- Known trade-offs and measurement limitations.

Use repeated measurements and controlled execution conditions where appropriate.

### 8.2 Interpret measurements carefully

A reduction in operation counts does not necessarily establish an equivalent execution-time improvement.

Similarly, an improvement in isolated execution time does not automatically establish improved overall application responsiveness.

Contributors should distinguish between:

- JavaScript execution time.
- Canvas drawing operations.
- DOM mutation records.
- Memory consumption.
- Browser layout and painting.
- Biological throughput.
- Historical query performance.

Unfavourable or inconclusive measurements are also valuable findings.

Microbial encourages transparent reporting rather than selective presentation of successful results.

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">
</div>

## 9. Regression testing Contributions

Contributors modifying biological, environmental or observational
mechanisms should execute the complete automated regression suite:

```sh
node --test
```

New biological mechanisms and corrections to existing mechanisms
should include appropriate regression coverage where practical.

Regression assertions should reflect documented computational
invariants rather than requiring a particular evolutionary outcome.

See [Testing and Verification](./docs/TESTING.md) for the testing
architecture, experimental utilities and verification limitations.

### 9.1 General verification

Depending on the scope of the change, consider whether:

- [ ] The application loads successfully.
- [ ] No unexpected browser console errors occur.
- [ ] Biological advancement operates correctly.
- [ ] Simulation controls remain functional.
- [ ] Organism selection behaves correctly.
- [ ] Historical information remains accurate.
- [ ] Complete extinction remains a valid terminal state.
- [ ] Restart establishes a new ecosystem.
- [ ] Existing documentation remains accurate.

Not every contribution requires every verification activity.

Testing should be proportionate to the nature and potential impact of the proposed change.

### 9.2 Biological verification

Changes affecting the biological engine should receive particular scrutiny.

Where relevant, verify:

- Population accounting.
- Reproductive eligibility and energy expenditure.
- Genetic inheritance and mutation.
- Mortality conditions.
- Genealogical relationships.
- Lineage survival and extinction.
- Historical event registration.
- Substrate conservation and toxin production/degradation accounting.
- Cellular damage, recovery and terminal-state behaviour.

Deterministic pseudo-random number generation may be useful when comparing biological behaviour between implementations.

### 9.3 Reporting limitations

Do not describe tests as passed if they were not performed.

If a verification activity could not be completed, explain why.

An honest account of incomplete verification is preferable to unsupported assurances of correctness.

## 10. Reporting bugs

Bug reports are welcome through GitHub Issues.

A useful bug report should include, where applicable:

| Information | Description |
| --- | --- |
| Summary | A concise explanation of the unexpected behaviour |
| Environment | Browser, operating system and application version |
| Reproduction | Steps required to reproduce the issue |
| Expected behaviour | What should have happened |
| Actual behaviour | What happened instead |
| Evidence | Screenshots, console errors or relevant observations |
| Biological context | Simulation day, population or historical conditions |

Because Microbial incorporates stochastic biological behaviour, some issues may be difficult to reproduce consistently.

If an issue occurred within a particular ecosystem, provide as much relevant historical context as possible.

Unexpected evolutionary outcomes are not necessarily software defects.

Complete extinction, unsuccessful reproduction and the disappearance of founding lineages are legitimate biological outcomes.

## 11. Proposing new features

Feature proposals should explain the problem or opportunity they address.

Useful proposals describe:

- The proposed functionality.
- Its intended purpose.
- How it benefits observers or the biological model.
- Its compatibility with Microbial's philosophy.
- Potential implementation considerations.
- Known limitations or trade-offs.

For substantial architectural changes or new biological systems, opening a discussion or issue before implementation is strongly encouraged.

This allows us to explore the proposal together before significant development effort is invested.

Experimental ideas are welcome, even where their eventual inclusion remains uncertain.

## 12. Commit conventions

Contributors are encouraged to use concise, descriptive commit messages following a conventional commit structure.

| Prefix | Purpose |
| --- | --- |
| `feat:` | Introduces functionality |
| `fix:` | Corrects unintended behaviour |
| `perf:` | Improves computational performance |
| `refactor:` | Restructures code without intended behavioural changes |
| `docs:` | Updates documentation |
| `test:` | Introduces or updates verification |
| `style:` | Updates presentation or code formatting |
| `chore:` | Performs repository maintenance |

Examples:

```text
feat: introduce additional historical observation metrics
fix: prevent incorrect lineage extinction registration
perf: reduce redundant environmental distance calculations
docs: clarify reproductive energy requirements
```

Commit messages should communicate the purpose of the change rather than simply state that files were updated.

## 13. Submitting a pull request

Before submitting a pull request:

1. Review your changes.
2. Remove unrelated modifications and temporary debugging code.
3. Perform appropriate verification.
4. Update relevant documentation.
5. Commit your changes using descriptive commit messages.
6. Push your development branch to your fork.
7. Open a pull request against Microbial's main development branch.

### 13.1 Pull request information

A pull request should provide sufficient information for meaningful review.

The following structure is recommended:

```markdown
## Summary

Describe the contribution and its intended purpose.

## Changes

Explain the principal implementation changes.

## Biological impact

Describe whether the contribution changes biological
behaviour, historical information or random-number usage.

## Verification

Describe the tests performed and their results.

## Performance impact

Provide relevant measurements or explain why performance
evaluation is not applicable.

## Known limitations

Identify remaining concerns, trade-offs or incomplete tests.

## Related issues

Reference any relevant GitHub issues or discussions.
```

Sections that do not apply to the contribution may be marked as not applicable.

## 14. Contribution review and acceptance

Microbial is open to contributions from everyone.

However, the official project remains a curated distribution maintained according to its established technical and biological principles.

Submitting a pull request does not create an entitlement to its acceptance.

### 14.1 Acceptance criteria

Contributions may be assessed against the following considerations:

| Criterion | Consideration |
| --- | --- |
| Correctness | Does the contribution behave as intended? |
| Quality | Is the implementation clear and maintainable? |
| Relevance | Does it provide meaningful value to Microbial? |
| Compatibility | Does it respect the existing architecture and biological model? |
| Integrity | Does it preserve authoritative biological and historical information? |
| Performance | Are computational costs appropriate and understood? |
| Verification | Is the contribution supported by proportionate evidence? |
| Security | Does it avoid introducing unnecessary vulnerabilities or risks? |
| Accessibility | Does it preserve or improve the observer experience? |
| Project direction | Is it consistent with the intended evolution of Microbial? |

The relative importance of these criteria depends on the nature of the contribution.

### 14.2 Review outcomes

A submitted contribution may be:

- Accepted.
- Accepted following requested revisions.
- Deferred for future consideration.
- Declined with constructive feedback.
- Closed because it falls outside the project's current scope.

Review feedback is intended to improve the contribution or clarify its suitability.

A declined contribution is not necessarily a reflection of the contributor's ability or the intrinsic quality of their idea.

A technically sound feature may still be unsuitable for the official project's direction.

### 14.3 Project direction

I retain final discretion over:

- Pull request acceptance.
- Architectural direction.
- Biological model changes.
- Official feature inclusion.
- Release contents.
- Release scheduling.
- Long-term project priorities.

No contribution is automatically included in an official release.

Even after a contribution has been merged, I decide its release inclusion according to release readiness.

Microbial aims to encourage open participation while maintaining a coherent, reliable and technically considered official distribution.

### 14.4 Independent experimentation

Contributors are encouraged to explore alternative biological models, architectural approaches and experimental features through independent forks, subject to the project's licence.

A feature that is unsuitable for the official application may still form the basis of a valuable independent project.

Open-source collaboration does not require every experiment to become part of the same distribution.

<div align="center">
  <img src="./assets/branding/divider.svg" alt="" width="100%">

  <img src="./assets/branding/evolution.svg" alt="Illustrative microbial ecosystem" width="100%">

</div>

## 15. Official releases

Official Microbial releases represent versions I have approved for public distribution.

A release may contain:

- New biological mechanisms.
- Observer functionality.
- Architectural improvements.
- Performance optimisations.
- Bug fixes.
- Documentation improvements.

Accepted contributions may be included in the changelog or otherwise attributed through the project's development history.

I determine the timing and contents of official releases.

Unreleased development branches and independent forks should not be represented as official Microbial releases.

## 16. Security concerns

Contributors should avoid publicly disclosing vulnerabilities that could expose users or compromise the integrity of the official project before I have had a reasonable opportunity to investigate.

Where GitHub private vulnerability reporting is available, use that mechanism.

Otherwise, contact me privately through a suitable channel. See [security guidance](./SECURITY.md).

Security-related contributions should explain the relevant risk and proposed mitigation without unnecessarily exposing sensitive information.

## 17. Community conduct

Microbial welcomes constructive disagreement, scientific discussion and technical criticism.

Contributors are encouraged to:

- Discuss ideas openly.
- Challenge assumptions with evidence.
- Provide constructive technical feedback.
- Respect other contributors.
- Acknowledge uncertainty.
- Remain willing to reconsider conclusions.

Disagreement about an implementation, scientific interpretation or architectural decision is entirely acceptable.

Harassment, discriminatory behaviour, personal attacks, deliberate disruption and malicious contributions are not acceptable.

I may moderate participation where necessary to protect constructive collaboration and the integrity of the project. See the [code of conduct](./CODE_OF_CONDUCT.md).

## 18. Licensing and attribution

By submitting a contribution intended for inclusion in Microbial, contributors confirm that they have the necessary rights to submit that material and agree to its distribution under the project's applicable licence.

Third-party code, images, documentation and other assets must not be introduced without appropriate permission and attribution.

Any relevant third-party licensing obligations must be disclosed when submitting a contribution.

Contributors retain recognition through their Git commit history, pull requests and other applicable project attribution.

Refer to the repository's licence for the governing distribution terms.

Software and documentation contributions are submitted under the MIT License unless otherwise explicitly agreed.

Reserved branding contributions are subject to separate licensing arrangements. Further information is available in the [Branding and Project Identity Policy](./BRANDING.md).

## 19. Maintenance and response expectations

Microbial is an independently maintained open-source project.

There is no guaranteed response time for:

- GitHub issues.
- Feature requests.
- Pull request reviews.
- Development discussions.
- Release requests.

I'll review contributions according to their relevance, complexity and my availability.

Patience and constructive participation are appreciated.

## 20. About the author

I'm **Kieron Skelton**, the creator of Microbial.

The project welcomes collaborative development, independent experimentation and constructive contributions from the wider artificial life and software engineering communities.

## 21. A final note

Microbial explores what can emerge when relatively simple rules interact without a predetermined outcome.

Its development should reflect a similar spirit of curiosity, experimentation and thoughtful evolution.

Bring your ideas. Challenge assumptions. Investigate unexpected behaviour. Build something interesting.

Not every experiment will become part of Microbial's official distribution, but every worthwhile experiment has the potential to teach us something.

<div align="center">

  <img src="./assets/branding/divider.svg" alt="" width="100%">

  <img src="./assets/branding/logo.png" alt="Microbial" width="80">

  <h3>Life finds its own way.</h3>

  <p><em>Anyone can contribute. Quality determines what evolves.</em></p>

</div>
