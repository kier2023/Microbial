# Research Visualiser

A dependency-free browser workspace for composing figures from archived research JSON. It reads observations locally without modifying original evidence or biological execution.

## Run and import

[Open the live visualiser](https://kier2023.github.io/Microbial/experiments/tools/research-visualiser/) or serve the repository over HTTP (see [local setup](../../../README.md#getting-started)) and navigate to `/experiments/tools/research-visualiser/index.html`.

Choose or drop a supported JSON file (maximum 30 MiB). The available datasets depend on its format. For exact filenames and provenance, see the relevant [research report](../../README.md).

| Supported input | Available data |
| --- | --- |
| Paired experimental summary | Matched comparisons, individual runs and survival curves |
| Individual paired seed evidence | Paired summary datasets and historical observations |
| Spatial analysis (schema 1) | Matched observation windows, seed-level changes and terminal distributions |
| Individual spatial seed evidence | Historical spatial observations |
| Exploratory foraging diagnostic replay | Foraging trace and energy through terminal state |
| Physiological dormancy analysis (schema 1) | Paired comparisons, survival, episode outcomes and historical activity |
| Reactivation analysis (schema 1) | Paired comparisons, individual runs, survival, physiological mortality and affected dormancy outcomes |

Metadata files, arbitrary JSON and standalone diagnostic arrays without their supported envelope are not chart datasets. Import validation does not verify original evidence hashes or independently execute the engine.

## Compose a figure

Select the dataset and chart type, then choose X-axis, numerical outcome(s), optional grouping and title/axis labels. Adjust theme, dimensions, markers or reference lines where supported. Review the plot and data table before export.

| Chart | Use |
| --- | --- |
| Line or step | Historical series; numerical elapsed time and observation field |
| Bar | Seed-level outcomes, mortality categories or episode counts |
| Scatter | Two numerical measurements, optional grouping |
| Survival (step) | Survival percentage versus elapsed day, grouped by condition |
| Box-and-whisker | Distribution of numerical outcomes by group |
| Paired comparison | Match the same seed by condition or observation window; select a numerical outcome |

Line, step and bar charts reject duplicate X values within a series; box plots aggregate repeated categories, and scatter plots permit repeated numerical X values. Missing numerical observations are gaps or are excluded, not replaced with zero.

### Statistical conventions

- **Survival:** Kaplan–Meier product-limit estimates are calculated separately for each condition. Extinction events reduce estimated survival; right-censored runs leave the risk set without producing an extinction event. At a shared observation time, events use the risk set before the censored observations are removed. Crosses identify censoring observations, and the survival percentage axis is fixed to 0–100%.
- **Distributions:** Quartiles use linear interpolation over sorted observations, with Tukey fences at 1.5 × the interquartile range. Whiskers terminate at the most extreme observed values within those fences. Outliers are retained; markers may coincide when values are identical. Single-series box plots display sample sizes.
- **Matched comparisons:** A line connects only a numerical control and experimental outcome with the same seed. Signed differences are experimental minus control. Incomplete numerical pairs are retained in the table and CSV but omitted from the plot; duplicate identities are rejected.
- **Observational windows:** The spatial analysis already computes the earlier and later extinction-aligned windows, excluding the terminal observation. Each plotted value is a seed-level window mean; the signed difference is later minus earlier. Non-comparable seeds are excluded from the window dataset but retained in seed-level changes (null outcomes) and terminal observations. Valid-observation counts are exposed alongside means. Spatial enrichment difference is in percentage points, not percent change; ratio values can be undefined when harmful coverage is zero.
- **Exploratory trace:** Each foraging row is a pre-step observation. The separate energy dataset appends the actual final post-step energy at the terminal tick (300 ticks per biological day in the archived trace). No interpolation or synthetic final foraging observation is introduced.
- **Physiological episodes:** Feeding success is calculated using completed reactivation episodes. Censored episodes are reported separately. Episode counts describe repeated biological transitions and must not be interpreted as independent ecosystem replicates.

For reactivation comparisons, distinguish the equally weighted mean of matched seed-level differences from pooled episode statistics. A prevented opportunity is a scheduled sensing event, not an independent organism or ecosystem. Mortality figure values are counts, not exposure-adjusted risks.

Censored observation times are not completed extinction lifetimes. Box plots of completed durations and paired differences, and paired plots of completed durations or extinction ticks, reject relevant censored observations; use survival curves for experimental datasets with censored runs instead. Other generic charts can display observed run durations, but these must not be interpreted as uncensored extinction times. The visualiser provides descriptive figures, not hypothesis tests, confidence intervals or causal attribution.

## Export and preserve evidence

- **PNG:** Exports the rendered figure, including its title, labels, annotations and legend where applicable. Density multipliers of 1×, 2× and 3× determine output dimensions (default: 2200 × 1200 pixels).
- **CSV:** Exports plotted observations, including censoring counts where applicable. Box plot CSVs preserve the underlying individual observations. Paired comparisons retain outcomes, signed differences and completeness status.

Record source file, revision, dataset, chart configuration and annotations with research figures. Store derived exports separately from original evidence.

## Verification

Run `node --test` from the repository root. Research parser, chart, survival, distribution, censoring, paired and observational tests cover computational preparation and exports. Browser acceptance is required for controls, Canvas appearance and downloads.

[Research archive](../../README.md) · [Scientific methodology](../../../docs/METHODOLOGY.md)
