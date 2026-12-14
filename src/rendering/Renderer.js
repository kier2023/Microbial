export function drawOrganism(ctx, organism, tick = 0) {
    const genome = organism.genome;

    const size = organism.size;
    const hue = genome.get("hue");
    const eyeCount = genome.get("eyeCount");
    const spikeCount = genome.get("spikeCount");
    const tailLength = genome.get("tailLength") * size;

    const radiusX = size * 1.25;
    const radiusY = size * genome.get("bodyRatio");

    ctx.save();

    ctx.translate(organism.x, organism.y);
    ctx.rotate(organism.direction);

    // Flagellum
    const wave = Math.sin(tick * 0.2 + organism.id) * size;

    ctx.beginPath();
    ctx.moveTo(-radiusX, 0);
    ctx.quadraticCurveTo(
        -radiusX - tailLength * 0.5,
        wave,
        -radiusX - tailLength,
        -wave * 0.5
    );

    ctx.strokeStyle = `hsla(${hue}, 65%, 60%, 0.7)`;
    ctx.lineWidth = size * 0.18;
    ctx.lineCap = "round";
    ctx.stroke();

    // Exterior spikes
    ctx.fillStyle = `hsla(${hue}, 65%, 60%, 0.7)`;

    for (let i = 0; i < spikeCount; i++) {
        const angle = i * Math.PI * 2 / spikeCount;

        ctx.beginPath();
        ctx.moveTo(
            Math.cos(angle - 0.2) * radiusX,
            Math.sin(angle - 0.2) * radiusY
        );
        ctx.lineTo(
            Math.cos(angle) * (radiusX + size * 0.55),
            Math.sin(angle) * (radiusY + size * 0.55)
        );
        ctx.lineTo(
            Math.cos(angle + 0.2) * radiusX,
            Math.sin(angle + 0.2) * radiusY
        );
        ctx.closePath();
        ctx.fill();
    }

    // Translucent cell body
    ctx.beginPath();
    ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);

    ctx.fillStyle = `hsla(${hue}, 65%, 45%, 0.45)`;
    ctx.fill();

    ctx.strokeStyle = organism.colour;
    ctx.lineWidth = Math.max(0.5, size * 0.1);
    ctx.stroke();

    // Nucleus
    ctx.beginPath();
    ctx.ellipse(
        -radiusX * 0.3,
        0,
        radiusX * 0.3,
        radiusY * 0.45,
        0,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = `hsla(${hue}, 75%, 65%, 0.4)`;
    ctx.fill();

    // Eyes
    const eyeRadius = Math.min(size * 0.25, radiusY * 0.65 / eyeCount);
    const spacing = eyeRadius * 2.4;

    for (let i = 0; i < eyeCount; i++) {
        const eyeX = radiusX * 0.4;
        const eyeY = (i - (eyeCount - 1) / 2) * spacing;

        ctx.beginPath();
        ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
        ctx.fillStyle = "#e4f2e9";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(
            eyeX + eyeRadius * 0.3,
            eyeY,
            eyeRadius * 0.5,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#091410";
        ctx.fill();
    }

    ctx.restore();
}

export function drawFood(ctx, food) {
    ctx.beginPath();
    ctx.arc(food.x, food.y, food.radius, 0, Math.PI * 2);

    ctx.fillStyle = "#8caf58";
    ctx.fill();
}

export function drawSelection(ctx, organism) {
    const radius = Math.max(12, organism.size * 2 + 4);
    const colour = organism.alive ? "#80c9a3" : "#cb8076";

    ctx.save();

    ctx.translate(organism.x, organism.y);

    ctx.strokeStyle = colour;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.85;
    ctx.setLineDash([4, 4]);

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);

    if (organism.alive) {
        for (let i = 0; i < 4; i++) {
            const angle = i * Math.PI / 2;

            ctx.beginPath();

            ctx.moveTo(
                Math.cos(angle) * radius,
                Math.sin(angle) * radius
            );

            ctx.lineTo(
                Math.cos(angle) * (radius + 5),
                Math.sin(angle) * (radius + 5)
            );

            ctx.stroke();
        }
    } else {
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.lineTo(4, 4);
        ctx.moveTo(4, -4);
        ctx.lineTo(-4, 4);
        ctx.stroke();
    }

    ctx.fillStyle = colour;
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    ctx.fillText(`#${organism.id}`, 0, radius + 8);

    ctx.restore();
}

export function drawWorld(ctx, world, selectedOrganism = null) {
    ctx.fillStyle = "#08120e";
    ctx.fillRect(0, 0, world.width, world.height);

    for (const food of world.food) {
        drawFood(ctx, food);
    }

    for (const organism of world.organisms) {
        if (organism.alive) {
            drawOrganism(ctx, organism, world.tick);
        }
    }

    if (selectedOrganism) {
        drawSelection(ctx, selectedOrganism);
    }
}