import { CONFIG } from "../config.js";

export class Food {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.energy = CONFIG.food.energyValue;
        this.radius = 2;
    }
}