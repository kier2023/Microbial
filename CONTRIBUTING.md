# Contributing to Microbial

Everyone is welcome. You do not need to be a developer, biologist or experienced researcher. Code, documentation, accessibility improvements, observations, alternative hypotheses, independent experiments and feedback are equally welcome.

## Getting involved

- [Discussions](https://github.com/kier2023/Microbial/discussions): exploratory questions, observations and ideas.
- [Issues](https://github.com/kier2023/Microbial/issues): concrete bugs, improvements and research proposals.
- [Open roadmap](./ROADMAP.md): possible directions, not commitments.
- [Good first issues](https://github.com/kier2023/Microbial/labels/good%20first%20issue) and [help wanted](https://github.com/kier2023/Microbial/labels/help%20wanted): discoverable contribution opportunities.

Issue labels distinguish topic, area, difficulty and status (proposed, approved, in progress, blocked, needs verification or deferred). An unassigned issue is not an exclusive reservation; difficulty is not a contribution eligibility requirement.

Fork freely. For substantial changes, comment on the relevant issue first to agree scope and avoid duplicated effort. Small fixes do not require a lengthy approval process.

## Development workflow

1. Fork and clone the repository, then create a focused branch.
2. Follow the [local setup instructions](./README.md#getting-started).
3. Consult the [architecture](./docs/ARCHITECTURE.md) and [biological model](./docs/BIOLOGY.md) before changing core behaviour.
4. Make a focused change, add relevant tests and update the authoritative documentation.
5. Run `node --test` and any relevant archive or experiment checks described in [testing](./docs/TESTING.md).
6. Open a pull request explaining the change, its biological impact, verification and limitations.

Use clear commit messages, e.g. `fix(engine): correct food collision`, `docs: clarify dormancy` or `research: preserve experiment evidence`. Keep unrelated changes separate.

## Engineering standards

- Use JavaScript ES modules, four-space indentation, descriptive names, double quotes, semicolons, strict equality and ordinary spacing around operators.
- Prefer clear, straightforward implementations. Explain meaningful decisions rather than obvious code.
- Maintain separation between the engine, historical records, scheduling, rendering and interface. Presentation must not influence biological outcomes.
- Prefer native browser capabilities. New dependencies require justification, including maintenance, security, licensing and performance.
- Preserve immutable genomes and historical records, organism identity and biological accounting.
- Measure performance changes against comparable workloads and verify correctness independently of speed.

## Biological and research proposals

Use the [Microbial 6Q Model](./docs/METHODOLOGY.md) to describe the rationale, mechanism, trade-offs, predictions, verification and limitations. Incomplete proposals are welcome; discuss substantial changes before implementation.

Do not add mechanisms merely to prevent extinction or force a particular evolutionary trajectory. Unsuccessful predictions and unexpected outcomes are valuable evidence.

Preserve original data, revision, seeds, configuration and provenance. Keep derived analysis separate. See the [research archive](./experiments/README.md).

## Bug reports and pull requests

For bugs, include reproduction steps, browser or runtime, version or revision, expected and observed behaviour, and relevant evidence. A biological outcome such as extinction is not automatically a software defect.

For pull requests, use the repository template and describe:

- What changed and why, including the related issue.
- Whether default biological behaviour changes.
- Tests, experiments and browser checks actually performed.
- Performance or dependency implications where relevant.
- Remaining risks, limitations or unverified behaviour.

A passing test suite does not establish real-world biological accuracy.

## Review and community

I review contributions for technical quality, biological integrity and project fit. Contributions and proposals are not guaranteed acceptance, a release date or response time. Independent forks and experiments are encouraged.

Follow the [code of conduct](./CODE_OF_CONDUCT.md). Report vulnerabilities privately according to the [security policy](./SECURITY.md).

Contributions to the project are subject to its [MIT License](./LICENSE) and [branding policy](./BRANDING.md). Identify third-party materials and respect their licensing and attribution requirements.

Thank you for helping Microbial evolve.
