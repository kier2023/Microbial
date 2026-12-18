function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.append(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function exportPng(canvas, filename) {
    const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => {
            if (result) {
                resolve(result);
            } else {
                reject(new Error("PNG export failed."));
            }
        }, "image/png");
    });

    downloadBlob(blob, filename);
}

function csvValue(value) {
    if (value === null || value === undefined) {
        return "";
    }

    if (typeof value === "number") {
        return String(value);
    }

    let text = String(value);

    if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
    }

    return `"${text.replaceAll('"', '""')}"`;
}

export function createCsvContent(data) {
    if (data.type === "paired") {
        const [firstGroup, secondGroup] = data.categories;
        const rows = [
            ["seed", "field", firstGroup, secondGroup, "difference", "status"],
            ...data.pairs.map(pair => [
                pair.seed,
                data.yFields[0],
                pair[firstGroup],
                pair[secondGroup],
                pair.difference,
                pair.complete ? "complete" : "incomplete"
            ])
        ];

        return rows.map(row => row.map(csvValue).join(",")).join("\r\n");
    }

    const includeCensoring = Boolean(data.censorField);

    const headers = [
        "series",
        "group",
        "field",
        "x",
        "y"
    ];

    if (includeCensoring) {
        headers.push("censored");
    }

    const rows = [headers];

    for (const series of data.series) {
        for (const point of series.points) {
            const row = [
                series.label,
                series.group,
                series.field,
                point.x,
                point.y
            ];

            if (includeCensoring) {
                row.push(point.censored ?? null);
            }

            rows.push(row);
        }
    }

    return rows.map(row => row.map(csvValue).join(",")).join("\r\n");
}

export function exportCsv(data, filename) {
    const content = createCsvContent(data);

    downloadBlob(
        new Blob([content], {
            type: "text/csv;charset=utf-8"
        }),
        filename
    );
}
