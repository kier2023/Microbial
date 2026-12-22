# Chemical ecosystem engineering validation

This is a deterministic engineering fixture for the chemical world, rather than a numbered biological experiment. Its model quantities, energy values and rates are synthetic; they are not calibrated concentrations, Gibbs energies or biological rate estimates. The environment is closed to new chemical or external energy input.

## Protocol

Run from the repository root using Node.js:

```sh
node --test
node experiments/validation/ChemicalWorldValidation.mjs 1 1
node experiments/validation/ChemicalWorldValidation.mjs 1 10
```

Start with a one-day pilot (300 ticks); repeat the same seed and compare biological and chemical measurements, excluding elapsed time. Extend the horizon or use an independent seed only after reviewing correctness. Extinction is an observation, not an engineering failure; the world continues physical processing after extinction. The fixture starts with 50 founders and 4,000 environmental cells. Conservation and population counters are checked every tick.

## Numerical representability

The chemistry uses binary64 floating-point quantities. A positive transfer or reaction can alter a stock, but the representable increment may differ materially from the intended increment; simply checking that the stock changed is insufficient. Reaction changes are now checked against the existing reaction-level relative tolerance of `1e-10` independently of the surrounding stock. This covers reactant acquisition, stoichiometric product changes and usable/dissipated energy. The ecosystem conservation tolerance is unchanged.

When an optional metabolic or environmental oxidation reaction cannot meet that accuracy, the entire proposed reaction is deferred. Its compounds and budget are unchanged. No fixed concentration cutoff is introduced, no residuals are rounded to zero, and no usable energy is supplied from dissipated energy. Invalid input, inconsistent stoichiometry or theoretical energy accounting and unexpected exceptions are not suppressed. Physical diffusion, mortality and decomposition are not subject to this new reaction planner.

Deferral can leave trace amounts unreacted and is a numerical limitation of this representation, not a biological threshold. These checks do not calibrate metabolism, guarantee accuracy of every conceivable floating-point operation, or establish unlimited ecosystem survival.

## Failed pilot evidence

During development, the same seed-1 ten-day fixture exposed three precision failures:

| Tick | Failure | Evidence |
| --- | --- | --- |
| 1895 | Respiratory substrate transfer | Oxygen withdrawal of `4.0657581468206416e-20` could not change the environmental stock of `3.6635148851547124`. |
| 2081 | Dissipated energy | Proposed release `1.0353759530588892e-13`; intended dissipation `2.0707519061177785e-14` could not change the dissipated stock of `763.0529769299926`. |
| 2091 | Chemical energy discrepancy | Biosynthesis extent `9.155700672760934e-17` produced a rounded biomass increment, yielding observed release `2.0125072934170336e-14` rather than `2.0142541480074055e-14` (about 0.087% relative error). |

The last failure was independently reproduced from branch revision `af018fe806c8b8a5e2ab608fb4a9e101979acb4b` on Node.js v24.24.0, with additional diagnostic fields added locally. [Captured diagnostic output](evidence/seed-1-10-days-before-fix.txt) has only its local absolute repository path normalised. Earlier failures were observed on Node.js v24.22.3 on Windows.

## Verified engineering pilots

After the precision changes, the entire Node.js regression suite passed: 445 tests, zero failures, skips or cancellations (including archived research checks).
All of the following runs used the same fixture configuration and Node.js v24.24.0 on Linux.

| Run | Ticks | Peak population | Final population | Deaths | Max. relative elemental error | Max. relative energy error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Seed 1, 10 days](evidence/seed-1-10-days.txt) | 3000 | 3010 | 388 | 2622 | 1.0183e-13 | 6.28724e-14 |
| [Seed 1, 20 days](evidence/seed-1-20-days.txt) | 6000 | 3010 | 1 | 3009 | 1.0183e-13 | 6.28724e-14 |
| [Seed 2, 10 days](evidence/seed-2-10-days.txt) | 3000 | 3154 | 161 | 3000 | 1.0225e-13 | 6.51903e-14 |

Each completed the requested horizon without a numerical exception. The 11 reported daily observations (including genesis) shared by the two seed-1 runs matched exactly across every reported biological and chemical field. This checks sampled reproducibility, not a complete per-tick trace comparison. Timings are machine-specific; the latter two runs were concurrent and their elapsed times are not comparable performance benchmarks.

In seed 1, glucose was nearly depleted by day seven, following substantial population growth. At day twenty the last survivor was dormant; seed 2 also exhibited dormancy and mortality. Neither run established indefinite persistence or observed complete extinction or reactivation. Reactivation and post-extinction decomposition have separate controlled unit tests, but the present pilots do not establish their long-duration ecosystem behaviour. Residual glucose was retained rather than discarded. No biological rates, resource allocation, reproduction rules, initial conditions or conservation tolerances were tuned to these outcomes.

These are engineering checks, not a formal comparative experiment or a basis for physiological or ecological claims. A calibrated metabolic model and a prespecified full investigation remain separate work.
