# Performance and benchmarking

Microbial separates biological execution from observation. Optimisation must preserve the model's documented rules, numerical accounting and historical integrity unless a biological change is explicitly intended and investigated.

## Current performance design

| Area | Approach |
| --- | --- |
| Population lifecycle | Retain living organisms in the world; archive deceased identities separately |
| Food collision | Axis-aligned prechecks before more expensive distance calculations |
| Genealogy | Incremental lineage summaries and immutable historical records |
| Historical statistics | Aggregate observations during recording rather than repeatedly traversing full histories |
| Ecosystem and specimen rendering | Conditional redraws when relevant state changes |
| Historical charts | Redraw when chart data or presentation changes |
| DOM updates | Update changed values and reconcile historical views instead of rebuilding everything |

See [architecture](ARCHITECTURE.md) for ownership and module boundaries. These design decisions are not guarantees of device-specific performance or constant memory usage.

## Benchmark methodology

1. Record the baseline and candidate commits, runtime/browser, device, configuration, seed and workload.
2. Use equivalent initial conditions and comparable operations. Separate setup, warmup, simulation, rendering and export time where applicable.
3. Repeat measurements and report sample counts and descriptive timing summaries. Measure actual work, not just scheduled intervals.
4. Compare outputs independently: biological state, historical observations, random-number usage where relevant, and rendering or DOM behaviour.
5. Preserve raw measurements, method, exceptions and limitations. Do not combine unrelated speedups or infer an end-to-end improvement from isolated component measurements.

Speedup is baseline duration divided by candidate duration. Percentage time reduction is 100 × (baseline − candidate) / baseline. Distinguish timing from counts of redraws, DOM writes, allocations or other workload-specific operations.

## Biological integrity

Use seeded replays and compare equivalent observations when optimising without changing biology. A change in random-number consumption, update order or floating-point arithmetic may alter trajectories. If a deliberate biological change is expected, verify invariants and investigate it independently rather than claiming exact equivalence.

Follow the [testing guide](TESTING.md). Browser appearance, responsiveness and long-duration memory require separate measurement; headless regression timings are not browser benchmarks.

## Limitations and further work

Food targeting remains dependent on the number of organisms and food particles; historical data and necromass can grow with ecosystem history. Browser scheduling and device load affect observed throughput. Spatial indexing, heap profiling, cross-browser comparisons and longer controlled stress tests are possible future investigations, not completed guarantees.

## Historical benchmarks

The detailed Genesis comparative benchmarks and subsequent historical development verification are preserved in [the benchmark archive](archive/GENESIS-BENCHMARKS.md). They describe earlier implementations and specific workloads, not current-release benchmark results. For release acceptance history, see [historical verification](archive/VERIFICATION-HISTORY.md) and the [changelog](../CHANGELOG.md).
