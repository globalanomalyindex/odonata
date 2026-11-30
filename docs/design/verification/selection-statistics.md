<!-- Verification of the algorithm memo's Selection statistics (ticket #6). Verifier: Statistician (opus), code in packages/analysis/. Normalized by the Normalizer (sonnet); code reviewed by the Code reviewer (sonnet). Accepted by the Orchestrator 2026-11-30. The report below describes commit e756fd1; the review fixes in 8604df7 change only the numbers listed in 'Review fixes', and the rulings at the end bind. -->

# Report: Build the Level 0 Simulated-player experiment and verify the Selection statistics (#6)

Status: done as the specialist wrote it, with request 8 limited (only the abstract of Zhang 2017 could be opened). See Normalizer notes for whether "partial" fits better.

Claim-ID mapping, applied throughout. The specialist cited the memo's old claim numbers. Matched by content to `docs/design/algorithm-memo.md` claims table: C21 = A21 (line 474), C32 = A32 (485), C36 = A36 (489), C37 = A37 (490). Report claim IDs R1-R13, L1-L7, I1 are unchanged. The V-table labels V1-V10 below are the memo section 7 validation criteria. They are not the claim IDs V1-V31 of the scaling-law verification (see Normalizer notes).

Terms normalised: "habitual value" is now "Current sensitivity" (the memo made the same change, lines 11 and 598). "GAMMA calibration" and "Calibrated GAMMA" are now "GAMMA tuning" and "Tuned GAMMA", because the glossary reserves Calibration for CPI and lists "calibration" under Avoid for Selection. "Targets" meaning ADR-0006's aims is written "goals". "Target" in the Avoid sense never occurs.

## Answer

**Where it is.**
- Branch `agent/statistician/6`, final commit `e756fd19ff977aa566595ac3a639447b8f3dec2b`. Not pushed; main untouched. [N1]
- `npx vitest run` in packages/analysis exits 0. Summary lines: `Test Files  3 passed (3)` and `Tests  26 passed (26)`. [N1]
- Every number below comes from `packages/analysis/scripts/experiments.ts`, seed 1, model `src/simulatedPlayer.ts` (Level 0), unless a row says otherwise. [R1-R13]
- Raw output is `packages/analysis/results/experiments-seed1.json`. Running the script twice with seed 1 gave byte-identical JSON (digest 0b886c85). The tables are rendered in `results/summary-seed1.md`. [R13]
- Population: 2,000 Simulated players per scenario unless stated. "±" is the Monte Carlo SE.

**The answer.**
- Design 3 (the sweep) passes V1 to V7 at Level 0. [R1, R7]
- But ADR-0006's goals hold for an individual Player only at peakedness c ≥ 0.15, not at the memo's 0.12. [R11]
- The memo's GAMMA (1.15) under-covers: about 1.21 is needed for 90%. [R5]
- CONFIRMED_FLAT cannot fire at a 2% margin with these sample sizes. [R10]

**Acceptance 3.** A grep of src/ for `Math.random`, `Date.now`, `from "node:`, `require(`, `fetch(` and `process.` returns nothing (also asserted in a test). package.json has no `dependencies` section. [N1]

### Request 1: V table [R1, R2]

"Reproduced" means |memo − reproduced| ≤ max(2√2·SE, 1 pp). The memo also used 2,000 players, so √2 covers its own Monte Carlo error at a similar SE. The factor 2 gives about a 95% band for a difference. The 1 pp floor covers the memo's rounding to whole percent.

| # | Memo | Reproduced | Diff | Verdict | Pass mark met |
|-|-|-|-|-|-|
| V1 within 15%, peaked, G4 | 83% | 81.3 ± 1.4 | −1.7 | reproduced | yes |
| V2 within 25%, all, G4 | 79% | 78.3 ± 0.9 | −0.7 | reproduced | yes |
| V3 Fitness within 2%, all, G4 | 91% | 87.7 ± 0.7 | −3.3 | **discrepant** | yes |
| V4 coverage overall G2..G6 | 88–93% | 91.1, 89.5, 88.1, 87.0, 87.0 | −1.0 at G5/G6 | reproduced | yes |
| V4 coverage peaked G2..G6 | 85–91% | 86.2, 84.9, 82.3, 81.3, 81.0 (±1.2–1.4) | −4.0 at G6 | **discrepant** | yes (≥ 80%) |
| V4 middle / flat strata | not given | 89.4–93.1 / 91.2–95.7 | — | — | yes |
| V5a median width, peaked, G4 | 0.52 | 0.477 ± 0.015 oct | −0.043 | **discrepant** (narrower) | yes |
| V5b median width, flat, G4 | 2.3 | 2.359 ± 0.048 | +0.059 | reproduced | yes |
| V5c width never increases from G2 | held | 2.000, 1.201, 1.017, 0.883, 0.802, 0.721, 0.674 | — | reproduced | yes |
| V6 CONFIRMED by G5, within 15% / 25% | 80% / 93% | 80.1 ± 1.4 / 94.5 ± 0.8 (n=770) | +0.1 / +1.5 | reproduced | yes |
| V7 CONFIRMED on exactly flat by G6 | 3% | 2.0 ± 0.3 | −1.0 | reproduced | yes |
| V8 signed error toward Current sensitivity, τ ≤ 0.5 min | +0.04 to +0.06 | **−0.044 ± 0.011** (away from Current sensitivity) | sign reversed | **discrepant** | yes (\|·\| ≤ 0.05) |
| V9 | not executed | Level 0 proxy: +1 octave on the Player gives exactly +1 octave on the result (max deviation 0, 200 players) | — | proxy only | yes |
| V10 | not executed | not executed (needs Level 1) | — | — | — |

C36 extras (memo A36):
- Within 15%, all, G4: memo 63%, reproduced 62.0 ± 1.1.
- Coverage, all, G4: memo 90%, reproduced 88.1 ± 0.7.
- Median width, all, G4: memo 0.95, reproduced 1.017 ± 0.030.
- CONFIRMED by G5, whole population: memo 39%, reproduced 38.5 ± 1.1.

All four are reproduced. For the peaked stratum (not measured in the memo), CONFIRMED by G5 is 72.0 ± 1.6%. The median Generation lasts 11.7 min.

Fallback table: 15% peaked / 15% all / 25% all. [R2]

| # | Memo | Reproduced | Verdict |
|-|-|-|-|
| F1 (46 scored Prey per visit ≈ 15 min, 4 Generations) | 93 / 71 / 86 | 89.6 ± 1.1 / 70.1 ± 1.0 / 84.3 ± 0.8 | 15% peaked discrepant (−3.4); others reproduced |
| F2 (8 Generations) | 90 / 71 / 87 | 88.0 ± 1.1 / 70.3 ± 1.0 / 84.5 ± 0.8 | 25% all discrepant (−2.5); others reproduced |
| F3 (provisional result used between Generations) | 88 / 71 / 85 | 81.3 ± 1.4 / 61.7 ± 1.1 / 78.3 ± 0.9 | **discrepant on all three**: no gain over baseline in my model |
| F4 (c < 0.06) | not reachable in 8 Generations | 47.8 ± 2.0% within 15% at G8 | reproduced (well below 75%) |

### Request 2: SD formula, coverage, GAMMA, bootstrap

**(a) The memo 3.4 vertex SD formula.** [R3]

Setup: benign (symmetric, no adaptation, no familiarity), Current sensitivity at the peak, fixed window of ±1 octave, CV1 = 0.85, G = 4. Relative error is simulated SD against formula SD.

| c | Formula SD (oct) | Simulated SD | Rel. error | Robust SD (1.4826·MAD) | Rel. error | Full Design 3 SD |
|-|-|-|-|-|-|-|
| 0.05 | 0.388 | 0.432 | +11% | 0.396 | +2% | 0.479 |
| 0.08 | 0.242 | 0.371 | +53% | 0.260 | +7% | 0.325 |
| 0.12 | 0.162 | 0.271 | +68% | 0.163 | +1% | 0.222 |
| 0.20 | 0.097 | 0.113 | +16% | 0.089 | −8% | 0.149 |
| 0.30 | 0.065 | 0.059 | −9% | 0.056 | −14% | 0.119 |

- The formula matches the core of the distribution.
- The plain SD has heavy tails at c of 0.08 to 0.12. These come from fits whose curvature is near zero, where the vertex is extrapolated and clipped to the explored span.
- The formula is therefore not a lower bound at c = 0.3. It uses c where the log curvature k = −ln(1−c) belongs; with k the error at c = 0.3 is +8%.

**(b) Fieller-set coverage (nominal 90%, GAMMA 1.15).** [R4]

| Condition | Coverage |
|-|-|
| Re-centred (Design 3), pooled G2–6 | 88.5 ± 0.3% |
| Never re-centred (control) | 94.2 ± 0.2% |
| At the stopping Generation | 87.2 ± 0.7% |
| Among CONFIRMED stops | **80.5 ± 1.3%** (n = 993) |
| Among UNRESOLVED stops | 93.8 ± 0.8% |

CONFIRMED_FLAT never fired.

**(c) GAMMA tuning.** [R5]
- Procedure: a grid of GAMMA from 1.00 to 1.30 in steps of 0.05. The full 8-Generation Selection was re-run for each value on the same population and seeds, because GAMMA feeds the window width. The goal was 90% coverage pooled over G2–6, with linear interpolation between grid points.
- Pooled coverage: 83.5% at 1.00, 88.5% at 1.15, 89.8% at 1.20, 91.0% at 1.25.
- **Tuned GAMMA = 1.21** (the grid value 1.25 gives 90.3 ± 0.7% at the stopping Generation).
- The peaked stratum still under-covers at 1.25: lowest value 84.6% for any Generation.

**(d) Bootstrap over Prey.** [R6] Each case has 300 replicates of one Player; 40 of them were bootstrapped with B = 200.

| Case | True SD | Bootstrap / true | Formula / true | Delta-method (median) / true |
|-|-|-|-|-|
| Benign, c = 0.12 | 0.263 | 1.08 | 0.62 | 0.62 |
| Benign, c = 0.20 | 0.132 | 1.07 | 0.73 | 0.69 |
| Benign, c = 0.30 | 0.057 | 1.14 | 1.14 | 0.98 |
| Full Design 3, c = 0.20 | 0.106 | 1.36 | 0.91 | 0.89 |

Bootstrap 90% percentile coverage was 85–90% (±5).

### Request 3: three designs (1,000 players, seed 1, G4, same seeds) [R7]

| Design | RMSE (oct) | Within 15% (all / peaked) | Within 25% | Coverage (all / peaked) | Median width |
|-|-|-|-|-|-|
| 1: tournament | 0.652 ± 0.016 | 24.2 / 29.6% | 40.1% | 30.6 / 35.6% | 0.50 |
| 2: GP + expected improvement | 0.774 ± 0.023 | 30.9 / 38.5% | 47.3% | 72.9 / 77.0% | 1.30 |
| 3: sweep + Fieller | 0.342 ± 0.017 | 63.8 / 82.5% | 79.9% | 88.2 / 81.2% | 0.99 |

Design 3 wins on every column.

### Request 4: order and Warm-up (1,000 players per cell, G4) [R8]

- Tested at τ = 0.2, 0.4, 0.6, 0.8 and 1.0 min, sweep against random order, with Warm-ups of 5/3, 15/9 and 30/18 Prey (outward/return).
- Lowest RMSE at every τ: **sweep with a 30/18 Warm-up**. RMSE was 0.306, 0.309, 0.320, 0.332 and 0.356 octave.
- That win is decisive (paired MSE gap > 2 SE) only at τ = 0.8. At the other values of τ, no setting wins.
- At the memo's 15/9 Warm-up, sweep beats random at every τ. RMSE (sweep against random):

| τ (min) | Sweep | Random |
|-|-|-|
| 0.2 | 0.326 | 0.408 |
| 0.4 | 0.345 | 0.407 |
| 0.6 | 0.357 | 0.417 |
| 0.8 | 0.383 | 0.434 |
| 1.0 | 0.412 | 0.431 |

- Caveat: 30/18 lengthens a Generation from 330 to 426 Prey, so this is not an equal-time comparison.
- All biases are away from the Current sensitivity (−0.03 to −0.08 octave).

### Request 5: what happens after a Miss (Level 0 proxy, not Level 1) [R9]

The proxy is a Strike-level encounter model in `src/missProxy.ts`, run on a panel of 6 assumed Strike models. D is the squared standardised log-Fitness difference that one minute of session time buys, peak against ±1 octave.

| Lockout (latencies) | 3 | 4 | 5 | 6 | 6.5 |
|-|-|-|-|-|-|
| Prey stays: median D/min (range) | 1.57 (0.91–3.78) | 1.56 | 1.16 | 1.20 | 0.93 (0.66–2.65) |
| Prey leaves: median D/min (range) | 0.78 (0.39–1.83) | 0.74 | 0.72 | 0.82 | 0.74 (0.39–1.88) |

- "Prey stays with a 3–4 latency lockout" is best. That agrees in direction with memo A32 (old C32); the scales cannot be compared, because the memo did not define its unit.
- The Miss rule also moved the emergent peak by −0.2 to +0.5 octave.
- What Level 1 would add:
  - real Prey paths from the Niche, with slip, turn and cycle numbers;
  - Miss probability and Strike timing that emerge from the reach, tremor and range numbers through latency, noise floor and speed ceiling, instead of being assumed;
  - the z-uncertainty Strike rule and lapses.

### Request 6: strata, lack of fit, CONFIRMED_FLAT [R10]

Both rules are implemented and documented in doc comments in `src/selection.ts`:
- **Lack-of-fit check:** a pure-error F test on Candidate means, plus a χ² dispersion test against the per-Prey variances, each at α/2. A failed check blocks confirmation.
- **CONFIRMED_FLAT:** a Scheffé simultaneous equivalence bound on the log-Fitness range inside the Ideal range.

Both are unit-tested.

| Stratum | Lack-of-fit flag at G4 | CONFIRMED by G6 | CONFIRMED_FLAT by G8 at margin 2% / 5% / 10% / 20% (false-flat at 10%) |
|-|-|-|-|
| Peaked | 8.4% | 77.9% | 0 / 0.1 / 14.8 / 34.7% (0.1%) |
| Exactly flat | 8.3% | 2.0% | 0 / 0.3 / 4.3 / 13.3% (0%) |
| Two peaks, 1.5 octaves apart | 9.3% | 44.4% (3.1% confirmed wrong by > 25%) | 0 / 0.9 / 21.4 / 44.6% (5.1%) |
| 5% outlier visits | 42.2% (dispersion test 39.0%) | 26.1% | 0 / 0.3 / 9.8 / 29.3% (0%) |

- **CONFIRMED_FLAT** detection on exactly flat Fitness is 0.0% at the memo's 2% margin and 4.3% at 10%.
- **The lack-of-fit check** barely detects two peaks: 9.3% against an 8.4% false alarm. With 4 Candidates, a quadratic fits any pattern that is symmetric about the window centre exactly.
- The check detects outlier visits at 42%.

### Request 7: smallest c for V1, and measuring c and CV1 [R11, R12]

**Smallest c.** V1 is quoted from memo 7: "Within 15%, peaked stratum, after 4 Generations | ≥ 75%". Each run fixed c for every Player and drew the other parameters as in memo 6 (1,000 players per c). Share within 15% after 4 Generations:

| c | 0.10 | 0.12 | 0.15 | 0.20 |
|-|-|-|-|-|
| Within 15% | 63.1% | 68.1% | 76.2% | 85.3% |

**V1 passes from c = 0.15; the interpolated crossing is c = 0.146.**

**Measuring on one Player to ±30%** (95% of estimates inside ±30%):
- **CV1:** 54 Prey at one Candidate, for CV1 from 0.58 to 1.16. Method: Gamma-time per-Prey model, 2,000 replicates.
- **c:** estimated as 1 − exp(â) with the shipped sweep. Scored Prey needed (G = 8 simulation, extrapolated by 1/√G):

| c | 0.06 | 0.12 | 0.20 | 0.30 |
|-|-|-|-|-|
| Scored Prey needed | ~35,000 | ~10,000 | ~4,000 | ~1,800 |

At c = 0.12 that is about 46 Generations. The analytic version agrees within 20% for c ≤ 0.12; at c = 0.3 the simulation needs 2× more because the window narrows to ±0.75 octave.

### Request 8: literature [L1-L7, I1]

- **Zhang 2017:** only the abstract was opened, through Europe PMC (PMID 28642437). It reports exoskeleton torque optimised from a measured human objective, cutting metabolic energy by 24.2 ± 7.4%, and that the method generalised to other conditions. That establishes the memo 8 "not new" point: optimising a human-facing setting from a measured objective is prior art. [L1]
  - Not opened: the full text (science.org 403; third-party copies 404). So the optimiser, the generation structure, the number of parameters, any interval on the optimum and how adaptation was handled are all unverified.
  - Memo A21 (old C21) details therefore stay E5, and novelty claim 4 cannot be separated from Zhang on what was read.
- **Fieller:** see claims L2 and L3.
- **Box-Hunter:** see claims L4 to L6. The 1954 primary paper was not opened.

ADR-0006 goals tested, quoted:
- "the app gives a provisional Ideal sensitivity with a wide Ideal range after the first Generation and narrows it over later ones". Held: median width falls from 2.00 at G2 to 0.67 at G8. [R1]
- "the number of Generations to a confirmed result" is set from Simulated-player experiments. Peaked stratum: 72% CONFIRMED by G5. [R1]
- The memo 7 reading ("About 10-minute Generations"; "3 to 5 Generations to a confirmed result"): the median Generation is 11.7 min, and V1 to V3 pass at Z = 4. [R1]

**ADR-0006's goals hold at Level 0 (E4) only for Players with peakedness c ≥ 0.15 (interpolated 0.146), not at the memo's c = 0.12 (68.1% within 15%).** [R11]

## Claims

All E4 rows: model Level 0 (`packages/analysis/src/simulatedPlayer.ts`, memo 6 ranges plus the choices listed under Decisions), script `packages/analysis/scripts/experiments.ts`, seed 1, data `packages/analysis/results/experiments-seed1.json`.

| # | Claim | Level | Source (DOI/URL + locator, or data/script path) |
| - | ----- | ----- | ----------------------------------------------- |
| R1 | V table and C36 (A36) figures as in Answer, request 1; ADR-0006 goals as quoted in request 8 | E4 | script above, seed 1, keys `vTable`, `c36` |
| R2 | Fallback table as in Answer | E4 | key `fallback` |
| R3 | Formula SD comparison | E4 | key `formula` |
| R4 | Coverage under re-centring and stopping | E4 | key `coverage` |
| R5 | GAMMA = 1.21 tunes pooled coverage to 90% | E4 | key `gamma` |
| R6 | Bootstrap, formula and delta-method SD ratios | E4 | key `bootstrap` (300 replicates, seed 1 + 1000·r) |
| R7 | Three-design table | E4 | key `designs` (1,000 players) |
| R8 | Order and Warm-up table and winners | E4 | key `orderWarmup` |
| R9 | Miss proxy discriminability | E4 (proxy model assumptions E5) | key `miss`, `src/missProxy.ts` |
| R10 | Strata, lack-of-fit and CONFIRMED_FLAT rates | E4 | key `strata` |
| R11 | V1 passes from c = 0.15 (crossing 0.146) | E4 | key `cSweep` |
| R12 | Prey needed for CV1 and c to ±30% | E4 (1/√G extrapolation E5) | keys `cv1Measurement`, `cMeasurement` |
| R13 | Same seed gives identical output | E4 | `test/experiment.test.ts`; two full runs gave identical bytes |
| L1 | Zhang et al. 2017, Science 356:1280: optimised one-ankle torque cut metabolic energy by 24.2 ± 7.4%; it generalised across conditions | E1 (abstract only) | DOI 10.1126/science.aal5054; Europe PMC record for PMID 28642437, Abstract; accessed 2026-11-30 |
| L2 | Fieller interval: g = t²s²ν22/b²; finite when g < 1, the complement of an interval when g > 1 | E2 | en.wikipedia.org/wiki/Fieller%27s_theorem, accessed 2026-11-30 |
| L3 | The Fieller set is bounded, the complement of an interval, or the whole line, depending on whether the denominator is significantly nonzero; exact coverage | E2 (preprint; peer-reviewed version unconfirmed) | von Luxburg and Franz, arXiv:0711.0198, §2.2 Def. 2, Construction 1, Thm 3; accessed 2026-11-30 |
| L4 | Box and Hunter gave a confidence region for the stationary point x = −B⁻¹β/2 of a second-order model with normal errors | E2 (preprint) | Gibb, Lu and Carter, arXiv:0711.1930, §1 Eq. 4, §3; accessed 2026-11-30 |
| L5 | A tool exists that computes confidence regions for the stationary point of a quadratic | E2 (abstract) | del Castillo and Cahya 2001, Am Stat 55(4):358, DOI 10.1198/000313001753272349 (no access date recorded) |
| L6 | Box and Hunter 1954, Biometrika 41:190, DOI 10.1093/biomet/41.1-2.190: not opened (landing page only) | E5 (level assigned by Normalizer; not opened) | academic.oup.com |
| L7 | Fieller 1954, JRSS B 16:175: not opened | E5 (level assigned by Normalizer; not opened) | none recorded |
| I1 | In one dimension, the Box-Hunter region is the Fieller set for −b/(2a), which is memo 3.1's R | E5 | L3, L4 and my algebra; the Box-Hunter formula itself was not read |
| N1 | Added by the Normalizer for untagged statements. Commit `e756fd19ff977aa566595ac3a639447b8f3dec2b` on branch `agent/statistician/6`. `npx vitest run` exits 0 with 3 files and 26 tests passing. No banned API in `src/` (grep, also asserted in a test). No `dependencies` section in package.json | E3 (a check of our own code; no level fits exactly) | vitest output and the test under `packages/analysis/test/`; not re-run by the Normalizer |

## Decisions I made

**Estimator.**
- **WLS covariance:** s²(X'WX)⁻¹, with s² = weighted RSS / df and t(df).
- **When the range is the whole explored span:** when a ≥ 0 (a set around a minimum), when the set is unbounded, or when it is empty after clipping.
- **Ideal sensitivity:** x̂ is clipped to the explored span, to stop extrapolation running away.
- **Coarse first Generation:** COARSE_GENERATION is not built, because every Simulated player has a Current sensitivity.

**Level 0 curve.**
- **Shape:** log-quadratic on each side, with k = −ln(1 − c_side), c_low = 2cr/(1+r) and c_high = 2c/(1+r).
- **Familiarity:** a Gaussian with SD 0.5 octave.
- **Adaptation:** exponential approach to the current Candidate, Fitness factor exp(−κm²), starting from the Current sensitivity each Generation.
- **Drift:** a random walk.
- **First minute:** a linear ramp.
- **Day level:** one per Generation.
- **Per Prey:** Capture is Bernoulli(p), p ~ U(0.80, 0.95). Time is Gamma, sized so the per-Prey CV is CV1. Mean time at the peak is 1.255 s, which makes 330 Prey take about 10.2 min. Gaps are 2–4 latencies.

**Special strata.**
- **Exactly flat:** c = 0 with no familiarity.
- **Two peaks:** the maximum of two curves 1.5 octaves apart (a choice between strategies). The second is 0.85–1.0 as high; c is log-uniform 0.12–0.30.
- **Outliers:** 5% of scored visits, with Fitness multiplied by a factor from 0.4 to 0.7.

**Rules this seat added.**
- **Lack-of-fit:** blocks confirmation, so failures end UNRESOLVED (memo risk 7).
- **CONFIRMED_FLAT:** the equivalence rule in Answer, request 6, at margin 2%; 5–20% are also reported.

**Comparison designs.**
- **Tournament:** 8 Candidates 0.5 octave apart, 8 → 4 → 2 → 1, then a final replayed head to head. Range: span of the survivors ±0.25 octave.
- **GP:** constant + squared-exponential + Generation-level kernel; hyperparameters chosen on a grid; expected improvement on a 0.05-octave grid; range from 300 posterior draws of the maximiser.

**Experiment settings.**
- **"Within 15%":** |error| ≤ log2(1.15), as in memo 3.4.
- **Reproduction tolerance:** as defined in Answer, request 1.
- **F1:** 46 scored Prey per visit.
- **Request 4 Warm-ups:** 5/3, 15/9 and 30/18.
- **"±30%":** 95% of estimates within ±30%.

**Code.**
- **Function names:** renamed from `run*` to `simulate*` to avoid the Avoid term "run".
- **Typecheck scope:** scripts/ and test/ are excluded from tsconfig, because adding @types/node would change the root lockfile.

## Contradictions and open questions

1. **ADR-0006 text.** ADR-0006 does not contain "about 10-minute Generations" or "3 to 5 Generations". Memo 7 attributes both to it. Which wording is binding needs a decision above this seat.
2. **c threshold.** The memo says c ≥ 0.12 is enough (A42); reproduced, V1 needs c ≥ 0.146. At c = 0.12 the result is 68.1% against the memo's 79% ideal. The mixed-population V1 passes only because the peaked stratum runs up to c = 0.3.
3. **V8 sign and A37 (old C37).** The bias runs away from the Current sensitivity (−0.044), not toward it as the memo found. The memo never specified its adaptation model. In mine, edge Candidates suffer less from switching, so the curvature is underestimated. Memo A37 (random order doubling the bias, 43% coverage) is not reproduced: random order is modestly worse. A37 predates the lead-in and GAMMA, so the two are not strictly comparable.
4. **F3 shows no gain.** In my model, using the provisional result moves only the starting adaptation, not familiarity. Whether daily use shifts familiarity is a modelling decision.
5. **GAMMA.** 1.15 gives 88.5% coverage; 1.21 is needed for 90%. Coverage among CONFIRMED results is 80.5%, and the peaked stratum under-covers at every GAMMA tested. A single GAMMA cannot fix both.
6. **CONFIRMED_FLAT is powerless as specified.** At 2% it never fires. At 10% or more it fires mostly on peaked and middle Players with narrow ranges, not on flat ones. What CONFIRMED_FLAT should mean needs a ruling.
7. **Lack-of-fit check.**
   - It cannot see two peaks placed symmetrically in the window.
   - Its false alarm is 8.4% at G4, against a nominal 5%.
   - 23% of peaked Players are flagged at least once by G8.
8. **Biased c estimates.** The median ĉ is biased upward (+45% at c = 0.06, +19% at 0.12). The cause is not yet explained.
9. **The Miss rule moves the peak.** It shifts the Ideal sensitivity by up to 0.5 octave in the proxy, which bears on memo risk 3.
10. **Terms needing a glossary decision:** lockout, peakedness c, CV1, CONFIRMED, CONFIRMED_FLAT, UNRESOLVED, GAMMA, V table, fallback table, visit, deck, sweep, window, lead-in, lack-of-fit check, equivalence margin, discriminability per minute, adaptation time constant, familiarity advantage, encounter, survivor. The code uses the identifier `habitual` where the glossary has Current sensitivity.

## Change requests

- **Root package.json:** add `@types/node` as a dev dependency (this changes the lockfile), then include scripts/ and test/ in packages/analysis/tsconfig.json.
- **GLOSSARY.md:** decide the terms in item 10.
- **Memo and draft ADRs (owner of the memo):** update four numbers:
  - GAMMA to about 1.21;
  - the c threshold to 0.15;
  - the V8 sign;
  - the formula, to use k = −ln(1−c).
- **CONFIRMED_FLAT:** rule on its meaning and margin before any ADR on stopping.
- **ADR-0006:** reconcile its wording with the goals memo 7 attributes to it.

## Not done

- **V10 and Level 1:** not built, because the Niche does not exist.
- **Zhang 2017 full text:** paywalled, so only the abstract was read.
- **Primary papers:** Fieller 1954 and Box and Hunter 1954 were not opened.
- **Equal-time Warm-up comparison:** not run.
- **Upward bias in ĉ:** not investigated.
- **Memo 3.4 table:** the "Generations for 80%" column was checked by arithmetic only, not simulated.

**Files added**, all under packages/analysis/:
- Config: `package.json`, `tsconfig.json`, `vitest.config.ts`.
- `src/`: `rng.ts`, `stats.ts`, `selection.ts`, `simulatedPlayer.ts`, `experiment.ts`, `metrics.ts`, `alternatives.ts`, `missProxy.ts`, `requests.ts`, `index.ts`.
- `test/`: `stats.test.ts`, `selection.test.ts`, `experiment.test.ts`.
- `scripts/`: `experiments.ts`, `render-summary.ts`.
- `results/`: `experiments-seed1.json`, `summary-seed1.md`.

## Normalizer notes

I did not run vitest, grep the code, or check the commit. Those verdicts rest on the report. I did not open `docs/research/` or the ADRs beyond ADR-0006, the memo claims table and a few memo lines.

### 1. Acceptance criteria

| # | Verdict | Note |
|-|-|-|
| 1 | Met | Both summary lines quoted. Not re-run. |
| 2 | Met | Seed is explicit; R13 names the test and the byte-identical runs. |
| 3 | Met | Grep and no `dependencies` section reported (N1). Not re-run. |
| 4 | Partly met | Memo value, reproduced value, difference and verdict are given for every row. Script path and seed are stated once in the Answer, not per row. The tolerance is stated and justified. V10 is "not executed", so it has no verdict. V9 is a proxy only. The tolerance's 1 pp floor suits percentages but not widths or V8, which are in octaves. V5a is borderline: 0.043 against 2√2·0.015 = 0.042. |
| 5 | Met | (a) to (d) are all given with numbers. Monte Carlo error is given for the coverage rows and the bootstrap coverage. |
| 6 | Met | Same seeds, 1,000 players, G4. RMSE stands for Ideal-sensitivity error; coverage and width are given. |
| 7 | Partly met | τ and Warm-up grids are as required and the winner is stated. The full 5 × 2 × 3 error table is not in the report, only the lowest RMSE per τ and the 15/9 cells. The rest is in `orderWarmup` and `results/summary-seed1.md`. "Lowest at every τ" and "no setting wins except at 0.8" can be read as in tension. The two readings are "lowest point estimate" and "decisive", and the report separates them. |
| 8 | Met | Lockouts 3, 4, 5, 6, 6.5, per minute, labelled a proxy, with what Level 1 adds. |
| 9 | Met | Strata, lack-of-fit and CONFIRMED_FLAT are implemented and unit-tested. False-flat is reported only at the 10% margin (0.1%, 0%, 5.1%, 0%). At 2% the detection rate is 0 everywhere. |
| 10 | Met | V1 quoted ("≥ 75%"), c = 0.146 / 0.15, and Prey counts with method. R12's 1/√G extrapolation is E5, so by the weakest-link rule the Prey counts are E5, not E4. I kept the specialist's tag. |
| 11 | Partly met | Zhang was not read in full: abstract only, with the limits stated (L1). L2 to L5 carry level and DOI or URL. L5 has no access date. L6 and L7 are marked "not opened". |
| 12 | Content met, placement not | The goals are quoted and the verdict line is given with c ≥ 0.15. It closes the Request 8 section, not the report. The template puts Answer first and Not done last. |
| 13 | Met after normalising | Several Answer statements had no level. I tied them to R-rows, or to N1 for the code checks. Per-number script path and seed are in the Answer header and the R rows. |
| 14 | Met | Hash and file list are present. The hash is 40 hex characters. Not verified against git. |

### 2. Evidence-level flags

- R9: "E4 (proxy model assumptions E5)". By the weakest-link rule the D/min values depend on assumed Strike models, so they are E5.
- R12: as in criterion 10.
- L5: an abstract opened with a locator. Under the scaling-law ruling on passage reads, it could be E1 for what the abstract states. I kept E2 as written.
- L3 and L4 stay E2: the preprint rule applies and no peer-reviewed version was confirmed.
- L6 and L7 had no level (only "not opened"). I assigned E5.
- Two figures the specialist gave without a source (the 80.5% CONFIRMED coverage and the median ĉ bias) trace to R4 and to item 8, which has no claim row. The ĉ bias has no R-row.

### 3. Glossary and ADR flags

- **Current sensitivity:** "habitual" was used for it in the V8 row, the Decisions and item 10. I replaced the prose. The identifier `habitual` in the code still needs a rename (inside the owned paths). The memo had already made this rename (memo lines 11 and 598).
- **Calibration:** "GAMMA calibration" and "Calibrated GAMMA" were changed to "tuning", as the memo did.
- **Warm-up and lead-in:** item 10 lists "lead-in" as a separate term. It is not clear whether it means the glossary's Warm-up. The glossary decision should say.
- **Avoid terms:** none of the Avoid terms appeared in the body. "Targets" for the ADR's aims became "goals". "Target" appears only in the brief.
- **ADR-0006:** the ADR text lacks "about 10-minute Generations" and "3 to 5 Generations". The memo already flags this (memo line 617), so item 1 is a known open question, not a new finding. The ADR's first goal says the wide range arrives "after the first Generation", but the width series starts at G2 and `COARSE_GENERATION` is not built. The G1 result is not reported.
- **ADR-0002 and ADR-0005:** the report does not state compliance. The Level 0 model's Miss penalty is not given as a number, so ADR-0005's fixed Miss cost is unchecked. ADR-0009 is covered by the grep. ADR-0007 is covered by the `run*` renames and the dev-dependency choice. ADR-0001 and ADR-0008 raise no conflict.

### 4. Findings that change the memo's design

- **CONFIRMED_FLAT** is powerless at 2%, and the margins that fire do so on the wrong Players. Its meaning has to be redefined, not just its margin. This bears on memo 3.1 line 190 and on risk 12.
- **Lack-of-fit check:** a new blocking component, weak against symmetric two-peak Fitness, with an 8.4% false alarm at G4. It converts failures to UNRESOLVED (risk 7).
- **Stopping and coverage.** Coverage among CONFIRMED stops is 80.5% and the peaked stratum under-covers at every GAMMA. No single GAMMA fixes both, so the stopping rule's interaction with the interval changes the design. GAMMA itself is only the parameter.
- **Which Ideal-range SD to ship.** The formula SD runs 0.62 to 0.91 of the true SD (c = 0.12 to 0.20) while the bootstrap runs 1.07 to 1.36. The plain SD has heavy tails near zero curvature. The report does not rule on which SD the shipped estimator uses.
- **V8 sign and A37 not reproduced.** The sweep still beats random at every τ at 15/9. What fails is memo 3.3's account of why (bias toward the Current sensitivity). The adaptation model in 3.3 needs a restated rationale. Order is not reopened.
- **F3.** Using the provisional result gives no gain in the model, so the fallback has no support there unless familiarity is modelled to shift with use.
- **Measuring c on one Player (risk 1).** About 10,000 scored Prey, or about 46 Generations, at c = 0.12, and ĉ is biased upward (+45% at 0.06, +19% at 0.12). "Measure c on the PI first" (risk 1, the first empirical job) is not practical as written.
- **Miss rule.** It moves the emergent peak by −0.2 to +0.5 octave. That touches where the Fitness peak sits (ADR-0001, ADR-0005), not only a lockout setting (risk 3).

### 5. Findings that only recalibrate a parameter or a number

- GAMMA 1.15 to about 1.21 (R5).
- c threshold 0.12 to 0.15 (A42). It is only a number, but it is also the headline condition for ADR-0006's goals.
- Formula: c to k = −ln(1−c) (error +8% at c = 0.3).
- V table and fallback values: V3 (87.7 against 91), V4 peaked at G6 (81.0 against 85–91), V5a (0.477 against 0.52), F1 15% peaked, F2 25% all, and the V8 sign.
- Median Generation 11.7 min against about 10 min.
- Warm-up 15/9 against 30/18. It cannot be recalibrated until an equal-time comparison is run.

### 6. Decisions needed above this seat

1. Which ADR-0006 wording is binding, and whether to amend the ADR.
2. What CONFIRMED_FLAT means, and its margin, before any ADR on stopping.
3. Whether the memo and ADR-0006 conclusion move to c ≥ 0.15, and what to do about measuring c on one Player.
4. Which interval SD the shipped estimator uses (formula, robust, or bootstrap).
5. Whether the Miss rule may move the peak, given ADR-0001 and ADR-0005.
6. Whether daily use shifts familiarity (F3 modelling).
7. The glossary terms in item 10, including whether "lead-in" is Warm-up.
8. Adding `@types/node` and the lockfile change.
9. Whether an equal-time Warm-up comparison and a re-attempt at the Zhang full text are worth the budget.
10. Status: "done" is as written, but acceptance 4, 7 and 11 are partly met and V10 is not run.

### 7. Agreement and conflict with `docs/design/verification/scaling-law.md`

- **No contradiction.** The parameters found are disjoint: VA1 on Θ, τ_p, K, F, the 0.5° floor and the two fast deck cells; VA2 on GAMMA, c, V8, the formula and CONFIRMED_FLAT. The Level 0 model uses memo 6 ranges, not the Niche scaling law.
- **Shared dependence on τ_p.** VA1 finds the 200 ms fallback clock may be 50–100 ms long, with Niche speeds 1.33–2.0× low. VA2's "330 Prey ≈ 10.2 min at τ_p = 200 ms" and the adaptation time constants in minutes rest on that clock. Lockouts are in latencies, so request 5 is scale-free. The Generation duration and request 4's τ values are not. Neither report tests this interaction.
- **Novelty.** VA1's ruling 3 narrows the slip-number idea (Martin 2021 is prior art). VA2's L1 shows prior art for optimising a human-facing setting from a measured objective (Zhang). Both narrow memo section 8. VA2 cannot separate novelty claim 4 from Zhang on the abstract alone. Memo A21 (E5) and L1 agree.
- **Evidence rule.** VA1's ruling (a passage read verbatim with a locator is E1) is consistent with L1 "E1 (abstract only)". It may also lift L5 (above).
- **Same status handling.** Both say "done" with limits, and VA1's "done" was accepted.
- **Consolidation.** VA1's ruling 4 held its parameter findings for one memo pass once #6 landed. This report is that input.
- **ID collision.** VA2's "V1"-"V10" are memo 7 criteria. VA1's "V1"-"V31" are claim IDs. Use "V-table V1" or "VA1 V1" when both are cited in the consolidation.

## Review fixes (commit 8604df7)

The Code reviewer found no bug in the Selection path (PRNG checked against published xoshiro128** output; WLS, Fieller algebra, lack-of-fit degrees of freedom and the Scheffé constant verified) and asked for fixes before merge. All landed; 29 tests pass; guardrail grep clean; results regenerated with seed 1 (digest 435d3557).

- **Design 2 baseline centred.** The GP now models log Fitness minus its pooled mean. Centring made Design 2 slightly worse (RMSE 0.774 → 0.927 octave; within 15%, all, 30.9 → 31.3%; coverage, all, 72.9 → 66.8%; median width 1.30 → 1.005). Design 3 still wins every column (RMSE 0.342, within 15% 63.8%, coverage 88.2%).
- **Sub-seeds** now come from deriveSeed (bootstrap and Miss proxy), so seeds cannot collide across replicates. Bootstrap ratios moved slightly (e.g. benign c = 0.2: bootstrap/true 1.07 → 1.23); conclusions unchanged. Miss proxy: Prey-stays still beats Prey-leaves at every lockout and is still best at 3 latencies (1.548 vs 0.715 D/min); the Miss rule moves the emergent peak by −0.31 to +0.50 octave.
- **New tests:** Fieller endpoints satisfy (b+2au)² = t²·Var to 1e-9; vertexSe against a hand-worked case; xoshiro128** from state [1,2,3,4] against a 10-value reference (first five independently verified by the reviewer; the rest from the specialist's recollection of the rand_xoshiro vector, not opened).
- **Documented, unchanged:** CONFIRMED_FLAT fires only on a bounded Fieller range (it fires on a narrow range, not a flat top); the fallback point estimate removes each Generation's level and slope before choosing; firstStatus and stoppingGeneration agree on every reported number; Level 0 models Miss cost only implicitly, the proxy explicitly.

## Orchestrator rulings

1. **Status "done"** is accepted with its stated limits (request 8 abstract-only; V10 needs Level 1).
2. **Design 2 caveat.** The comparison is against our own GP + expected-improvement baseline, which centring did not improve. The case study states that a better-tuned Bayesian optimiser might narrow the gap; the claim is "beats our baseline implementations", not "beats Bayesian optimisation".
3. **Evidence levels.** R9 and R12 are E5 by the weakest-link rule (assumed Strike models; 1/√G extrapolation). L5 is E1 for what its abstract states (evidence.md passage rule). L6 and L7 are E5 (not opened).
4. **Design-changing findings** (CONFIRMED_FLAT meaning, lack-of-fit blind spot, stopping/coverage interaction, which interval SD ships, the V8 sign and the adaptation rationale, F3, the impracticality of measuring c on one Player, the Miss rule moving the peak) go to the Chief Architect's consolidation pass together with the scaling-law findings, after the PI's round-5 answers.
5. **Parameter recalibrations** (GAMMA ≈ 1.21, c threshold 0.15, k = −ln(1−c) in the SD formula, the V-table values) are adopted in that same pass.
6. **Glossary terms** (item 10) and the identifier `habitual` → Current sensitivity are settled in the consolidation; `@types/node` and including scripts/ and test/ in the typecheck go to the next analysis ticket.
7. **ADR-0006 wording.** ADR-0006 deliberately leaves the numbers to simulation; "about 10-minute Generations" and "3 to 5 Generations" were the orchestrator's working targets from grilling round 2, not ADR text. Simulation now says: median Generation 11.7 min; 72% of peaked Players CONFIRMED by Generation 5, where "peaked" is c ≥ 0.12 as archived (corrected at #9 intake; the c ≥ 0.15 figure comes from ST-2).
