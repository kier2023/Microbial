export class ConfirmationDialog {
    constructor() {
        this.element = document.getElementById("restart-dialog");
    }

    get isOpen() {
        return this.element.open;
    }

    open() {
        this.element.returnValue = "cancel";
        this.element.showModal();
    }

    onClose(callback) {
        this.element.addEventListener("close", () => {
            callback(this.element.returnValue === "restart");
        });
    }
}
