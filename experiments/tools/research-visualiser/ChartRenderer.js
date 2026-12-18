const THEMES = {
    light: {
        background: "#f5f7f6",
        foreground: "#233e34",
        secondary: "#61746b",
        grid: "#dce4df",
        axis: "#8c9d94",
        reference: "#a85c65",
        palette: [
            "#287b63",
            "#397ba8",
            "#b27e30",
            "#8b69a8",
            "#c96b63",
            "#528a94"
        ]
    },
    dark: {
        background: "#152923",
        foreground: "#e1ebe5",
        secondary: "#a5b8ae",
        grid: "#30463d",
        axis: "#62786d",
        reference: "#da9299",
        palette: [
            "#80c9a3",
            "#79b4da",
            "#d5b477",
            "#bda1dc",
            "#e69b92",
            "#8cc8cf"
        ]
    }
};

const LINE_STYLES = [
    [],
    [8, 4],
    [3, 3],
    [10, 4, 2, 4]
];

export function niceDomain(minimum, maximum, includeZero = false) {
    let min = minimum;
    let max = maximum;

    if (includeZero) {
        min = Math.min(0, min);
        max = Math.max(0, max);
    }

    if (min === max) {
        const padding = Math.max(Math.abs(min) * 0.1, 1);

        min -= padding;
        max += padding;
    }

    const roughStep = (max - min) / 5;
    const magnitude = Math.pow(
        10,
        Math.floor(Math.log10(roughStep))
    );

    const fraction = roughStep / magnitude;

    const factor = [1, 2, 2.5, 5, 10].find(
        value => value >= fraction
    ) ?? 10;

    const step = factor * magnitude;

    const lower = Math.floor(min / step) * step;
    const upper = Math.ceil(max / step) * step;

    const count = Math.round(
        (upper - lower) / step
    );

    const ticks = Array.from(
        { length: count + 1 },
        (_, index) => Number(
            (lower + index * step).toPrecision(12)
        )
    );

    return {
        min: lower,
        max: upper,
        ticks
    };
}

function formatNumber(value) {
    if (value !== 0 && Math.abs(value) < 0.001) {
        return value.toExponential(1);
    }

    return new Intl.NumberFormat("en-GB", {
        maximumFractionDigits: 6
    }).format(value);
}

function wrapText(context, text, maximumWidth) {
    const words = String(text).split(/\s+/);

    const lines = [];
    let current = "";

    for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;

        if (current && context.measureText(candidate).width > maximumWidth) {
            lines.push(current);
            current = word;
        } else {
            current = candidate;
        }
    }

    if (current) {
        lines.push(current);
    }

    return lines;
}

function drawLine(context, x1, y1, x2, y2) {
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
}

function drawPoint(context, x, y, radius) {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
}

export function renderChart(canvas, data, options = {}) {
    const {
        width = 1100,
        height = 600,
        resolution = 2,
        theme = "light",
        title = "Research figure",
        subtitle = "",
        xLabel = data.xField,
        yLabel = data.yFields.join(", "),
        zeroBaseline = true,
        yRange = null,
        markers = "auto",
        references = [],
        seriesLabels = []
    } = options;

    const colours = THEMES[theme] ?? THEMES.light;
    const categorical = ["bar", "box", "paired"].includes(data.type);

    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);

    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error("Canvas rendering is unavailable.");
    }

    context.setTransform(
        resolution, 0, 0, resolution, 0, 0
    );

    context.fillStyle = colours.background;
    context.fillRect(0, 0, width, height);

    // Figure heading.

    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillStyle = colours.foreground;
    context.font = "700 24px Arial, sans-serif";

    let headingY = 24;

    for (const line of wrapText(
        context,
        title,
        width - 64
    )) {
        context.fillText(line, 32, headingY, width - 64);
        headingY += 30;
    }

    if (subtitle) {
        context.font = "13px Arial, sans-serif";
        context.fillStyle = colours.secondary;

        for (const line of wrapText(
            context,
            subtitle,
            width - 64
        )) {
            context.fillText(line, 32, headingY, width - 64);
            headingY += 19;
        }
    }

    // Prepare numerical axes.

    const hasCensoring = data.type === "step" && data.series.some(series => series.points.some(point => point.censored > 0));

    if (hasCensoring) {
        context.textAlign = "left";
        context.textBaseline = "top";
        context.font = "12px Arial, sans-serif";
        context.fillStyle = colours.secondary;

        for (const line of wrapText(
            context,
            "+ indicates one or more right-censored observations",
            width - 64
        )) {
            context.fillText(line, 32, headingY, width - 64);
            headingY += 19;
        }
    }

    if (data.type === "box") {
        context.font = "12px Arial, sans-serif";
        context.fillStyle = colours.secondary;

        for (const line of wrapText(
            context,
            "Box: Q1–Q3; line: median; whiskers: observed values within 1.5 × IQR fences; circles: outliers.",
            width - 64
        )) {
            context.fillText(line, 32, headingY, width - 64);
            headingY += 19;
        }
    }

    if (data.type === "paired") {
        context.font = "12px Arial, sans-serif";
        context.fillStyle = colours.secondary;

        const matched = `${data.completePairCount} matched seed ${data.completePairCount === 1 ? "pair" : "pairs"}`;
        const omitted = data.incompletePairCount
            ? ` ${data.incompletePairCount} incomplete ${data.incompletePairCount === 1 ? "pair" : "pairs"} excluded.`
            : "";
        const description = `${matched}; one line per seed; difference = ${data.categories[1]} − ${data.categories[0]}.${omitted}`;

        for (const line of wrapText(context, description, width - 64)) {
            context.fillText(line, 32, headingY, width - 64);
            headingY += 19;
        }
    }

    const yScale = niceDomain(
        yRange?.min ?? data.yDomain.min,
        yRange?.max ?? data.yDomain.max,
        data.type === "bar" || zeroBaseline
    );

    const xScale = categorical ? null : niceDomain(
        data.xDomain.min,
        data.xDomain.max
    );

    context.font = "12px Arial, sans-serif";

    const widestTick = Math.max(
        ...yScale.ticks.map(tick =>
            context.measureText(formatNumber(tick)).width
        )
    );

    // Prepare the legend.

    const legend = [];
    const singleBoxSeries = data.type === "box" && data.series.length === 1;
    let legendX = 32;
    let legendRow = 0;

    data.series.forEach((series, index) => {
        if (singleBoxSeries || data.type === "paired") {
            return;
        }

        const label = seriesLabels[index] ?? series.label;

        const itemWidth = Math.min(
            width - 64,
            context.measureText(label).width + 58
        );

        if (legendX + itemWidth > width - 32 && legendX > 32) {
            legendRow++;
            legendX = 32;
        }

        legend.push({
            label,
            colour: colours.palette[
                index % colours.palette.length
            ],
            style: LINE_STYLES[
                index % LINE_STYLES.length
            ],
            x: legendX,
            row: legendRow
        });

        legendX += itemWidth;
    });

    const legendHeight = legend.length ? (legendRow + 1) * 23 : 0;

    const plot = {
        left: Math.max(80, widestTick + 48),
        right: width - 35,
        top: headingY + 24,
        bottom: height - legendHeight - 80
    };

    plot.width = plot.right - plot.left;
    plot.height = plot.bottom - plot.top;

    if (plot.width < 150 || plot.height < 120) {
        throw new Error(
            "The figure is too small for its content."
        );
    }

    const mapY = value => plot.bottom - (
        (value - yScale.min)
        / (yScale.max - yScale.min)
    ) * plot.height;

    const bandWidth = categorical ? plot.width / data.categories.length : null;

    const categoryPositions = new Map(
        data.categories.map((category, index) => [
            category,
            plot.left + bandWidth * (index + 0.5)
        ])
    );

    const mapX = categorical ? value => categoryPositions.get(value) : value => plot.left + (
        (value - xScale.min) / (xScale.max - xScale.min)
    ) * plot.width;

    // Draw horizontal gridlines and Y-axis labels.

    context.font = "12px Arial, sans-serif";
    context.lineWidth = 1;
    context.textBaseline = "middle";
    context.textAlign = "right";

    for (const tick of yScale.ticks) {
        const y = mapY(tick);

        context.strokeStyle = colours.grid;

        drawLine(
            context,
            plot.left, y,
            plot.right, y
        );

        context.fillStyle = colours.foreground;

        context.fillText(
            formatNumber(tick),
            plot.left - 10,
            y
        );
    }

    // Draw X-axis labels and vertical gridlines.

    context.textAlign = "center";
    context.textBaseline = "top";

    const xTicks = categorical ? data.categories : xScale.ticks;

    const boxCounts = singleBoxSeries
        ? new Map(data.series[0].boxes.map(box => [box.x, box.count]))
        : null;

    const labelInterval = Math.max(
        1,
        Math.ceil(xTicks.length / 20)
    );

    xTicks.forEach((tick, index) => {
        if (index % labelInterval !== 0) {
            return;
        }

        const x = mapX(tick);

        context.strokeStyle = colours.grid;

        drawLine(
            context,
            x, plot.top,
            x, plot.bottom
        );

        context.fillStyle = colours.foreground;

        const tickLabel = typeof tick === "number" ? formatNumber(tick) : String(tick);
        const label = boxCounts ? `${tickLabel} (n=${boxCounts.get(tick) ?? 0})`
            : data.type === "paired" ? tickLabel.charAt(0).toUpperCase() + tickLabel.slice(1)
            : tickLabel;

        context.fillText(
            label,
            x,
            plot.bottom + 10,
            categorical ? Math.max(1, bandWidth - 4) : 75
        );
    });

    // Draw axis boundaries.

    context.strokeStyle = colours.axis;

    drawLine(
        context,
        plot.left, plot.top,
        plot.left, plot.bottom
    );

    drawLine(
        context,
        plot.left, plot.bottom,
        plot.right, plot.bottom
    );

    // Restrict data rendering to the plotting area.

    context.save();

    context.beginPath();
    context.rect(
        plot.left,
        plot.top,
        plot.width,
        plot.height
    );

    context.clip();

    // Optional scientific reference lines.

    for (const reference of references) {
        if (!Number.isFinite(reference.value)) {
            continue;
        }

        context.strokeStyle = colours.reference;
        context.lineWidth = 1.5;
        context.setLineDash([6, 5]);

        if (reference.axis === "y") {
            const y = mapY(reference.value);

            drawLine(
                context,
                plot.left, y,
                plot.right, y
            );
        }

        if (reference.axis === "x" && !categorical) {
            const x = mapX(reference.value);

            drawLine(
                context,
                x, plot.top,
                x, plot.bottom
            );
        }
    }

    context.setLineDash([]);

    // Draw the scientific series.

    data.series.forEach((series, index) => {
        const colour = colours.palette[index % colours.palette.length];

        context.strokeStyle = colour;
        context.fillStyle = colour;
        context.lineWidth = 2.4;

        if (data.type === "line" || data.type === "step") {
            context.setLineDash(
                LINE_STYLES[index % LINE_STYLES.length]
            );

            context.beginPath();

            let previousPoint = null;

            for (const point of series.points) {
                if (point.y === null) {
                    previousPoint = null;
                    continue;
                }

                const x = mapX(point.x);
                const y = mapY(point.y);

                if (!previousPoint) {
                    context.moveTo(x, y);
                } else if (data.type === "step") {
                    context.lineTo(x, mapY(previousPoint.y));
                    context.lineTo(x, y);
                } else {
                    context.lineTo(x, y);
                }

                previousPoint = point;
            }

            context.stroke();
            context.setLineDash([]);

            series.points.forEach((point, pointIndex) => {
                if (point.y === null) {
                    return;
                }

                const isolated = series.points[pointIndex - 1]?.y == null && series.points[pointIndex + 1]?.y == null;

                if (markers === true || (markers === "auto" && series.points.length <= 80) || isolated) {
                    drawPoint(
                        context,
                        mapX(point.x),
                        mapY(point.y),
                        2.8
                    );
                }
            });
        }

        if (data.type === "scatter") {
            for (const point of series.points) {
                if (point.y === null) {
                    continue;
                }

                drawPoint(
                    context,
                    mapX(point.x),
                    mapY(point.y),
                    3.8
                );
            }
        }

        if (data.type === "bar") {
            const groupWidth = bandWidth * 0.74;

            const barWidth = groupWidth / data.series.length;

            const baseline = mapY(0);

            for (const point of series.points) {
                if (point.y === null) {
                    continue;
                }

                const x = mapX(point.x) - groupWidth / 2 + index * barWidth;

                const y = mapY(point.y);

                context.fillRect(
                    x + 1,
                    Math.min(y, baseline),
                    Math.max(0, barWidth - 2),
                    Math.abs(baseline - y)
                );
            }
        }
    });

    context.restore();

    // Matched endpoints are connected only within each complete seed pair.
    // Draw after clipping is restored to retain full markers at axis boundaries.
    if (data.type === "paired") {
        const [firstGroup, secondGroup] = data.categories;
        const firstX = mapX(firstGroup);
        const secondX = mapX(secondGroup);
        const completePairs = data.pairs.filter(pair => pair.complete);

        context.save();
        context.setLineDash([]);
        context.strokeStyle = colours.secondary;
        context.lineWidth = 1.4;
        context.globalAlpha = 0.6;

        for (const pair of completePairs) {
            drawLine(context, firstX, mapY(pair[firstGroup]), secondX, mapY(pair[secondGroup]));
        }

        context.globalAlpha = 1;

        // Endpoints are always visible, including when observations coincide.
        for (const [index, group] of data.categories.entries()) {
            context.fillStyle = colours.palette[index];

            for (const pair of completePairs) {
                drawPoint(context, mapX(group), mapY(pair[group]), 3.4);
            }
        }

        context.restore();
    }

    // Draw box plots outside the clipping region so extreme outliers stay visible.
    if (data.type === "box") {
        const slotWidth = bandWidth * 0.78 / data.series.length;
        const boxWidth = Math.min(72, slotWidth * 0.76);

        if (boxWidth < 4) {
            throw new Error("Too many categories or series for a readable box plot. Select fewer variables or increase the figure width.");
        }

        context.save();
        context.setLineDash([]);

        const categoryIndices = new Map(data.categories.map((category, index) => [category, index]));

        data.series.forEach((series, index) => {
            context.lineWidth = 2;

            for (const box of series.boxes) {
                const colourIndex = singleBoxSeries ? categoryIndices.get(box.x) : index;
                const colour = colours.palette[colourIndex % colours.palette.length];
                context.strokeStyle = colour;
                context.fillStyle = colour;

                const x = mapX(box.x) + (index - (data.series.length - 1) / 2) * slotWidth;
                const top = mapY(box.q3);
                const bottom = mapY(box.q1);
                const left = x - boxWidth / 2;
                const right = x + boxWidth / 2;
                const cap = boxWidth * 0.3;

                drawLine(context, x, mapY(box.upperWhisker), x, top);
                drawLine(context, x, bottom, x, mapY(box.lowerWhisker));
                drawLine(context, x - cap, mapY(box.upperWhisker), x + cap, mapY(box.upperWhisker));
                drawLine(context, x - cap, mapY(box.lowerWhisker), x + cap, mapY(box.lowerWhisker));

                if (bottom > top) {
                    context.globalAlpha = 0.17;
                    context.fillRect(left, top, boxWidth, bottom - top);
                    context.globalAlpha = 1;
                    context.strokeRect(left, top, boxWidth, bottom - top);
                }

                context.lineWidth = 2.8;
                drawLine(context, left, mapY(box.median), right, mapY(box.median));
                context.lineWidth = 2;

                // Coincident outliers may share a marker; the table retains their count.
                for (const value of new Set(box.outliers)) {
                    context.beginPath();
                    context.arc(x, mapY(value), 3.2, 0, Math.PI * 2);
                    context.stroke();
                }
            }
        });

        context.restore();
    }

    // Draw right-censoring markers.

    if (hasCensoring) {
        context.save();
        context.lineWidth = 2;
        context.setLineDash([]);

        data.series.forEach((series, index) => {
            context.strokeStyle = colours.palette[index % colours.palette.length];

            for (const point of series.points) {
                if (!point.censored || point.y === null) {
                    continue;
                }

                const x = mapX(point.x);
                const y = mapY(point.y);

                if (x < plot.left || x > plot.right || y < plot.top || y > plot.bottom) {
                    continue;
                }

                drawLine(context, x - 5, y, x + 5, y);
                drawLine(context, x, y - 5, x, y + 5);
            }
        });

        context.restore();
    }

    // Reference annotations.

    context.font = "12px Arial, sans-serif";
    context.fillStyle = colours.reference;
    context.textBaseline = "top";

    for (const reference of references) {
        if (!reference.label || !Number.isFinite(reference.value)) {
            continue;
        }

        if (reference.axis === "y") {
            const y = mapY(reference.value);

            if (y >= plot.top && y <= plot.bottom) {
                context.textAlign = "right";

                context.fillText(
                    reference.label,
                    plot.right - 6,
                    Math.max(plot.top + 2, y - 18),
                    plot.width - 12
                );
            }
        }

        if (reference.axis === "x" && !categorical) {
            const x = mapX(reference.value);

            if (x >= plot.left && x <= plot.right) {
                context.textAlign = "left";

                context.fillText(
                    reference.label,
                    Math.min(x + 6, plot.right - 100),
                    plot.top + 6,
                    Math.min(200, plot.width / 2)
                );
            }
        }
    }

    // Axis titles.

    context.fillStyle = colours.foreground;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "13px Arial, sans-serif";

    context.fillText(
        xLabel,
        (plot.left + plot.right) / 2,
        plot.bottom + 42,
        plot.width
    );

    context.save();

    context.translate(
        20,
        (plot.top + plot.bottom) / 2
    );

    context.rotate(-Math.PI / 2);

    context.fillText(
        yLabel,
        0,
        0,
        plot.height
    );

    context.restore();

    // Series legend.

    context.textAlign = "left";
    context.textBaseline = "middle";
    context.font = "12px Arial, sans-serif";

    for (const item of legend) {
        const y = plot.bottom + 68 + item.row * 23;

        context.strokeStyle = item.colour;
        context.fillStyle = item.colour;
        context.lineWidth = 2.5;

        if (data.type === "bar") {
            context.fillRect(
                item.x,
                y - 5,
                24,
                10
            );
        } else if (data.type === "box") {
            context.strokeRect(item.x + 2, y - 6, 20, 12);
            drawLine(context, item.x + 2, y, item.x + 22, y);
        } else {
            context.setLineDash(item.style);

            drawLine(
                context,
                item.x, y,
                item.x + 24, y
            );

            context.setLineDash([]);

            drawPoint(
                context,
                item.x + 12,
                y,
                2.8
            );
        }

        context.fillStyle = colours.foreground;

        context.fillText(
            item.label,
            item.x + 33,
            y,
            width - item.x - 65
        );
    }

    return canvas;
}
