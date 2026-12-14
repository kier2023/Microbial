export const simulationControlsMarkup = `<section class="panel simulation-controls">
    <h2>Simulation controls</h2>
    <div class="speed-control">
        <span class="control-label">Simulation speed</span>

        <div class="speed-options" role="group" aria-label="Simulation speed">
            <button type="button" data-speed="0.5" aria-pressed="false">0.5&times;</button>
            <button type="button" data-speed="1" aria-pressed="true">1&times;</button>
            <button type="button" data-speed="2" aria-pressed="false">2&times;</button>
            <button type="button" data-speed="5" aria-pressed="false">5&times;</button>
            <button type="button" data-speed="10" aria-pressed="false">10&times;</button>
        </div>
    </div>

    <button id="pause-button" class="control-button" type="button">
        Pause simulation
    </button>
    <button id="step-button" class="control-button" type="button" disabled>
        Advance one tick
    </button>
    <button id="restart-button" class="control-button control-danger" type="button">
        Restart ecosystem
    </button>
</section>`;
