# Historical performance and development evidence

This archived document retains the former performance guide's complete recorded benchmarks, methods, caveats and development verification, as they stood at revision [37d05e3](https://github.com/kier2023/Microbial/commit/37d05e3857c53811bd305cfc9bed71b18f2ffaf7). Relative navigation links have been adjusted for its new location. For current engineering guidance, see [Performance](../PERFORMANCE.md).

<div align="center">

  <img src="../../assets/branding/logo.png" alt="Microbial logo" width="120">

  <h1>Performance and Verification</h1>

  <p><em>Measured improvement. Preserved biological behaviour. Evidence-led engineering.</em></p>

  <img src="../../assets/branding/divider.svg" alt="" width="100%">

</div>

## 1. Introduction

Microbial has undergone an extensive programme of performance optimisation and controlled development verification.

The primary objective was to improve computational efficiency without unnecessarily compromising biological behaviour, historical integrity or the observer experience.

The optimisation programme addressed two distinct areas of computational growth:

- **Active biological complexity:** The computational requirements of living organisms and environmental resources.
- **Historical complexity:** The accumulating genealogical records, statistical observations and evolutionary events generated throughout an ecosystem's lifetime.

Performance improvements were prioritised according to measured computational costs rather than speculative architectural complexity.

This document records the principal optimisation decisions, benchmark results, verification methodology and outstanding limitations associated with the initial public release.

## 2. Executive performance summary

| Benchmark | Baseline | Optimised | Speedup |
| --- | ---: | ---: | ---: |
| Biological engine — 1,000 days | 27,967.6 ms | 3,211.5 ms | 8.71× |
| Food collision optimisation — 100 days | 906.5 ms | 321.2 ms | 2.82× |
| Genealogical registration and querying | 131.2 ms | 7.6 ms | 17.26× |
| Active ecosystem rendering | 103.1 ms | 31.9 ms | 3.23× |
| Evolving historical archive | 618.0 ms | 67.2 ms | 9.20× |
| Historical sorting | 810.4 ms | 25.4 ms | 31.91× |

```mermaid
xychart-beta
    title "Measured speedup by benchmark"
    x-axis ["Engine", "Food collision", "Genealogy", "Rendering", "Archive", "Sorting"]
    y-axis "Speedup multiplier" 0 --> 35
    bar [8.71, 2.82, 17.26, 3.23, 9.20, 31.91]
```

These results represent separate workloads evaluated against their respective earlier implementations.

They are not cumulative speedups and must not be multiplied together to estimate overall application performance.

The engine benchmark also includes a deliberate change to the population processing model, which affects the sequence of random-number consumption. Its original and optimised trajectories are therefore not biologically identical.

## 3. Optimisation philosophy

Microbial's performance architecture follows several fundamental principles.

### 3.1 Remove unnecessary work

The most effective optimisation is frequently the elimination of operations that do not contribute additional information or meaningful graphical output.

Examples include:

- Recalculating unchanged historical statistics.
- Processing deceased organisms during active biological updates.
- Repainting stationary ecosystems.
- Reconstructing unchanged historical cards.
- Repeating genealogical queries without intervening biological events.
- Writing identical values into existing interface elements.

### 3.2 Preserve authoritative information

Performance improvements must not depend on unnecessarily discarding historical information.

Deceased organisms are removed from the active biological collection, but their genealogical identities, inherited characteristics, biological relationships and mortality records remain available.

### 3.3 Measure before introducing complexity

More complex algorithms and data structures are not automatically preferable.

An optimisation should demonstrate a meaningful benefit under relevant workloads before introducing additional architectural complexity, maintenance requirements or behavioural risk.

### 3.4 Distinguish performance from correctness

Faster execution does not establish biological or historical correctness.

Verification and comparative performance evaluation were therefore treated as complementary activities.

<div align="center">
  <img src="../../assets/branding/divider.svg" alt="" width="100%">
</div>

## 4. Benchmark methodology

### 4.1 Controlled execution

Development benchmarks were executed within the browser using JavaScript instrumentation.

Depending on the workload, evaluation included:

- Deterministic pseudo-random number generation.
- Identical captured biological states.
- Independent baseline and optimised implementations.
- Warm-up executions.
- Repeated measured executions.
- Alternating implementation execution order.
- Median execution timings.
- Explicit operation counting.
- Historical output comparisons.
- Interface equivalence checks.

The primary deterministic development seed was `16012026`.

Seeded execution was implemented within benchmark harnesses rather than exposed through the public simulation interface.

### 4.2 Execution timing

Execution time was measured using the browser's high-resolution timing interface:

```javascript
const started = performance.now();

// Execute benchmark workload.

const elapsedMs = performance.now() - started;
```

Where multiple measured runs were performed, median execution time was generally used to reduce sensitivity to unusually slow or fast individual executions.

Not every development benchmark used an identical timing methodology.

### 4.3 Speedup calculation

The reported speedup is calculated as:

$$
S = \frac{T_b}{T_o}
$$

Where:

- $S$ represents the speedup multiplier.
- $T_b$ represents baseline execution time.
- $T_o$ represents optimised execution time.

### 4.4 Execution-time reduction

Percentage reduction is calculated as:

$$
R = \left(1-\frac{T_o}{T_b}\right)\times100
$$

Execution-time reduction and speedup describe the same comparative measurement in different forms.

### 4.5 Measurement limitations

Browser benchmarks are influenced by factors including:

- JavaScript engine optimisation.
- Garbage collection.
- Browser scheduling.
- Operating-system activity.
- Device performance.
- Canvas implementation.
- Hardware acceleration.
- Timer resolution.

Extremely short execution timings are particularly sensitive to measurement resolution.

For this reason, operation counts are retained alongside timing results wherever possible.

## 5. Active population lifecycle optimisation

### 5.1 Original implementation

The original population collection retained organisms after biological death.

Although deceased organisms no longer participated in normal biological behaviour, their continued presence increased the size of collections involved in population processing.

As the ecosystem accumulated historical organisms, active execution became progressively more expensive.

The number of organisms that had ever existed became increasingly disconnected from the number of organisms that were still alive.

### 5.2 Optimised implementation

The active population collection now retains living organisms at completed biological tick boundaries.

When an organism dies:

1. Its mortality is registered.
2. Its historical genealogical record is updated.
3. Relevant cumulative biological statistics are updated.
4. Its historical evolutionary significance is evaluated.
5. It is removed from the active population collection.

Historical records remain available independently of the original active organism object.

An organism currently selected by the observer may remain referenced by the specimen inspector after death.

### 5.3 Long-duration comparison

The following measurements demonstrate the reduction in retained physical organism instances under the original and living-only processing models.

| Elapsed biological days | Original collection | Optimised living population |
| ---: | ---: | ---: |
| 10 | 82 | 22 |
| 50 | 183 | 28 |
| 100 | 315 | 25 |
| 250 | 710 | 30 |
| 500 | 1,342 | 16 |
| 1,000 | 2,720 | 19 |

```mermaid
xychart-beta
    title "Active organism collection size"
    x-axis ["10", "50", "100", "250", "500", "1000"]
    y-axis "Organism instances" 0 --> 3000
    line [82, 183, 315, 710, 1342, 2720]
    line [22, 28, 25, 30, 16, 19]
```

The upper series represents the original implementation. The lower series represents the living-only population model.

At 1,000 biological days, the measured difference was:

- Original retained organism instances: 2,720.
- Optimised active organism instances: 19.
- Reduction: 99.29%.

This compares two different evolutionary trajectories. It measures retained active-collection objects, not total application memory consumption.

The optimised implementation also preserves historical records for the organisms generated during its own simulation.

### 5.4 Randomness and behavioural equivalence

The original implementation included deceased organisms in population shuffling.

Removing deceased organisms from the shuffled collection changes the number and sequence of random-number calls.

Consequently, running the original and optimised implementations using the same initial random seed does not produce identical evolutionary trajectories.

This was identified explicitly during development.

A separate reference implementation was established that shuffled living organisms only while retaining historical physical objects. Subsequent engine optimisations were evaluated against this revised biological reference.

This distinction prevents an intentional population processing change from being incorrectly presented as complete deterministic equivalence with the original implementation.

## 6. Biological engine performance

### 6.1 Benchmark configuration

| Parameter | Value |
| --- | ---: |
| Deterministic seed | 16012026 |
| Biological ticks per day | 300 |
| Simulated duration | 1,000 days |
| Total biological ticks | 300,000 |

The engine benchmark was executed without normal application rendering.

### 6.2 Comparative results

| Implementation stage | Execution time | Mean time per tick |
| --- | ---: | ---: |
| Original engine | 27,967.6 ms | 93.23 µs |
| Living-only processing reference | 10,888.5 ms | 36.30 µs |
| Active lifecycle optimisation | 7,462.9 ms | 24.88 µs |
| Incremental statistical aggregation | 7,759.9 ms | 25.87 µs |
| Food collision optimisation | 3,211.5 ms | 10.71 µs |

```mermaid
xychart-beta
    title "1,000-day engine execution"
    x-axis ["Original", "Reference", "Lifecycle", "Statistics", "Collision"]
    y-axis "Execution time in seconds" 0 --> 30
    bar [27.968, 10.889, 7.463, 7.760, 3.212]
```

The final comparable measurement from this optimisation sequence demonstrated:

- Execution-time reduction: 88.52%.
- Speedup against the original engine: 8.71×.
- Speedup against the living-only biological reference: approximately 3.39×.

These measurements were recorded at successive development stages.

They do not establish that every individual optimisation independently reduced execution time. In particular, the statistical aggregation stage produced a slightly slower observed timing than the preceding lifecycle measurement.

### 6.3 Random-number consumption

The revised population processing model also substantially reduced random-number consumption.

| Implementation | Random-number calls over 1,000 days |
| --- | ---: |
| Original engine | 411,799,830 |
| Living-only biological reference | 11,335,746 |

The measured reduction was approximately 97.25%.

Much of this reduction resulted from eliminating deceased organisms from population shuffling.

A lower random-number call count is not independently evidence of improved biological correctness.

## 7. Historical statistical aggregation

WorldHistory records aggregate biological observations throughout an ecosystem's lifetime.

The optimised aggregation implementation performs a single traversal of the active organism collection to accumulate:

- Functional genetic trait totals.
- Living population information.
- Surviving founding lineages.

Historical observations are constructed when required rather than continuously recalculated.

Mean genetic characteristics are represented as unavailable when the population is extinct.

Development verification confirmed preservation of the historical snapshot structure and deterministic outputs against the revised biological reference.

The implementation reduces repeated population traversal, although its isolated performance benefit was not conclusively established by the sequential engine timing measurements.

## 8. Food collision optimisation

### 8.1 Computational problem

Food detection and consumption are frequent biological operations.

An organism may evaluate numerous food sources during an individual biological update.

The original feeding implementation performed complete Euclidean distance calculations for candidate resources.

Many of those candidates could be rejected using substantially cheaper coordinate comparisons.

### 8.2 Axis-aligned prechecks

The optimised feeding mechanism evaluates horizontal and vertical separation before calculating complete spatial distance.

Conceptually:

```javascript
if (Math.abs(dx) > reach) {
    continue;
}

if (Math.abs(dy) > reach) {
    continue;
}

if (Math.hypot(dx, dy) <= reach) {
    // Consume the eligible food source.
}
```

A food source that exceeds the feeding distance along either axis cannot satisfy the complete circular feeding-distance condition.

The optimisation retains the original candidate processing order and final collision calculation.

It does not change which eligible resource is consumed.

### 8.3 Comparative results

| Metric | Baseline | Optimised |
| --- | ---: | ---: |
| Median execution time — 100 biological days | 906.5 ms | 321.2 ms |
| Relative execution cost | 100% | 35.43% |

The measured speedup was 2.82×, corresponding to an execution-time reduction of approximately 64.57%.

Deterministic biological output comparisons and controlled collision boundary cases were used to verify behavioural preservation.

### 8.4 Spatial indexing investigation

Spatial indexing was also investigated as a potential alternative to linear food searches.

Controlled experiments evaluated different resource densities.

| Resource density | Observed static-query speedup |
| ---: | ---: |
| 32 | 1.20× |
| 100 | 3.86× |
| 250 | 4.50× |
| 500 | 5.62× |

The investigation found increasing potential benefits at higher resource densities.

However, the measured biological workload commonly involved comparatively low resource densities, and the full runtime cost of maintaining a spatial index was not established.

Spatial indexing was therefore deferred rather than introduced into the initial release.

This decision preserves architectural simplicity while retaining a potential future optimisation path.

<div align="center">
  <img src="../../assets/branding/divider.svg" alt="" width="100%">
</div>

## 9. Incremental genealogical statistics

### 9.1 Original implementation

The original lineage statistics implementation reconstructed statistical information by traversing historical genealogical records.

As the number of historical organisms increased, repeated lineage queries became increasingly expensive.

### 9.2 Optimised implementation

Lineage statistics are now maintained incrementally during biological birth and death registration.

Each lineage has an immutable statistical summary.

Affected summaries are replaced when relevant biological events occur. Unaffected summaries retain their previous object identities.

This removes repeated historical reconstruction and provides an efficient mechanism for identifying changed interface cards.

### 9.3 Comparative replay benchmark

A controlled replay workload evaluated genealogical registration with and without repeated lineage queries.

Each replay contained 5,341 biological registration events.

Twenty measured runs across the benchmark implementations and workload configurations represented 106,820 registration operations.

| Workload | Baseline median | Optimised median |
| --- | ---: | ---: |
| Registration only | 1.4 ms | 1.7 ms |
| Registration with lineage querying | 131.2 ms | 7.6 ms |

The registration-only workload demonstrated a small additional cost associated with maintaining incremental statistical information.

This is an intentional engineering trade-off.

When lineage queries were performed alongside registration, the optimised implementation demonstrated:

- Speedup: 17.26×.
- Execution-time reduction: 94.21%.

The replay used a controlled event ordering and should not be interpreted as an exact reproduction of every live simulation scheduling detail.

### 9.4 Architectural consequence

The optimisation transfers computational work from repeated historical reads to comparatively inexpensive incremental biological updates.

The resulting benefit is particularly relevant to interfaces that frequently consume lineage statistics.

## 10. Interface optimisation programme

The interface optimisation programme evaluated eight components:

| Component | Principal optimisation |
| --- | --- |
| WorldOverview | Conditional text and status updates |
| LineageExplorer | Immutable-summary card reconciliation |
| SpecimenInspector | Conditional positioning, preview and biology updates |
| EcosystemView | Conditional world canvas redraws |
| AncestryExplorer | Cached relationship queries and selective reconstruction |
| SimulationControls | Conditional button and attribute updates |
| Chronicle | Historical event card reconciliation |
| Analytics | Selective and consolidated chart redraws |

Independent baseline implementations were obtained from commit `7087313`, preceding the interface optimisation programme.

The baseline and optimised implementations were loaded independently within the browser.

All eight components were successfully verified as available and distinct before comparative interface benchmarking began.

The final interface optimisations were committed as `5fcef73`.

## 11. DOM refresh performance

### 11.1 Benchmark methodology

The world overview and simulation controls were evaluated together using three controlled workloads.

Each workload contained 3,000 refresh operations per run.

The benchmark used:

- Three warm-up runs per implementation and workload.
- Nine measured runs per implementation and workload.
- Alternating implementation execution order.
- Detached DOM fixtures.
- Separate DOM mutation instrumentation.
- Interface output equivalence comparisons.

The biological data was captured once and shared between implementations. The source ecosystem was not deterministically seeded for this benchmark.

### 11.2 Execution-time results

| Workload | Baseline | Optimised | Speedup | Reduction |
| --- | ---: | ---: | ---: | ---: |
| Stationary world | 33.3 ms | 27.3 ms | 1.22× | 18.02% |
| Active evolution | 34.3 ms | 30.0 ms | 1.14× | 12.54% |
| Control transitions | 33.5 ms | 28.6 ms | 1.17× | 14.63% |

The optimised implementation was faster in 26 of the 27 paired measured runs.

### 11.3 DOM mutation results

| Workload | Baseline mutations | Optimised mutations | Reduction |
| --- | ---: | ---: | ---: |
| Stationary world | 33,000 | 0 | 100% |
| Active evolution | 36,000 | 3,887 | 89.20% |
| Control transitions | 36,000 | 5,997 | 83.34% |
| **Total** | **105,000** | **9,884** | **90.59%** |

```mermaid
xychart-beta
    title "DOM mutation comparison"
    x-axis ["Stationary", "Active", "Controls"]
    y-axis "Mutation records" 0 --> 40000
    bar [33000, 36000, 36000]
    bar [0, 3887, 5997]
```

The first bar in each category represents the baseline implementation. The second represents the optimised implementation.

Across the three separately instrumented workloads, 95,116 DOM mutation records were eliminated.

### 11.4 Verification results

| Metric | Result |
| --- | ---: |
| Measured interface refreshes | 162,000 |
| Individual timing samples | 54 |
| Interface output comparisons | 9,000 |
| Output discrepancies | 0 |
| Integrity checks passed | 7 of 7 |

The benchmark demonstrates that conditional interface updates substantially reduce unnecessary DOM activity while preserving the resulting interface structure.

Detached DOM elements do not reproduce the full layout, painting and compositing costs of the live application.

The stationary workload also deliberately forces refreshes that would not normally occur continuously while the simulation is paused.

## 12. Canvas rendering performance

### 12.1 Original rendering behaviour

The original ecosystem renderer reconstructed the world canvas during every graphical rendering opportunity.

The specimen inspector similarly reconstructed its preview during repeated rendering opportunities.

This behaviour could occur even when the underlying biological state remained unchanged.

### 12.2 Optimised rendering behaviour

The optimised implementation tracks relevant rendering dependencies.

The existing canvas image is retained when these dependencies remain unchanged.

This eliminates unnecessary redraws during stationary biological states and reduces duplicate drawing between biological ticks.

### 12.3 Benchmark methodology

The main ecosystem canvas and specimen preview were evaluated together.

| Parameter | Value |
| --- | ---: |
| Deterministic seed | 16012026 |
| Frames per workload | 120 |
| Warm-up runs per implementation | 2 |
| Measured runs per implementation | 7 |
| Total measured frames | 5,040 |
| Individual timing samples | 42 |

Three workloads were evaluated:

- Paused ecosystem.
- Active ecosystem with 60 biological state changes across 120 rendering opportunities.
- Controlled synthetic extinct ecosystem.

Initial rendering was excluded equally from both implementations.

### 12.4 Execution-time results

| Workload | Baseline median | Optimised median | Reduction |
| --- | ---: | ---: | ---: |
| Paused ecosystem | 96.5 ms | 0.1 ms | 99.90% |
| Active ecosystem | 103.1 ms | 31.9 ms | 69.06% |
| Extinct ecosystem | 3.8 ms | 0.1 ms | 97.37% |

The active rendering workload demonstrated a measured speedup of 3.23×.

The optimised implementation was faster in all 21 paired measured runs.

Stationary execution timings approached the browser timer's measurement resolution. Large speedup ratios calculated from those timings should therefore be interpreted cautiously.

### 12.5 Redraw operation counts

| Workload | Baseline world | Optimised world | Baseline preview | Optimised preview |
| --- | ---: | ---: | ---: | ---: |
| Paused | 120 | 0 | 120 | 0 |
| Active | 120 | 60 | 120 | 60 |
| Extinct | 120 | 0 | 120 | 0 |
| **Total** | **360** | **60** | **360** | **60** |

```mermaid
xychart-beta
    title "Combined canvas redraws"
    x-axis ["Paused", "Active", "Extinct"]
    y-axis "Redraw operations" 0 --> 250
    bar [240, 240, 240]
    bar [0, 120, 0]
```

The first bar represents the baseline implementation. The second represents the optimised implementation.

Across the three equally weighted workloads:

- Baseline redraws: 720.
- Optimised redraws: 120.
- Redundant redraws eliminated: 600.
- Combined redraw reduction: 83.33%.

All nine redraw integrity checks passed.

These counts refer to the separately instrumented workload runs, not the cumulative number of draws across every timed execution.

### 12.6 Rendering verification

Earlier component-level verification evaluated graphical state changes involving:

- Organism movement.
- Biological ageing.
- Selection and deselection.
- Canvas resizing.
- Simulation restart.
- Paused execution.
- Complete extinction.

An initial canvas pixel-equivalence assertion identified a discrepancy during deselection.

Further investigation reproduced comparable discrepancies in both the original and optimised renderers when using default canvas contexts.

Explicitly controlled canvas context configurations subsequently produced exact matches across 240 pixel comparisons involving 20 specimens and two context configurations.

The underlying cause of the default-context discrepancy was not conclusively established.

Browser canvas implementation behaviour was considered a possible contributing factor, but this remains an interpretation rather than a verified explanation.

The original failed assertion is retained as part of the verification record.

### 12.7 Measurement scope

The rendering benchmark measures synchronous JavaScript execution and canvas command submission.

It does not independently establish:

- GPU execution time.
- Completed display frame rates.
- Browser painting costs.
- Energy consumption.
- Device battery-life improvements.
- Complete application rendering overhead.

Inspector positioning calculations were not included in this comparative rendering workload.

<div align="center">
  <img src="../../assets/branding/divider.svg" alt="" width="100%">

  <img src="../../assets/branding/evolution.svg" alt="Illustrative microbial ecosystem" width="100%">

</div>

## 13. Historical workspace performance

### 13.1 Optimisation objectives

Historical workspaces become increasingly significant as an ecosystem develops.

The optimisation programme addressed three principal sources of repeated historical computation:

- Unnecessary genealogical relationship queries.
- Reconstruction of unchanged lineage summaries.
- Reconstruction of unchanged historical event cards.

The benchmark evaluated the Lineage Explorer, Ancestry Explorer and Chronicle together.

### 13.2 Benchmark methodology

The benchmark used deterministic seed `16012026`.

A mature historical archive was generated by advancing an ecosystem for up to 250 biological days.

Three workloads were evaluated:

| Workload | Operations per run |
| --- | ---: |
| Mature unchanged archive | 3,000 |
| Evolving archive | 3,000 |
| Historical sorting | 100 |

The evolving archive used a newly generated ecosystem and included biological engine execution alongside interface updates.

The other two workloads used the mature historical archive.

Each workload used two warm-up runs and five measured runs per implementation.

### 13.3 Comparative execution-time results

| Workload | Baseline | Optimised | Speedup | Reduction |
| --- | ---: | ---: | ---: | ---: |
| Mature unchanged archive | 42.4 ms | 0.3 ms | 141.33× | 99.29% |
| Evolving archive | 618.0 ms | 67.2 ms | 9.20× | 89.13% |
| Historical sorting | 810.4 ms | 25.4 ms | 31.91× | 96.87% |

```mermaid
xychart-beta
    title "Historical workspace execution"
    x-axis ["Unchanged", "Evolving", "Sorting"]
    y-axis "Execution time in milliseconds" 0 --> 850
    bar [42.4, 618.0, 810.4]
    bar [0.3, 67.2, 25.4]
```

The first bar represents the baseline implementation. The second represents the optimised implementation.

The unchanged archive timing approaches browser measurement limits. The reported multiplier is therefore indicative rather than a precise general performance guarantee.

### 13.4 Genealogical query reduction

| Workload | Baseline queries | Optimised queries | Reduction |
| --- | ---: | ---: | ---: |
| Mature unchanged archive | 3,000 | 0 | 100% |
| Evolving archive | 3,000 | 85 | 97.17% |
| Historical sorting | 0 | 0 | Not applicable |

The optimised ancestry explorer avoids genealogical relationship queries when its relevant biological state remains unchanged.

### 13.5 Historical card creation

| Workload | Baseline lineage cards | Optimised lineage cards | Baseline event cards | Optimised event cards |
| --- | ---: | ---: | ---: | ---: |
| Unchanged archive | 0 | 0 | 0 | 0 |
| Evolving archive | 4,250 | 88 | 1,142 | 48 |
| Historical sorting | 5,000 | 0 | 6,400 | 0 |

During the evolving archive workload, combined card creation was reduced from 5,392 to 136 operations, representing a reduction of 97.48%.

During historical sorting, 11,400 replacement card constructions were eliminated entirely.

### 13.6 DOM mutation interpretation

| Workload | Baseline mutations | Optimised mutations |
| --- | ---: | ---: |
| Mature unchanged archive | 6,000 | 0 |
| Evolving archive | 6,792 | 489 |
| Historical sorting | 400 | 16,700 |

Historical sorting produced an increase in recorded DOM mutations.

This result is consistent with the architectural change from replacing complete card collections to moving existing DOM nodes individually.

MutationObserver records individual structural operations. It does not measure their relative computational cost.

Replacing an entire collection may produce fewer recorded mutations while requiring thousands of new elements to be constructed.

Despite recording more mutations, the optimised sorting workload was 31.91× faster and created no replacement cards.

This demonstrates why DOM mutation counts should not be used as an isolated performance metric.

### 13.7 Verification results

| Metric | Result |
| --- | ---: |
| Measured historical operations | 61,000 |
| Individual timing samples | 30 |
| Interface output comparisons | 6,100 |
| Output discrepancies | 0 |
| Integrity checks passed | 13 of 13 |

All three historical workloads preserved equivalent resulting interface structures.

The historical sorting benchmark confirmed complete reuse of existing visible lineage and event cards.

## 14. Additional component-level verification

Several interface optimisations were evaluated through controlled operation-count tests rather than full comparative execution benchmarks.

| Component | Verified behaviour |
| --- | --- |
| WorldOverview | Zero DOM mutations across 1,000 unchanged refreshes |
| LineageExplorer | Zero card reconstruction during unchanged updates |
| SpecimenInspector positioning | Zero redundant positioning mutations across 1,000 stationary updates |
| SpecimenInspector preview | Zero redundant redraws across 1,000 stationary updates |
| SpecimenInspector biology | Zero repeated energy reads across 10,000 deceased specimen updates |
| AncestryExplorer | Zero relationship queries across 10,000 unchanged updates |
| SimulationControls | Zero mutations across 31,000 repeated unchanged control operations |
| Chronicle | Zero card creation across unchanged historical updates |
| Analytics | Isolated genetic trait selection redraws only one of five charts |

The selective analytics redraw mechanism represents an 80% reduction in chart redraw operations for an isolated genetic trait selection.

These results demonstrate targeted elimination of unnecessary work under controlled component-level conditions.

They should not be interpreted as equivalent percentage improvements in total application execution time.

## 15. Deterministic biological verification

### 15.1 Reference fingerprints

Deterministic verification was performed against the revised living-only biological reference.

The verification harness serialised significant biological and historical state, including:

- Current biological tick.
- Next organism identifier.
- Cumulative births, deaths and mutations.
- Highest generation.
- Living organism state.
- Remaining environmental food.
- Complete genealogical records.
- Historical chronicle events.
- Historical statistical snapshots.
- Random-number consumption.

The resulting serialised state was evaluated using SHA-256 fingerprints.

### 15.2 Reference results

**Deterministic seed:** `16012026`

**100-day fingerprint:**

```text
5f25a1a8c5cad634e0c8fbb2131a7f162f472ed2f1e7dc80a92367b59960cc7c
```

**1,000-day fingerprint:**

```text
cbc89f554bf991ba2bd46add4d3972a750c226e420abcdd005327ff064c9730c
```

These fingerprints were preserved across the relevant subsequent engine optimisation checkpoints.

They establish deterministic equivalence for the tested seed, serialisation format, random-number generator and biological reference.

They are not universal fingerprints for all Microbial installations or independently generated ecosystems.

### 15.3 Recorded 1,000-day biological outcome

| Metric | Result |
| --- | ---: |
| Biological ticks | 300,000 |
| Total organisms born | 2,680 |
| Total deaths | 2,661 |
| Living population | 19 |
| Recorded mutations | 2,737 |
| Highest generation | 123 |
| Remaining food | 28 |
| Historical chronicle events | 68 |
| Random-number calls | 11,335,746 |

The verification demonstrates preservation of a substantial evolutionary history across the tested engine optimisation sequence.

## 16. Verification summary

### 16.1 Comparative interface benchmark totals

| Benchmark | Measured workload operations | Output comparisons | Integrity checks |
| --- | ---: | ---: | ---: |
| DOM refresh | 162,000 | 9,000 | 7/7 |
| Canvas rendering | 5,040 | Not included | 9/9 |
| Historical workspace | 61,000 | 6,100 | 13/13 |

Across the three comparative interface benchmarks:

- 228,040 measured workload operations were executed.
- 126 individual timing samples were collected.
- 15,100 interface output comparisons were performed.
- No discrepancies were identified in those interface output comparisons.
- All 29 comparative workload integrity checks passed.

The workload operation total combines refreshes, rendering opportunities and historical operations. These are different units of work and should not be interpreted as a single throughput measurement.

The canvas benchmark's integrity checks evaluated redraw counts rather than pixel equivalence. Pixel comparisons were performed separately during component verification.

### 16.2 Development verification scope

Additional development verification investigated:

- Active organism lifecycle integrity.
- Population and cumulative statistical accounting.
- Food collision boundary behaviour.
- Genealogical parent-child relationships.
- Immutable historical records.
- Incremental lineage statistics.
- Lineage extinction detection.
- Historical milestone registration.
- Complete ecosystem extinction.
- Simulation restart behaviour.
- Specimen selection and historical navigation.
- Conditional interface updates.
- Chart redraw behaviour.

These checks were conducted through a combination of controlled browser-console scripts and manual application observation.

At the time of Genesis verification, the project did not include a comprehensive repository-based automated regression suite. The Adaptation maintenance cycle subsequently added one; see section 16.5.

### 16.3 Outstanding verification

The initial release does not claim completion of the following originally proposed activities:

| Verification activity | Status |
| --- | --- |
| Combined end-to-end interface performance benchmark | Not undertaken |
| Expanded multi-seed deterministic equivalence programme | Not undertaken |
| 10,000-day continuous stress test | Not undertaken |
| Comprehensive final regression programme | Not completed |
| Cross-browser comparative performance evaluation | Not established |
| Formal long-duration memory profiling | Not undertaken |
| Independent scientific validation | Not undertaken |

Some component-level manual verification items were not individually confirmed in the retained development record. They are not counted as passed.

The absence of these activities does not invalidate the completed benchmarks, but it limits the conclusions that may be drawn beyond the tested conditions.

<div align="center">
  <img src="../../assets/branding/divider.svg" alt="" width="100%">
</div>

### 16.4 Adaptation environmental regression

The Genesis performance results above are historical comparisons and are not new benchmarks of the Adaptation engine.

On the feature branch at commit `4407d3b`, a headless JavaScript regression harness loaded the actual source modules and ran five independent deterministic simulations using a 32-bit linear congruential generator (multiplier 1664525, increment 1013904223, seeds 1–5). Each run advanced up to 30,000 ticks (100 elapsed days) without altering biological parameters.

| Seed | Completed ticks | Final population | Toxicity deaths | Maximum sampled substrate error |
| --- | ---: | ---: | ---: | ---: |
| 1 | 30,000 | 14 | 6 | 3.82e-11 |
| 2 | 30,000 | 18 | 90 | 5.09e-11 |
| 3 | 30,000 | 17 | 90 | 4.18e-11 |
| 4 | 30,000 | 18 | 108 | 4.18e-11 |
| 5 | 30,000 | 22 | 48 | 3.27e-11 |

Across 150,000 ticks and 505 snapshots including genesis, daily checks verified substrate conservation, toxin production/degradation accounting, population identity, genealogical toxicity mortality, valid living cellular damage and bounded harmful coverage. Snapshot immutability, matching chart IDs and finite/null chart values were also checked. Maximum toxin accounting error was 6.47e-10 substrate units.

No run reached extinction under the default configuration. A separate controlled starvation scenario temporarily disabled food formation and used one founder; it reached extinction, conserved substrate, recorded unavailable population means and retained the terminal snapshot without advancing further. A mocked DOM/canvas integration check exercised all 14 charts, unchanged-history redraw suppression, isolated genetic trait redraw and reset on restart. These checks establish correctness under the tested scenarios, not long-term survival, browser rendering correctness, scientific validity or comparative performance. The test used module evaluation in a headless JavaScript runtime rather than a full browser.

<div align="center">
  <img src="../../assets/screenshots/physiology-and-substrate-charts.png" alt="Browser capture of population physiology and substrate conservation charts through five elapsed days" width="100%">
  <p><em>A separate application capture illustrates the conservation chart with a latest absolute error of 3.64e-12 substrate units. This is visual evidence of the chart output, not an additional controlled benchmark or a substitute for browser acceptance testing.</em></p>
</div>

Browser acceptance, longer stress tests, memory profiling and comparative performance measurements remained outstanding at the original Adaptation checkpoint.

### 16.5 Adaptation maintenance verification

The revised engine reference is `b4b9f19136f704ecef2acae76e081e46d302b0dd`.
The [research archive](../../experiments/README.md) retains the original data,
configuration, seed provenance, scientific reports and figures.

| Measurement | EXP-001 | EXP-002 |
| --- | ---: | ---: |
| Requested elapsed days per seed | 100 | 1,000 |
| Seeds | 1–5 | 1–10 |
| Completed ticks | 150,000 | 512,239 |
| Sampled snapshots | 505 | 1,723 |
| Surviving runs | 5/5 | 0/10 |
| Maximum substrate error | 5.093e-11 | 7.094e-11 |
| Maximum toxin error | 3.618e-10 | 1.377e-9 |
| Combined simulation duration | 2462.3126 ms | 7308.8813 ms |

These are measured headless execution durations, not controlled comparative
performance benchmarks. They include world initialisation and advancement
but exclude later evidence analysis and JSON serialisation. The extended
runs terminated at extinction; they did not complete their 1,000-day
horizons. Seeds 1–5 have exactly matching recorded snapshot prefixes.

The post-archive acceptance run at `d6c678e` passed 64 automated tests,
verified 2,228 archived snapshots and seven original evidence hashes,
and reproduced all three EXP-003 terminal ticks. See the
[testing documentation](../TESTING.md) and [changelog](../../CHANGELOG.md).
Manual browser acceptance was subsequently confirmed by the author.
No fresh comparative browser benchmark or long-duration heap profile
was undertaken. The older Genesis measurements remain historical.

## 17. Development traceability

The following commits represent significant optimisation milestones.

| Commit | Development milestone |
| --- | --- |
| `507a0de` | Active organism lifecycle management |
| `df68ffb` | Population calculations and historical statistical aggregation |
| `45991fd` | Food collision detection with axis-aligned prechecks |
| `7087313` | Immutable incremental lineage statistics |
| `5fcef73` | Interface rendering and historical workspace optimisation |
| `df991ec` | Rebranding from Afterlife to Microbial |

The project was originally developed under the name Afterlife.

Historical commit messages and development evidence may therefore reference the previous application identity.

The rebranding did not replace the repository's development history.

Temporary benchmark baseline copies were used during comparative evaluation and removed before publication.

The measurements documented here were recorded during development. The temporary benchmark harnesses are not distributed as a complete reproducible benchmarking suite in the initial release.

## 18. Known performance limitations

### 18.1 Historical memory growth

Although deceased organisms are removed from the active biological collection, historical information remains available.

Genealogical storage therefore continues to grow as additional organisms are born.

Historical observations and evolutionary events also accumulate.

The reduction in retained physical organism instances must not be interpreted as an equivalent reduction in total heap memory usage.

### 18.2 Main-thread execution

Biological processing, interface management and graphical rendering currently share the browser's main JavaScript thread.

Expensive historical interactions or large biological workloads may affect interface responsiveness.

### 18.3 Linear environmental searches

Environmental perception and food consumption use linear searches over available resources.

Axis-aligned collision prechecks reduce unnecessary distance calculations but do not change the general computational complexity of resource traversal.

### 18.4 Historical reconstruction

Historical chart preparation may require traversal of the accumulated historical snapshot collection.

Relationship queries remain dependent on genealogical depth and descendant collection size when a query is necessary.

### 18.5 Rendering dependency assumptions

Conditional canvas rendering assumes that relevant biological changes are represented by tracked rendering dependencies.

Unexpected external state mutation or canvas context changes may require additional invalidation mechanisms.

### 18.6 Card reconciliation

Historical interfaces retain currently visible cards.

Cards removed by filtering may be recreated when subsequently displayed.

Changed lineage summaries may still require reconstruction of their corresponding complete cards.

### 18.7 Device and browser variation

The documented measurements represent development workloads executed within a particular browser environment.

Equivalent results are not guaranteed across other browsers, devices, operating systems or ecosystem configurations.

## 19. Future performance investigations

Potential future investigations include:

| Investigation | Objective |
| --- | --- |
| Multi-seed verification | Expand deterministic biological coverage |
| Extended-duration stress testing | Investigate very long-lived ecosystems |
| Heap profiling | Quantify historical memory growth |
| Spatial indexing | Evaluate larger environmental resource densities |
| Web Worker execution | Investigate separation of biology and interface processing |
| Incremental chart preparation | Reduce historical chart reconstruction costs |
| Automated regression harnesses | Improve repeatability of development verification |
| Cross-browser evaluation | Investigate compatibility and performance variation |

These are possible future investigations rather than committed release requirements.

Further optimisation should remain guided by measured computational costs and demonstrated practical benefits.

## 20. Conclusion

Microbial's optimisation programme demonstrates that substantial computational improvements can be achieved without unnecessarily discarding historical information or changing established biological rules.

The most significant improvements were achieved through:

- Separation of living organisms from historical records.
- Elimination of redundant population processing.
- Incremental maintenance of historical statistics.
- Efficient rejection of ineligible food collision candidates.
- Conditional graphical rendering.
- Selective interface updates.
- Reuse of existing historical presentation elements.

The completed comparative benchmarks provide evidence of improved execution efficiency and preserved interface outputs within their defined conditions.

They do not constitute exhaustive validation of every possible evolutionary outcome, browser environment or simulation duration.

Microbial will continue to prioritise biological integrity, maintainability and evidence-led engineering over unnecessary optimisation complexity.

## 21. Related documentation

- [Biological model](../BIOLOGY.md)
- [Technical architecture](../ARCHITECTURE.md)
- [Observation guide](../OBSERVATION.md)
- [Contribution guidelines](../../CONTRIBUTING.md)
- [Return to project overview](../../README.md)

<div align="center">

  <img src="../../assets/branding/divider.svg" alt="" width="100%">

  <img src="../../assets/branding/logo.png" alt="Microbial" width="80">

  <h3>Life finds its own way.</h3>

  <p><em>Optimise the computation. Preserve the evolution.</em></p>

</div>
