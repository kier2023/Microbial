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

In the EXP-004 research checkout, import [the full summary](../../research/EXP-004/data/full/summary.json) for cross-seed comparisons, or a `seed-*.json` file from the same directory for biological time series. The tool validates experimental identities, survival differences and chronological observations. Nested scalar fields are exposed using dot-separated names.

Metadata files, arbitrary JSON structures and standalone diagnostic arrays are not accepted as chart datasets in this version.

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

Line, step and bar charts reject duplicate X values within a series; box plots aggregate repeated categorical X values, and scatter plots permit repeated numerical X values. Missing numerical observations are represented as gaps or excluded from the relevant calculation, not replaced with zero.

### Statistical conventions

- **Survival:** Kaplan–Meier product-limit estimates are calculated separately for each condition. Extinction events reduce estimated survival; right-censored runs leave the risk set without producing an extinction event. At a shared observation time, events use the risk set before the censored observations are removed. Crosses identify censoring observations, and the survival percentage axis is fixed to 0–100%.
- **Distributions:** Quartiles use linear interpolation over sorted observations, with Tukey fences at 1.5 × the interquartile range. Whiskers terminate at the most extreme observed values within those fences. Outliers are retained; markers may coincide when values are identical. Single-series box plots display sample sizes.
- **Matched comparisons:** A line connects only a numerical control and experimental outcome with the same seed. Signed differences are experimental minus control. Incomplete pairs are retained in the table and CSV but omitted from the plot; duplicate identities are rejected.

Censored observation times are not completed extinction lifetimes. Box plots of completed durations and paired differences, and paired plots of completed durations or extinction ticks, reject relevant censored observations; use the survival curves for these comparisons instead. Other generic charts can display observed run durations, but these must not be interpreted as uncensored extinction times. The visualiser provides descriptive figures, not hypothesis tests, confidence intervals or causal attribution.

## Export and preserve evidence

- **PNG:** Exports the rendered figure including its title, labels, annotations and legend where applicable. Figure width and height are logical pixels; density multipliers of 1×, 2× and 3× determine output dimensions (default: 2200 × 1200 pixels).
- **CSV:** Exports the plotted observations, including censoring counts for survival curves. Box plot CSVs retain the underlying individual observations; their calculated quartiles and whiskers are displayed in the figure data table. Paired plots export one row per seed with both outcomes, signed difference and completeness status.

Store derived figures separately from original JSON evidence. Record the source file, experiment revision, dataset, chart configuration and any annotations alongside figures used in research reports. Do not overwrite archived evidence or infer more precision from a rendered image than the underlying data supports.

## Verification

Run the regression suite from the repository root:

```powershell
node --test
```

To run only the visualiser tests:

```powershell
node --test tests/ResearchDataParser.test.mjs tests/ResearchChartData.test.mjs tests/ResearchSurvivalData.test.mjs tests/ResearchCensoring.test.mjs tests/ResearchDistribution.test.mjs tests/ResearchPairedData.test.mjs
```

The tests cover data validation, chart preparation, survival estimates, right-censoring, distributions, paired identities, CSV content and renderer behaviour. Browser checks remain necessary for Canvas appearance, controls and download behaviour.

See the [research archive](../../README.md) and the [6Q methodology](../../../docs/METHODOLOGY.md) for evidence handling and interpretation.
