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

        const values = {
            day: world.day,
            population: world.population,
            generation: world.highestGeneration,
            food: world.food.length,
            births: world.totalBirths,
            deaths: world.totalDeaths,
            mutations: world.totalMutations,
            tick: world.tick.toLocaleString("en-GB")
        };

        for (const [key, value] of Object.entries(values)) {
            const element = this.elements[key];
            const text = String(value);

            if (element.textContent !== text) {
                element.textContent = text;
            }
        }

        const state = world.extinct ? "extinct" : simulation.paused || simulation.suspended ? "paused" : "active";

        const labels = {
            active: "Ecosystem active",
            paused: "Simulation paused",
            extinct: "Extinction"
        };

        if (this.status.textContent !== labels[state]) {
            this.status.textContent = labels[state];
        }

        if (this.status.parentElement.dataset.state !== state) {
            this.status.parentElement.dataset.state = state;
        }
    }
}
