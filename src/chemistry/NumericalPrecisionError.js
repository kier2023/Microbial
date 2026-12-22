export class NumericalPrecisionError extends RangeError {
    constructor(message) {
        super(message);
        this.name = "NumericalPrecisionError";
    }
}