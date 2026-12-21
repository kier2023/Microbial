import { ChemicalReaction } from "./ChemicalReaction.js";

export const REACTIONS = Object.freeze({
    aerobicRespiration: new ChemicalReaction({
        id: "aerobicRespiration",
        reactants: {
            glucose: 1,
            oxygen: 6
        },
        products: {
            carbonDioxide: 6,
            water: 6
        }
    }),

    biomassSynthesis: new ChemicalReaction({
        id: "biomassSynthesis",
        reactants: {
            glucose: 7,
            ammonia: 8
        },
        products: {
            biomass: 40,
            carbonDioxide: 2,
            water: 18
        }
    }),

    biomassOxidation: new ChemicalReaction({
        id: "biomassOxidation",
        reactants: {
            biomass: 1,
            oxygen: 1.05
        },
        products: {
            carbonDioxide: 1,
            water: 0.6,
            ammonia: 0.2
        }
    })
});

export const REACTION_IDS = Object.freeze(
    Object.keys(REACTIONS)
);