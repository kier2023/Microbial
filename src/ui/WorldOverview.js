export class WorldOverview {
    constructor() {
        const ids = [
            "day",
            "population",
            "generation",
            "food",
            "births",
            "deaths",
            "mutations",
            "tick"
        ];

        this.elements = Object.fromEntries(
            ids.map(id => [id, document.getElementById(id)])
        );

        this.status = document.getElementById("world-status");
    }

    update(simulation) {
        const world = simulation.world;

        this.elements.day.textContent = world.day;
        this.elements.population.textContent = world.population;
        this.elements.generation.textContent = world.highestGeneration;
        this.elements.food.textContent = world.food.length;
        this.elements.births.textContent = world.totalBirths;
        this.elements.deaths.textContent = world.totalDeaths;
        this.elements.mutations.textContent = world.totalMutations;
        this.elements.tick.textContent = world.tick.toLocaleString("en-GB");

        const state = world.extinct
            ? "extinct"
            : simulation.paused || simulation.suspended
                ? "paused"
                : "active";

        const labels = {
            active: "Ecosystem active",
            paused: "Simulation paused",
            extinct: "Extinction"
        };

        this.status.textContent = labels[state];
        this.status.parentElement.dataset.state = state;
    }
}
