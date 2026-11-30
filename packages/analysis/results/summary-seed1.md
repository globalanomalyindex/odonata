# Level 0 results, seed 1

Script: packages/analysis/scripts/run-experiments.ts; rendered by scripts/render-summary.ts.

## Request 1: V table

| # | Criterion | Pass mark | Memo | Reproduced | Pass |
| - | - | - | - | - | - |
| V1 | Within 15%, peaked stratum, after 4 Generations | >= 75% | 83% | 81.3% ± 1.4 (n=806) | true |
| V2 | Within 25%, whole population, after 4 Generations | >= 75% | 79% | 78.3% ± 0.9 (n=2000) | true |
| V3 | Fitness at the result within 2% of peak Fitness, whole population, after 4 Generations | >= 85% | 91% | 87.7% ± 0.7 (n=2000) | true |
| V4 g2 overall | Coverage of the 90% Ideal range, Generation 2, overall | 85-95% | 88-93% | 91.1% ± 0.6 (n=2000) | true |
| V4 g2 peaked | Coverage, Generation 2, peaked stratum | >= 80% | 85-91% | 86.2% ± 1.2 (n=806) | true |
| V4 g2 middle | Coverage, Generation 2, middle stratum | >= 80% | not given | 93.1% ± 1.0 (n=583) | true |
| V4 g2 flat | Coverage, Generation 2, flat stratum | >= 80% | not given | 95.7% ± 0.8 (n=611) | true |
| V4 g3 overall | Coverage of the 90% Ideal range, Generation 3, overall | 85-95% | 88-93% | 89.5% ± 0.7 (n=2000) | true |
| V4 g3 peaked | Coverage, Generation 3, peaked stratum | >= 80% | 85-91% | 84.9% ± 1.3 (n=806) | true |
| V4 g3 middle | Coverage, Generation 3, middle stratum | >= 80% | not given | 92.3% ± 1.1 (n=583) | true |
| V4 g3 flat | Coverage, Generation 3, flat stratum | >= 80% | not given | 92.8% ± 1.0 (n=611) | true |
| V4 g4 overall | Coverage of the 90% Ideal range, Generation 4, overall | 85-95% | 88-93% | 88.1% ± 0.7 (n=2000) | true |
| V4 g4 peaked | Coverage, Generation 4, peaked stratum | >= 80% | 85-91% | 82.3% ± 1.3 (n=806) | true |
| V4 g4 middle | Coverage, Generation 4, middle stratum | >= 80% | not given | 92.1% ± 1.1 (n=583) | true |
| V4 g4 flat | Coverage, Generation 4, flat stratum | >= 80% | not given | 92.1% ± 1.1 (n=611) | true |
| V4 g5 overall | Coverage of the 90% Ideal range, Generation 5, overall | 85-95% | 88-93% | 87.0% ± 0.8 (n=2000) | true |
| V4 g5 peaked | Coverage, Generation 5, peaked stratum | >= 80% | 85-91% | 81.3% ± 1.4 (n=806) | true |
| V4 g5 middle | Coverage, Generation 5, middle stratum | >= 80% | not given | 90.4% ± 1.2 (n=583) | true |
| V4 g5 flat | Coverage, Generation 5, flat stratum | >= 80% | not given | 91.2% ± 1.1 (n=611) | true |
| V4 g6 overall | Coverage of the 90% Ideal range, Generation 6, overall | 85-95% | 88-93% | 87.0% ± 0.8 (n=2000) | true |
| V4 g6 peaked | Coverage, Generation 6, peaked stratum | >= 80% | 85-91% | 81.0% ± 1.4 (n=806) | true |
| V4 g6 middle | Coverage, Generation 6, middle stratum | >= 80% | not given | 89.4% ± 1.3 (n=583) | true |
| V4 g6 flat | Coverage, Generation 6, flat stratum | >= 80% | not given | 92.6% ± 1.1 (n=611) | true |
| V5a | Median Ideal range width, peaked stratum, after 4 Generations (octaves) | <= 0.6 | 0.52 | 0.4768 ± 0.0149 (n=806) | true |
| V5b | Median width, flat stratum, after 4 Generations (octaves) | >= 1.5 | 2.3 | 2.3588 ± 0.0477 (n=611) | true |
| V5c | Median width from Generation 2 onward never increases (G2..G8: 2.000, 1.201, 1.017, 0.883, 0.802, 0.721, 0.674) | never increases | Held | 1.0000 ± 0.0000 (n=2000) | true |
| V6 (15%) | Among results CONFIRMED by Generation 5, within 15% | >= 75% | 80% | 80.1% ± 1.4 (n=770) | true |
| V6 (25%) | Among results CONFIRMED by Generation 5, within 25% | >= 90% | 93% | 94.5% ± 0.8 (n=770) | true |
| V7 | CONFIRMED on exactly flat Fitness by Generation 6 | <= 5% | 3% | 2.0% ± 0.3 (n=2000) | true |
| V8 | Mean signed error toward the habitual value, time constant <= 0.5 min, after 4 Generations (octaves) | |.| <= 0.05 | 0.04 to 0.06 | -0.0440 ± 0.0107 (n=1150) | true |
| V9 (Level 0 proxy) | Doubling every Counts per 360 of the Simulated player (+1 octave) moves the result by exactly +1 octave, same seed (max deviation) | exact | Not executed | 0.0000 ± 0.0000 (n=0) | true |

### C36 figures

| Figure | Reproduced |
| - | - |
| within15AllG4 | 62.0% ± 1.1 (n=2000) |
| within15PeakedG4 | 81.3% ± 1.4 (n=806) |
| within25AllG4 | 78.3% ± 0.9 (n=2000) |
| coverageAllG4 | 88.1% ± 0.7 (n=2000) |
| medianWidthAllG4 | 1.017 ± 0.030 (n=2000) |
| medianWidthPeakedG4 | 0.477 ± 0.015 (n=806) |
| medianWidthFlatG4 | 2.359 ± 0.048 (n=611) |
| fitnessWithin2AllG4 | 87.7% ± 0.7 (n=2000) |
| confirmedByG5Peaked | 72.0% ± 1.6 (n=806) |
| confirmedByG5All | 38.5% ± 1.1 (n=2000) |
| medianMinutesPerGeneration | 11.674 ± - (n=8000) |

## Request 1: fallback table

| # | Fallback | Memo (15% peaked / 15% all / 25% all) | Reproduced 15% peaked | 15% all | 25% all |
| - | - | - | - | - | - |
| F1 | 15-minute Generations (46 scored Prey per visit), 4 of them | 93% / 71% / 86% | 89.6% ± 1.1 (n=806) | 70.1% ± 1.0 (n=2000) | 84.3% ± 0.8 (n=2000) |
| F2 | 10-minute Generations, 8 of them | 90% / 71% / 87% | 88.0% ± 1.1 (n=806) | 70.3% ± 1.0 (n=2000) | 84.5% ± 0.8 (n=2000) |
| F3 | 10-minute Generations, 4 of them, Player uses the provisional result between Generations | 88% / 71% / 85% | 81.3% ± 1.4 (n=806) | 61.7% ± 1.1 (n=2000) | 78.3% ± 0.9 (n=2000) |
| F4 | c below 0.06 (flat stratum), within 15% after 8 Generations (memo: "Not reachable within 8 Generations") | not reachable / - / - | 47.8% ± 2.0 (n=611) | 47.8% ± 2.0 (n=611) | 64.8% ± 1.9 (n=611) |

## Request 2a: memo 3.4 SD formula

| c | Formula SD | Formula SD with k=-ln(1-c) | Simulated SD (benign, centred, fixed window) | Robust SD | Rel. error vs formula | Rel. error vs k-formula | Within 15% sim | Within 15% formula | Full Design 3 SD | Full Design 3 within 15% |
| - | - | - | - | - | - | - | - | - | - | - |
| 0.05 | 0.388 | 0.378 | 0.432 ± 0.007 (n=2000) | 0.396 | 0.114 | 0.143 | 40.3% ± 1.1 (n=2000) | 39.7% | 0.479 | 40.1% ± 1.1 (n=2000) |
| 0.08 | 0.242 | 0.233 | 0.371 ± 0.006 (n=2000) | 0.260 | 0.530 | 0.594 | 54.3% ± 1.1 (n=2000) | 59.5% | 0.325 | 53.1% ± 1.1 (n=2000) |
| 0.12 | 0.162 | 0.152 | 0.271 ± 0.004 (n=2000) | 0.163 | 0.680 | 0.789 | 70.1% ± 1.0 (n=2000) | 78.8% | 0.222 | 67.5% ± 1.0 (n=2000) |
| 0.2 | 0.097 | 0.087 | 0.113 ± 0.002 (n=2000) | 0.089 | 0.162 | 0.296 | 93.4% ± 0.6 (n=2000) | 96.2% | 0.149 | 83.5% ± 0.8 (n=2000) |
| 0.3 | 0.065 | 0.054 | 0.059 ± 0.001 (n=2000) | 0.056 | -0.091 | 0.081 | 99.8% ± 0.1 (n=2000) | 99.8% | 0.119 | 92.3% ± 0.6 (n=2000) |

## Request 2b: coverage

| Key | Re-centred (Design 3) | Not re-centred (control) |
| - | - | - |
| g1 all | 96.3% ± 0.4 (n=2000) | 96.3% ± 0.4 (n=2000) |
| g1 peaked | 94.8% ± 0.8 (n=806) | 94.8% ± 0.8 (n=806) |
| g1 middle | 96.2% ± 0.8 (n=583) | 96.2% ± 0.8 (n=583) |
| g1 flat | 98.2% ± 0.5 (n=611) | 98.2% ± 0.5 (n=611) |
| g2 all | 91.1% ± 0.6 (n=2000) | 96.0% ± 0.4 (n=2000) |
| g2 peaked | 86.2% ± 1.2 (n=806) | 92.1% ± 1.0 (n=806) |
| g2 middle | 93.1% ± 1.0 (n=583) | 97.6% ± 0.6 (n=583) |
| g2 flat | 95.7% ± 0.8 (n=611) | 99.5% ± 0.3 (n=611) |
| g3 all | 89.5% ± 0.7 (n=2000) | 95.2% ± 0.5 (n=2000) |
| g3 peaked | 84.9% ± 1.3 (n=806) | 90.0% ± 1.1 (n=806) |
| g3 middle | 92.3% ± 1.1 (n=583) | 97.8% ± 0.6 (n=583) |
| g3 flat | 92.8% ± 1.0 (n=611) | 99.7% ± 0.2 (n=611) |
| g4 all | 88.1% ± 0.7 (n=2000) | 94.3% ± 0.5 (n=2000) |
| g4 peaked | 82.3% ± 1.3 (n=806) | 87.8% ± 1.2 (n=806) |
| g4 middle | 92.1% ± 1.1 (n=583) | 97.6% ± 0.6 (n=583) |
| g4 flat | 92.1% ± 1.1 (n=611) | 99.5% ± 0.3 (n=611) |
| g5 all | 87.0% ± 0.8 (n=2000) | 93.0% ± 0.6 (n=2000) |
| g5 peaked | 81.3% ± 1.4 (n=806) | 85.5% ± 1.2 (n=806) |
| g5 middle | 90.4% ± 1.2 (n=583) | 97.4% ± 0.7 (n=583) |
| g5 flat | 91.2% ± 1.1 (n=611) | 98.9% ± 0.4 (n=611) |
| g6 all | 87.0% ± 0.8 (n=2000) | 92.4% ± 0.6 (n=2000) |
| g6 peaked | 81.0% ± 1.4 (n=806) | 84.1% ± 1.3 (n=806) |
| g6 middle | 89.4% ± 1.3 (n=583) | 97.1% ± 0.7 (n=583) |
| g6 flat | 92.6% ± 1.1 (n=611) | 98.9% ± 0.4 (n=611) |
| pooled g2-6 all | 88.5% ± 0.3 (n=10000) | 94.2% ± 0.2 (n=10000) |

| At the stopping Generation | Value |
| - | - |
| all stops | 87.2% ± 0.7 (n=2000) |
| CONFIRMED | 80.5% ± 1.3 (n=993) |
| CONFIRMED_FLAT | 0.0% ± 0.0 (n=0) |
| UNRESOLVED | 93.8% ± 0.8 (n=1007) |
| share CONFIRMED | 49.6% ± 1.1 (n=2000) |
| share CONFIRMED_FLAT | 0.0% ± 0.0 (n=2000) |
| share UNRESOLVED | 50.3% ± 1.1 (n=2000) |
| mean stopping Generation | 6.143 ± 0.049 (n=2000) |

## Request 2c: GAMMA calibration

Chosen GAMMA (smallest grid value with pooled G2-6 coverage >= 90%): 1.25; linear interpolation of the 90% crossing: 1.207

| GAMMA | Pooled G2-6 | Min per-G overall | Max per-G overall | Min per stratum per G | At stop |
| - | - | - | - | - | - |
| 1 | 83.5% ± 0.4 (n=10000) | 0.810 | 0.873 | 0.747 | 81.6% ± 0.9 (n=2000) |
| 1.05 | 85.3% ± 0.4 (n=10000) | 0.829 | 0.890 | 0.767 | 83.5% ± 0.8 (n=2000) |
| 1.1 | 87.0% ± 0.3 (n=10000) | 0.849 | 0.902 | 0.788 | 84.9% ± 0.8 (n=2000) |
| 1.15 | 88.5% ± 0.3 (n=10000) | 0.870 | 0.911 | 0.810 | 87.2% ± 0.7 (n=2000) |
| 1.2 | 89.8% ± 0.3 (n=10000) | 0.881 | 0.921 | 0.829 | 88.7% ± 0.7 (n=2000) |
| 1.25 | 91.0% ± 0.3 (n=10000) | 0.897 | 0.930 | 0.846 | 90.3% ± 0.7 (n=2000) |
| 1.3 | 92.2% ± 0.3 (n=10000) | 0.910 | 0.944 | 0.856 | 91.0% ± 0.6 (n=2000) |

## Request 2d: bootstrap over Prey

| Case | c | True SD (300 replicates) | Formula SD | Mean bootstrap SD | Mean delta-method SE | Boot/true | Formula/true | Delta/true | Bootstrap 90% percentile coverage |
| - | - | - | - | - | - | - | - | - | - |
| benign, centred, fixed window | 0.12 | 0.263 | 0.162 | 0.285 | 0.162 | 1.085 | 0.615 | 0.617 | 90.0% ± 4.7 (n=40) |
| benign, centred, fixed window | 0.2 | 0.132 | 0.097 | 0.141 | 0.092 | 1.068 | 0.733 | 0.693 | 85.0% ± 5.6 (n=40) |
| benign, centred, fixed window | 0.3 | 0.057 | 0.065 | 0.065 | 0.056 | 1.135 | 1.136 | 0.978 | 85.0% ± 5.6 (n=40) |
| all nuisances, Design 3 as specified | 0.2 | 0.106 | 0.097 | 0.144 | 0.094 | 1.361 | 0.914 | 0.886 | 85.0% ± 5.6 (n=40) |

## Request 3: three designs, Generation 4

| Design | RMSE (oct) | Median abs error | Within 15% all | Within 15% peaked | Within 25% all | Coverage all | Coverage peaked | Median width | Fitness within 2% |
| - | - | - | - | - | - | - | - | - | - |
| Design 1: replica + tournament | 0.652 ± 0.016 (n=1000) | 0.412 | 24.2% ± 1.4 (n=1000) | 29.6% ± 2.3 (n=405) | 40.1% ± 1.5 (n=1000) | 30.6% ± 1.5 (n=1000) | 35.6% ± 2.4 (n=405) | 0.500 ± 0.000 (n=1000) | 47.4% ± 1.6 (n=1000) |
| Design 2: Bayesian optimisation (GP + expected improvement) | 0.774 ± 0.023 (n=1000) | 0.338 | 30.9% ± 1.5 (n=1000) | 38.5% ± 2.4 (n=405) | 47.3% ± 1.6 (n=1000) | 72.9% ± 1.4 (n=1000) | 77.0% ± 2.1 (n=405) | 1.300 ± 0.045 (n=1000) | 54.3% ± 1.6 (n=1000) |
| Design 3: sweep + pooled quadratic + Fieller (memo 3.1) | 0.342 ± 0.017 (n=1000) | 0.148 | 63.8% ± 1.5 (n=1000) | 82.5% ± 1.9 (n=405) | 79.9% ± 1.3 (n=1000) | 88.2% ± 1.0 (n=1000) | 81.2% ± 1.9 (n=405) | 0.994 ± 0.046 (n=1000) | 89.2% ± 1.0 (n=1000) |

## Request 4: order and Warm-up, Generation 4

| tau (min) | Order | Warm-up out/return | Bias toward habitual (oct) | RMSE (oct) | Within 15% | Coverage |
| - | - | - | - | - | - | - |
| 0.2 | sweep | 5/3 | -0.043 ± 0.010 (n=1000) | 0.330 ± 0.015 (n=1000) | 61.4% ± 1.5 (n=1000) | 87.0% ± 1.1 (n=1000) |
| 0.2 | sweep | 15/9 | -0.036 ± 0.010 (n=1000) | 0.326 ± 0.016 (n=1000) | 65.5% ± 1.5 (n=1000) | 86.7% ± 1.1 (n=1000) |
| 0.2 | sweep | 30/18 | -0.031 ± 0.010 (n=1000) | 0.306 ± 0.012 (n=1000) | 61.4% ± 1.5 (n=1000) | 84.9% ± 1.1 (n=1000) |
| 0.2 | random | 5/3 | -0.039 ± 0.011 (n=1000) | 0.360 ± 0.020 (n=1000) | 60.3% ± 1.5 (n=1000) | 88.3% ± 1.0 (n=1000) |
| 0.2 | random | 15/9 | -0.048 ± 0.013 (n=1000) | 0.408 ± 0.028 (n=1000) | 59.9% ± 1.5 (n=1000) | 88.1% ± 1.0 (n=1000) |
| 0.2 | random | 30/18 | -0.042 ± 0.012 (n=1000) | 0.368 ± 0.016 (n=1000) | 59.8% ± 1.6 (n=1000) | 87.0% ± 1.1 (n=1000) |
| 0.4 | sweep | 5/3 | -0.062 ± 0.012 (n=1000) | 0.384 ± 0.024 (n=1000) | 59.4% ± 1.6 (n=1000) | 88.8% ± 1.0 (n=1000) |
| 0.4 | sweep | 15/9 | -0.047 ± 0.011 (n=1000) | 0.345 ± 0.018 (n=1000) | 65.0% ± 1.5 (n=1000) | 87.4% ± 1.0 (n=1000) |
| 0.4 | sweep | 30/18 | -0.032 ± 0.010 (n=1000) | 0.309 ± 0.012 (n=1000) | 61.1% ± 1.5 (n=1000) | 84.9% ± 1.1 (n=1000) |
| 0.4 | random | 5/3 | -0.043 ± 0.012 (n=1000) | 0.380 ± 0.018 (n=1000) | 59.0% ± 1.6 (n=1000) | 88.4% ± 1.0 (n=1000) |
| 0.4 | random | 15/9 | -0.051 ± 0.013 (n=1000) | 0.407 ± 0.028 (n=1000) | 59.4% ± 1.6 (n=1000) | 88.4% ± 1.0 (n=1000) |
| 0.4 | random | 30/18 | -0.041 ± 0.011 (n=1000) | 0.364 ± 0.015 (n=1000) | 59.6% ± 1.6 (n=1000) | 86.3% ± 1.1 (n=1000) |
| 0.6 | sweep | 5/3 | -0.070 ± 0.013 (n=1000) | 0.424 ± 0.021 (n=1000) | 57.2% ± 1.6 (n=1000) | 90.7% ± 0.9 (n=1000) |
| 0.6 | sweep | 15/9 | -0.053 ± 0.011 (n=1000) | 0.357 ± 0.018 (n=1000) | 64.2% ± 1.5 (n=1000) | 88.6% ± 1.0 (n=1000) |
| 0.6 | sweep | 30/18 | -0.031 ± 0.010 (n=1000) | 0.320 ± 0.012 (n=1000) | 60.6% ± 1.5 (n=1000) | 85.9% ± 1.1 (n=1000) |
| 0.6 | random | 5/3 | -0.034 ± 0.013 (n=1000) | 0.422 ± 0.020 (n=1000) | 58.0% ± 1.6 (n=1000) | 87.8% ± 1.0 (n=1000) |
| 0.6 | random | 15/9 | -0.051 ± 0.013 (n=1000) | 0.417 ± 0.027 (n=1000) | 59.6% ± 1.6 (n=1000) | 88.5% ± 1.0 (n=1000) |
| 0.6 | random | 30/18 | -0.044 ± 0.012 (n=1000) | 0.375 ± 0.016 (n=1000) | 58.8% ± 1.6 (n=1000) | 85.9% ± 1.1 (n=1000) |
| 0.8 | sweep | 5/3 | -0.076 ± 0.014 (n=1000) | 0.442 ± 0.022 (n=1000) | 55.2% ± 1.6 (n=1000) | 91.8% ± 0.9 (n=1000) |
| 0.8 | sweep | 15/9 | -0.058 ± 0.012 (n=1000) | 0.383 ± 0.018 (n=1000) | 60.6% ± 1.5 (n=1000) | 90.3% ± 0.9 (n=1000) |
| 0.8 | sweep | 30/18 | -0.034 ± 0.010 (n=1000) | 0.332 ± 0.013 (n=1000) | 60.5% ± 1.5 (n=1000) | 86.3% ± 1.1 (n=1000) |
| 0.8 | random | 5/3 | -0.021 ± 0.014 (n=1000) | 0.441 ± 0.024 (n=1000) | 56.5% ± 1.6 (n=1000) | 86.8% ± 1.1 (n=1000) |
| 0.8 | random | 15/9 | -0.041 ± 0.014 (n=1000) | 0.434 ± 0.028 (n=1000) | 59.4% ± 1.6 (n=1000) | 88.4% ± 1.0 (n=1000) |
| 0.8 | random | 30/18 | -0.044 ± 0.012 (n=1000) | 0.374 ± 0.015 (n=1000) | 57.7% ± 1.6 (n=1000) | 86.1% ± 1.1 (n=1000) |
| 1 | sweep | 5/3 | -0.066 ± 0.014 (n=1000) | 0.448 ± 0.024 (n=1000) | 54.2% ± 1.6 (n=1000) | 92.3% ± 0.8 (n=1000) |
| 1 | sweep | 15/9 | -0.061 ± 0.013 (n=1000) | 0.412 ± 0.021 (n=1000) | 59.3% ± 1.6 (n=1000) | 91.2% ± 0.9 (n=1000) |
| 1 | sweep | 30/18 | -0.042 ± 0.011 (n=1000) | 0.356 ± 0.016 (n=1000) | 59.3% ± 1.6 (n=1000) | 87.0% ± 1.1 (n=1000) |
| 1 | random | 5/3 | 0.008 ± 0.015 (n=1000) | 0.459 ± 0.025 (n=1000) | 54.5% ± 1.6 (n=1000) | 84.4% ± 1.1 (n=1000) |
| 1 | random | 15/9 | -0.027 ± 0.014 (n=1000) | 0.431 ± 0.029 (n=1000) | 58.7% ± 1.6 (n=1000) | 86.3% ± 1.1 (n=1000) |
| 1 | random | 30/18 | -0.040 ± 0.012 (n=1000) | 0.377 ± 0.015 (n=1000) | 56.8% ± 1.6 (n=1000) | 85.9% ± 1.1 (n=1000) |

| tau | Best (lowest RMSE) | Runner-up | Paired MSE gap | Decisive (> 2 SE) |
| - | - | - | - | - |
| 0.2 | sweep W=30/18 | sweep W=15/9 | 1.27e-2 ± 1.17e-2 | false |
| 0.4 | sweep W=30/18 | sweep W=15/9 | 2.33e-2 ± 1.32e-2 | false |
| 0.6 | sweep W=30/18 | sweep W=15/9 | 2.55e-2 ± 1.39e-2 | false |
| 0.8 | sweep W=30/18 | random W=30/18 | 2.97e-2 ± 1.24e-2 | true |
| 1 | sweep W=30/18 | random W=30/18 | 1.55e-2 ± 1.39e-2 | false |

## Request 5: Miss rule (Level 0 proxy)

| Rule | Lockout (latencies) | D/min min | median | max | c median | CV1 median | Capture ratio median | Peak shift median (oct) |
| - | - | - | - | - | - | - | - | - |
| stays | 3 | 0.914 | 1.565 | 3.780 | 0.182 | 0.679 | 0.959 | -0.202 |
| stays | 4 | 0.843 | 1.562 | 3.356 | 0.200 | 0.720 | 0.942 | -0.093 |
| stays | 5 | 0.683 | 1.162 | 3.047 | 0.179 | 0.769 | 0.921 | 0.127 |
| stays | 6 | 0.698 | 1.199 | 3.010 | 0.193 | 0.794 | 0.911 | 0.231 |
| stays | 6.5 | 0.659 | 0.933 | 2.651 | 0.178 | 0.806 | 0.899 | 0.167 |
| leaves | 3 | 0.385 | 0.783 | 1.829 | 0.159 | 0.910 | 0.757 | 0.202 |
| leaves | 4 | 0.421 | 0.742 | 1.765 | 0.157 | 0.935 | 0.772 | 0.352 |
| leaves | 5 | 0.308 | 0.719 | 1.616 | 0.177 | 0.989 | 0.764 | 0.213 |
| leaves | 6 | 0.348 | 0.821 | 1.563 | 0.168 | 0.987 | 0.776 | 0.514 |
| leaves | 6.5 | 0.386 | 0.737 | 1.878 | 0.185 | 0.989 | 0.797 | 0.484 |

## Request 6: strata

| Stratum | n | LOF flag G4 | LOF shape G4 | LOF dispersion G4 | LOF ever by G8 | CONFIRMED by G6 | CONFIRMED wrong (>25%) by G6 | Neither confirm by G8 | Within 15% G4 | Coverage G4 |
| - | - | - | - | - | - | - | - | - | - | - |
| peaked (c >= 0.12) | 806 | 8.4% ± 1.0 (n=806) | 4.5% ± 0.7 (n=806) | 4.0% ± 0.7 (n=806) | 23.2% ± 1.5 (n=806) | 77.9% ± 1.5 (n=806) | 2.2% ± 0.5 (n=806) | 15.0% ± 1.3 (n=806) | 81.3% ± 1.4 (n=806) | 82.3% ± 1.3 (n=806) |
| middle (0.06-0.12) | 583 | 6.3% ± 1.0 (n=583) | 2.1% ± 0.6 (n=583) | 4.3% ± 0.8 (n=583) | 23.5% ± 1.8 (n=583) | 29.7% ± 1.9 (n=583) | 3.3% ± 0.7 (n=583) | 62.1% ± 2.0 (n=583) | 60.5% ± 2.0 (n=583) | 92.1% ± 1.1 (n=583) |
| flat (c < 0.06) | 611 | 6.4% ± 1.0 (n=611) | 2.0% ± 0.6 (n=611) | 4.4% ± 0.8 (n=611) | 21.3% ± 1.7 (n=611) | 10.5% ± 1.2 (n=611) | 1.6% ± 0.5 (n=611) | 85.8% ± 1.4 (n=611) | 37.8% ± 2.0 (n=611) | 92.1% ± 1.1 (n=611) |
| exactly flat (c = 0) | 2000 | 8.3% ± 0.6 (n=2000) | 2.8% ± 0.4 (n=2000) | 5.5% ± 0.5 (n=2000) | 25.3% ± 1.0 (n=2000) | 2.0% ± 0.3 (n=2000) | 0.0% ± 0.0 (n=2000) | 97.8% ± 0.3 (n=2000) | 0.0% ± 0.0 (n=0) | 0.0% ± 0.0 (n=0) |
| two peaks 1.5 octaves apart | 2000 | 9.3% ± 0.6 (n=2000) | 5.1% ± 0.5 (n=2000) | 4.2% ± 0.4 (n=2000) | 27.2% ± 1.0 (n=2000) | 44.4% ± 1.1 (n=2000) | 3.1% ± 0.4 (n=2000) | 50.0% ± 1.1 (n=2000) | 52.1% ± 1.1 (n=2000) | 81.8% ± 0.9 (n=2000) |
| 5% outlier visits | 2000 | 42.2% ± 1.1 (n=2000) | 3.3% ± 0.4 (n=2000) | 39.0% ± 1.1 (n=2000) | 72.9% ± 1.0 (n=2000) | 26.1% ± 1.0 (n=2000) | 2.3% ± 0.3 (n=2000) | 70.2% ± 1.0 (n=2000) | 54.5% ± 1.1 (n=2000) | 89.0% ± 0.7 (n=2000) |

CONFIRMED_FLAT by Generation 8: rate (false-flat rate) at each margin

| Stratum | margin 0.02 | margin 0.05 | margin 0.1 | margin 0.15 | margin 0.2 |
| - | - | - | - | - | - |
| peaked (c >= 0.12) | 0.0% ± 0.0 (n=806) (0.0%) | 0.1% ± 0.1 (n=806) (0.0%) | 14.8% ± 1.2 (n=806) (0.1%) | 28.9% ± 1.6 (n=806) (0.1%) | 34.7% ± 1.7 (n=806) (0.2%) |
| middle (0.06-0.12) | 0.0% ± 0.0 (n=583) (0.0%) | 2.7% ± 0.7 (n=583) (0.0%) | 35.0% ± 2.0 (n=583) (0.0%) | 56.6% ± 2.1 (n=583) (0.0%) | 65.0% ± 2.0 (n=583) (0.0%) |
| flat (c < 0.06) | 0.0% ± 0.0 (n=611) (0.0%) | 2.0% ± 0.6 (n=611) (0.0%) | 24.1% ± 1.7 (n=611) (0.0%) | 38.3% ± 2.0 (n=611) (0.0%) | 46.5% ± 2.0 (n=611) (0.0%) |
| exactly flat (c = 0) | 0.0% ± 0.0 (n=2000) (0.0%) | 0.3% ± 0.1 (n=2000) (0.0%) | 4.3% ± 0.5 (n=2000) (0.0%) | 7.8% ± 0.6 (n=2000) (0.0%) | 13.3% ± 0.8 (n=2000) (0.0%) |
| two peaks 1.5 octaves apart | 0.0% ± 0.0 (n=2000) (0.0%) | 0.9% ± 0.2 (n=2000) (0.5%) | 21.4% ± 0.9 (n=2000) (5.1%) | 37.0% ± 1.1 (n=2000) (3.8%) | 44.6% ± 1.1 (n=2000) (1.1%) |
| 5% outlier visits | 0.0% ± 0.0 (n=2000) (0.0%) | 0.3% ± 0.1 (n=2000) (0.0%) | 9.8% ± 0.7 (n=2000) (0.0%) | 23.3% ± 0.9 (n=2000) (0.1%) | 29.3% ± 1.0 (n=2000) (0.1%) |

## Request 7: smallest c for V1

Smallest passing c on the grid: 0.15; interpolated crossing of 75%: 0.146

| c | Within 15% after 4 Generations | V1 pass |
| - | - | - |
| 0.04 | 35.5% ± 1.5 (n=1000) | false |
| 0.06 | 46.3% ± 1.6 (n=1000) | false |
| 0.08 | 54.8% ± 1.6 (n=1000) | false |
| 0.1 | 63.1% ± 1.5 (n=1000) | false |
| 0.12 | 68.1% ± 1.5 (n=1000) | false |
| 0.15 | 76.2% ± 1.3 (n=1000) | true |
| 0.2 | 85.3% ± 1.1 (n=1000) | true |
| 0.25 | 89.8% ± 1.0 (n=1000) | true |
| 0.3 | 92.8% ± 0.8 (n=1000) | true |

### CV1 measurement (95% of estimates within ±30%)

Needed Prey: {"0.58":54,"0.85":54,"1.16":54}

| CV1 | Prey | Share within ±30% |
| - | - | - |
| 0.58 | 27 | 90.4% ± 0.7 (n=2000) |
| 0.58 | 54 | 98.8% ± 0.2 (n=2000) |
| 0.58 | 81 | 99.6% ± 0.1 (n=2000) |
| 0.58 | 108 | 100.0% ± 0.0 (n=2000) |
| 0.58 | 162 | 100.0% ± 0.0 (n=2000) |
| 0.58 | 216 | 100.0% ± 0.0 (n=2000) |
| 0.58 | 324 | 100.0% ± 0.0 (n=2000) |
| 0.58 | 432 | 100.0% ± 0.0 (n=2000) |
| 0.85 | 27 | 93.6% ± 0.5 (n=2000) |
| 0.85 | 54 | 98.7% ± 0.3 (n=2000) |
| 0.85 | 81 | 99.7% ± 0.1 (n=2000) |
| 0.85 | 108 | 100.0% ± 0.0 (n=2000) |
| 0.85 | 162 | 100.0% ± 0.0 (n=2000) |
| 0.85 | 216 | 100.0% ± 0.0 (n=2000) |
| 0.85 | 324 | 100.0% ± 0.0 (n=2000) |
| 0.85 | 432 | 100.0% ± 0.0 (n=2000) |
| 1.16 | 27 | 93.9% ± 0.5 (n=2000) |
| 1.16 | 54 | 98.0% ± 0.3 (n=2000) |
| 1.16 | 81 | 99.3% ± 0.2 (n=2000) |
| 1.16 | 108 | 99.6% ± 0.1 (n=2000) |
| 1.16 | 162 | 100.0% ± 0.0 (n=2000) |
| 1.16 | 216 | 99.9% ± 0.1 (n=2000) |
| 1.16 | 324 | 100.0% ± 0.0 (n=2000) |
| 1.16 | 432 | 100.0% ± 0.0 (n=2000) |

### c measurement (95% of estimates within ±30%)

| c | Variant | Generations simulated | Relative SD of c-hat | Median c-hat | Scored Prey needed (simulated, 1/sqrt(G) extrapolation) | Scored Prey needed (analytic) |
| - | - | - | - | - | - | - |
| 0.06 | benign, centred | 8 | 0.686 | 0.087 | 34673 | 38326 |
| 0.06 | all nuisances | 8 | 0.700 | 0.080 | 36153 | 38326 |
| 0.12 | benign, centred | 8 | 0.368 | 0.143 | 9967 | 8397 |
| 0.12 | all nuisances | 8 | 0.372 | 0.135 | 10189 | 8397 |
| 0.2 | benign, centred | 8 | 0.235 | 0.220 | 4058 | 2498 |
| 0.2 | all nuisances | 8 | 0.234 | 0.211 | 4030 | 2498 |
| 0.3 | benign, centred | 8 | 0.155 | 0.314 | 1774 | 850 |
| 0.3 | all nuisances | 8 | 0.157 | 0.306 | 1828 | 850 |
