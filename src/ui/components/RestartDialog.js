export const restartDialogMarkup = `<dialog id="restart-dialog" class="confirmation-dialog" aria-labelledby="restart-title">
    <form method="dialog">
        <header class="dialog-header">
            <span class="dialog-eyebrow">New experiment</span>

            <button
                class="dialog-close"
                type="submit"
                value="cancel"
                aria-label="Close dialog"
            >&times;</button>
        </header>

        <h2 id="restart-title">Restart ecosystem?</h2>

        <p>
            The current ecosystem will be permanently lost,
            including all organisms, genetic lineages and
            evolutionary history.
        </p>

        <p>
            A new evolutionary experiment will begin with
            a randomly generated founding population.
        </p>

        <div class="dialog-actions">
            <button
                class="control-button"
                type="submit"
                value="cancel"
                autofocus
            >
                Cancel
            </button>

            <button
                class="control-button control-danger dialog-confirm"
                type="submit"
                value="restart"
            >
                Restart ecosystem
            </button>
        </div>
    </form>
</dialog>`;
