# Microbial Research Visualiser

A dependency-free browser tool for composing reproducible figures from Microbial research JSON. It reads archived observations without modifying the biological engine, experimental configuration or source evidence.

## Run locally

From the repository root, serve the checkout using VS Code Live Server or another static HTTP server. Open:

```text
http://127.0.0.1:5500/experiments/tools/research-visualiser/index.html
```

Use the port reported by your server. For example, if Python is installed, `python -m http.server 5500` from the repository root also works. Opening the HTML directly with a `file://` URL may prevent JavaScript modules from loading.

No package installation, build step or backend is required. Import and rendering take place in the browser. The visualiser does not upload research data.

## Supported research data

Choose or drop a JSON file (maximum 30 MiB). The supported formats are:

| Input | Datasets |
| --- | --- |
| Paired experimental summary (array of seed comparisons) | Paired comparisons, individual experimental runs, survival curves |
| Individual paired seed evidence (comparison, control and experimental observations) | The same datasets, plus historical observations |
| EXP-005 spatial analysis (schema version 1) | Matched observation windows, seed-level changes, terminal observations |
| EXP-005 individual spatial seed evidence | Historical spatial observations |
| EXP-005 exploratory foraging diagnostic replay | Per-tick foraging trace, survivor energy including the terminal state |
| EXP-006 physiological dormancy analysis (schema version 1) | Matched experimental comparisons, survival curves, physiological episode outcomes and seed-level historical population activity |
| EXP-007 reactivation analysis (schema version 1) | Matched comparisons, individual experimental runs, survival curves, mortality by physiological state and outcomes of affected dormancy episodes |

In the EXP-004 research checkout, import [the full summary](../../research/EXP-004/data/full/summary.json) for cross-seed comparisons, or a `seed-*.json` file from the same directory for biological time series. The tool validates experimental identities, survival differences and chronological observations. Nested scalar fields are exposed using dot-separated names.

For EXP-005, import [the derived analysis](../../research/EXP-005/data/analysis.json), any individual seed file under `data/full/raw/`, or [the exploratory seed-15 diagnostic](../../research/EXP-005/data/seed-15-diagnostics.json). These are observational datasets, not treatment groups. The import checks the documented schema, spatial counts and measurements, observation order, replay verification metadata and matched-window differences. It does not independently re-run the engine or verify source checksums; use the research archive verification procedure for evidence integrity.

For EXP-006, import [the derived dormancy analysis](../../research/EXP-006/data/analysis.json).

The fourteen available datasets include paired comparisons, individual experimental runs, Kaplan–Meier survival curves, physiological episode outcomes and matched or physiological historical observations for each of the five experimental seeds.

For EXP-007, import [the derived reactivation analysis](../../research/EXP-007/data/analysis.json). The five datasets include paired comparisons, individual runs, survival curves, mortality by physiological state and outcomes of affected dormancy episodes. Individual runs expose `unfedShare`, `meanUnfedEnergySpent`, `totalUnfedEnergySpent` and episode counts. The analysis import does not add historical population snapshots or verify source evidence hashes; use the experiment's dedicated analysis script for evidence verification.

Metadata files, arbitrary JSON structures and standalone diagnostic arrays without the supported replay envelope are not accepted as chart datasets.

## Compose a figure

1. Select the dataset and chart type.
2. Choose the X-axis, numerical outcome(s) and optional grouping variable.
3. Set the title, subtitle, axis labels, theme and dimensions.
4. Add numerical reference lines where supported, and adjust the zero baseline or observation markers as appropriate.
5. Review the figure and its accompanying data table before exporting.

| Chart | Suggested configuration |
| --- | --- |
| Line | Historical observations; `elapsedDays` vs `snapshot.population` or `snapshot.environment.nutrients`; group by `group` |
| Bar | Paired comparisons; `seed` vs `controlDays` and `experimentalDays` |
| Scatter | Individual experimental runs; two numerical variables; optional grouping |
| Step | Historical observations; a numerical X-axis and numerical outcomes |
| Survival (step) | Survival curves; `elapsedDays` vs `survivalPercent`; group by `group` |
| Box-and-whisker | Individual experimental runs; `group` vs `completedDays`; no additional grouping |
| Paired comparison | Select the paired chart type; the tool selects individual runs and matches `seed` across the control and experimental conditions; select one numerical outcome |
| Observational paired comparison | Matched observation windows; `seed` vs `enrichmentDifference`; `window` groups |
| Observational seed changes | Seed-level window changes; `seed` vs `change.enrichmentDifference`; no grouping |
| Spatial time series | Historical spatial observations; `elapsedDays` vs `spatial.harmfulFoodPercent` and `spatial.harmfulCoveragePercent` |
| Foraging and energy | Foraging trace; `day` vs `nearestFoodDistance` and `perception`; or survivor energy; `day` vs `energy` |
| Physiological activity | Physiological activity dataset; `elapsedDays` vs `snapshot.dormancy.activePopulation` and `snapshot.dormancy.dormantPopulation` |
| Reactivation feeding outcomes | Physiological episode outcomes; `seed` vs `fedEpisodes` and `unfedEpisodes` |
| Unfed metabolic expenditure | Physiological episode outcomes; `seed` vs `meanUnfedEnergySpent` |
| EXP-007 observed persistence | Paired comparisons; bar chart, `seed` vs `controlDays` and `experimentalDays`; label as observed persistence |
| EXP-007 unsuccessful reactivation | Paired comparison chart; individual runs matched by seed, outcome `unfedShare` |
| EXP-007 unfed expenditure | Paired comparison chart; outcome `meanUnfedEnergySpent` |
| EXP-007 mortality | Mortality by physiological state and cause; `category` vs `deaths`, group by `group` |
| EXP-007 affected dormancy episodes | Outcomes of affected dormancy episodes; `outcome` vs `episodes` |

Line, step and bar charts reject duplicate X values within a series; box plots aggregate repeated categorical X values, and scatter plots permit repeated numerical X values. Missing numerical observations are represented as gaps or excluded from the relevant calculation, not replaced with zero.

### Statistical conventions

- **Survival:** Kaplan–Meier product-limit estimates are calculated separately for each condition. Extinction events reduce estimated survival; right-censored runs leave the risk set without producing an extinction event. At a shared observation time, events use the risk set before the censored observations are removed. Crosses identify censoring observations, and the survival percentage axis is fixed to 0–100%.
- **Distributions:** Quartiles use linear interpolation over sorted observations, with Tukey fences at 1.5 × the interquartile range. Whiskers terminate at the most extreme observed values within those fences. Outliers are retained; markers may coincide when values are identical. Single-series box plots display sample sizes.
- **Matched comparisons:** A line connects only a numerical control and experimental outcome with the same seed. Signed differences are experimental minus control. Incomplete numerical pairs are retained in the table and CSV but omitted from the plot; duplicate identities are rejected.
- **Observational windows:** The EXP-005 analysis already computes the earlier and later extinction-aligned windows, excluding the terminal observation. Each plotted value is a seed-level window mean; the signed difference is later minus earlier. Non-comparable seeds are excluded from the window dataset but retained in seed-level changes (null outcomes) and terminal observations. Valid-observation counts are exposed alongside means. Spatial enrichment difference is in percentage points, not percent change; ratio values can be undefined when harmful coverage is zero.
- **Exploratory trace:** Each foraging row is a pre-step observation. The separate energy dataset appends the actual final post-step energy at the terminal tick (300 ticks per biological day for EXP-005). No interpolation or synthetic final foraging observation is introduced.
- **Physiological episodes:** Feeding success is calculated using completed reactivation episodes. Censored episodes are reported separately. Episode counts describe repeated biological transitions and must not be interpreted as independent ecosystem replicates.

For EXP-007, distinguish the equally weighted mean of matched seed-level differences from pooled episode statistics. A prevented opportunity is a scheduled sensing event, not an independent organism or ecosystem. Mortality figure values are counts, not exposure-adjusted risks.

Censored observation times are not completed extinction lifetimes. Box plots of completed durations and paired differences, and paired plots of completed durations or extinction ticks, reject relevant censored observations; use survival curves for experimental datasets with censored runs instead. Other generic charts can display observed run durations, but these must not be interpreted as uncensored extinction times. The visualiser provides descriptive figures, not hypothesis tests, confidence intervals or causal attribution.

## Export and preserve evidence

- **PNG:** Exports the rendered figure including its title, labels, annotations and legend where applicable. Figure width and height are logical pixels; density multipliers of 1×, 2× and 3× determine output dimensions (default: 2200 × 1200 pixels).
- **CSV:** Exports the plotted observations, including censoring counts for survival curves. Box plot CSVs retain the underlying individual observations; their calculated quartiles and whiskers are displayed in the figure data table. Paired plots export one row per seed with both outcomes, signed difference and completeness status. Observational paired CSV columns are `earlier` and `later`; experimental columns remain `control` and `experimental`.

Store derived figures separately from original JSON evidence. Record the source file, experiment revision, dataset, chart configuration and any annotations alongside figures used in research reports. Do not overwrite archived evidence or infer more precision from a rendered image than the underlying data supports.

## Verification

Run the regression suite from the repository root:

```powershell
node --test
```

To run only the visualiser tests:

```powershell
node --test tests/ResearchDataParser.test.mjs tests/ResearchChartData.test.mjs tests/ResearchSurvivalData.test.mjs tests/ResearchCensoring.test.mjs tests/ResearchDistribution.test.mjs tests/ResearchPairedData.test.mjs tests/ResearchObservationalData.test.mjs
```

The tests cover data validation, chart preparation, survival estimates, right-censoring, distributions, paired identities, observational schema and window validation, diagnostic timing, CSV content and renderer behaviour. Browser checks remain necessary for Canvas appearance, controls and download behaviour.

See the [research archive](../../README.md) and the [6Q methodology](../../../docs/METHODOLOGY.md) for evidence handling and interpretation.
