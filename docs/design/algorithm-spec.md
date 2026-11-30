<!-- Algorithm specification v1 (design cell A, consolidation, ticket #9). Author: Chief Architect (fable, effort xhigh). Normalized by the Normalizer (sonnet); its edits E1-E23 are applied. Accepted by the Orchestrator 2026-11-30; rulings at the end. Supersedes docs/design/algorithm-memo.md. Sections 2 to 6 are the buildable specification; section 7 holds the ADR drafts as filed (with edits), section 8 the glossary proposals as applied. -->

# Report: Cell A consolidation: one buildable algorithm specification and final ADR text (#9)

Status: done

> **Reading note (orchestrator).** In this document a bare Vn is a validation criterion in section 2.5 (the V table). Claims of the scaling-law verification are written "VA1 Vn"; claims of the selection-statistics verification are Rn and Ln.

## Answer

Acceptance items 1 to 8 are sections 1 to 8 below; item 9 is the "Change requests" section. Nothing was written to disk. Web fetches: 3 of 5 used (Zhang 2017 abstract, read; Parker 2021 full text, one timeout and one read).

What changes against the memo, in one list:
- **Clock.** Clamp 100 to 400 ms (floor was 120), fallback 150 ms (was 200).
- **Niche numbers.** Cycle number 14.7 (was 13). Turn number is an upper anchor with a projection factor ρ = 1. Reversal number is a free design parameter, no longer called dragonfly-derived. The "7 pixels" claim is withdrawn.
- **Miss rule.** Prey stays, Lockout of 3 latencies, now always served in full. Frozen and published, because it is part of the definition of the peak.
- **Estimator.** GAMMA 1.21. Only the inflated Fieller set ships as the interval.
- **Flat top.** CONFIRMED_FLAT is retired. FLAT_TOP is a one-sided bound on Peakedness, applied only when the peak is not located.
- **Headline condition.** ADR-0006's goals hold for Peakedness c ≥ 0.15 (was 0.12). The peaked stratum moves to c ≥ 0.15.
- **First PI experiment.** "Measure c first" is replaced by a PI pilot of about 50 minutes of play.
- **ADR-0006.** Needs a wording amendment (AM3): "narrows" is false for flat Players.

### 1. Disposition table

| # | Finding | Disposition | New value, reason, or experiment |
| - | - | - | - |
| 1 | VA1: Θ is an upper anchor | Adopted | Tiers stay 3.5°, 10°, 20° per latency, restated as an upper anchor. New projection factor ρ in (0, 1] multiplies all tiers and the burst cap; v1 ρ = 1; ρ is the first dial lowered if the Niche is too hard |
| 2 | VA1: τ_p basis and clamp floor | Adopted | Floor 120 → 100 ms; fallback 200 → 150 ms; ceiling 400 ms kept. Basis restated as correction-onset latency, not the 221 ms tracking delay (section 6) |
| 3 | VA1: K is 12% low | Adopted | K 13 → 14.7 (0.44 s ÷ 0.030 s); dial 13 to 20 kept. The "400 ms or less" review figure no longer sets K |
| 4 | VA1: F is unanchored | Adopted | F = 8, 4, 2.5 (minimum 1.5) kept as free design parameters (E5) and removed from the dragonfly-derived list. Sensitivity of the peak to F is in ST-15 |
| 5 | VA1: 0.5° is 6.66 px at 1080p | Adopted | "At least 7 pixels" withdrawn. 0.5° stays in camera degrees. Pixel size at screen centre is computed per Player, recorded, and flagged under 6 px |
| 6 | VA1: two fast Deck cells out of range | Rejected (wording corrected) | Cells kept: the invariant matched is the Slip number, and Σ = 11 is 0.21 SD above the fruit-fly mean Σ (E5 arithmetic on neuro #9). The 2°/Σ 11 cell loads the low-sensitivity side of Fitness. Text now says 367°/s is 5°/s above mosquito +1 SD and 733°/s is 2.0 SD above the fruit-fly mean. Peak shift without the cell: ST-15 |
| 7 | VA1: 97% anchor should be 95% | Adopted | Difficulty anchor restated as 0.83 to 0.95 (Combes 2012 Table 1). The check band 0.75 to 0.95 is unchanged |
| 8 | VA1: Combes 2012 locators for neuro row 2 | Adopted | Change request OR-3: p.908, p.909 with Fig. 5B, pp.911-912 |
| 9 | VA2: GAMMA ≈ 1.21 | Adopted | GAMMA = 1.21 (interpolated between grid values 1.20 and 1.25; E5 until ST-1 confirms) |
| 10 | VA2: c threshold 0.15 | Adopted | Headline condition c ≥ 0.15 (crossing 0.146). Peaked stratum redefined as c ≥ 0.15 |
| 11 | VA2: k = −ln(1−c) in the SD formula | Adopted | Formula uses k; planning only, not a bound |
| 12 | VA2: meaning of CONFIRMED_FLAT | Adopted | Retired; replaced by FLAT_TOP (section 3) |
| 13 | VA2: lack-of-fit blind spot, 8.4% false alarm | Deferred | Two-peak detection experiment (ST-10). Until then the check stays as built and the blind spot is a published limit |
| 14 | VA2: stopping and coverage interaction | Deferred | Stop-coverage experiment (ST-5). Adopted now: coverage is validated at the stopping Generation by status (V4b); 80.5 ± 1.3% among CONFIRMED fails its ≥ 85% mark |
| 15 | VA2: which interval SD ships | Adopted | Only the GAMMA-inflated Fieller set ships. No SD is shown. The formula is for planning; the bootstrap is an offline cross-check |
| 16 | VA2: V8 sign and adaptation rationale | Adopted | V8 is two-sided (magnitude ≤ 0.05 octave, either direction). The Sweep is justified by lower RMSE than random order, not by cancelling a pull toward the Current sensitivity |
| 17 | VA2: F3 shows no gain | Adopted | F3 withdrawn as a remedy. Using the provisional result between Generations stays allowed (PI round 5) and is recorded. Familiarity-follows-use variant: ST-12 |
| 18 | VA2: measuring c on one Player is impractical | Adopted | Withdrawn; replaced by the PI pilot (section 4) |
| 19 | VA2: the Miss rule moves the peak | Adopted | One rule chosen and frozen: Prey stays, Lockout 3 latencies, served in full (section 5) |
| 20 | VA2: V-table values and 11.7-min Generation | Adopted | Reference values replaced: V3 87.7, V4 peaked 81.0 at G6, V5a 0.477, F1 89.6 (15% peaked), F2 84.5 (25% all), median Generation 11.7 min at a 200 ms clock |
| 21 | VA2: Warm-up 15/9 against 30/18 | Deferred | Equal-time Warm-up comparison (ST-7). 15/9 stays |
| 22 | VA2: first-Generation range gap | Adopted | Generation 1 yields a range from the same estimator (coverage 96.3 ± 0.4%). Its width was never archived (ST-6). The coarse first Generation is dropped from v1 |

### 2. Consolidated specification (v1)

Source keys. neuro #n and motor #n are rows of the research notes. "VA1 Vn" is a claim of `docs/design/verification/scaling-law.md`. Rn and Ln are claims of `docs/design/verification/selection-statistics.md`. Every E4 value comes from `packages/analysis/scripts/experiments.ts`, seed 1, curve-level model `packages/analysis/src/simulatedPlayer.ts`, data `packages/analysis/results/experiments-seed1.json` (key named in brackets). "Design" means an E5 design value. An octave is a factor of 2 in Counts per 360; x = log2(Counts per 360). A "latency" is one Loop latency τ_p.

#### 2.1 Niche generator

Scaling law. Times are scaled; angles are not.
1. Prey angular speed ω = Σ·θ / τ_p.
2. Heading rate Ω = ρ·Θ·m / τ_p.
3. Prey lifetime T_life = K·τ_p.
4. Lockout = P·τ_p; gap between Prey = I·τ_p; mean time between turn reversals = F·τ_p.
5. θ, spawn eccentricity and every other angle stay in camera degrees.

The path radius ω/Ω contains no τ_p, so every Player sees the same paths on a different clock (E5, memo A28).

| Parameter | v1 value | Level | Source and note |
| - | - | - | - |
| Dragonfly latency τ_d | 30 ms | E1 | neuro #3 (wing response, Abstract) |
| Loop latency τ_p | Latency probe median, clamped to 100–400 ms, fixed for all Generations | E5 | Clamp ends rest on Parker et al. 2021, Introduction (E1 passage, CA1) |
| Fallback clock | 150 ms | E5 | Upper end of the 100–150 ms correction latency (CA1) |
| Field of view | Horizontal field of view of the Player's main game, default 103°, fixed, recorded | E5 (design; PI decision, grilling round 3) | Memo Normalizer note B; 103° from motor #12 |
| Angles | Camera degrees; yaw and pitch use the same degrees per count | — | ADR-0002 |
| Prey size θ | 0.5°, 1.0°, 2.0° | E5 levels | neuro #9 (E1: about 1°, rarely over 3°), #11 (E2: 1–2°) |
| Pixel size of 0.5° | Recorded per Player; flagged under 6 px. 6.66 px at 1080p and 103°; 4.74 px at 1366 wide | E5 | VA1 V24; flag threshold is design |
| Slip number Σ | 4, 7, 11 | E5 levels | Anchor Σ_d = 5.6 and 9.7 (E5 arithmetic on neuro #9); 6.2–8.8 if Combes 2013's size labels are swapped (VA1 V26). Idea credited to Martin et al. 2021 (E1, VA1 V16, V17) |
| Turn number Θ | Calm 3.5°, routine 10°, erratic 20° per latency; an upper anchor | E5 on E1 | 3D per-sequence median turning 115.0–665.7°/s × τ_d (VA1 V2: Combes 2012 p.909 text, Fig. 5B, n = 36). The 2D equivalent is at most this (VA1 V10) |
| Projection factor ρ | 1 (dial above 0, up to 1) | E5 | VA1 request 2; design |
| Burst multiplier m | Log-normal, median 1, σ of ln m = 0.4, capped at 2.5, redrawn at each reversal | Cap value E5 on E1 (VA1 V5); rest E5 | 2.5 × median is the source's evasive cut-off (VA1 V5: Combes 2012 Fig. 2 caption p.907) |
| Reversal number F | 8, 4, 2.5 by tier; minimum interval 1.5 latencies | E5, unanchored | The source has no reversal statistic (VA1 V8, E1). Free design parameter |
| Evasion | None; Prey ignores the Player | E1 basis | neuro #2 and ruling 2 |
| Cycle number K | 14.7 (dial 13–20) | E5 on E1 | 0.44 ± 0.18 s take-off to capture (VA1 V11: Combes 2012 p.908) ÷ τ_d |
| Spawn | Uniform 5°–25° from the crosshair, any direction, any heading | E5 | neuro #6 (E2), motor #12, #20 |
| Gap number I | Uniform 2–4; not on the Fitness clock | E5 | Same for every Candidate |
| Lockout P | 3 latencies; Prey stays; served in full | E5 | Section 5; memo A32 and R9 (both E5) |
| Background | Sky-like, low contrast, no Prey-sized clutter | E5 on E1 | neuro #14 |
| Probes (distractor, occlusion, jump) | None in scored Decks; allowed in Warm-up Prey only; parameters not set in v1 | E5 | neuro #12, #13 |
| Link | Zero added latency and jitter | E5 (design) | ADR-0003; map #4 Link decision |
| Deck | 27 Prey: 3 sizes × 3 Slip numbers × 3 turn tiers; fresh order, spawn and paths per Visit | E5 | Memo A33 (E5) |
| Difficulty check | Capture ratio at the best Candidate between 0.75 and 0.95 | E5 on E1 | Anchor 0.83–0.95 (VA1 V13: Combes 2012 Table 1, p.908) |
| Mouse input | Unadjusted counts; otherwise the session is refused or flagged | E5 | Memo risk 10; ADR-0002 |

Generator rules (E5 design unless a table row says otherwise).
1. A Prey appears at its spawn position and moves on the view sphere at constant angular speed ω.
2. Its heading turns at rate s·ρ·Θ·m/τ_p. The sign s flips at each turn reversal. Reversal intervals are 1.5 latencies plus an exponential with mean F − 1.5 latencies.
3. A Strike is a Capture when the angle between the view direction and the Prey's centre is at most θ/2; otherwise it is a Miss.
4. After a Capture the Prey is gone. After a Miss the Prey stays and no Strike is accepted for P latencies.
5. A Prey not captured leaves at T_life. The Player may let it go without a Strike.
6. The next Prey appears after the gap. A Candidate changes only inside a gap, with no cue.
7. Fitness clock per Prey: the time it was available, plus any Lockout not yet served when it left. Fitness of a Visit = 60 × Captures ÷ minutes of Fitness clock.
8. Logged per Prey: Deck cell, Capture (0 or 1), Fitness-clock time, Strike times, Miss count, whether no Strike was made. Logged per frame: view angles, Prey angles, raw counts.

Frozen and dialled numbers. The Deck, Σ, P and the clock rule define the estimand and are frozen. ρ, K and F are difficulty dials. They may change only between protocol versions, on the difficulty check alone. If the Niche is too hard, they move in the order ρ, K, F; if it is too easy (Capture ratio above 0.95), K moves toward 13 and then F falls toward its 1.5-latency minimum, while ρ never exceeds 1, because the Turn number is an upper anchor. No dial is turned on Fitness-against-Candidate data.

Latency probe (E5 design). It runs once, before Generation 1.
- 40 unscored Prey at the Current sensitivity: size 1°, Σ = 7, K = 14.7, timed on the fallback clock.
- Each makes one heading step of 90°, left or right at random, 4 to 10 latencies after it appears.
- τ_p is the median time from the frame that displayed the step to the onset of the corrective view rotation. Display and input delay are included.
- The probe is reliable when at least 30 Prey yield an onset and the interquartile range is at most half the median. Otherwise the fallback clock is used.
- Onset detection belongs to the telemetry ticket (EN-2).

Where the analogy is strained (E5, from memo 2.5): the dragonfly's gain is fixed and the Player's is learned; a human movement takes about two latencies, a dragonfly's about one; Prey size is a design axis, not derived; K describes the flight, not the head tracking before take-off; the Strike has no dragonfly counterpart; depth is not recreated; kinematic and neural data come from different families; retinal size is not controlled.

#### 2.2 Selection

| Constant | Value | Level | Source |
| - | - | - | - |
| Candidates per Generation, M | 4 | Design; validated as a set at E4 | R1 [vTable] |
| Window half-width W0; floor W_MIN | 1.0; 0.75 octave | Same | R1 |
| Warm-up Prey N_W1; N_W2; N_FIRST | 15 on a Candidate's first Visit in a Generation; 9 on its return Visit; 18 more on the Generation's first Visit | Same; equal-time comparison pending (ST-7) | R8 [orderWarmup] |
| Scored Prey per Visit, N_S | 27 (one Deck) | Same | R1 |
| Generation size | 8 Visits, 330 Prey, 216 scored | E5 arithmetic | — |
| Confidence CONF | 0.90 | E5 (design; PI ruling) | PI grilling round 5, ruling 6 |
| Inflation GAMMA | 1.21 | E5 (interpolated between E4 grid points; ST-1 confirms) | R5 [gamma]: pooled coverage 89.8 ± 0.3% at 1.20 and 91.0 ± 0.3% at 1.25 |
| G_MIN; G_MAX | 3; 8 | Design; R1 | — |
| WIDTH_CONF; STABLE | 0.6; 0.15 octave | Design; R1 | — |
| Lack-of-fit level | 0.05, split equally over shape and dispersion | Design | R10 [strata] |
| C_FLAT; flat level; G_FLAT_MIN | 0.15; 0.05 one-sided; 4 | Design. C_FLAT equals R11's threshold (E4) | Section 3; error rates pending (ST-4) |

```
START (once per Player)
  x_c <- log2(Current sensitivity)      # from In-game sensitivity and Yaw per count; else
                                        # log2(2 x counts in one comfortable full swipe) (E5)
  w <- W0;  tau_p <- LATENCY PROBE;  the Niche is fixed from here on;  D <- {}

GENERATION g (one session)
  C <- { x_c - w,  x_c - w/3 + j1,  x_c + w/3 + j2,  x_c + w },   j1, j2 ~ U(-w/9, +w/9)
  order <- C ascending or descending (fair coin), then the reverse        # Sweep: 8 Visits
  for each Visit to Candidate c:
    set Counts per 360 to 2^c inside a gap, with no cue
    WARM-UP: N_W1 Prey (first Visit to c in this Generation) or N_W2 (return),
             plus N_FIRST on the Generation's first Visit; unscored
    SCORED:  one Deck; per Prey record (Capture, Fitness-clock time T)
    log F <- ln( 60 * sum(Capture) / sum(T) )      # a Deck with no Capture uses 0.5
    v     <- delta-method variance of log F from the per-Prey (Capture, T) pairs,
             floored at 1 / N_S^2
    D     <- D + (g, c, session time at mid-Deck, log F, v)

ESTIMATE(D)                                         # measured Fitness only (ADR-0008)
  weighted least squares, weights 1/v:
    log F = m_g + d_g (t - tbar_g) + b (x - xbar) + a (x - xbar)^2
    # one level m_g and one time slope d_g per Generation
  df <- visits - (2G + 2)
  V  <- GAMMA^2 * (RSS / df) * (X'WX)^-1, entries for (a, b)
  t2 <- t(1 - (1 - CONF)/2, df);   t1 <- t(0.95, df)
  x_hat <- xbar - b/(2a) if a < 0,
           else the Candidate with the highest mean log F after removing m_g and d_g
  R <- xbar + { u : (b + 2au)^2 <= t2^2 (V_bb + 4u V_ab + 4u^2 V_aa) }
       when that set is a bounded interval around a maximum; otherwise R <- [lo, hi]
       # lo, hi: span of every Candidate shown so far
  clip x_hat and R to [lo, hi]
  c_U <- 1 - exp( -( -a + t1 * sqrt(V_aa) ) )       # upper bound on Peakedness
  lack of fit, flagged if either rejects at half the lack-of-fit level:
    shape:      F test of the quadratic against one mean per Candidate per Generation
    dispersion: chi-square test of replicate scatter against the per-Prey variances

AFTER GENERATION g
  survivors <- Candidates inside R                  # reported; all data stay in D
  status <-
    PROVISIONAL  if g < G_MIN
    CONFIRMED    if R is bounded, width(R) <= WIDTH_CONF,
                    |x_hat(g) - x_hat(g-1)| <= STABLE, and lack of fit is not flagged
    FLAT_TOP     else if g >= G_FLAT_MIN, lack of fit is not flagged,
                    width(R) > WIDTH_CONF, c_U < C_FLAT,
                    |b| <= t2 * sqrt(V_bb), and a - t1 * sqrt(V_aa) <= 0
    UNRESOLVED   else if g = G_MAX
    PROVISIONAL  otherwise; Selection continues
  report: Ideal sensitivity 2^x_hat, Ideal range [2^R.low, 2^R.high], status,
          and c_U when the status is FLAT_TOP
  next:   x_c <- x_hat;   w <- clamp(1.25 * half-width(R), W_MIN, W0)
```

Notes.
- **Generation 1.** The same ESTIMATE runs on its 8 Visits (df = 4). The range is the Fieller interval when bounded, otherwise the whole first Window (2 octaves). Coverage at Generation 1 is 96.3 ± 0.4% (E4, [coverage], "g1 all"). Its median width was not archived (ST-6). v1 has no coarse first Generation; a Player without a known Current sensitivity starts from the swipe seed (E5).
- **Width over Generations.** Overall median width at Generations 2 to 8: 2.000, 1.201, 1.017, 0.883, 0.802, 0.721, 0.674 octaves (E4, R1). A flat Player's range can widen as the Window explores: the flat-stratum median is 2.36 at Generation 4 against a 2-octave first Window (E4, R1).
- **Generations to a result.** 72.0 ± 1.6% of the c ≥ 0.12 stratum is CONFIRMED by Generation 5, and 38.5 ± 1.1% of the whole population; the mean stopping Generation is 6.14 (E4, R1, R4; GAMMA 1.15).
- **Duration.** The median Generation lasts 11.7 min in the curve-level model at a 200 ms clock (E4 output of an E5 timing choice, so E5 as a forecast). Duration scales with the clock (E5; section 6).
- **Fitness noise.** Every scored Visit faces the same 27 cells. Each Visit's own per-Prey variance weights the fit. All Generations are pooled, each with its own level. Edge Candidates supply the lever arm.
- **Adaptation.** Warm-up before every scored Deck; blind Candidates; a Sweep, so each interior Candidate is approached once from each side; one time slope per Generation; Generations in separate sessions. Adjacent Candidates sit 0.44 to 0.89 octave apart at w = 1 (E5 arithmetic).
- **Why the Sweep.** With the 15/9 Warm-up its RMSE was below random order at every adaptation time constant tested: 0.326 to 0.412 against 0.408 to 0.434 octave (E4, R8). Residual bias runs away from the Current sensitivity, −0.03 to −0.08 octave, in both orders (E4, R8).
- **Survivors and the Window.** Survivors' range centres and scales the next Window. The floor W_MIN keeps edge Candidates outside a narrow Ideal range on purpose, for lever arm.
- **Between Generations.** The Player may use the provisional result (PI round 5). The app records the Counts per 360 in use.
- **Interval.** Only the GAMMA-inflated Fieller set ships. Against the true SD, the delta-method SE reads 0.65 to 0.92 and the bootstrap 1.11 to 1.33 (E4, R6 [bootstrap], after review fixes).
- **Planning formula, not shipped.** SD(x̂) ≈ CV1 / (2·k·w·√(0.556·N·G)) with k = −ln(1−c) and N = 216. It tracks the robust SD of the benign case within +2% to +12% (E5 arithmetic on E4, R3 [formula]). It is not a bound: the full design's SD is 0.119 to 0.479 octave over c = 0.30 to 0.05 (E4, R3).
- **Known limits.** The quadratic cannot see two peaks placed symmetrically in the Window: flag rate 9.3% against 8.4% false alarm (E4, R10). Coverage among CONFIRMED results is 80.5 ± 1.3% at GAMMA 1.15 (E4, R4). Both are open (ST-10, ST-5).

#### 2.3 Instruments (read-only; none enters Selection, ADR-0010)

- I1 Predictive against reactive decomposition; prediction index = 1 − predictive delay ÷ reactive latency.
- I2 Proportional-navigation form: gain and delay fit per Candidate.
- I3 Model-matched gain, used as an adaptation index after each switch.
- I4 Log of Prey let go without a Strike, by Deck cell.
- I5 Submovement count and first-movement speed per Candidate.
- I6 Noise and ceiling parameters, for tuning the mechanistic Simulated player.

The Latency probe is not an Instrument of Selection. It sets the Niche's clock once.

#### 2.4 Simulated players

Curve-level model (Level 0 in code; built). Its peak is known exactly.

| Parameter | Value | Level | Source |
| - | - | - | - |
| Peakedness c (mean of the two sides) | Log-uniform 0.03–0.30 | E5 | Memo 6; motor #13 argues for the low end |
| Asymmetry (low side ÷ high side) | Log-uniform 0.5–2 | E5 | Memo 6 |
| Curve shape | Log-quadratic on each side, k = −ln(1 − c_side) | E5 | VA2 choice |
| Current sensitivity minus peak | Normal, SD 0.5 octave, clipped at ±1 | E5 | Memo 6; motor #18 |
| Per-Prey noise CV1 | Uniform 0.58–1.16 | E5 | Memo A31 |
| Capture ratio per Prey | Uniform 0.80–0.95 | E5 | VA2 choice |
| Adaptation | Exponential, time constant log-uniform 0.2–1.0 min; each Generation starts adapted to the Current sensitivity | E5 | Memo 6; A12, A16 |
| Misadaptation loss | 0.5–2 per squared octave, in log Fitness | E5 | Memo 6 |
| Familiarity | 0–5% of Fitness at the Current sensitivity, Gaussian, SD 0.5 octave | E5 | Memo 6; motor #18, #19 |
| Drift; first minute; day | Random walk SD 5% per 10 min; 8% linear rise; SD 7% per Generation | Sizes E5 | Existence: motor #19 (E1) |
| Timing | Clock 200 ms; mean Fitness-clock time per Prey at the peak 1.255 s; gap 2–4 latencies | E5 | VA2 choice; clock becomes a parameter (ST-8) |
| Strata | Peaked c ≥ 0.15; middle 0.06–0.15; flat below 0.06 | Boundary E4 | R11; the code still uses 0.12 (ST-2) |
| Special strata | Exactly flat; two peaks 1.5 octaves apart, second 0.85–1.0 as high; 5% outlier Visits with Fitness × 0.4–0.7 | E5 | VA2 choices |
| Known Ideal sensitivity | Maximiser of the curve including Familiarity; the peak without it is also recorded | Not a claim (definition) | ADR-0013 |

Mechanistic model (Level 1 in code; not built). It plays the shipped Niche module and emits counts (ADR-0007). It works in camera degrees, so field of view does not enter and V10 does not test it.

| Parameter | Range (default) | Level | Source |
| - | - | - | - |
| Loop latency | 100–400 ms (150) | E5 | Spans the clamp |
| Hidden CPI | 400–3,200 | E5 | Selection never sees it |
| Signal-dependent noise | Endpoint SD 0.04–0.12 of movement size (0.08) | Value E5 | Principle: motor #25 (E1) |
| Fixed noise floor | 0.05–0.30 mm (0.15); hold tremor half of it | Range E5 | motor #6 (E1: about 0.2 mm) |
| Speed ceiling | 500–2,400 mm/s (1,000) | E5 on E1 | motor #4 |
| Range ceiling | 100–300 mm (200); 0.3 s to lift and recentre | E5 | motor #6, #20 |
| Submovement duration | Largest of 80 ms, 50 ms + 60 ms per bit, and the speed-ceiling limit | E5 | motor #16 (E1: 80 ms) |
| Gain adaptation | Error shrinks 3–20% per submovement (10%) | Rate E5 | Existence: memo A12 (E1) |
| Prediction | Extrapolates the Prey along its arc for one latency | E5 | Memo A11 |
| Strike rule | Strike when estimated error plus z × own uncertainty is inside the Prey, z 0.5–2; lets go Prey it cannot reach | E5 | Memo 6 |
| Lapses | 0–3% of Prey ignored | E5 | Memo 6 |
| Known Ideal sensitivity | Reference sweep of 41 log-spaced values over ±2.5 octaves, at least 20,000 Prey each; Monte Carlo error ≤ 0.02 octave | E5 until executed | Memo 6 |

#### 2.5 Validation criteria

Population: 2,000 curve-level Simulated players per scenario, fixed seeds; 200 mechanistic ones through the shipped modules. Reference values are E4 at seed 1 with GAMMA 1.15 and the old peaked boundary (c ≥ 0.12). ST-1, ST-2 and ST-4 regenerate them. Pass marks do not move to fit results.

| # | Criterion | Pass mark | Reference (E4) |
| - | - | - | - |
| V1 | Within 15% of the known peak, peaked stratum, after 4 Generations | ≥ 75% | 81.3 ± 1.4% (R1) |
| V1b | Same, every Player at c = 0.15 | ≥ 75% | 76.2 ± 1.3% (R11) |
| V2 | Within 25%, whole population, after 4 Generations | ≥ 75% | 78.3 ± 0.9% (R1) |
| V3 | Fitness at the result within 2% of peak Fitness, whole population, after 4 Generations | ≥ 85% | 87.7 ± 0.7% (R1) |
| V4a | Coverage of the Ideal range at each of Generations 2–6 | 85–95% overall; ≥ 80% per stratum | 91.1, 89.5, 88.1, 87.0, 87.0%; peaked minimum 81.0 ± 1.4% (R1) |
| V4b | Coverage at the stopping Generation | 85–95% overall; ≥ 85% among CONFIRMED | 87.2 ± 0.7% overall; 80.5 ± 1.3% among CONFIRMED: fails (R4) |
| V5a | Median Ideal range width, peaked stratum, after 4 Generations | ≤ 0.6 octave | 0.477 ± 0.015 (R1) |
| V5b | Median width, flat stratum, after 4 Generations | ≥ 1.5 octaves | 2.359 ± 0.048 (R1) |
| V5c | Overall median width from Generation 2 on | Never increases | Held (R1) |
| V6 | Among results CONFIRMED by Generation 5 | ≥ 75% within 15%; ≥ 90% within 25% | 80.1 ± 1.4%; 94.5 ± 0.8% (R1) |
| V7 | CONFIRMED on exactly flat Fitness by Generation 6 | ≤ 5% | 2.0 ± 0.3% (R1) |
| V8 | Mean signed error along the direction of the Current sensitivity, time constant ≤ 0.5 min, after 4 Generations | Magnitude ≤ 0.05 octave, either sign | −0.044 ± 0.011, away from it (R1) |
| V9 | Doubling the hidden CPI doubles the result in Counts per 360 exactly | Exact | Curve-level proxy: deviation 0 (R1) |
| V10 | V1–V4 on the mechanistic model | Marks lowered by 5 points | Not executed |
| V11 | FLAT_TOP by Generation 8 among Players with c ≥ 0.15 | ≤ 5% | Not measured (ST-4) |
| V12 | FLAT_TOP by Generation 8 on exactly flat Fitness | ≥ 50%, else the rule is redesigned | Not measured (ST-4) |
| V13 | RMSE at Generation 4 below our baseline implementations of a tournament and of Gaussian-process optimisation | Lower than both | 0.342 against 0.652 and 0.927 octave (R7) |

Fallbacks if V1–V3 fail on the mechanistic model (E4, R2, share within 15% peaked / within 15% all / within 25% all):
- F1, 46 scored Prey per Visit, 4 Generations: 89.6 / 70.1 / 84.3%.
- F2, 8 Generations: 88.0 / 70.3 / 84.5%.
- F4, c below 0.06: 47.8 ± 2.0% within 15% after 8 Generations. The headline is then the Ideal range with a flat top.

### 3. Flat top

**Rule.** After Generation g the result is "your Ideal range, and the top is flat" when all of these hold:
1. g ≥ G_FLAT_MIN (4).
2. The result is not CONFIRMED and the lack-of-fit check is not flagged.
3. The peak is not located: the Ideal range is wider than WIDTH_CONF (0.6 octave).
4. The one-sided 95% upper bound on Peakedness, c_U, is below C_FLAT (0.15).
5. The fitted slope at the centre of the data is not credibly non-zero, and the curvature is not credibly that of a minimum.

The report gives the Ideal range and c_U: "one octave from your best value you would lose less than c_U of Fitness". The point estimate is shown as not resolved.

**Why it replaces CONFIRMED_FLAT.** The old rule bounded the Fitness spread inside the Ideal range. That is easiest to satisfy when the range is narrow, so it fired on located peaks, not flat tops. Measured (E4, R10 [strata]):
- At the memo's 2% margin it never fired in any stratum.
- At a 10% margin it fired on 14.8% of peaked and 35.0% of middle Players, against 4.3% of exactly flat ones.
- Every firing at the 10% margin was on a bounded range (share 1.00 in all six strata).

The new rule tests the one quantity that says "no peak worth locating": curvature. It applies only when the range is wide.

**Why C_FLAT = 0.15.** It is the Peakedness below which fewer than 75% of Players are located within 15% in 4 Generations (E4, R11). A flat-top result therefore means "credibly below the Peakedness at which this method finds peaks".

**Error rates measured by VA2 that still apply (E4).**
- False peak on exactly flat Fitness: CONFIRMED by Generation 6 in 2.0 ± 0.3% (R1).
- Exactly flat Players end with neither confirmation by Generation 8 in 97.8%. These are the Players the new rule must catch (R10).
- Flat stratum: 10.5% CONFIRMED by Generation 6; 1.6% of the stratum is CONFIRMED more than 25% from the peak (R10).
- Coverage of results that end UNRESOLVED: 93.8 ± 0.8% (R4).

**Not measured: change request ST-4.** The new rule's firing rate on flat Players, its false rate at c ≥ 0.15, and its behaviour on the two-peak and outlier strata. Marks V11 and V12 apply. The two-peak stratum is the known risk: two near-equal peaks look shallow to a quadratic.

### 4. First PI experiment: the PI pilot

It replaces "measure c on the PI first". Measuring c to ±30% needs about 10,000 scored Prey at c = 0.12, about 46 Generations (E5, R12).

**Budget assumed.** About 50 minutes of play over a week: one sitting of about 4 minutes, then 4 Generations of about 12 minutes on separate days (E5 forecast from the 11.7-min figure). The pre-declared reading can extend to Generation 6 (about 74 minutes in total) or Generation 8 (about 98 minutes), at a 200 ms clock. The PI should confirm this budget.

| Stage | Play | Readout |
| - | - | - |
| Sitting 0 (needs only the Niche) | Latency probe (40 Prey), then 18 Warm-up and 54 scored Prey at the Current sensitivity | τ_p; CV1; Capture ratio; minutes per Prey |
| Generations 1–4 | Selection as specified | Provisional result, Ideal range and status after each; adaptation index after each switch; dispersion check |
| Optional Generations 5–8 | Same | A final status, including FLAT_TOP |

**What it can establish.**
- The PI's Loop latency on the PI's setup (E3). This is the first like-for-like human number for the clock, and it tests the probe's reliability rule.
- CV1 at the Current sensitivity to about ±30% from 54 scored Prey (E5, R12), against the planning range 0.58 to 1.16.
- Whether the Niche's difficulty is in band (Capture ratio 0.75 to 0.95), before any Candidate is compared. If not, the dials move by the rule in section 2.1 (too hard: ρ, K, F; too easy: K, then F) and the pilot restarts.
- The real Generation duration, against 11.7 min in simulation.
- Whether real per-Prey noise matches the estimator's variance model (dispersion check), and whether Warm-up is long enough (adaptation index).
- Which regime the PI is probably in. In simulation a CONFIRMED result by Generation 6 occurs for 77.9% of peaked Players, 10.5% of flat ones and 2.0% of exactly flat ones (E4, R10): a ratio of about 7 to 1 between peaked and flat (E5 arithmetic, on the simulated population's log-uniform c prior). Median range width after 4 Generations is 0.48 octave for peaked Players and 2.36 for flat ones (E4, R1).

**What it cannot establish.**
- c itself. After 8 Generations the relative SD of the c estimate is 0.37 at c = 0.12 and 0.69 at c = 0.06, and its median is biased upward (E5, R12).
- That Players in general have c ≥ 0.15. It is one Player.
- Coverage of the Ideal range. The PI's true peak is unknown.
- That the result carries over to ordinary aiming. That is the Benchmark's job.

**Pre-declared reading.** CONFIRMED by Generation 6: proceed to Participants. Range wider than 1.5 octaves after 4 Generations: treat as the flat regime; continue to Generation 8 for a FLAT_TOP decision and report under the flat-top headline. Anything between: continue to Generation 8. Sessions are exported and committed with no personal identifiers (ADR-0009). Operating characteristics for this reading are in ST-11.

### 5. Miss rule

**Chosen.** After a Miss the Prey stays. The Strike is locked for 3 latencies. The Lockout is always served in full on the Fitness clock, even if the Prey leaves first.

**Why a choice is needed.** ADR-0001 defines the Ideal sensitivity as the peak of Fitness. ADR-0005 defines Fitness with a Miss cost. The Miss rule is therefore part of the definition of the answer, not a nuisance setting. In the Statistician's proxy the median peak sits between −0.31 and +0.50 octave depending on rule and Lockout (E5, R9). Neither peak is "the" correct one.

**Grounds, none of which looks at where the peak lands.**
1. ADR-0005 reads literally: "each Miss costing a fixed time penalty". Under "stays" a Miss costs time and nothing else. Under "leaves" it also costs the Prey, which ADR-0005 does not describe.
2. Serving the Lockout in full makes the penalty exactly fixed. The proxy as built lets a Miss just before a Prey leaves go unpaid (`src/missProxy.ts`, lines 67–75).
3. Discriminability per minute: "stays" at 3 latencies gave a median 1.548 against 0.715 for "leaves", and won at every Lockout (E5, R9). The memo's scratch result points the same way (E5, A32).

**Against it.** "Leaves" is closer to a failed dragonfly pursuit, where the prey is lost. The Strike is already the most strained part of the analogy (memo 2.5).

**Safeguards.** The rule is frozen and published with the Niche before any Player data are read. The study says "Ideal sensitivity in the Niche" (PI round 5). The peak's shift between Lockouts of 3 and 6.5, and between "stays" and "leaves", is measured on the mechanistic model (ST-15). The Benchmark judges whether the chosen rule's peak carries over.

**One caution.** The proxy's median Capture ratio under the chosen rule is 0.958, just above the difficulty band's 0.95 (E5, R9). Sitting 0 of the PI pilot checks this on a real Player.

### 6. Clock numbers

| Number | PI recommended | Final | Reason |
| - | - | - | - |
| Clamp floor | 120 ms | 100 ms | The opened source gives 100 ms as "a plausible minimum estimate for sensorimotor feedback delay" (CA1). The probe adds display and input delay, so a real Player cannot be below it. A 120 ms floor could clamp a fast Player on a fast setup and slow that Player's Niche by up to 20% (E5) |
| Clamp ceiling | 400 ms | 400 ms | No evidence against it. The same passage quotes 100–400 ms as the usual span of human processing before a response (CA1) |
| Fallback | 200 ms | 150 ms | 200 ms rested on a 221 ms tracking delay, which is a different quantity from what the probe measures. The like-for-like figure is correction onset, 100–150 ms (CA1). 150 ms is its upper end and stands in for a mid-range loop plus device delay (E5) |

**VA1's two points.**
- Floor: adopted as VA1 stated.
- Fallback basis: VA1 sized the risk at Prey speeds 1.33 to 2.0× low. At 150 ms the worst case against a true 100 ms loop is 1.5× low; against a true 200 ms loop it is 1.33× fast (E5 arithmetic). The same Introduction puts delays for pseudorandom tracking at 180–200 ms, so 200 ms is not unsupported. It supports the wrong quantity.
- The fallback is provisional. The PI pilot gives the first measured value. The median of Participants' probes should replace it later.

**Effect on Generation duration.** Every Niche time is a multiple of the clock, so duration scales with it (E5). 11.7 min is the figure at 200 ms. Expect about half at the 100 ms floor, about three-quarters at 150 ms, and about double at the 400 ms ceiling. ST-8 returns the measured values.

**Effect on adaptation time constants.** They belong to the Player and are in wall-clock minutes; the clock does not scale them. A faster clock packs the same Warm-up Prey into less time. If adaptation proceeds in wall time, as the curve-level model assumes, a Player at a 100 ms clock behaves like one with twice the time constant at 200 ms. VA2 tested constants up to 1.0 min at 200 ms, which covers 0.5 min at the floor and 0.75 min at 150 ms (E5). If adaptation proceeds per movement, the clock has no effect. Which holds is unknown; ST-8 measures the first case.

**Lockout in seconds.** 3 latencies is 0.3 s at the floor and 1.2 s at the ceiling (E5 arithmetic).

### 7. Final ADR text

Suggested filenames follow the existing pattern. "The algorithm specification" means section 2 as the orchestrator commits it.

**ADR-0010: Instruments never feed Selection** (`0010-instruments-never-feed-selection.md`)

> Instruments (the predictive and reactive decomposition, the proportional-navigation gain and delay fit, model-matched gain, the log of Prey let go, submovement and noise-parameter fits) are computed from the same telemetry as Fitness and are read-only with respect to Selection. No Instrument output may influence which Candidates are shown, how long a Warm-up lasts, which Candidates survive, when Selection stops, the Ideal sensitivity, or the Ideal range. If an Instrument shows the protocol is wrong, for example that Warm-up is too short, the protocol version changes for every Player; it is never adjusted for one Player during Selection. The Latency probe is not an Instrument.
>
> One measurement of the Player crosses into the Niche and not into Selection: the Latency probe sets the Niche's clock once, before the first Candidate, and the clock is then fixed (ADR-0011). It is the same for every Candidate, so it cannot favour one.
>
> ## Considered options
>
> - **Let model-matched gain place the first Candidates.** Rejected: after Warm-up it points at whatever value the Player has adapted to, so it measures familiarity, and it is the mechanism ADR-0008 fences off.
> - **No coupling at all: one fixed clock for everyone.** Kept only as the fallback when the Latency probe is unreliable (PI, grilling round 5).
>
> ## Consequences
>
> ADR-0001's "a behavioural signal Selection may read" is narrowed by its amendment. A wrong Latency probe changes the Niche a Player is measured in, so the probe's value is recorded with every result.

**ADR-0011: The Niche is the dragonfly's hunt at the Player's clock** (`0011-the-niche-is-the-hunt-at-the-players-clock.md`)

> Every time in the Niche is a fixed multiple of the Player's Loop latency, measured once by the Latency probe, clamped, with a fixed fallback when the probe is unreliable. Every angle is in camera degrees at the horizontal field of view of the Player's main game (default 103°), fixed for all of Selection, and is not scaled. The multiples are dimensionless numbers taken from measured dragonfly hunts: the Slip number, the Turn number and the Cycle number. Raw dragonfly speeds are never used. The Niche is fixed per Player for the whole of Selection, and its definition (Deck, numbers, clock, field of view, Miss rule) is published with every result. Values live in the algorithm specification.
>
> Two of the numbers are weaker than the third. The Turn number is an upper anchor: it comes from three-dimensional turning of prey in flight, and its two-dimensional equivalent is at most that. The time between a Prey's turn reversals has no dragonfly measurement behind it and is a design parameter. The idea behind the Slip number is not ours: Martin et al. 2021 (Oikos, DOI 10.1111/oik.08143) showed in a pursuit model that miss distance in prey body lengths scales with prey speed times the predator's delay. What is ours is anchoring the ratios on dragonfly data and playing them at a human Player's own latency.
>
> ## Considered options
>
> - **Raw dragonfly numbers.** At human latency the Prey crosses many of its own diameters per latency and cannot be tracked.
> - **One population latency for everyone.** Kept as the fallback only.
> - **Scaling angles by the Player's precision.** Rejected: precision depends on the Candidate under evaluation, so the Niche would differ between Candidates.
>
> ## Consequences
>
> Fitness is not comparable between Players. Ideal sensitivity is defined relative to this published Niche, and the study says "Ideal sensitivity in the Niche"; the Benchmark is the evidence that it carries over to ordinary aiming. The Niche needs unadjusted mouse counts; where the operating system alters them, Counts per 360 is undefined and the session is refused or flagged.

**ADR-0012: Selection locates the peak with a Sweep and ends one of three ways** (`0012-selection-sweeps-and-reports-a-confidence-set.md`)

> Each Generation places a small set of blind Candidates across a Window of Counts per 360 around the current estimate and visits them in a Sweep, there and back. Each Visit is a Warm-up and one scored Deck. The Ideal sensitivity is the peak of a curve fitted to all measured Fitness so far. The Ideal range is a 90% confidence set for that peak (PI, grilling round 5), widened toward the label's coverage, checked against Simulated players at the Generation where the result is reported. Until that check passes for confirmed results, a confirmed range is not described to Players as 90%. A Candidate survives while it lies inside the Ideal range. The survivors' range centres and scales the next Generation's Window, which never shrinks below a floor, so its edge Candidates keep the lever arm that locates the peak. Data from Candidates that did not survive stay in the fit.
>
> A result is reported after every Generation, provisional at first, and the Player may use it between Generations (PI, grilling round 5). Selection ends in one of three ways. Confirmed: the Ideal range is narrow and the Ideal sensitivity is stable. Flat top: the peak is not located and the Fitness curve is credibly too shallow to locate one; the result is the Ideal range and a bound on what a value one Octave from the best gives up. Unresolved: the last Generation is reached with neither. A false peak is a defect; an honest wide range is a result.
>
> ## Considered options
>
> - **A tournament on a fixed grid, and optimisation with a Gaussian-process model.** In Simulated-player experiments the Sweep beat our baseline implementations of both. A better-tuned optimiser might narrow the gap, so the study claims no more than that.
> - **Random Visit order.** Rejected: higher error at every adaptation time constant tested.
> - **Calling the top flat when Fitness is equivalent across the Ideal range.** Rejected: it never fired at a useful margin, and at loose margins it fired on narrow ranges, not flat tops.
>
> ## Consequences
>
> The quadratic cannot see two peaks placed symmetrically in the Window, so the claim is local to the explored span, which is reported. Coverage is checked at the Generation where the result is reported, by status. Constants live in the algorithm specification and change only with new Simulated-player evidence (ADR-0006, ADR-0007).

**ADR-0013: The estimand is the current Fitness peak after Warm-up, in the published Niche** (`0013-the-estimand-is-the-current-fitness-peak.md`)

> Selection estimates the Counts per 360 at which the Player's Fitness peaks now, after Warm-up, in the published Niche. A lasting edge from Familiarity with the Current sensitivity is part of that Fitness: it is measured and reported, not corrected away (PI, grilling round 5). Simulated players record both the current peak and the peak without Familiarity, and validation is against the current peak. This is not the short-term adaptation ADR-0006 guards against, which the Warm-up absorbs; it is the lasting edge of long use. When a Player adopts a provisional result between Generations, the value in use is recorded; the estimand is still the peak now.
>
> ## Considered options
>
> - **Extrapolating each Candidate's learning curve to its asymptote.** Rejected: that predicts Fitness instead of measuring it (ADR-0008).
>
> ## Consequences
>
> The result may sit closer to the Current sensitivity than a long-run best value would. The report says so, and the Benchmark's three arms show what the difference is worth.

**ADR-0014: The Fitness clock counts Prey-available time; a Miss locks the Strike** (`0014-the-fitness-clock-and-the-miss-rule.md`)

> Fitness is Captures per minute of Fitness clock. The Fitness clock runs while a Prey is available and while a Miss's Lockout is being served; the pause between Prey is not on it. After a Miss the Prey stays and the Strike is locked for a fixed number of Loop latencies. The Lockout is always served in full, so every Miss costs a Player the same time at every Candidate. A Player may let a Prey go without a Strike: it leaves when its time runs out, and that time is on the clock (PI, grilling round 5). This is what ADR-0005's "fixed time penalty" means in the Niche.
>
> The Miss rule is part of the definition of Fitness and therefore of the Ideal sensitivity (ADR-0001): a different rule gives a different peak. It was chosen on grounds that do not depend on where the peak lands, namely the literal reading of ADR-0005 (a Miss costs time and nothing else) and discriminability per minute in simulation. It is frozen and published with the Niche before any Player data are read.
>
> ## Considered options
>
> - **The Prey leaves after a Miss, with a time penalty.** Closer to a failed dragonfly pursuit, where the prey is lost. But a Miss then costs the Prey as well as time, which ADR-0005 does not describe, and in a proxy model it separated Candidates less well per minute.
> - **A penalty fixed in seconds for every Player.** Rejected: every other time in the Niche is in the Player's own latencies (ADR-0011).
>
> ## Consequences
>
> The Lockout differs in seconds between Players, as every Niche time does. The peak's sensitivity to the rule is measured on the mechanistic Simulated player and reported. The Benchmark judges whether the chosen rule's peak carries over.

**AM1: amendment to ADR-0001.** Two edits; the second can be refused without affecting the first.
1. In "Considered options", replace "Kept as a behavioural signal Selection may read, not as the definition." with:
   > Kept as a behavioural signal the analysis reports beside Selection's result, not as the definition and not as an input to Selection (ADR-0010).
2. Append to "Consequences":
   > The peak is the peak of Fitness as the published Niche defines it. The Deck, the clock and the Miss rule are part of that definition (ADR-0011, ADR-0014), and changing any of them can move the peak, so the study says "Ideal sensitivity in the Niche". When the top is flat within noise, the result is the Ideal range with a flat-top status, not a peak (ADR-0012); for such a Player this narrows the rejection of the near-peak plateau above.

**AM2: amendment to ADR-0008.** Replace the second paragraph with:

> The case study credits prior art openly: the two methods above; Martin et al. 2021 (Oikos, DOI 10.1111/oik.08143), whose pursuit model already shows that miss distance in prey body lengths scales with prey speed times the predator's sensory-motor delay, the idea behind the Slip number; and Zhang et al. 2017 (Science, DOI 10.1126/science.aal5054), human-in-the-loop optimisation of a device's setting for an individual from measured human performance. It claims novelty only for what is new: anchoring that ratio and the Niche's other time ratios on measured dragonfly hunts and playing them, with moving, erratic Prey, at each Player's own measured latency to fit a human's sensitivity (the controlled FPS sensitivity study we found used static targets); Selection of blind Candidates from measured Fitness on an exposure schedule built for within-session adaptation; and an Ideal range that is a confidence set for the Fitness peak, with its coverage tested against Simulated players of known peak and an explicit flat-top result. It does not claim: optimising a human-facing setting from a measured objective, searching across generations as such, the statistical methods, or more than "beats our baseline implementations" for any comparison with other search designs. This is a design boundary, not legal advice; a patent review before any commercial use is the PI's call.

**AM3: amendment to ADR-0006 (the ruling-3 decision).** ADR-0006 does need a wording amendment. It stays free of numbers.
1. Replace the first sentence's "and narrows it over later ones" so the sentence reads:
   > Each Selection session is one Generation; the app gives a provisional Ideal sensitivity with a wide Ideal range after the first Generation, revises both after each later one, and reports the result with a status: provisional, confirmed, flat top, or unresolved.
2. Append to "Consequences":
   > A Player whose Fitness has a flat top gets an honest wide Ideal range, not a confirmation; the range can stay wide, or widen as more of the scale is explored.

Reason: in simulation the flat stratum's median range after 4 Generations (2.36 octaves) is wider than the first Window (2 octaves), so "narrows" is false for those Players (CA5).

**Novelty statement (replaces memo section 8, "What is claimed as new", and A41).** Consistent with AM2.
1. Not the Slip number as an idea (Martin et al. 2021). New: anchoring it and the other ratios on dragonfly data and playing them at each Player's measured latency to fit a human's sensitivity.
2. Measured, not predicted, Fitness under moving, erratic Prey.
3. An exposure schedule built for adaptation.
4. A coverage-tested Ideal range with a flat-top outcome, against the four listed sensitivity methods only. Whether Zhang et al. report an interval on their optimum is unverified (full text not read).
5. A validation contract. Comparisons claim "beats our baseline implementations" and nothing wider.

A41 becomes: one search found nothing linking dragonfly interception to aim sensitivity (E5); Martin et al. 2021 is an antecedent of the Slip number (E1, VA1 V16).

**Conflicts with ADRs, with size.**

| ADR | Conflict | Size |
| - | - | - |
| 0005 and the glossary Fitness entry | "Fixed time penalty" is fixed in latencies, not seconds | 0.3 s to 1.2 s across the clamp, a factor of 4 between Players; identical across Candidates for one Player. No conflict if "fixed" means per Player |
| 0005 | The denominator excludes the pause between Prey | 2 to 4 latencies per Prey left off the clock. ADR-0005 is silent; ADR-0014 settles it |
| 0006 | "Narrows it over later ones" | False for flat Players (2.36 against 2.0 octaves). AM3 |
| 0001 against 0008 | "Selection may read" model-matched gain | Wording only. AM1 |
| 0008 | Novelty sentence against Martin 2021 and Zhang 2017 | Wording only. AM2 |
| Glossary Generation ("survivors seed the next Generation") | The next Window always includes Candidates outside the Ideal range | The two edge Candidates of every Generation once the range is narrower than 1.5 octaves. Consistent if "seed" means centre and scale |
| PI round 5, ruling 6 (90% confidence set) | Measured coverage among CONFIRMED results | 80.5 ± 1.3% at GAMMA 1.15: 9.5 points short. Ruling kept; ST-5 must close it |

No draft conflicts with ADR-0002, 0003, 0004, 0007 or 0009.

### 8. Glossary

**Settled.** "Lead-in" is Warm-up. It is the extra Warm-up on a Generation's first Visit, and the word is retired. `habitual` becomes Current sensitivity everywhere, including the code identifier (ST-13).

**Change.**

| Term | New definition | Avoid (added) |
| - | - | - |
| Ideal range | The interval of Counts per 360 within which a Player's Ideal sensitivity likely lies, given the evidence so far; it is revised after each Generation and reported with a status. | — |
| Warm-up | The unscored stretch at the start of each Visit that lets the Player adapt to the Candidate; longest at the start of a Generation. | lead-in |
| Fitness | The net capture rate a Candidate earns in the Niche: Captures per minute of Fitness clock, with each Miss costing a fixed time penalty; the quantity whose peak defines Ideal sensitivity. | — |
| Current sensitivity | The Counts per 360 a Player plays at before Selection; where Selection starts, and the third arm of the head-to-head, beside Selection and the Standard procedure. | habitual value |
| Selection | The search in which Candidates compete across Generations, scored by the Player's Fitness in the Niche, until a result is reached: a confirmed Ideal sensitivity, or an Ideal range with a flat top. | — |

**Add.**

| Term | Definition | Avoid |
| - | - | - |
| Decline | To let a Prey go without a Strike; it leaves when its time runs out. | skip, pass, ignore |
| Escape | A Prey leaving the Niche uncaptured when its time runs out, after a Decline or after Misses. | — |
| Encounter | One Prey from its appearance to its Capture or Escape. | trial |
| Deck | The fixed set of Prey kinds every Candidate is scored on. | playlist, set |
| Visit | One exposure to one Candidate: a Warm-up followed by one scored Deck. | block, trial |
| Sweep | A Generation's order of Visits: through the Candidates in order of Counts per 360, then back. | — |
| Window | The span of Counts per 360 across which a Generation's Candidates are placed. | — |
| Survivor | A Candidate inside the Ideal range after a Generation. | — |
| Octave | A factor of two in Counts per 360. | — |
| Fitness clock | The time Fitness counts: while a Prey is available or a Miss's penalty is being served; the pause between Prey is not counted. | — |
| Lockout | The fixed time after a Miss during which the Player cannot Strike. | cooldown |
| Loop latency | The time a Player takes to begin correcting when Prey changes course unexpectedly, display and input delay included; the Niche's unit of time. | reaction time, ping, lag |
| Latency probe | The short unscored stretch before a Player's first Generation that measures their Loop latency. | — |
| Slip number | How many of its own diameters a Prey travels during one Loop latency. | — |
| Turn number | How far a Prey's heading turns during one Loop latency. | — |
| Cycle number | How many Loop latencies a Prey stays available. | — |
| Peakedness | The fraction of Fitness a Player loses one Octave away from their Ideal sensitivity. | steepness |
| Familiarity | The lasting edge a Player has at their Current sensitivity from long use; part of measured Fitness, reported, not corrected. | — |
| Instrument | A measurement computed from the Player's movements for analysis and reporting; never an input to Selection. | — |
| Provisional | A result reported before Selection has ended. | — |
| Confirmed | A result whose Ideal range is narrow and stable enough to name the Ideal sensitivity. | — |
| Flat top | A result in which no value across the Ideal range is credibly better than another; reported as the Ideal range with a bound on what any value in it gives up. | plateau |
| Unresolved | A result at the end of Selection that is neither Confirmed nor a Flat top. | — |

**Not glossary terms** (they stay in the specification): CV1, GAMMA, V table, fallback table, lack-of-fit check, equivalence margin, discriminability per minute, adaptation time constant, the reach, tremor, range, gap, reversal and occlusion numbers, tier, cell, dial, and the two Simulated-player model names.

## Claims

Claims new to this report. Every other number above carries its level and source where it appears.

| # | Claim | Level | Source (DOI/URL + locator, or data/script path) |
| - | ----- | ----- | ----------------------------------------------- |
| CA1 | "Trajectory corrections can be made on the basis visual feedback of the new target location within 100–150 ms"; "100 ms represents a plausible minimum estimate for sensorimotor feedback delay in visuo-manual tasks"; delays for pseudorandom tracking are "in the region of 180–200 ms"; quoted from Foxe and Simpson: "100–400 ms is commonly needed for information processing prior to response output in humans" | E1 (passage read verbatim; raw text verified by the orchestrator against the Europe PMC full-text XML, 2026-11-30; the cited studies were not opened) | Parker et al. 2021, DOI 10.1007/s00221-020-05962-0, PMC7884356, Introduction; fetched 2026-11-30 |
| CA2 | Zhang et al. 2017, title "Human-in-the-loop optimization of exoskeleton assistance during walking". The abstract states optimising device characteristics from measured human performance, a 24.2 ± 7.4% reduction, and customising to individual needs. It contains neither "generation" nor "evolution" | E1 (abstract; raw text verified by the orchestrator via the Europe PMC API, 2026-11-30) | DOI 10.1126/science.aal5054; Europe PMC record PMID 28642437, Abstract; fetched 2026-11-30 |
| CA3 | That Zhang et al. optimise across generations with an evolution strategy | E5 | Memo A21 (recall and snippets) |
| CA4 | The "peaked" stratum in the archived results is c ≥ 0.12, n = 806 of 2,000 | E5 (reading of our code at commit cbd0cec) | `packages/analysis/src/simulatedPlayer.ts` line 180; `results/summary-seed1.md` |
| CA5 | Flat-stratum median range at Generation 4 (2.359 octaves) exceeds the first Window (2 octaves), so a flat Player's range can widen | E4 value; E5 inference | R1 [vTable V5b]; `src/selection.ts` (range clipped to the explored span) |
| CA6 | The 11.7-min median Generation is a simulation output of an assumed 1.255 s per Prey at a 200 ms clock | E4 as output; E5 as forecast | [c36 medianMinutesPerGeneration]; `src/simulatedPlayer.ts` `TIMING` |
| CA7 | Generation duration scales in proportion to the clock | E5 | Scaling law; rests on CA6 |
| CA8 | The Miss proxy's "stays" rule does not charge Lockout left unserved when a Prey leaves | E5 (reading of our code at commit cbd0cec) | `packages/analysis/src/missProxy.ts` lines 67–75 |
| CA9 | Every CONFIRMED_FLAT firing at the 10% margin was on a bounded range (share 1.00 in all six strata, n = 86 to 428) | E4 | [strata].flatBoundedShare |
| CA10 | 30/18 Warm-up lowers RMSE (0.306–0.356 against 0.326–0.412) but not the share within 15% (59.3–61.4% against 59.3–65.5%), and lowers coverage (84.9–87.0% against 86.7–91.2%); not equal-time | E4 | R8 [orderWarmup] |
| CA11 | CONFIRMED by Generation 6 is about 7 times as likely for a peaked Player (77.9%) as for a flat one (10.5%) | E5 arithmetic on E4, on the log-uniform c prior | R10 [strata] |
| CA12 | Σ = 11 is 0.21 SD above the fruit-fly mean Slip number (9.7, SD about 6.1) | E5 | Arithmetic on neuro #9 |
| CA13 | The k-formula tracks the robust SD of the benign case within +2% to +12% | E5 arithmetic on E4 | R3 [formula] |
| CA14 | Equal-Prey Warm-up designs at 330 Prey: 5/3 with 35 scored, 15/9 with 27, 30/18 with 15 | E5 | Arithmetic on the Generation size |
| CA15 | An unarchived check with the existing module suggests the FLAT_TOP rule is not powerless: it fired on a clear majority of exactly flat Simulated players by Generation 8 and rarely at c ≥ 0.15. Numbers are withheld; ST-4 must produce them | E5 | Inline script against `packages/analysis/src/`, seed 1, 400 Simulated players per case, not saved |

## Decisions I made

- **Fallback clock 150 ms, against the PI's recommended 200 ms.** The PI delegated the final numbers to this pass. I chose the like-for-like quantity over the tracking delay. This is the one clock change VA1 did not itself specify.
- **Clamp ceiling kept at 400 ms.** No evidence against it, and the passage I read supports it.
- **K = 14.7 exactly**, not rounded, so its provenance is one division.
- **ρ = 1 by default.** The Niche sits at the hard end of the Turn-number anchor; the difficulty check and the PI pilot guard it.
- **F values kept, reclassified.** I did not invent an anchor. One sourced comparison argues the erratic tier may be too fast: a fruit-fly turn lasts about 100 ms, 3.3 latencies (VA1 V7, E2), against a mean reversal interval of 2.5.
- **Fast Deck cells kept.** Removing the 2°/Σ 11 cell would weaken the low-sensitivity side of Fitness.
- **Pixel flag at 6 px**, so 1080p at the default field of view passes. Flag, not refuse.
- **Miss rule chosen now**, not deferred, with the Lockout served in full. The second part is new; ST-9 checks it does not change the ranking.
- **FLAT_TOP design**: a one-parameter curvature bound, C_FLAT = 0.15, G_FLAT_MIN = 4, plus slope and minimum guards. I ran one unarchived check (CA15) because the rule it replaces was powerless and I did not want to repeat that. No number from it is used.
- **Peaked stratum moved to c ≥ 0.15**, and V1b added at the boundary.
- **New criteria V4b, V11, V12, V13.** V4b currently fails; I kept it failing instead of loosening it.
- **Stop-coverage, two-peak detection and Warm-up are deferred with decision rules**, so the Statistician can close them without another design pass.
- **Probe details** (step size, timing, reliability rule) and σ of the burst multiplier are my design values, needed for buildability. All E5.
- **Glossary: "Decline"** for letting Prey go, matching the neuro note, the memo and the PI ruling's own wording; "Escape" for any uncaptured exit.
- **AM1 extended** with a Consequences sentence on the Miss rule, as the brief's constraint on ADR-0001 implies.
- **ADR text carries no tunable numbers** beyond the PI's 90% and the 103° default.
- **Coarse first Generation dropped from v1** in favour of a start-offset experiment.
- **Fetches.** One to check what Zhang's abstract states; two for the Parker passage that two clock numbers rest on.

## Contradictions and open questions

1. **Brief ruling 2 against the Zhang abstract.** The ruling says the abstract states human-in-the-loop optimisation "across generations". It does not (CA2). PI round 5 ruling 5 uses the same phrase. I kept the ruling (Zhang is cited) and dropped the phrase from AM2. Size: one phrase; "across generations" stays E5 (CA3).
2. **Orchestrator ruling 7 in `selection-statistics.md`.** It reads "72% of peaked Players (c ≥ 0.15) CONFIRMED by Generation 5". The 72.0% is for c ≥ 0.12 (CA4). ST-2 returns the c ≥ 0.15 figure.
3. **90% label against 80.5% coverage among CONFIRMED results.** The PI ruling is kept. Until ST-5 closes it, a confirmed range should not be described to Players as 90%.
4. **Fallback 150 ms.** Needs the PI's confirmation, since it departs from the recommended 200 ms. If refused, the cost is VA1's stated risk of Prey 1.33 to 2.0× slow.
5. **"Fixed time penalty".** Per Player in latencies, or the same seconds for everyone? I read it as per Player. The PI should confirm.
6. **Is "less than 15% one octave away" flat enough to headline "the top is flat"?** C_FLAT = 0.10 is stricter but costs power; ST-4 returns the trade. PI decision.
7. **What value the app suggests on a flat top.** Keeping the Current sensitivity when it lies inside the Ideal range is the obvious product answer. It is a product decision, not Selection's.
8. **Latency probe coupling.** The probe is equal across Candidates but it shapes each Player's Niche, so a probe error can move that Player's peak by an unknown amount (ST-15).
9. **Two peaks.** The quadratic is blind to symmetric ones, and the FLAT_TOP rule may label near-equal twin peaks as flat. Both are in ST-4 and ST-10.
10. **K's analog.** Whether flight time or pre-take-off tracking time is the right analog stays open; Lin and Leonardo 2017 was never reached.
11. **Spacing of Generations.** The specification says separate sessions. Whether two may fall on one day is a product decision.
12. **PI time budget.** I assumed about 50 minutes over a week.

## Change requests

**Statistician, next ticket (`packages/analysis/`).** Each entry: what to change or execute, and the number it must return. Seed 1 throughout; regenerate `results/` and record the new digest.

- **ST-1 GAMMA.** Set `DEFAULT_SELECTION.gamma` to 1.21. Return pooled coverage at Generations 2–6 (must be 90 ± 1%), coverage at the stopping Generation overall and among CONFIRMED, every V-table row, and the mean stopping Generation.
- **ST-2 Strata.** Move the peaked boundary from 0.12 to 0.15. Return V1 (must be ≥ 75%), V1b at c = 0.15 (must be ≥ 75%; now 76.2 ± 1.3%), V4a, V5a, V6, and CONFIRMED by Generation 5 for c ≥ 0.15 (replaces 72.0%).
- **ST-3 SD formula.** `formulaSd` uses k = −ln(1−c); comment it "planning only, not a bound". Return the relative error of the robust SD against it at c = 0.05 to 0.30 (expected +2% to +12%).
- **ST-4 Flat top.** Replace CONFIRMED_FLAT with FLAT_TOP as specified; add the bound c_U to the estimate. For exactly flat, c = 0.03, 0.06, 0.10, 0.15, 0.20, 0.30, two-peak and outlier Simulated players (at least 1,000 each), return by Generations 4, 6, 8: shares FLAT_TOP, CONFIRMED and UNRESOLVED; coverage of FLAT_TOP ranges; the share of FLAT_TOP results whose true Fitness spread inside the range exceeds 15%. Repeat over C_FLAT 0.10, 0.15, 0.20 × G_FLAT_MIN 4, 6, 8, with and without the slope condition. Must return: V11 ≤ 5%, V12 ≥ 50%, V7 ≤ 5%. Also return the coverage of c_U as a one-sided 95% bound at c = 0.06, 0.10, 0.15 (must be ≥ 95% within Monte Carlo error).
- **ST-5 Stop-coverage.** Return coverage among CONFIRMED results at GAMMA 1.21 (now 80.5 ± 1.3% at 1.15). If below 85%, evaluate in order, returning that coverage and CONFIRMED by Generation 5 for each: (a) the width condition must hold at two consecutive Generations; (b) an additive allowance of 0.03, 0.05 or 0.08 octave on each end of a bounded range; (c) GAMMA 1.25 to 1.35 applied only to a CONFIRMED result's reported range. Adopt the first that reaches 85% with the smallest loss in confirmations.
- **ST-6 Generation 1 and start offset.** Add Generation 1 to the width series; return its median width and share of bounded ranges, overall and per stratum. Then place the Current sensitivity 0, ±1, ±2, ±3 octaves from the peak; return the share within 25% at Generation 4 and the median confirming Generation per offset. A coarse first Generation is needed only if that share is below 75% at ±2 octaves.
- **ST-7 Equal-time Warm-up.** At 330 Prey per Generation compare Warm-up 5/3 with 35 scored Prey per Visit, 15/9 with 27, and 30/18 with 15, at time constants 0.2 to 1.0 min, 1,000 Simulated players per cell, same seeds. Return RMSE, share within 15%, signed bias and coverage at Generation 4, and the paired MSE gap with its SE. Change the Warm-up only if an alternative wins by more than 2 SE at three or more of the five time constants (0.2, 0.4, 0.6, 0.8 and 1.0 min). A win for 30/18 also needs a Deck redesign, since 15 Prey cannot hold 27 cells.
- **ST-8 Clock sweep.** Make the clock a parameter (now 200 ms): 100, 150, 200, 400 ms, with time per Prey scaled in proportion, and again held at 1.255 s. Return median Generation minutes (reference 11.7 at 200 ms), V1, V8 and RMSE at Generation 4 at time constants 0.2, 0.6, 1.0 min.
- **ST-9 Miss proxy.** Set `LIFE_LATENCIES` to 14.7. Add the rule "stays, Lockout served in full". Return D per minute (minimum, median, maximum), Capture ratio and peak location per rule and Lockout, and the per-model range of the peak. Expected: "stays" at 3 latencies keeps the highest median (now 1.548 against 0.715). The result stays E5.
- **ST-10 Two-peak detection.** Return, per stratum, CONFIRMED by Generation 6 and confirmed-wrong by more than 25%, with the lack-of-fit check (a) as built, (b) dispersion only, (c) as built on a five-Candidate layout with 19 scored Prey per Visit. Drop the shape component from blocking unless (a) lowers confirmed-wrong in the two-peak stratum (now 3.1%) by at least 1 point against (b). Adopt five Candidates only if the two-peak flag rate at Generation 4 reaches 50% (now 9.3%) with V1 still ≥ 75%.
- **ST-11 PI-pilot operating characteristics.** At c = 0, 0.03, 0.06, 0.10, 0.15, 0.20, 0.30 (1,000 Simulated players each) return the status shares after 4, 6 and 8 Generations and the shares with width ≤ 0.6 and ≥ 1.5 octaves at Generation 4. Simulate the c measurement directly at the Prey counts R12 extrapolated: the share of estimates within ±30% must be 95 ± 2%, or the counts are corrected. This lifts R12 from E5.
- **ST-12 Familiarity follows use.** A variant of F3 in which the centre of the Familiarity term moves to the value in use between Generations, fully and by half. Return V1, V2, V8 and the whole-population share within 15% against the baseline (now V1 81.3, V2 78.3, V8 −0.044, share within 15% 61.7, for both).
- **ST-13 Renames.** `habitual` → `currentSensitivity` (fields, `biasTowardHabitual`, the V8 text, summary headings); `CONFIRMED_FLAT` → `FLAT_TOP`; `leadPrey` → `warmupFirstVisitExtra`; "GAMMA calibration" → "GAMMA tuning"; Design 2's label → "our GP + expected-improvement baseline". Must return: zero matches for `habitual`, `lead-in` and `calibration` in `packages/analysis/`; all tests pass.
- **ST-14 Housekeeping.** Add `@types/node` to the root dev dependencies (the lockfile changes). Include `scripts/` and `test/` in `packages/analysis/tsconfig.json`. `tsc` must return 0 errors. Check the last five values of the xoshiro128** reference vector against the published reference, and if they cannot be verified, keep only the first five values (already verified) in the test.
- **ST-15 Mechanistic model (blocked on the Niche).** V10. Peak shift in octaves, each with Monte Carlo error ≤ 0.02: Lockout 3 against 6.5; "stays" against "leaves"; without the 2°/Σ 11 cell; ρ = 0.5; F doubled; K = 13 and 20; clock × 0.75 and × 1.33.

**Orchestrator.**
- **OR-1** File ADR-0010 to 0014; apply AM1, AM2, AM3.
- **OR-2** Apply the glossary changes in section 8.
- **OR-3** `docs/research/neuro/dragonfly-interception.md` row 2: add Combes 2012 locators p.908 (43 of 50 captured; 0.44 ± 0.18 s; Table 1 success 0.83–0.95), p.909 with Fig. 5B (median turning rates, n = 36), pp.911–912 (evasion in 8 of 50; failures 2 by evasion, 4 by routine turns, 1 undetermined).
- **OR-4** Correct ruling 7 in `selection-statistics.md` (the 72% is for c ≥ 0.12) and the "across generations" phrase wherever it is attributed to Zhang's abstract.
- **OR-5** Memo: mark it superseded by the specification; replace section 8's novelty list and A41 as in section 7.
- **OR-6** Map issue #4: replace "measure peakedness on the PI first" with the PI pilot; add "replace the fallback clock with the median of Participants' probes".
- **OR-7** Case-study wording: "Ideal sensitivity in the Niche"; "beats our baseline implementations"; the Deck described as spanning Slip numbers from about −0.9 to +0.2 SD of the fruit-fly mean, with two fast cells beyond the measured angular-speed range (367°/s and 733°/s).

**Engine and Telemetry briefs.**
- **EN-1 Engine.** Build section 2.1: unadjusted counts; the Lockout served in full; Prey may be let go; the per-Prey and per-frame logs; the field-of-view parameter; the pixel-size record and flag; a published Niche record with every result.
- **EN-2 Telemetry.** Latency probe onset detection, checked on synthetic traces of known onset; an estimate of display and input delay on the PI's setup.

## Not done

- **No new archived simulation.** Every recalibrated number waits on ST-1 to ST-12. The reference values in section 2.5 predate GAMMA 1.21, the new strata and FLAT_TOP.
- **FLAT_TOP error rates** are not measured (CA15 is an unarchived check, numbers withheld).
- **Mechanistic Simulated player and V10**: not built; needs the Niche.
- **Mouse-specific Loop latency**: none found by VA1, and I did not search again. The clock numbers rest on reaching and joystick sources.
- **Zhang et al. 2017 full text**: not attempted, per ruling 2.
- **Lin and Leonardo 2017, Howland 1974, Combes 2013**: not opened; K's analog and the Σ_d swap stay open.
- **VA1 and VA2 numbers** were taken from the accepted reports and the archived summary and JSON. I re-read the code paths named above but did not re-execute the experiments.
- **Probe and instrument parameters** (onset detection, occlusion, jump and distractor probes) are left to their tickets.
- **Fetch budget**: 2 of 5 unused.

## Normalizer notes

### A. Acceptance items 1 to 9

| # | Verdict | Reason |
| - | - | - |
| 1 Disposition table | Met | 22 rows (lines 21-44). Checked row by row against the brief's list: VA1 has 8 findings (rows 1-8), VA2 has 14 (rows 9-22), in the brief's order. Each row is adopted with a value, rejected with a reason, or deferred to a named experiment. Row 8 adds p.909 and Fig. 5B beyond the brief's locators. That is harmless, and OR-3 carries it. Row 6 is marked "Rejected" but concedes the wording point about 367°/s and 733°/s. Row 14 is marked "Deferred" but adopts V4b now. Both are acceptable. Two label problems are in edits E1 and E2. |
| 2 Consolidated specification | Partly met | **Cap: met.** Section 2 is lines 46-267, about 222 lines. Sections 2 to 6 together are about 313 lines. Both are under about 350. **Self-contained: not fully.** Three problems. (a) Section 2 points to report sections 3, 5 and 6 (lines 79, 122, 218). Line 363 says "section 2 as the orchestrator commits it", so those pointers dangle unless 3 and 5 are committed with it. (b) E5 provenance cells cite the memo (A11, A12, A16, A28, A31, A32, A33, "Memo 6", "memo 2.5", "memo risk 10"). OR-5 marks the memo superseded, so these point at a superseded file. The values themselves are all in the spec, so it is buildable. (c) Some rows have no evidence level (see C). |
| 3 Flat top | Met | The rule is in section 3 and pseudocode lines 167-169. VA2's measured error rates are given with E4 keys. ST-4 covers what is unmeasured. Two wording problems: the "any value in it" bound and the C_FLAT justification (D4, D5). CA15 is an unarchived run and is not citable (D14). |
| 4 First PI experiment | Met | It states what it can and cannot establish. The time budget is understated (D6). The "probably in this regime" 7-to-1 reading depends on the log-uniform c prior, which is E5 (CA11 is tagged E5 arithmetic; add "on a log-uniform c prior"). |
| 5 Miss rule | Met | One rule is chosen. It cites ADR-0001 and ADR-0005. Its grounds are stated, and E5 R9 is used correctly. Two gaps are in D7 and D8. |
| 6 Clock numbers | Met | The table (lines 344-348) gives PI-recommended, final and reason for each number. It covers VA1's 100 ms floor and the 1.33-2.0× point. Duration and adaptation effects are stated and arithmetically sound. I re-derived these and they hold: 1.2× at a 120 ms clamp; 1.5× low and 1.33× fast at a 150 ms fallback; 0.2-1.0 min at 200 ms covers 0.5 min at 100 ms and 0.75 min at 150 ms. The reasons in lines 346 and 348 need an E5 tag. CA1 and CA2 are conditional on the raw-text point in C4. The final 150 ms fallback needs PI confirmation (decision P1). |
| 7 Final ADR text | Partly met | All drafts are present: ADR-0010 to 0014, AM1, AM2, AM3. AM1's quoted target sentence matches ADR-0001 line 8 exactly. AM3's target matches ADR-0006. AM2 replaces ADR-0008's second paragraph. Defects are in E below. |
| 8 Glossary | Partly met | "Lead-in is Warm-up" is settled. `habitual` is replaced everywhere, and the code identifier is covered by ST-13. A Decline term exists. Defects are in F below. |
| 9 Change requests | Partly met | Every ST entry names an action and mostly names the returned number. Defects are in G below. |

### B. Consistency with the PI's round-5 rulings (memo lines 692-701)

| Ruling | Result |
| - | - |
| 1 Flat top | Consistent. The headline wording, "an honest wide range is the result" and "a false peak is a defect" (ADR-0012) all carry through. The "measure c first" redesign is the pilot (section 4). |
| 2 Provisional result between Generations | Consistent. It is allowed and recorded (ADR-0012, ADR-0013, spec "Between Generations"). F3 is withdrawn as a remedy. |
| 3 Wording | Consistent ("Ideal sensitivity in the Niche", OR-7, Benchmark). OR-7 has an error (D9). |
| 4 Clock | **Changed, stated and reasoned.** Floor 120 to 100 ms. Fallback 200 to 150 ms. Ceiling kept at 400 ms. The ruling itself delegates final numbers to this pass and requires stating changes, so this is permitted. The 150 ms fallback goes beyond VA1, which specified only the floor and the risk (report line 548 admits it). It needs PI confirmation (P1). |
| 5 Novelty (AM2) | **Changed, stated and reasoned.** The phrase "across generations" is dropped from the Zhang attribution. The reason is that the abstract does not state it (CA2, CA3; Contradictions item 1). The change is in the safe direction. Remaining tension: AM2's "does not claim" list still disclaims "searching across generations as such". That is conservative and acceptable. The PI should ratify dropping the phrase (P8). |
| 6 Decline, 90%, estimand | Consistent in substance. ADR-0014 allows letting Prey go, ADR-0013 covers the estimand, and the 90% set is kept. The measured coverage among CONFIRMED results is 80.5%, short of the 85% mark, and is disclosed. ADR-0012's text should not claim the match (D3). |

### C. Evidence-level problems (evidence.md, including the rules added today)

1. **Rows with no evidence level.** Replace the following labels with a real level:
   - Line 66 "PI decision": make it E5 (design), citing the memo note and motor #12.
   - Line 82 "Settled": make it E5 (design), citing ADR-0003.
   - Line 116 "Arithmetic": make it E5 arithmetic.
   - Line 117 "PI round 5": a ruling is not a level, so tag E5 and cite the ruling.
   - Line 221 "Definition": cite ADR-0013, and give a level or mark it "not a claim".
   - Line 219 "Boundary E4" and lines 217 and 234: the "Existence E1" and "Sizes E5" forms are acceptable.
2. **GAMMA 1.21 (line 118) is tagged E4.** It is interpolated between the simulated grid values 1.20 and 1.25 and was never run (row 9 says so). Under the weakest-link rule it is E5 until ST-1 returns. Tag "E5 (interpolated between E4 grid points; ST-1 confirms)". Row 9 of the disposition table should say the same.
3. **Turn number (line 71, E5 on E1).** The 115.0-665.7°/s range is cited to "Combes 2012 p.909, Fig. 5B". If those two values were read off the figure, the new figure rule makes them E5 unless an extraction script and the extracted points are committed. If they are in the text or a table, cite that locator. Please confirm which. OR-3 repeats the "Fig. 5B" locator.
4. **CA1 and CA2 (lines 530-531).** The fetch tools are not stated to have returned raw text. The new rule says a summarising fetch does not count as a verbatim read. The report must record that the quoted words are from raw text, or downgrade CA1 and CA2 to E5 and mark the clock and AM2 rows that rest on them as E5. For CA2, the "contains neither 'generation' nor 'evolution'" negative also needs the raw abstract.
5. **CA4 and CA8 (lines 533, 537).** "E3 (reading of our code)" does not fit E3. E3 needs a measurement, raw-data path and script. The repo is not under git, so no recorded commit exists for the cited lines (`simulatedPlayer.ts` line 180; `missProxy.ts` lines 67-75). Record a file hash or digest and tag E5 (or E3 only if the digest is recorded).
6. **Burst cap (line 73, "Cap E1, rest E5").** The 2.5× cut-off is E1 as the source's evasive cut-off. Using it as the Niche cap is a design choice and is E5. Tag "Cap value E5 on E1 (VA1 V5)".
7. **Reasoning in lines 346 and 348** ("up to 20%", "a real Player cannot be below it", "stands in for a mid-range loop plus device delay"): add an "(E5)" tag. The 100 ms floor rests on a visuo-manual feedback delay and no mouse-specific measurement (line 620), which the report already admits.
8. **CA15 (line 544).** This is an unarchived inline simulation. The guardrail says a number VA2 did not produce becomes a change request. No number is used, so it is not a violation. It must not be cited in the spec, ADR-0012 or the glossary. It is not used there now. Keep it E5 and keep ST-4 as the only source.
9. **"No inline simulation numbers".** Only one inline simulation figure in the ADR text breaks the guardrail: ADR-0014's "about half the discriminability per minute" (0.715 against 1.548, E5 proxy, R9). Either remove it or write "in a proxy model (E5)". All other E4 and E5 values carry a source key.

### D. Substantive defects and inconsistencies

1. **Deck description (OR-7, line 609, and row 6).** OR-7 says "about ±1 SD of measured Slip numbers with one cell beyond the measured angular-speed range". The report's own numbers contradict both halves. Σ = 4, 7, 11 against the fruit-fly mean 9.7 with SD about 6.1 gives about −0.93 to +0.21 SD, which is not ±1 SD. Row 6 names two fast cells beyond the range (367°/s and 733°/s), not one. Rewrite OR-7 to match row 6.
2. **ADR-0012 "matches its label" (line 398).** Coverage matches the label only pooled over Generations 2-6. At the stopping Generation, among CONFIRMED results, it is 80.5% (V4b fails). The same ADR's Consequences say coverage is checked by status. Reword to "widened by a tuned factor toward the label's coverage, checked at the Generation where the result is reported". Contradictions item 3 (do not describe a confirmed range as 90%) must also be reflected in the ADR or glossary.
3. **Flat-top bound overstated.** ADR-0012 and the glossary (Flat top, line 519) say "a bound on what any value in it gives up". The spec's c_U bounds the loss at one octave from the best value (section 3, and the pseudocode at line 156). The flat stratum's median range is 2.36 octaves, which reaches beyond ±1 octave of centre, so loss at the range edges can exceed c_U. Use "what one octave away from your best value gives up" in ADR-0012 and in the Flat top glossary entry.
4. **C_FLAT justification (line 287).** "The threshold below which a peak cannot be located to within 15% in 4 Generations (E4, R11)" is stronger than the data. R11 says the share within 15% crosses the 75% mark near c = 0.146. Reword to "below which fewer than 75% of Players are located within 15% in 4 Generations".
5. **Dial direction (lines 97, 312).** ρ is in (0, 1] with v1 = 1, and K runs 13-20 with 14.7 as the default. The order ρ, K, F can therefore only make the Niche easier. The report also notes the proxy's Capture ratio under the chosen rule is 0.958, above the band's 0.95 (line 340). If a real Player is too easy, no dial makes it harder, except K down to 13. State the direction rule for "too easy", or allow ρ above 1, or add it to ST-9 and the PI pilot's decision.
6. **PI pilot budget (lines 301-323).** "About 50 minutes" covers Sitting 0 plus 4 Generations (4 + 4 × 11.7 = about 51 min). The pre-declared reading needs CONFIRMED "by Generation 6" and, for the flat branch, Generation 8. That is about 74 min or about 98 min at a 200 ms clock. State the true total. P5 asks the PI to confirm the budget.
7. **Loose item: ADR-0014 grounds.** Ground 3 (discriminability per minute from the proxy) is stated as not depending on where the peak lands. It does depend on the proxy's curves and is E5. Keep the ground but call it supporting, not independent.
8. **Latency probe versus the Instrument definition.** The glossary's Instrument ("a measurement computed from the Player's movements ... never an input to Selection") includes the probe by its own wording. The spec exempts it only by assertion (line 200). Add "the Latency probe is not an Instrument" to the Instrument entry, or define Instrument by role. ADR-0010's "how long a Warm-up lasts" also depends on the clock, which depends on the probe. The ADR's carve-out paragraph covers this.
9. **ADR-0006 and ADR-0013 tension.** ADR-0006 treats familiarity as a confound ("would measure familiarity rather than Fitness"). ADR-0013 treats lasting familiarity as part of Fitness. These are different things (short-term adaptation, handled by the Warm-up, against long-term familiarity). Say so in ADR-0013 so a reader does not see a contradiction.
10. **UNRESOLVED triggers.** ADR-0012 says Unresolved arises when the last Generation is reached "or the fit keeps failing its checks". The status logic (pseudocode line 170) yields UNRESOLVED only at g = G_MAX. Remove "or the fit keeps failing its checks" or add that trigger to the spec.
11. **Mislabelled V-table citations.** The brief requires "VA1 Vn" or "V-table Vn". Bare IDs appear in rows 16, 20 and 22, spec line 223, and the change requests ST-1, ST-2, ST-8, ST-12 and ST-15. Edit E3 lists them.
12. **ST-12 baseline (line 597).** "V1, V2 and V8 ... now 81.3 / 61.7 / 78.3" does not map to those criteria. V1 is 81.3, V2 is 78.3, and V8 is −0.044. 61.7 appears to be the share within 15% for the whole population. Fix the labels.
13. **ST-7 (line 592).** "Three or more of the five time constants" never lists the five. Enumerate them.
14. **ST-14 (line 599).** "Cut the test to the five verified values" is ambiguous. Say which five values and whether the check is of the last five or the first five.
15. **Section 2 pointers to the memo, sections 3, 5 and 6.** See A.2.
16. **Pilot regime reading.** The "7 to 1" ratio rests on the simulated population's c prior (log-uniform, E5). Tag it "on that prior".

### E. Draft ADRs and amendments

Bar: hard to reverse, surprising without context, a real trade-off. Existing ADRs 0001-0009 are one to three paragraphs.

| Draft | Conflict | Implementation detail | Domain-modeling bar |
| - | - | - | - |
| ADR-0010 | Direct conflict with ADR-0001 line 8 ("a behavioural signal Selection may read"). Resolved by AM1. Overlaps ADR-0008's "never as the mechanism" and ADR-0003's "analysis instruments". Gap: the Instrument definition covers the probe (D8). | A list of Instruments belongs in the spec (section 2.3), not the ADR. | Weak. Mostly restates ADR-0008 and ADR-0003. The new content is the probe exception and the protocol-version rule. Recommend folding ADR-0010 into AM1 plus an ADR-0008 amendment, or keeping it as a short ADR holding only the probe carve-out. |
| ADR-0011 | None with 0001-0009. The "Link" glossary entry says latency can be added, while the Niche fixes zero. That is a design choice, not a conflict. | The 103° default and the Deck listing are spec detail. The Martin 2021 attribution duplicates AM2. | Meets the bar. |
| ADR-0012 | None. The "matches its label" wording is D2. The flat-top bound wording is D3. | "A quadratic ... one level and one time slope per Generation ... a tuned factor" is estimator detail, which belongs in the spec. Keep the Sweep, the confidence-set meaning of the Ideal range, the three outcomes and the survivor rule. Filename "selection-sweeps-and-reports-a-confidence-set" does not match the title. | Meets the bar for the Sweep, the confidence set and the three outcomes. |
| ADR-0013 | Tension with ADR-0006 (D9). | "Simulated players record both peaks and validate against the current one" is validation detail. | Meets the bar. |
| ADR-0014 | Resolves ADR-0005's "fixed time penalty" (fixed per Player in latencies; section 7 table says 0.3-1.2 s across the clamp). It also silently redefines the per-minute denominator (excludes the pause between Prey). ADR-0005 has no pointer to this, and the glossary Fitness entry changes. Recommend an ADR-0005 amendment (AM4) or a cross-reference line, as AM1 does for ADR-0001. | The grounds paragraph carries a simulation figure (C9). | Meets the bar. It is surprising because the rule moves the peak by −0.31 to +0.50 octave (E5, R9). |
| AM1 | Target sentence verified against ADR-0001. Edit 2 partly reverses ADR-0001's rejection of the "near-peak plateau" for flat Players. Say so explicitly in AM1. | None. | Edit 1 is a necessary consequence of ADR-0010. Edit 2 is substantive and should be refusable as the report says. |
| AM2 | Replaces ADR-0008's second paragraph. Consistent with the PI's ruling 5 and with the report's novelty statement (lines 457-464) and "beats our baseline implementations". | None. | Fine as an amendment. |
| AM3 | Resolves ADR-0006's "narrows". Free of numbers. The "flat range 2.36 against 2.0 octaves" reason is in the report note, not the ADR. Correct. | None. | Fine. |

AM1 was not named in the PI's recorded round-5 rulings (only AM2 was, ruling 5). Whether "accepted every recommendation" covers AM1 is decision P6.

### F. Glossary proposals

1. **Definitions free of implementation detail.**
   - **Warm-up** ("longest at the start of a Generation"): this is a parameter (N_FIRST), not a definition. Remove it.
   - **Current sensitivity**: "where Selection starts" is implementation detail. Remove it.
   - **Loop latency**: "display and input delay included" is measurement detail. Keep it only if the Latency probe definition does not already carry it.
2. **Missing or inconsistent content.**
   - **Selection** omits the Unresolved ending. Write "a confirmed Ideal sensitivity, an Ideal range with a flat top, or neither".
   - **Flat top** wording: see D3.
   - **Instrument**: see D8.
3. **Collisions.**
   - Flat top's Avoid word "plateau" repeats Ideal range's Avoid ("plateau, flat region"). Flat top itself sits next to Ideal range's avoided "flat region" for player-facing text. Decide which player-facing phrase is allowed (the PI's own phrase is "the top is flat").
   - "trial" is avoided under both Encounter and Visit.
   - "Escape" suggests prey evasion, a Combes 2012 behaviour that the Niche deliberately does not model ("Evasion: None"). Consider "Exit" or "Lapse".
   - Fitness still says "fixed time penalty" and the Lockout entry says "fixed time after a Miss". Link them: "the Lockout".
4. **Terms proposed but unused in the spec or ADRs.**
   - **Encounter** has no occurrence in the spec or ADR drafts.
   - **Decline** and **Escape** are not used. ADR-0014, the generator rules and the I4 Instrument say "let go" or "let Prey go". Choose one vocabulary and conform both sides. The PI ruling text uses "let Prey go".
   - **Octave**: the spec defines lowercase "octave" in its source keys. Capitalise or drop one.
5. **Glossary "Generation".** It says "the survivors seed the next Generation". The report notes the Window includes Candidates outside the range; it says "seed" means centre and scale. Consider "the survivors centre and scale the next Generation's Window".

### G. Change requests

Every ST entry names an action and mostly a returned number. Defects: D12 (ST-12 labels), D13 (ST-7 five constants), D14 (ST-14 ambiguity), and the dial-direction gap (D5). ST-1 and ST-8 list items to return without a pass threshold. That is acceptable for returns that are not pass marks. OR and EN entries give no numbers, which is acceptable for non-simulation work. OR-7 has the error in D1. Missing CRs: the "too easy" dial rule (D5), an ADR-0005 cross-reference (E), and recording a digest or hash for any code cited (C5).

### H. Decisions needed

**PI**
- **P1.** Confirm the fallback clock of 150 ms (departs from the recommended 200 ms) and the floor of 100 ms.
- **P2.** Confirm that the "fixed time penalty" is fixed per Player in latencies, not the same seconds for everyone (Contradictions item 5).
- **P3.** Choose C_FLAT 0.15 (current) or 0.10 as the threshold for the "top is flat" headline (Contradictions item 6; ST-4 returns the trade).
- **P4.** Decide what value the app suggests on a flat top (for example keep the Current sensitivity when it is inside the range). This is a product decision, not Selection's.
- **P5.** Confirm the pilot time budget. The true total is about 74-98 min, not 50 (D6).
- **P6.** Say whether "accepted every recommendation" covers memo decision 10 (pass marks 15/75/4 and 25/75/4, population sizes 2,000 and 200, the requirement for unadjusted mouse counts) and AM1.
- **P7.** Decide whether two Generations may fall on one day (Contradictions item 11).
- **P8.** Ratify dropping "across generations" from the Zhang attribution in ruling 5.

**Orchestrator**
- **O1.** Decide whether ADR-0010 stands alone, merges into AM1 plus an ADR-0008 amendment, or is cut to the probe carve-out.
- **O2.** Add an ADR-0005 cross-reference to ADR-0014 (AM4), or accept the conflict as stated.
- **O3.** Trim implementation detail from ADR-0011, ADR-0012 and ADR-0013 (section E).
- **O4.** Apply the glossary edits before filing the ADRs. The ADR drafts use Sweep, Window, Visit, Deck, Lockout, Fitness clock, Loop latency, Latency probe and the status words, none of which are in GLOSSARY.md yet.
- **O5.** Commit sections 2, 3 and 5 together as the specification, or inline their pointers, and rewrite the memo citations as spec-local references before the memo is marked superseded (OR-5).
- **O6.** Confirm that CA1 and CA2 came from raw text (C4) before the clock numbers and AM2 are filed as E1-backed.
- **O7.** Choose the dial rule for "too easy" (D5).

### I. Exact edits to apply

All locators are line numbers in the report.

- **E1.** Row 16 (line 38): write "V-table V8"; row 20 (line 42): "V-table V3, V4, V5a"; row 22 (line 44) and line 223: "V-table V10". In ST-1, ST-2, ST-8, ST-12, ST-15 write "V-table" before each bare V1, V2, V8, V10. Line 262: "V13" is already table-local.
- **E2.** Row 9 (line 31) and line 118: GAMMA level E4 becomes "E5 (interpolated between E4 grid points; ST-1 confirms)".
- **E3.** Line 66 "PI decision", line 82 "Settled", line 116 "Arithmetic", line 117 "PI round 5", line 221 "Definition": replace with an evidence level and a source (C1).
- **E4.** Line 73: "Cap E1, rest E5" becomes "Cap value E5 on E1 (VA1 V5); rest E5".
- **E5.** Line 71 and line 605 (OR-3): confirm whether 115.0-665.7°/s came from text or from Fig. 5B; if from the figure, tag E5.
- **E6.** Lines 530-531 (CA1, CA2): add "raw text verified" or downgrade to E5 (C4).
- **E7.** Lines 533 and 537 (CA4, CA8): replace "E3 (reading of our code)" with "E5; file digest recorded" (C5).
- **E8.** Lines 346 and 348: add "(E5)" to the inference sentences.
- **E9.** Line 287: reword per D4.
- **E10.** Line 432 (ADR-0014): remove "about half the discriminability per minute" or write "in a proxy model (E5)".
- **E11.** Line 398 (ADR-0012): replace "so that its coverage against Simulated players matches its label" with "toward the label's coverage, checked against Simulated players at the Generation where the result is reported". Delete the estimator detail ("one level and one time slope per Generation"; "a tuned factor") and move it to the spec.
- **E12.** Line 400 (ADR-0012) and line 519 (Flat top): replace "what any value in it gives up" with "what a value one octave from your best gives up".
- **E13.** Line 400 (ADR-0012): delete "or the fit keeps failing its checks" (D10).
- **E14.** Line 609 (OR-7): replace "about ±1 SD ... with one cell beyond" with the row 6 wording (two cells beyond; Σ from about −0.9 to +0.2 SD of the fruit-fly mean).
- **E15.** Line 597 (ST-12): relabel "81.3 / 61.7 / 78.3" correctly (V1 81.3; within 15% for the whole population 61.7; V2 78.3; V8 −0.044).
- **E16.** Line 592 (ST-7): list the five time constants. Line 599 (ST-14): state which five values and whether last or first.
- **E17.** Lines 97 and 312: add the dial rule for "too easy" (D5).
- **E18.** Lines 301-323: replace "about 50 minutes" with the true total, or state "50 min covers Generations 1-4 only" (D6).
- **E19.** Line 315: add "on a log-uniform c prior" after "about 7 to 1" (and in CA11, line 540).
- **E20.** Glossary (lines 489, 491, 492, 507-519): apply the section F edits (Warm-up, Current sensitivity, Selection, Instrument, Flat top, Fitness link, Escape and Decline vocabulary, Octave case, Generation "seed").
- **E21.** Lines 79, 122 and 218: change "Section 3", "Section 5" and "section 6" pointers to inline references, or commit those sections with Section 2 (O5). Replace "Memo Ax" cells with spec-local statements.
- **E22.** ADR-0013 (line 414): add one sentence distinguishing within-session adaptation (Warm-up) from lasting Familiarity (D9). ADR-0010 (line 367): add "the Latency probe is not an Instrument" (D8).
- **E23.** AM1 edit 2 (line 443): add "for a Player whose top is flat, this narrows ADR-0001's rejection of the near-peak plateau as the definition".

Files: /private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/reports/A4-consolidation.md (reviewed, not modified). I wrote nothing to disk.

## Orchestrator rulings

1. **Accepted** as the v1 algorithm specification, with the Normalizer's edits E1-E23 applied. E1 is handled by the reading note at the top. E5 is resolved: 115.0-665.7°/s is in the p.909 text (VA1 V2 quotes it), so E1 stands. E6 is resolved: the orchestrator verified CA1 against the Europe PMC full-text XML and CA2 against the raw abstract, so both stay E1. E21: the whole report is committed, so pointers to sections 3, 5 and 6 resolve; the memo stays in the repo, marked superseded, so its claim IDs remain readable.
2. **ADRs.** 0010-0014 are filed. ADR-0010 is kept, short (O1): the Latency-probe carve-out and the protocol-version rule are new and surprising without context; the Instrument list lives in section 2.3. Estimator and validation detail moved out of 0012 and 0013 (O3); 0012's filename matches its title. AM1, AM2 and AM3 are applied to ADR-0001, 0008 and 0006. ADR-0005 gains a Consequences line pointing to ADR-0014 (O2).
3. **Glossary.** Applied with the section F edits. Escape and Encounter are not added, because nothing uses them. Decline is used in ADR-0014. Instrument excludes the Latency probe. The Flat top bound reads "one Octave from the best". "Plateau" moved from Ideal range's Avoid list to Flat top's.
4. **Too-easy dial rule (O7).** If the Capture ratio is above 0.95, K moves toward 13, then F falls toward its 1.5-latency minimum. ρ never exceeds 1, because the Turn number is an upper anchor.
5. **Settled here, not sent to the PI.**
   - P2: the fixed time penalty is fixed per Player in latencies. This follows from the PI's per-Player clock, and Fitness is never compared between Players.
   - P6: AM1 and memo decision 10 were settled as technical at round-5 intake. AM1's second edit implements the PI's round-5 flat-top ruling.
   - P8: "across generations" was the orchestrator's wording in the round-5 question, not part of the PI's decision, so it is dropped.
6. **To the PI (grilling round 7).** P1 (150 ms fallback), P3 (flat-top threshold), P4 (what the app suggests on a flat top), P5 (pilot time) and P7 (two Generations on one day).
7. **Applied elsewhere.**
   - OR-3: neuro note row 2 locators.
   - OR-4: selection-statistics.md ruling 7, and the memo's round-5 ruling 5.
   - OR-5: memo marked superseded.
   - OR-6: map #4.
8. **Next tickets.** The Statistician runs ST-1 to ST-14 now; ST-15 waits for the Niche. Two of its experiments inform round 7: ST-4 sweeps the flat-top threshold and ST-8 sweeps the clock. EN-1 and EN-2 follow round 7, and anything visual goes through the design council first.
