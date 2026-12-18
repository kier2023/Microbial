import { parseResearchData } from "./DataParser.js";
import { createChartData } from "./ChartData.js";
import { renderChart } from "./ChartRenderer.js";
import { exportPng, exportCsv } from "./ImageExporter.js";

const element = id => document.getElementById(id);

let dataset = null;
let currentChart = null;
let renderPending = false;
let importVersion = 0;

function status(id, message, error = false) {
    const target = element(id);

    target.textContent = message;
    target.classList.toggle("error", error);
}

function populateSelect(id, options, selected) {
    const select = element(id);

    select.replaceChildren();

    for (const item of options) {
        const option = document.createElement("option");

        option.value = item.value;
        option.textContent = item.label;

        select.append(option);
    }

    if (options.some(option => option.value === selected)) {
        select.value = selected;
    }
}

function readableField(field) {
    if (field === "elapsedDays" || field === "day") {
        return "Elapsed biological days";
    }

    if (field === "controlDays") {
        return "Control";
    }

    if (field === "experimentalDays") {
        return "Experimental";
    }

    const prefix = field.split(".")[0];
    if (["earlier", "later", "change"].includes(prefix) && field.includes(".")) {
        const remainder = field.slice(prefix.length + 1);
        const label = readableField(remainder);
        return readableField(prefix) + " — " + (prefix === "change" ? label.replace("(%)", "(percentage points)") : label);
    }

    if (field === "window") {
        return "Observation window";
    }

    const name = field.split(".").at(-1);
    const labels = {
        enrichmentDifference: "Spatial enrichment (percentage points)",
        harmfulCoveragePercent: "Harmful environmental coverage (%)",
        harmfulFoodPercent: "Food in harmful cells (%)",
        enrichmentRatio: "Spatial enrichment ratio",
        nearestFoodDistance: "Nearest food distance",
        perception: "Inherited perception range"
    };

    if (labels[name]) {
        return labels[name];
    }

    const text = name.replace(/([a-z])([A-Z])/g, "$1 $2");

    return text.charAt(0).toUpperCase() + text.slice(1);
}

function selectedTable() {
    return dataset?.tables.find(
        table => table.id === element("dataset").value
    );
}

function pairedTable() {
    return dataset?.tables.find(table => table.id === "spatial-windows" || table.id === "runs");
}

function pairedGroup(table) {
    return table.id === "spatial-windows" ? "window" : "group";
}

function selectedYFields() {
    return [
        ...element("y-fields").querySelectorAll("input:checked")
    ].map(input => input.value);
}

function configureXAxis(preferred) {
    const table = selectedTable();

    const type = element("chart-type").value;
    const categorical = ["bar", "box"].includes(type);

    const columns = table.columns.filter(column => {
        if (type === "paired") {
            return column.field === "seed";
        }

        return categorical ? ["number", "string", "boolean"].includes(column.type) : column.type === "number";
    });

    populateSelect(
        "x-field",
        columns.map(column => ({
            value: column.field,
            label: column.field
        })),
        preferred
    );
}

function configureYFields(preferred) {
    const container = element("y-fields");

    container.replaceChildren();

    const paired = element("chart-type").value === "paired";
    container.setAttribute("role", paired ? "radiogroup" : "group");

    const columns = selectedTable().columns.filter(column =>
        column.type === "number" && (!paired || column.field !== "seed")
    );

    const chosenField = paired
        ? preferred.find(field => columns.some(column => column.field === field))
            ?? columns.find(column => column.field === "completedDays")?.field
            ?? columns[0]?.field
        : null;

    for (const column of columns) {
        const label = document.createElement("label");
        label.className = "checkbox";

        const checkbox = document.createElement("input");

        checkbox.type = paired ? "radio" : "checkbox";
        checkbox.value = column.field;
        checkbox.checked = paired ? column.field === chosenField : preferred.includes(column.field);

        if (paired) {
            checkbox.name = "paired-outcome";
        }

        const text = document.createElement("span");
        text.textContent = column.field;

        label.append(checkbox, text);
        container.append(label);
    }
}

function configureChartControls() {
    const type = element("chart-type").value;
    const paired = type === "paired";
    const categorical = ["bar", "box", "paired"].includes(type);

    element("chart-type").querySelector('option[value="paired"]').disabled = !pairedTable();
    element("x-field").disabled = paired;
    element("group-field").disabled = paired;
    element("x-field-label").textContent = paired ? "Pair identifier" : "X-axis variable";
    element("group-field-label").textContent = paired ? (selectedTable().id === "spatial-windows" ? "Paired observation windows" : "Paired conditions") : "Group by";
    element("y-fields-label").textContent = paired ? "Outcome variable" : "Y-axis variables";

    element("markers").disabled = type === "box" || paired;
    element("reference-x").disabled = categorical;
    element("reference-x-label").disabled = categorical;
}

function updateAxisLabels() {
    const xField = element("x-field").value;
    const yFields = selectedYFields();

    element("x-label").value = readableField(xField);

    const durationFields = [
        "controlDays",
        "experimentalDays",
        "completedDays"
    ];

    if (yFields.length > 0 && yFields.every(field => durationFields.includes(field))) {
        element("y-label").value = selectedTable().id === "spatial-terminal"
            ? "Observed duration (biological days)"
            : "Survival duration (biological days)";
    } else if (yFields.length === 1 && yFields[0] === "survivalDifferenceDays") {
        element("y-label").value = "Survival difference (biological days)";
    } else if (yFields.length === 1 && yFields[0] === "snapshot.population") {
        element("y-label").value = "Living organisms";
    } else {
        element("y-label").value = yFields.map(readableField).join(", ");
    }

    if (yFields.length > 0 && yFields.every(field => !field.startsWith("change.") && /(?:harmfulFoodPercent|harmfulCoveragePercent)$/.test(field))) {
        element("y-label").value = "Percentage (%)";
    }

    if (element("chart-type").value === "paired") {
        if (selectedTable().id === "spatial-windows") {
            element("x-label").value = "Observation window";
            element("figure-title").value = yFields[0] === "enrichmentDifference"
                ? "Pre-extinction spatial enrichment"
                : "Matched observation windows — " + (element("y-label").value || "selected observations");
            return;
        }

        element("x-label").value = "Experimental condition";
        element("figure-title").value = yFields[0] === "completedDays"
            ? "Paired ecosystem survival"
            : "Paired comparison of " + (element("y-label").value || "selected observations");

        return;
    }

    if (element("chart-type").value === "box") {
        const label = element("y-label").value;

        if (yFields.length > 0 && yFields.every(field => durationFields.includes(field))) {
            element("figure-title").value = "Ecosystem lifetime distribution";
        } else if (yFields.length === 1 && yFields[0] === "survivalDifferenceDays") {
            element("figure-title").value = "Paired survival difference distribution";
        } else {
            element("figure-title").value = "Distribution of " + (label || "selected observations");
        }

        return;
    }

    if (yFields.length === 1 && yFields[0] === "snapshot.environment.nutrients") {
        element("figure-title").value = "Environmental nutrient depletion";
        element("y-label").value = "Substrate units";
    } else if (yFields.length === 1 && yFields[0] === "snapshot.population") {
        element("figure-title").value = "Population through biological time";
    }

    if (yFields.length === 1 && yFields[0] === "survivalPercent") {
        element("figure-title").value = "Ecosystem survival curves";
        element("y-label").value = "Surviving ecosystems (%)";
    }
}

function configureTable(preferredType = null) {
    const table = selectedTable();

    let xField;
    let yFields;
    let group;

    if (table.id === "spatial-windows") {
        element("chart-type").value = "paired";
        xField = "seed";
        yFields = ["enrichmentDifference"];
        group = "window";
        element("figure-title").value = "Pre-extinction spatial enrichment";
    } else if (table.id === "spatial-comparisons") {
        element("chart-type").value = "bar";
        xField = "seed";
        yFields = ["change.enrichmentDifference"];
        group = "";
        element("figure-title").value = "Change in pre-extinction spatial enrichment";
    } else if (table.id === "spatial-terminal") {
        element("chart-type").value = "bar";
        xField = "seed";
        yFields = ["harmfulCoveragePercent", "harmfulFoodPercent"];
        group = "";
        element("figure-title").value = "Spatial distribution at the terminal observation";
    } else if (table.id === "spatial-observations") {
        element("chart-type").value = "line";
        xField = "elapsedDays";
        yFields = ["spatial.harmfulCoveragePercent", "spatial.harmfulFoodPercent"];
        group = "";
        element("figure-title").value = "Food and environmental toxicity through biological time";
    } else if (table.id === "spatial-foraging") {
        element("chart-type").value = "line";
        xField = "day";
        yFields = ["nearestFoodDistance", "perception"];
        group = "";
        element("figure-title").value = "Survivor food distance and perception";
    } else if (table.id === "spatial-energy") {
        element("chart-type").value = "line";
        xField = "day";
        yFields = ["energy"];
        group = "";
        element("figure-title").value = "Survivor energy through biological time";
    } else if (table.id === "survival") {
        element("chart-type").value = "step";
        xField = "elapsedDays";
        yFields = ["survivalPercent"];
        group = "group";
        element("figure-title").value = "Ecosystem survival curves";
    } else if (table.id === "observations") {
        element("chart-type").value = "line";
        xField = "elapsedDays";
        yFields = ["snapshot.population"];
        group = "group";
        element("figure-title").value = "Population through biological time";
    } else if (table.id === "comparisons") {
        element("chart-type").value = "bar";
        xField = "seed";
        yFields = ["controlDays", "experimentalDays"];
        group = "";
        element("figure-title").value = "Paired ecosystem survival";
    } else {
        element("chart-type").value = preferredType === "paired" ? "paired" : "bar";
        xField = "seed";
        yFields = ["completedDays"];
        group = "group";
        element("figure-title").value = "Experimental ecosystem longevity";
    }

    configureXAxis(xField);
    const numericalFields = table.columns.filter(column => column.type === "number");
    const availableDefaults = yFields.filter(field => numericalFields.some(column => column.field === field));
    configureYFields(availableDefaults.length ? availableDefaults : numericalFields
        .filter(column => column.field !== xField)
        .slice(0, 1)
        .map(column => column.field));

    populateSelect(
        "group-field",
        [
            { value: "", label: "None" },
            ...table.columns
                .filter(column =>
                    ["number", "string", "boolean"].includes(column.type)
                )
                .map(column => ({
                    value: column.field,
                    label: column.field
                }))
        ],
        group
    );

    element("figure-subtitle").value = dataset.label;

    configureChartControls();
    updateAxisLabels();
    requestRender();
}

async function loadFile(file) {
    if (!file) {
        return;
    }

    const version = ++importVersion;

    if (file.size > 30 * 1024 * 1024) {
        status(
            "import-status",
            "The selected JSON file exceeds 30 MB.",
            true
        );

        return;
    }

    try {
        const input = await file.text();

        if (version !== importVersion) {
            return;
        }

        dataset = parseResearchData(input);

        populateSelect(
            "dataset",
            dataset.tables.map(table => ({
                value: table.id,
                label: table.label
            })),
            dataset.type === "paired-seed" ? "observations" : dataset.tables[0].id
        );

        element("controls").disabled = false;
        element("empty-state").hidden = true;

        status("import-status", `Loaded ${file.name}`);

        configureTable();
    } catch (error) {
        status("import-status", error.message, true);
    }
}

function getReferences() {
    const references = [];

    for (const axis of ["x", "y"]) {
        const value = element(`reference-${axis}`).value;

        if (value !== "") {
            references.push({
                axis,
                value: Number(value),
                label: element(`reference-${axis}-label`).value
            });
        }
    }

    return references;
}

function getSeriesLabels(data) {
    return data.series.map(series => {
        const field = readableField(series.field);

        if (data.groupField) {
            const group = series.group === null ? "Missing group" : readableField(String(series.group));
            return data.yFields.length === 1 ? group : `${group} — ${field}`;
        }

        return field;
    });
}

function renderDataTable(data, labels) {
    const head = element("data-head");
    const body = element("data-rows");
    const boxPlot = data.type === "box";
    const pairedPlot = data.type === "paired";

    head.replaceChildren();
    body.replaceChildren();

    const columns = pairedPlot
        ? ["Seed", ...data.categories.map(readableField), "Difference", "Status"]
        : boxPlot
            ? ["Series", "X", "n", "Q1", "Median", "Q3", "Lower whisker", "Upper whisker", "Outliers"]
            : ["Series", "X", "Y"];

    for (const label of columns) {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = label;
        head.append(cell);
    }

    if (pairedPlot) {
        for (const pair of data.pairs.slice(0, 100)) {
            const row = document.createElement("tr");

            for (const value of [
                pair.seed,
                ...data.categories.map(group => pair[group] ?? "—"),
                pair.difference ?? "—",
                pair.complete ? "Complete" : "Incomplete"
            ]) {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.append(cell);
            }

            body.append(row);
        }

        status("table-status", `Showing ${Math.min(100, data.pairs.length)} of ${data.pairs.length} pairs. `
            + `${data.completePairCount} plotted; ${data.incompletePairCount} incomplete. CSV includes all pairs.`);

        element("table-panel").hidden = false;
        return;
    }

    let total = 0;
    let shown = 0;

    data.series.forEach((series, index) => {
        const observations = boxPlot ? series.boxes : series.points;

        for (const observation of observations) {
            total++;

            if (shown >= 100) {
                continue;
            }

            const values = boxPlot ? [
                labels[index],
                observation.x,
                observation.count,
                observation.q1,
                observation.median,
                observation.q3,
                observation.lowerWhisker,
                observation.upperWhisker,
                observation.outliers.length
            ] : [
                labels[index],
                observation.x,
                observation.y ?? "—"
            ];

            const row = document.createElement("tr");

            for (const value of values) {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.append(cell);
            }

            body.append(row);
            shown++;
        }
    });

    const message = boxPlot
        ? `Showing ${shown} of ${total} distributions. CSV includes all underlying observations.`
        : `Showing ${shown} of ${total} observations. CSV includes all observations.`;

    status("table-status", message);

    element("table-panel").hidden = false;
}

function exportFilename(extension) {
    const title = element("figure-title").value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

    return `${title || "microbial-research-figure"}.${extension}`;
}

function drawFigure() {
    renderPending = false;

    if (!dataset) {
        return;
    }

    try {
        const table = selectedTable();

        const type = element("chart-type").value;
        const xField = element("x-field").value;
        const yFields = selectedYFields();
        const groupField = element("group-field").value || null;

        const isSurvivalFigure =
            table.id === "survival"
            && type === "step"
            && xField === "elapsedDays"
            && groupField === "group"
            && yFields.length === 1
            && yFields[0] === "survivalPercent";

        const specification = {
            type,
            xField,
            yFields,
            groupField,
            censorField: isSurvivalFigure ? "censored" : null
        };

        const data = createChartData(
            table,
            specification
        );

        const labels = getSeriesLabels(data);

        const width = element("figure-width").valueAsNumber;
        const height = element("figure-height").valueAsNumber;

        if (!Number.isInteger(width) || !Number.isInteger(height) || width < 640 || width > 1600 || height < 360 || height > 1000) {
            throw new Error("Invalid figure dimensions.");
        }

        renderChart(element("chart"), data, {
            title: element("figure-title").value,
            subtitle: element("figure-subtitle").value,
            xLabel: element("x-label").value,
            yLabel: element("y-label").value,
            theme: element("theme").value,
            zeroBaseline: element("zero-baseline").checked,
            yRange: isSurvivalFigure ? { min: 0, max: 100 } : null,
            markers: isSurvivalFigure ? false : element("markers").checked ? "auto" : false,
            references: getReferences(),
            width,
            height,
            resolution: Number(element("resolution").value),
            seriesLabels: labels
        });

        currentChart = data;

        element("figure-container").hidden = false;
        element("export-png").disabled = false;
        element("export-csv").disabled = false;

        const canvas = element("chart");

        status(
            "chart-status",
            `${canvas.width} × ${canvas.height} pixels · `
            + `${data.series.length} series · `
            + `${data.missing.y} missing Y-axis values · `
            + `${data.missing.x} excluded X-axis values`
        );

        renderDataTable(data, labels);

    } catch (error) {
        currentChart = null;

        element("figure-container").hidden = true;
        element("table-panel").hidden = true;
        element("export-png").disabled = true;
        element("export-csv").disabled = true;

        status("chart-status", error.message, true);
    }
}

function requestRender() {
    currentChart = null;

    element("export-png").disabled = true;
    element("export-csv").disabled = true;

    if (!renderPending) {
        renderPending = true;

        requestAnimationFrame(drawFigure);
    }
}

element("file-input").addEventListener("change", event => {
    loadFile(event.target.files[0]);
});

const dropZone = element("drop-zone");

dropZone.addEventListener("dragover", event => {
    event.preventDefault();
    dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", event => {
    event.preventDefault();
    dropZone.classList.remove("dragging");

    loadFile(event.dataTransfer.files[0]);
});

element("dataset").addEventListener("change", () => configureTable());

element("chart-type").addEventListener("change", () => {
    const type = element("chart-type").value;
    const table = selectedTable();
    const paired = type === "paired";

    // Paired plots match experimental runs or observation windows by seed.
    const target = pairedTable();
    if (paired && !target) {
        configureTable();
        return;
    }
    if (paired && table.id !== target.id) {
        element("dataset").value = target.id;
        configureTable("paired");
        return;
    }

    const groupByCategory = type === "box" && ["runs", "spatial-windows"].includes(table.id);
    const previousYFields = selectedYFields();

    configureXAxis(paired ? "seed" : groupByCategory ? pairedGroup(table) : element("x-field").value);

    if (paired) {
        element("group-field").value = pairedGroup(table);
    } else if (groupByCategory) {
        element("group-field").value = "";
    }

    configureYFields(previousYFields);
    configureChartControls();
    updateAxisLabels();
    requestRender();
});

element("x-field").addEventListener("change", updateAxisLabels);
element("y-fields").addEventListener("change", updateAxisLabels);

element("controls").addEventListener("input", requestRender);
element("controls").addEventListener("change", requestRender);

element("export-png").addEventListener("click", async () => {
    try {
        await exportPng(
            element("chart"),
            exportFilename("png")
        );
    } catch (error) {
        status("chart-status", error.message, true);
    }
});

element("export-csv").addEventListener("click", () => {
    if (currentChart) {
        exportCsv(
            currentChart,
            exportFilename("csv")
        );
    }
});
