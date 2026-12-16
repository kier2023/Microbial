function isValidPoint(point) {
    return Number.isFinite(point.x) && Number.isFinite(point.y);
}

function niceStep(maximum, target = 4, minimum = 1) {
    const roughStep = Math.max(minimum, maximum / target);

    if (roughStep === 0) {
        return 1;
    }
    const magnitude = 10 ** Math.floor(Math.log10(roughStep));
    const fraction = roughStep / magnitude;

    const multiplier = [1, 2, 5, 10].find(
        value => value >= fraction
    ) ?? 10;

    return multiplier * magnitude;
}

function formatNumber(value) {
    if (value !== 0 && Math.abs(value) < 0.00001) {
        return value.toExponential(2);
    }

    return Number(value.toPrecision(6)).toLocaleString("en-GB", {
        maximumFractionDigits: 6
    });
}

function prepareCanvas(canvas) {
    const bounds = canvas.getBoundingClientRect();
    const width = bounds.width;
    const height = bounds.height;
    const ratio = window.devicePixelRatio || 1;

    if (width <= 0 || height <= 0) {
        return null;
    }

    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);

    if (canvas.width !== pixelWidth) {
        canvas.width = pixelWidth;
    }

    if (canvas.height !== pixelHeight) {
        canvas.height = pixelHeight;
    }

    const ctx = canvas.getContext("2d");

    ctx.setTransform(
        pixelWidth / width,
        0,
        0,
        pixelHeight / height,
        0,
        0
    );

    ctx.clearRect(0, 0, width, height);

    return { ctx, width, height };
}

export function drawLineChart(canvas, {
    series = [],
    yMin = 0,
    yMax = null,
    xLabel = "Elapsed days"
} = {}) {
    const surface = prepareCanvas(canvas);

    if (!surface) {
        return;
    }

    const { ctx, width, height } = surface;
    const styles = getComputedStyle(canvas);

    const muted = styles.getPropertyValue("--muted").trim();
    const border = styles.getPropertyValue("--border").trim();
    const accent = styles.getPropertyValue("--accent").trim();

    ctx.font = '13px "Segoe UI", sans-serif';

    let maximumX = 0;
    let maximumY = yMin;
    let hasData = false;

    for (const dataset of series) {
        for (const point of dataset.points) {
            if (Number.isFinite(point.x)) {
                maximumX = Math.max(maximumX, point.x);
            }

            if (isValidPoint(point)) {
                maximumY = Math.max(maximumY, point.y);
                hasData = true;
            }
        }
    }

    if (!hasData) {
        ctx.font = '14px "Segoe UI", sans-serif';
        ctx.fillStyle = muted;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            "No observations recorded",
            width / 2,
            height / 2
        );

        return;
    }

    const xStep = niceStep(maximumX, width < 350 ? 3 : 5);
    const xMax = Math.max(xStep, Math.ceil(maximumX / xStep) * xStep);

    const automaticYStep = niceStep(maximumY - yMin, 4, 0);

    const upperY = yMax ?? (
        yMin + Math.max(
            automaticYStep,
            Math.ceil((maximumY - yMin) / automaticYStep) * automaticYStep
        )
    );

    if (upperY <= yMin) {
        return;
    }

    const yIntervals = yMax === null ? Math.round((upperY - yMin) / automaticYStep) : 4;

    const yTicks = Array.from(
        { length: yIntervals + 1 },
        (_, index) => yMin + (upperY - yMin) * index / yIntervals
    );

    const labelWidth = Math.max(
        ...yTicks.map(value => ctx.measureText(formatNumber(value)).width)
    );

    let legendX = 8;
    let legendY = 10;

    if (series.length > 1) {
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        for (const dataset of series) {
            const itemWidth = ctx.measureText(dataset.label).width + 34;

            if (legendX + itemWidth > width - 8 && legendX > 8) {
                legendX = 8;
                legendY += 20;
            }

            ctx.fillStyle = dataset.colour ?? accent;
            ctx.fillRect(legendX, legendY - 2, 14, 4);

            ctx.fillStyle = muted;
            ctx.fillText(dataset.label, legendX + 20, legendY);

            legendX += itemWidth;
        }
    }

    const left = Math.max(38, labelWidth + 14);
    const right = width - 16;
    const top = series.length > 1 ? legendY + 22 : 12;
    const bottom = height - 48;

    if (right <= left || bottom <= top) {
        return;
    }

    const plotWidth = right - left;
    const plotHeight = bottom - top;

    const projectX = value => left + value / xMax * plotWidth;

    const projectY = value => bottom - (value - yMin) / (upperY - yMin) * plotHeight;

    ctx.lineWidth = 1;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";

    for (const value of yTicks) {
        const y = projectY(value);

        ctx.strokeStyle = border;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();

        ctx.fillStyle = muted;
        ctx.fillText(formatNumber(value), left - 8, y);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const xIntervals = Math.round(xMax / xStep);

    for (let index = 0; index <= xIntervals; index++) {
        const value = index * xStep;
        const x = projectX(value);

        ctx.strokeStyle = border;
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();

        ctx.fillStyle = muted;
        ctx.fillText(formatNumber(value), x, bottom + 8);
    }

    ctx.font = '14px "Segoe UI", sans-serif';
    ctx.fillText(
        xLabel,
        left + plotWidth / 2,
        height - 14
    );

    ctx.save();

    ctx.beginPath();
    ctx.rect(left - 3, top - 3, plotWidth + 6, plotHeight + 6);
    ctx.clip();

    for (const dataset of series) {
        ctx.strokeStyle = dataset.colour ?? accent;
        ctx.fillStyle = dataset.colour ?? accent;
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        ctx.beginPath();

        let connected = false;

        for (const point of dataset.points) {
            if (!isValidPoint(point)) {
                connected = false;
                continue;
            }

            const x = projectX(point.x);
            const y = projectY(point.y);

            if (connected) {
                ctx.lineTo(x, y);
            } else {
                ctx.moveTo(x, y);
            }

            connected = true;
        }

        ctx.stroke();

        for (let index = 0; index < dataset.points.length; index++) {
            const point = dataset.points[index];

            if (!isValidPoint(point)) {
                continue;
            }

            const previous = dataset.points[index - 1];
            const next = dataset.points[index + 1];

            const isolated = (!previous || !isValidPoint(previous)) && (!next || !isValidPoint(next));

            if (dataset.points.length <= 40 || isolated) {
                ctx.beginPath();
                ctx.arc(
                    projectX(point.x),
                    projectY(point.y),
                    3,
                    0,
                    Math.PI * 2
                );
                ctx.fill();
            }
        }
    }

    ctx.restore();
}
