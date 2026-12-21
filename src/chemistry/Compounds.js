function defineCompound(name, formula, composition) {
    return Object.freeze({
        name,
        formula,
        composition: Object.freeze(composition)
    });
}

export const COMPOUNDS = Object.freeze({
    glucose: defineCompound("Glucose", "C6H12O6", {
        C: 6,
        H: 12,
        O: 6
    }),

    oxygen: defineCompound("Oxygen", "O2", {
        O: 2
    }),

    water: defineCompound("Water", "H2O", {
        H: 2,
        O: 1
    }),

    carbonDioxide: defineCompound("Carbon dioxide", "CO2", {
        C: 1,
        O: 2
    }),

    ammonia: defineCompound("Ammonia", "NH3", {
        N: 1,
        H: 3
    }),

    lacticAcid: defineCompound("Lactic acid", "C3H6O3", {
        C: 3,
        H: 6,
        O: 3
    }),

    aceticAcid: defineCompound("Acetic acid", "C2H4O2", {
        C: 2,
        H: 4,
        O: 2
    }),

    biomass: defineCompound("Biomass", "CH1.8O0.5N0.2", {
        C: 1,
        H: 1.8,
        O: 0.5,
        N: 0.2
    })
});

export const COMPOUND_IDS = Object.freeze(
    Object.keys(COMPOUNDS)
);