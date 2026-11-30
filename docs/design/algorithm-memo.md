<!-- Design memo, cell A phase 1. Author: Chief Architect (fable, effort xhigh) as research lead. Normalized by the Normalizer (sonnet). Status: superseded by docs/design/algorithm-spec.md (consolidation, #9). Kept as the design history; its claim IDs (A1-A42) are still cited from the specification. -->

# Report: Design cell A, phase 1: the Odonata algorithm (Niche generator, Selection, instruments, Simulated player) (no issue number in the brief)

Status: done

Canonical form of `/private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/reports/A2-algorithm-memo.md`. Three renames are applied throughout:
- The memo's claim IDs are now A1 to A42.
- The memo's draft ADRs are now 0010 to 0014.
- The memo's ADR amendments are now AM1 and AM2.
- "habitual value" is now "Current sensitivity".

Claims, numbers, locators and levels are unchanged. The three bracketed "[FOV flag]" markers are Normalizer insertions. Everything else the Normalizer touched is listed in Normalizer notes.

## Answer

Acceptance 1 to 10 are each met by the Answer section of the same number. Budget: 15 of 15 web fetches used (7 returned content, 8 returned redirects or errors) plus 5 searches. Every simulation number below comes from unarchived inline Monte Carlo executed in this session (the brief forbids writing to disk). Those numbers are therefore E5, not E4, and must be reproduced by helper 2 before anyone relies on them.

### 0. The algorithm in brief

- **Niche generator: the dragonfly's hunt at the Player's clock.** Every time in the Niche is a fixed multiple of the Player's own measured loop latency. Every angle stays in camera degrees. This preserves three dimensionless numbers measured in dragonfly hunts: how many of its own diameters the Prey travels per latency (slip number, 5.6 to 9.7), how far its heading turns per latency (turn number, 3.5° to 20°), and how many latencies the hunter gets (cycle number, about 13 to 15).
- **Selection: a there-and-back sweep with a confidence set for the peak.** Each Generation shows 4 blind Candidates across a window of ±1 octave of Counts per 360 (one octave is a factor of 2). Each visit is a Warm-up followed by a scored deck of 27 Prey. Measured Fitness from all Generations is pooled in a local quadratic in log Counts per 360. The Ideal sensitivity is its vertex. The Ideal range is the 90% confidence set for the vertex. A Candidate survives while it is inside the Ideal range.
- **Instruments are read-only.** None enters Selection.
- **Simulated player: two levels.** A curve-level model with an exactly known peak for sizing, and a mechanistic model that plays the real Niche module.
- **What the scratch simulations say (E5).** The goals in ADR-0006 hold only if Fitness is peaked enough: at least about 12% of Fitness lost one octave from the peak. Then about 83% of Simulated players land within 15% of the known peak after 4 Generations. If the top is flatter, no schedule of 3 to 5 Generations can locate the peak that tightly; the design then reports an honestly wide Ideal range. Measuring that peakedness on the PI is the first empirical job.

### 1. Alternatives

| | Design 1: replica Niche + tournament | Design 2: similitude Niche + Bayesian optimisation | Design 3 (chosen): similitude Niche + sweep Selection |
| - | - | - | - |
| Niche | Dragonfly numbers scaled by one population latency | Scaling law below | Scaling law below |
| Selection | Fixed log grid; the worse half is eliminated each Generation by pairwise measured Fitness | Gaussian-process model of Fitness; next Candidates chosen by an acquisition rule | 4 Candidates per Generation in a there-and-back sweep; pooled local quadratic; confidence set for the vertex |
| Ideal range | Span of survivors | Posterior interval of the maximiser | Fieller confidence set for the vertex |
| Fitness noise | Uses only pairwise contrasts. Neighbours 0.5 octave apart differ by about 3% at c = 0.12, against a contrast error of about 16% per Generation, so separating them needs of the order of 100 Generations (E5, A39) | Efficient, but hyperparameters must be fitted from about 8 noisy points per Generation (E5) | Uses the whole curve; error falls with window width and total scored Prey (A35) |
| Adaptation | Order is arbitrary; large jumps between Candidates | Acquisition order produces large jumps; the method assumes a stationary objective, which its own authors list as a limitation (E1, A20) | Small equal steps; drift and approach direction cancel to first order. Random order instead doubled the bias toward the Current sensitivity in scratch simulation (E5, A37) |
| ADR fit | Complies | Complies | Complies |
| Why not | Too slow by an order of magnitude | Closest to existing human-in-the-loop optimisation; hardest to explain and to validate in the browser | Chosen |

A fourth design, choosing the Candidate whose predictive/reactive split looks most dragonfly-like, is excluded by ADR-0001, ADR-0008 and neuro ruling 1, and was not developed.

### 2. Niche generator and scaling law

#### 2.1 Why latency is the scale

Copying raw dragonfly numbers fails. A 1° Prey at 324°/s moves 65 of its own diameters during one 200 ms human latency, against 9.7 during one 30 ms dragonfly latency (E5, A23, from neuro #3, #9). It would cross the 50° cone in less than one latency (E5, arithmetic on A23 and neuro #6).

The neuro note's own numbers support a distance-free reading. Angular speed is about v/d and angular size about s/d, so their ratio is v/s: Prey body lengths per second. Row 9 is consistent with this: 0.95 m/s at 0.20 m gives 272°/s (reported 324), and 1.0° at 0.20 m gives a 3.5 mm body; 1.21 m/s at 0.37 m gives 187°/s (reported 205) and a 7 mm body (E5, A24). This is also a physical reading of the "size and speed co-vary" rule (neuro #8), whose numbers were not obtained.

#### 2.2 The scaling law

Symbols:
- τ_d: dragonfly visuomotor latency, 0.030 s (wing response; E1, neuro #3).
- τ_p: the Player's loop latency in seconds, from the latency probe (2.4).
- λ = τ_p / τ_d: time-scale factor.
- θ: Prey angular diameter, camera degrees.
- ω: Prey angular speed, camera °/s.
- Ω: rate of change of the Prey's heading, °/s.
- T_life: time a Prey stays available.
- Σ: slip number. Θ: turn number. K: cycle number. P: Miss lockout number. I: gap number. F: reversal number. O: occlusion number.

Dragonfly values of the invariants:
- Σ_d = ω_d·τ_d / θ_d = 324 × 0.030 / 1.0 = 9.7 (fruit flies) and 205 × 0.030 / 1.1 = 5.6 (mosquitoes) (E5 arithmetic on E1, neuro #9).
- Θ_d = Ω_d·τ_d = 3.5° to 20° per latency, from fruit-fly median turning rates of 115.0 to 665.7°/s (E5 arithmetic on E1, A6).
- K_d = T_d / τ_d = 13.3 from "at most 400 ms" (E2, neuro #6) and 14.7 from 0.44 ± 0.18 s take-off to capture (E1, A2).

The law, with every symbol above:

1. ω = Σ·θ / τ_p (equivalently ω = ω_d·(θ/θ_d)/λ)
2. Ω = Θ / τ_p (equivalently Ω_d/λ)
3. T_life = K·τ_p
4. Miss lockout = P·τ_p; gap between Prey = I·τ_p; mean time between heading reversals = F·τ_p; occlusion = O·τ_p
5. θ and all other angles are not scaled: θ = θ_d in camera degrees.

Consequence: the path radius of curvature is R = ω/Ω = θ·Σ/Θ (Θ in radians), which does not contain τ_p. Every Player sees the same paths; only the clock differs. The Niche is the dragonfly's scene slowed by λ (E5, A28).

The Candidate enters through three Player-side numbers (E5, A29, built on motor #39):
- reach number = S·v_max·τ_p / θ: Prey diameters the view can sweep per latency at the hand's speed ceiling. It must exceed Σ.
- tremor number = S·σ0 / θ: the hand's fixed noise floor in Prey diameters. It must stay well below 0.5.
- range number = S·OR / (ω·T_life): how much tracking fits in one sweep of the mouse.

Here S is degrees per count (360 / Counts per 360), and v_max, σ0 and OR are in counts, so nothing depends on DPI. Small slow Prey press on the tremor number and punish low Counts per 360. Large fast Prey press on the reach and range numbers and punish high Counts per 360. Keeping Σ fixed while θ varies is the size–speed co-variation of neuro #8, and it is what gives Fitness two sides. In the scratch mechanistic simulation the per-cell peak moved from 0.40 to 2.26 °/mm of the Simulated player's hidden hand units, with the whole-deck peak at 1.13 (E5, A30).

#### 2.3 Worked example at τ_p = 200 ms

λ = 0.200 / 0.030 = 6.67. The stated latency is typical: human joystick tracking of unpredictable motion trails by 221 ms (SD 110) (E1, A11). All figures below are E5 arithmetic on the law (A28).

- A fruit-fly-like 1° Prey: ω = 9.7 × 1.0 / 0.2 = 48.5°/s. A mosquito-like 1.1° Prey: 5.6 × 1.1 / 0.2 = 30.8°/s. Check: 48.5 × 6.67 = 324°/s.
- Deck speeds (Σ = 4, 7, 11): 10, 17.5, 27.5°/s at 0.5°; 20, 35, 55°/s at 1°; 40, 70, 110°/s at 2°. Scaled back to dragonfly time at 1°, these are 133, 233 and 367°/s, inside 324 ± 203 and 205 ± 157 (neuro #9).
- Heading rates (Θ = 3.5°, 10°, 20°): 17.5, 50, 100°/s. Scaled back: 117, 333, 667°/s, the range in A6.
- Radius of curvature for a 1° Prey at Σ = 7: 115°, 40°, 20°.
- T_life = 13 × 0.2 = 2.6 s. Miss lockout = 3 × 0.2 = 0.6 s. Gap between Prey = 0.4 to 0.8 s. Mean reversal interval = 1.6, 0.8, 0.5 s by tier, never under 0.3 s.
- One Generation = 330 Prey ≈ 10.2 minutes (3.1).

#### 2.4 Parameters

| Parameter | v1 value or range | Source |
| - | - | - |
| Latency probe | About 40 unscored Prey at the Player's current Counts per 360, each with one unpredictable heading step. τ_p = median time from the displayed step to the onset of the corrective view rotation. It includes display and input delay. Clamp 120 to 400 ms; fixed for all Generations | Ratio matching: neuro #3 and Conditions "Latency budget". Clamp from A11 (100–150 ms minimum; 221 ms typical). Procedure E5 |
| Fallback clock | τ_p = 200 ms for everyone if the probe is unreliable | A11; E5 |
| τ_d | 30 ms (25 ms for the head lowers Σ_d by 17%) | E1, neuro #3 |
| Field of view | 103° horizontal, fixed [FOV flag, see Normalizer notes B: the PI decided the horizontal field of view of the Player's main game, default 103°, fixed for all of Selection] | motor #12 (comparability); E5. The map lists field of view as open |
| Angles | Camera degrees; yaw and pitch use the same degrees per count | ADR-0002; E5 |
| Prey size θ | 0.5°, 1.0°, 2.0° | neuro #9 (about 1°, rarely over 3°), #11 (1–2°), Conditions (0.18–0.82°); floor from motor #12 (0.57°) and #38 (0.5° ≈ 7 pixels); E5 |
| Slip number Σ | 4, 7, 11 | Σ_d = 5.6 and 9.7 with wide spread (neuro #9); co-variation (neuro #8); levels E5 |
| Turn number Θ | Calm 3.5°, routine 10°, erratic 20° per latency | E1, A6; mapping from 3D flight path to 2D heading E5 |
| Burst multiplier on Ω | Log-normal, median 1, capped at 2.5 | Cap: 2.5 separates routine turns from evasive ones (E1, A6). Shape E5 |
| Reversal number F | 8, 4, 2.5 by tier; minimum interval 1.5 τ_p | E5; no dragonfly number found |
| Evasion | None. Prey motion ignores the Player | neuro #2 and ruling 2 |
| Cycle number K | 13 (dial 13 to 20) | neuro Conditions (E5); A2 (14.7) |
| Spawn eccentricity | Uniform 5° to 25° from the crosshair, any direction, any heading | neuro #6 (50° cone); motor #12, #20 (25° and under, no mouse lifting) |
| Encounter shape | Orienting movement, then tracking, then Strike | neuro #8 (head saccade, then smooth pursuit) |
| Gap number I | Uniform 2 to 4; not on the Fitness clock; same for every Candidate | Prey density drives success (neuro #2), so it is held constant; E5 |
| Miss lockout P | 3 (dial 3 to 6.5). The Prey stays; the Strike is locked while the Prey's clock continues | ADR-0005; neuro Conditions "Cost of a miss"; A32 (E5) |
| Fitness clock | Minutes during which a Prey is available | ADR-0005; E5 |
| Declining | Implicit: a Prey that is not Struck leaves at T_life | neuro #8, #1 |
| Background | Sky-like, low contrast, no Prey-sized clutter | neuro #14 and Conditions |
| Distractors, occlusion (O = 1 to 2), jump probes | Absent from scored decks. Present only in Warm-up Prey, where they feed the instruments | neuro #12, #13; placement E5 |
| Link | Zero added latency or jitter | Settled |
| Deck | 27 Prey: 3 sizes × 3 slip numbers × 3 tiers. Fresh order and spawn directions per visit. Frozen per Player and published | E5; A33 |
| Difficulty check | Capture ratio at the best Candidate between 0.75 and 0.95 | neuro #1 (83–97% on chosen prey), A5 (43 of 50); E5 |

#### 2.5 Where the analogy breaks

- **Fixed versus learned gain.** The dragonfly's gain is set by its body; the Player's is arbitrary and learned (neuro Answer, #17). The dragonfly therefore informs the Niche and never the answer.
- **Motor speed relative to latency.** A dragonfly wingbeat or head movement takes about one latency. A human orienting movement takes about two. Thirteen latencies buy the Player fewer completed movements (E5).
- **No angular invariant.** The dragonfly's capture tolerance is a leg basket in 3D; the Player's is the Prey's disc. Angular size is therefore a design axis, not a derived one (neuro #11).
- **Which phase K describes.** K comes from the flight. The Player's task resembles the head tracking before take-off, whose duration was not obtained (E5).
- **Strike.** The dragonfly has no discrete click; the nearest analog is take-off timing (neuro #8).
- **Depth.** Distance estimation and size constancy are not recreated (neuro #10).
- **Mixed taxa.** Kinematics are from libellulids hunting fruit flies; the occlusion and selection properties are from *Hemicordulia* neurons (neuro Caveat).
- **Display.** Retinal size is not controlled, because that needs display geometry (ADR-0002). Sizes are kept far above acuity instead (E5).

### 3. Selection

#### 3.1 Pseudocode

```
CONSTANTS (v1 proposals for the Statistician to confirm; all E5)
M = 4                 Candidates per Generation
W0 = 1.0, W_MIN = 0.75  window half-width in octaves of Counts per 360
N_LEAD = 18           extra unscored Prey at the start of a Generation
N_W1 = 15, N_W2 = 9   Warm-up Prey on the outward and the return visit
N_S = 27              scored Prey per visit (one deck)
CONF = 0.90, GAMMA = 1.15   confidence level; interval inflation
G_MIN = 3, G_MAX = 8
WIDTH_CONF = 0.6 octave; STABLE = 0.15 octave

x = log2(Counts per 360)

INITIALISE:
x_c <- log2 of the Player's current Counts per 360   # In-game sensitivity and yaw per count
     else the best of COARSE_GENERATION()          # 5 Candidates one octave apart, centred on
                                                   # 2 x the counts in one comfortable full swipe
w <- W0
tau_p <- LATENCY_PROBE();  NICHE <- GENERATE_NICHE(tau_p), fixed for all Generations
D <- {}                                              # every scored visit so far

GENERATION g:
C <- { x_c - w,  x_c - w/3 + j1,  x_c + w/3 + j2,  x_c + w },  j ~ U(-w/9, +w/9)
order <- C ascending or descending (fair coin), followed by its reverse   # 8 visits
for k, c in order:
  set Counts per 360 to 2^c with no cue to the Player
  WARM-UP: N_LEAD (first visit of the Generation only) + N_W1 or N_W2 Prey, unscored
  SCORED:  one deck of N_S Prey
           F <- 60 * Captures / minutes on the Fitness clock
           v <- variance of log F from per-Prey (Capture, time) pairs
           D <- D + (g, c, time of visit, log F, v)

ESTIMATE(D):                                           # measured Fitness only
weighted least squares, weights 1/v:
 log F = m_g + d_g*(t - tbar) + b*(x - xbar) + a*(x - xbar)^2
 # one level m_g and one time slope d_g per Generation
V <- GAMMA^2 * covariance of (a, b)
x_hat <- xbar - b/(2a) if a < 0, else the Candidate with the highest pooled mean log F
R <- xbar + { u : (b + 2a*u)^2 <= t(CONF, df)^2 * (V_bb + 4u*V_ab + 4u^2*V_aa) }
if R is unbounded or empty: R <- [lo, hi]            # the peak is not resolved yet
R <- R clipped to [lo, hi], the span of all Candidates shown so far
return x_hat, R

SURVIVOR RULE:
a Candidate survives if and only if it lies inside R
eliminated Candidates keep their data in D

NEXT GENERATION:
x_c <- x_hat
w <- clamp(1.25 * half-width(R), W_MIN, W0)

STOP after Generation g >= G_MIN:
CONFIRMED       if |x_hat(g) - x_hat(g-1)| <= STABLE and width(R) <= WIDTH_CONF
CONFIRMED_FLAT  if no point of R is credibly more than 2% below the best
UNRESOLVED      if g = G_MAX
else continue

RESULT:
Ideal sensitivity = 2^x_hat Counts per 360
Ideal range = [2^R.low, 2^R.high] Counts per 360
after Generation 1 the result is labelled provisional
```

The window never narrows below ±0.75 octave, because the edge Candidates supply the lever arm that locates the peak (error is proportional to 1/w, A35). What narrows with each Generation is the Ideal range.

#### 3.2 How Fitness noise is handled

- **Stratified decks.** Every scored visit faces the same 27 cells, so Prey difficulty does not differ between Candidates. Matching the exact paths as well reduced the spread of a contrast by only 10 to 15% in scratch simulation (E5, A33).
- **Per-Prey variance.** Each visit's variance comes from its own Capture and time pairs, and weights the fit.
- **Pooling.** All Generations enter one fit, each with its own level, so day-to-day differences cancel.
- **Lever arm.** Candidates sit at the window edges and at ±w/3.
- **Honest interval.** The Fieller set is unbounded when curvature is not credibly negative. That case is reported as the whole explored span.
- **Coverage check.** The interval is widened by GAMMA so that measured coverage matches its label (V4).

(Statements in this section other than the A33 figure are design reasoning, E5, resting on A35.)

#### 3.3 How within-session adaptation is handled

- **Warm-up before every scored deck** (ADR-0006), with a longer lead-in at the start of each Generation, where the step from the Current sensitivity is largest.
- **Small equal steps.** Neighbouring Candidates differ by at most 0.67 octave, and the sweep never jumps. Gain changes are learned quickly and generalise across distance and direction (E1, A12). In the scratch mechanistic simulation the deficit after a one-octave step was confined to the first 9 Prey (E5, A34).
- **There-and-back order.** Each interior Candidate is approached once from each side, and every Candidate has the same mean time in the session. A linear drift and a first-order approach effect cancel in the contrasts. The sweep direction is random per Generation.
- **Time slope per Generation** absorbs what does not cancel.
- **Blind Candidates** (settled).
- **Generations.** Survivors are seen again on later days.
- **Measured effect in scratch simulation (E5, A37).** With an adaptation time constant of 0.5 minute, the sweep gave a mean bias toward the Current sensitivity of +0.06 octave and 84% coverage; random order gave +0.10 and 73%. At 1.0 minute: +0.11 and 71%, against +0.22 and 43%.

What it does not remove: a lasting advantage of the Current sensitivity from years of use. See draft ADR-0013 and risk 2. (The mechanism claims above, other than the cited figures, are E5 derivation.)

#### 3.4 Sample-size reasoning

Assumptions:
- **Noise.** The per-Prey coefficient of variation of the Fitness estimate, CV1, is 0.6 to 1.15; planning value 0.85. The scratch mechanistic simulation gave 0.76 to 1.25 (E5, A31).
- **Peakedness c.** The fraction of Fitness lost one octave from the peak. It is unknown for moving Prey. With static stimuli, completion time was flat across two octaves while a rate measure still separated neighbours (motor #13). The scratch mechanistic model gave 0.2 to 0.4, which is probably too high because of its hard decision thresholds. Planning range 0.03 to 0.30.
- **Design.** Scored Prey per Generation N_s = 216; window half-width w = 1 octave.

Formula (E5, A35): SD(x_hat) ≈ CV1 / (2·c·w·√(0.556·N_s·G)) octaves = 0.0388 / (c·√G) at the planning values. It ignores curvature uncertainty, asymmetry and adaptation, so it is a lower bound. Within 15% means within 0.20 octave.

| Peakedness c | SD after 4 Generations (octaves) | Share within 15% (ideal) | Generations for 80% within 15% |
| - | - | - | - |
| 0.30 | 0.065 | 99% | 1 |
| 0.20 | 0.097 | 96% | 2 |
| 0.12 | 0.162 | 79% | 5 |
| 0.08 | 0.243 | 59% | 10 |
| 0.05 | 0.388 | 40% | 25 |
| 0.03 | 0.647 | 24% | 68 |

The scratch Monte Carlo with all nuisances included gave lower figures, as expected: 84% at c = 0.2 after 4 Generations (E5, A36).

Conclusion: the goals of ADR-0006 hold when c is at least about 0.12 (A42). Below about 0.06 no practical number of Generations locates the peak within 15%. The cost of being wrong is then small: a miss of 0.39 octave at c = 0.05 loses under 1% of Fitness.

### 4. Mapping table

| Dragonfly feature | Becomes | Kind | Source |
| - | - | - | - |
| Visuomotor latency 25–30 ms | The Niche's clock: the Player's loop latency τ_p | Niche | neuro #3, #15 |
| Interception within 400 ms; 0.44 ± 0.18 s | Cycle number K = 13; Prey lifetime K·τ_p | Niche | neuro #6; A2 |
| Prey about 1°, rarely over 3° | Prey sizes 0.5°, 1°, 2° | Niche | neuro #9, #11 |
| Prey angular speed 324 ± 203 and 205 ± 157°/s; size–speed co-variation | Slip number Σ = 4, 7, 11; ω = Σ·θ/τ_p | Niche | neuro #9, #8 |
| Routine erratic turns cause failures; turning rates 115–666°/s | Turn number tiers; reversals; no evasion | Niche | neuro #2; A5, A6 |
| Prey density drives success | Fixed gap between Prey, the same for every Candidate | Niche | neuro #2 |
| Head saccade, then smooth pursuit, before take-off | Encounter: orient, track, Strike | Niche | neuro #8 |
| Prey held on the foveal "crosshair" | Strike requires the crosshair on the Prey (strained) | Niche | neuro #7 |
| Success of 83–97% on chosen prey | Difficulty check on Capture ratio; never a pass mark for Players | Niche | neuro #1; A5 |
| Prey chosen within a privileged window | Players may let Prey go; engage-or-decline log | Niche and instrument | neuro #8–#10 |
| Cost of a failed pursuit | Miss lockout on the Fitness clock | Niche | neuro Conditions; ADR-0005 |
| Open-sky hunting; stimulus must outpace the background | Sky background; clutter dial at zero | Niche | neuro #14, Conditions |
| Single-stimulus lock among several | Distractor pairs in Warm-up Prey only | Instrument probe | neuro #12 |
| Predictive gain ahead of the stimulus, lasting over 500 ms | Occlusion and jump probes in Warm-up Prey only | Instrument probe | neuro #13 |
| Internal models do most steering; head trails by 4 ms | Predictive/reactive decomposition; prediction index | Instrument | neuro #5, #6 |
| Steering that nulls image drift; PN gains and delays in flies | PN-form gain and delay fit | Instrument | neuro #4, #18 |
| Direction error of the descending population code, about 1.2° | Direction error of the first correction after a reversal (strained) | Instrument | neuro #15 |
| Candidates compete; the environment decides | Survivor rule: inside the Ideal range, from measured Fitness | Selection | ADR-0003, ADR-0008 |
| Gain fixed by anatomy; possible tuning after emergence | Warm-up, Generations, and adaptation in the Simulated player | Selection | neuro #17; ADR-0006 |
| Distance estimation in 3D | Not recreated | None | neuro #10 |

### 5. Instruments

None of the instruments below enters the survivor rule. None enters Candidate placement, Warm-up length, the stopping rule, the Ideal sensitivity or the Ideal range. Each is computed for analysis and reporting only.

**I1. Predictive versus reactive decomposition.**
- Reactive latency τ_r: median time from a heading reversal to the onset of the corrective view rotation.
- Predictive delay δ_pred: the time shift that best aligns view velocity with Prey velocity over stretches at least 2 τ_p after a reversal.
- Prediction index = 1 − δ_pred/τ_r. Dragonfly: 1 − 4/30 = 0.87 (E5 on neuro #3, #6). Human joystick: 1 − 54/221 = 0.76 (E5 on A11).
- Role: (a) Niche check: an index near zero means the Niche is too erratic to permit prediction, so similitude has failed. (b) Case-study figures: how the split changes across Candidates. (c) Diagnostics for fatigue and inattention.
- It does not enter the survivor rule. Neuro ruling 1 records why "fewest corrections" would drift toward the lowest sensitivities.

**I2. PN-form gain and delay fit.**
- Model: view angular velocity u(t) = N·(Prey line-of-sight rate at t − δ), with a second term k·(aim error at t − δ_e) where needed. N, δ and k are fitted per Candidate.
- Caveat: with no translation, perfect tracking is N = 1, not the N of 1.5 to 3 found in flies (neuro #18). Only the form transfers (neuro #4 marks this strained).
- Role: a cross-species figure in dimensionless terms (δ/τ_r), and a check on whether the Player's loop gain stays constant across Candidates and breaks down only at the extremes (E5).
- It does not enter the survivor rule.

**I3. Model-matched gain** (the signal named in ADR-0001).
- The Counts per 360 at which first submovements land with zero mean signed error.
- After Warm-up a Player's first movements land without systematic error at whatever value they have adapted to (89% adapted within one block, A12). The signal therefore points at the familiar value, not at a best one (E5, A40; compare motor #42).
- Role: an adaptation index. Its decay after each switch shows whether Warm-up was long enough. It is reported beside the result.
- It does not enter the survivor rule and does not lengthen any Warm-up. If it shows Warm-up is too short, the protocol version changes for everyone.

**I4. Engage-or-decline log.** Which deck cells the Player Strikes or lets go (neuro #8, #9). Reporting only; not in the survivor rule.

**I5. Submovement count and first-movement speed per Candidate.** A check against motor #16. Reporting only; not in the survivor rule.

**I6. Noise and ceiling parameters** (σ0, k, v_max, OR, from motor #39). Fitted to tune the mechanistic Simulated player and for figures. Not in the survivor rule.

One measurement crosses into the Niche, not into Selection: the latency probe sets the Niche's clock once, before the first Candidate, and is fixed afterwards. It is the same for every Candidate, so it cannot favour one. If the PI wants no coupling at all, the fallback clock of 200 ms removes it.

### 6. Simulated player specification

**Level 0, curve level.** Used for sizing and for the statistical criteria. Its peak is known exactly.

| Parameter | Range | Source |
| - | - | - |
| Peakedness c (mean of the two sides) | Log-uniform 0.03 to 0.30 | E5; motor #13 argues for the low end |
| Asymmetry (ratio of the two sides) | Log-uniform 0.5 to 2 | E5; motor #1, #13 |
| Current sensitivity minus peak | Normal, SD 0.5 octave, clipped at ±1 | E5; motor #18 |
| Per-Prey noise CV1 | 0.58 to 1.16 | E5, A31 |
| Adaptation: time constant | Log-uniform 0.2 to 1.0 minute | E5; A12, A16 |
| Adaptation: Fitness lost per squared octave of misadaptation | 0.5 to 2 | E5 |
| Familiarity advantage at the Current sensitivity | 0 to 5% of Fitness, width 0.5 octave | E5; motor #18, #19 |
| Session drift | SD 5% per 10 minutes; 8% rise over the first minute | Existence: motor #19. Sizes E5 |
| Day-to-day level | SD 7% | motor #19 (under 15%); E5 |
| Special strata | Exactly flat (c = 0); two peaks 1.5 octaves apart; 5% outlier visits | E5 |

Known Ideal sensitivity: the maximiser of the specified curve including the familiarity term (the current peak, draft ADR-0013). The peak without that term is also recorded.

**Level 1, mechanistic.** It plays the real Niche module and emits counts (ADR-0007).

| Parameter | Range (default) | Source |
| - | - | - |
| Loop latency | 150 to 300 ms (200) | A11; range E5 |
| Hidden counts per inch | 400 to 3200 | E5. Selection never sees it |
| Signal-dependent noise: endpoint SD as a fraction of movement size | 0.04 to 0.12 (0.08) | Principle: motor #25. Value E5 |
| Fixed noise floor | 0.05 to 0.30 mm (0.15); hold tremor at half of it | motor #6 (about 0.2 mm); range E5 |
| Speed ceiling | 500 to 2,400 mm/s (1,000) | motor #4 |
| Range ceiling | 100 to 300 mm (200); 0.3 s to lift and recentre | motor #6, #20; duration E5 |
| Submovement duration | The larger of 80 ms, 50 ms + 60 ms per bit, and the speed-ceiling limit | motor #16 (80 ms); remainder E5 |
| Adaptation of the internal gain | Error shrinks by 3 to 20% per submovement (10%) | A12 for existence and completeness; rate E5 |
| Prediction | Extrapolates the Prey along its current arc for one latency | A11 (extrapolation models fit human tracking); E5 |
| Strike rule | Strike when estimated error plus z times own uncertainty is inside the Prey; z = 0.5 to 2 | E5 |
| Lapses | 0 to 3% of Prey ignored | E5 |

Known Ideal sensitivity: a reference sweep of 41 log-spaced values over ±2.5 octaves, at least 20,000 Prey each, fully adapted, located by a local quadratic through the top points; Monte Carlo error at most 0.02 octave (E5 until executed).

### 7. Numeric validation criteria

**Population.** Level 0: 2,000 Simulated players per scenario with fixed seeds, drawn from the ranges in section 6. Strata: peaked (c ≥ 0.12, about 40%), middle (0.06 to 0.12, about 30%), flat (below 0.06, about 30%). Level 1: 200 Simulated players through the shipped Niche and Selection modules.

**Recovery criterion.** The Ideal sensitivity is within 15% of the known peak in Counts per 360 in at least 75% of peaked Simulated players after 4 Generations (X = 15, Y = 75, Z = 4). For the whole population: within 25% in at least 75% after 4 Generations (X = 25, Y = 75, Z = 4).

| # | Criterion | Pass mark | Scratch result (E5) |
| - | - | - | - |
| V1 | Within 15%, peaked stratum, after 4 Generations | ≥ 75% | 83% |
| V2 | Within 25%, whole population, after 4 Generations | ≥ 75% | 79% |
| V3 | Fitness at the result within 2% of peak Fitness, whole population, after 4 Generations | ≥ 85% | 91% |
| V4 | Coverage of the 90% Ideal range at each of Generations 2 to 6 | 85 to 95% overall; ≥ 80% in each stratum | 88 to 93% overall; 85 to 91% peaked |
| V5a | Median Ideal range width, peaked stratum, after 4 Generations | ≤ 0.6 octave (upper bound ≤ 1.52 × lower) | 0.52 |
| V5b | Median width, flat stratum, after 4 Generations | ≥ 1.5 octaves (the method must not claim a peak it cannot resolve) | 2.3 |
| V5c | Median width from Generation 2 onward | Never increases | Held |
| V6 | Among results CONFIRMED by Generation 5 | ≥ 75% within 15%; ≥ 90% within 25% | 80%; 93% |
| V7 | CONFIRMED on exactly flat Fitness by Generation 6 | ≤ 5% | 3% |
| V8 | Mean signed error toward the Current sensitivity, time constant ≤ 0.5 minute, after 4 Generations | Magnitude ≤ 0.05 octave | 0.04 to 0.06 |
| V9 | Doubling the hidden counts per inch | Result in Counts per 360 doubles exactly, same seed | Not executed |
| V10 | V1 to V4 on Level 1 | Pass marks lowered by 5 points | Not executed |

**How the ADR-0006 goals are checked.**
- "About 10-minute Generations": a Generation is 330 Prey, about 10.2 minutes at τ_p = 200 ms. The goal holds if V1 to V5 pass at that size.
- "3 to 5 Generations to a confirmed result": holds if V1 to V3 pass at Z = 4 and at least half of the peaked stratum is CONFIRMED by Generation 5. Scratch: 77% at c = 0.2; 39% of the whole population (E5, scratch Level 0, seed 1). The stratum figure was not measured.

**Fallback numbers if they fail (E5, A38).**

| Fallback | Within 15%, peaked | Within 15%, all | Within 25%, all |
| - | - | - | - |
| F1: 15-minute Generations, 4 of them | 93% | 71% | 86% |
| F2: 10-minute Generations, 8 of them | 90% | 71% | 87% |
| F3: 10-minute Generations, 4 of them, with the Player using the provisional result between Generations | 88% | 71% | 85% |
| F4: the PI's measured c is below 0.06 | Not reachable within 8 Generations | — | — |

Under F4 the headline changes from "finds the peak" to "finds the range and shows the top is flat".

### 8. Novelty statement

What already exists, credited:
- **NVIDIA US11801443B2 (motor #30).** Claim 1, as summarised here, generates mouse movement data, predicts an efficiency for each of several sensitivity levels, determines the size of the object aimed at, and selects levels from the predicted efficiencies and that size. The description also mentions stimuli whose size or distance change over time, a looped refinement, and "ranges of recommended mouse sensitivity levels" (E2, A19).
- **AutoGain (motor #29).** Adapts a gain function from submovement over- and undershoot.
- **PSA (motor #33).** Seven steps of choice by feel; its own tool says it does not measure aim.
- **Aim Lab Sensitivity Finder (motor #35).** Measures short and long flicks and tracking; the algorithm is unpublished.
- **Human-in-the-loop optimisation.** Bayesian optimisation of a device setting from a noisy measured human objective, at about 2 minutes per evaluation, with stationarity named as a limitation and no interval on the optimum (E1, A20). An evolution strategy across generations for exoskeletons (E5, A21).
- **Statistics.** Quadratic response surfaces and Fieller-type confidence sets are textbook methods (E5, not opened).

What is claimed as new (E5; one search each for prior work found none, A41):
1. **The scaling law.** A Niche defined by dimensionless invariants of dragonfly hunting and played at each Player's measured latency. No listed method derives its task from an animal's niche or scales it to the individual's latency.
2. **Measured, not predicted, under moving erratic Prey.** Selection measures Fitness at blind Candidates. The patent's claim 1 predicts efficiency from movement data. AutoGain and Aim Lab infer from movement error. PSA asks for preference.
3. **An exposure schedule built for adaptation.** Warm-up before every scored deck, small equal steps, there-and-back order, Generations. None of the four listed methods controls for adaptation (motor #41, #44).
4. **A calibrated Ideal range with a flat outcome.** A confidence set for the peak with a coverage criterion, and an explicit result when the top is flat. The patent's "ranges" are not described as statistical.
5. **A validation contract.** Numeric pass marks against Simulated players with known peaks, executed on the shipped module.

What is not new and must not be claimed: the optimiser's individual parts, the idea of optimising a human-facing setting from a measured objective, and behaviour-based recommendation as such (motor #44).

### 9. Risks and draft ADRs

| # | Risk | Mitigation |
| - | - | - |
| 1 | Fitness is flat near its top, so the peak is not locatable in 3 to 5 Generations (ADR-0001's stated consequence) | Measure c and CV1 on the PI before any claim. Tune the Miss lockout and deck mix for discriminability inside the dragonfly-anchored ranges: scratch discriminability per minute was 3.1 to 4.2 with a 3-latency lockout and the Prey staying, against 1.5 to 2.8 otherwise (E5, A32). Report CONFIRMED_FLAT honestly. Fallbacks F1 to F4 |
| 2 | Familiarity pulls the result toward the Current sensitivity | Sweep design; lead-in; blind Candidates; adaptation index; stress over time constants up to 1 minute; F3; state the estimand (draft ADR-0013) |
| 3 | The peak depends on the deck mix (motor #17; A30) | Freeze and publish the deck. Word the claim as "Ideal sensitivity in the Niche". The Benchmark is the transfer evidence |
| 4 | Parts of the scaling law are weakly grounded: K, the 3D-to-2D mapping of turning, the reversal numbers | Ranges, not points. Helper 1's check. Sensitivity analysis of the peak to Σ, Θ, K |
| 5 | The latency probe is noisy or biased | Clamp, fix, difficulty check on Capture ratio, 200 ms fallback |
| 6 | Retinal size is uncontrolled | Sizes at least 0.5° and 7 pixels; fixed field of view [FOV flag, see Normalizer notes B]; stated limitation |
| 7 | The quadratic is wrong: asymmetry, or two peaks from wrist versus arm use (motor #32, #39) | Lack-of-fit check on Candidate means; split-quadratic as sensitivity analysis; window never under ±0.75 octave; UNRESOLVED when the check fails |
| 8 | The Ideal range under-covers because of re-centring and stopping on the data | GAMMA tuning; V4; bootstrap cross-check |
| 9 | Prior art sits closer than ADR-0008's wording suggests | Amendment AM2 below; ADR-0008's own patent-review note stands |
| 10 | Counts are altered by operating-system pointer acceleration | The Niche must read unadjusted counts; otherwise Counts per 360 is undefined (E5; for the Engine and Telemetry seats) |
| 11 | Scratch numbers do not reproduce | Helper 2 reproduces them as E4 before any ADR is filed |
| 12 | The CONFIRMED_FLAT rule almost never fired in scratch simulation | Helper 2 replaces it with an equivalence test on Candidate means if confirmed |

**Draft ADR-0010: Instruments never feed Selection.**
Analysis instruments (the predictive/reactive decomposition, the PN-form gain and delay fit, model-matched gain, submovement and noise-parameter fits) are computed from the same telemetry as Fitness and are read-only with respect to Selection. No instrument output may influence which Candidates are shown, for how long, which survive, when Selection stops, the Ideal sensitivity, or the Ideal range. ADR-0001's phrase "a behavioural signal Selection may read" is read as "a signal the analysis reports beside Selection's result". This is the reading the design follows; it resolves the ADR-0001 and ADR-0008 wording. One measurement crosses into the Niche and not into Selection: the Player's loop latency sets the Niche's clock once, before the first Candidate, and is then fixed. Considered: letting model-matched gain place the first Candidates. Rejected because after Warm-up it points at whatever value the Player has adapted to, and because it is the mechanism ADR-0008 fences off.

**Draft ADR-0011: The Niche is the dragonfly's hunt at the Player's clock.**
Every time in the Niche is a fixed multiple of the Player's loop latency. Every angle is in camera degrees at a fixed field of view [FOV flag, see Normalizer notes B] and is not scaled. The multiples are dimensionless numbers measured in dragonfly hunts: slip number, turn number and cycle number. Raw dragonfly speeds are never used. The Niche is fixed per Player for the whole of Selection, and its deck is published. Considered: raw numbers (65 Prey diameters per human latency, untrackable); one population latency for everyone (kept as the fallback, 200 ms); scaling angles by the Player's precision (rejected: precision depends on the Candidate being evaluated, so the Niche would differ between Candidates). Consequences: Fitness is not comparable between Players, and Ideal sensitivity is defined relative to this published Niche.

**Draft ADR-0012: Selection locates the peak with a there-and-back sweep and reports the Ideal range as a confidence set.**
Each Generation shows four blind Candidates across a window of at least ±0.75 octave, in a there-and-back sweep, each visit a Warm-up and a scored deck. The Ideal sensitivity is the vertex of a quadratic in log Counts per 360 fitted to all measured Fitness with one level and one time slope per Generation. The Ideal range is the 90% confidence set for that vertex. A Candidate survives while it lies inside the Ideal range. Selection ends as confirmed, confirmed flat, or unresolved. Considered: a tournament on a fixed grid (too slow by an order of magnitude); Bayesian optimisation (assumes a stationary objective and orders Candidates with large jumps).

**Draft ADR-0013: The estimand is the current Fitness peak after Warm-up, in the published Niche.**
Selection estimates the Counts per 360 at which the Player's Fitness peaks now, after Warm-up. A lasting advantage of the Current sensitivity is part of that Fitness; it is measured and reported, not corrected. Simulated players record both the current peak and the peak without familiarity, and validation is against the current peak. Considered: extrapolating each Candidate's learning curve to its asymptote. Rejected because that predicts Fitness instead of measuring it.

**Draft ADR-0014: The Fitness clock counts Prey-available time; a Miss locks the Strike.**
Fitness is Captures per minute of time during which a Prey is available. After a Miss the Prey stays and the Strike is locked for three latencies while the clock continues. The gap between Prey is not on the clock. This fixes the "fixed time penalty" of ADR-0005. Pending helper 2's comparison with the alternative in which the Prey leaves after a Miss.

### 10. Verification requests

**To helper 1 (Niche and scaling law against the dragonfly and motor literature).** Verify or refute each item with opened sources.
1. Open Lin and Leonardo 2017 in full. Do its privileged size–speed bounds match Σ_d = 5.6 to 9.7? Does it state that the ratio of angular speed to angular size is distance-free?
2. Confirm in the Combes 2012 PDF that 115.0 to 665.7°/s and 0.097 to 0.475 m are per-fly medians of flight-path turning (Fig. 5B), and that 2.5 is the evasive threshold (Fig. 2E). Is mapping a 3D turning rate onto a 2D heading rate on the view sphere defensible? Find data on the time between reversals.
3. Is K the right analog? Find the duration of pre-take-off head tracking. Reconcile "at most 400 ms" with 0.44 ± 0.18 s.
4. Find a mouse-specific human latency for corrections to unpredictable motion, to replace the joystick value in A11.
5. Check the Prey size floor of 0.5° against motor #38 and against pixel pitch at common resolutions.
6. Search for prior dimensionless treatments of pursuit that normalise by pursuer latency and prey size. Start with Howland 1974 ("the turning gambit"), which is recalled here and not opened (E5).
7. Spot-check every number in A2, A5, A6, A11 and A12 against the PDFs, because they were read here through a summarising fetch tool.

**To helper 2 (Selection statistics and sample sizes).**
1. Reproduce the Level 0 Monte Carlo in the TypeScript estimator module with fixed seeds, as E4. Confirm or correct every entry in the V table and the fallback table.
2. Check the SD formula in 3.4, and the coverage of the Fieller set under re-centring and stopping on the data. Tune GAMMA. Compare with a bootstrap over Prey.
3. Compare the three designs of section 1 on one population.
4. Compare the sweep with random order, and Warm-up lengths, over adaptation time constants of 0.2 to 1.0 minute.
5. On Level 1, compare "the Prey stays" with "the Prey leaves" after a Miss, and lockouts of 3 to 6.5 latencies, on discriminability per minute.
6. Add the two-peak and outlier strata. Design the lack-of-fit check and a working CONFIRMED_FLAT rule.
7. State the smallest c at which V1 passes, and how many Prey are needed to measure c and CV1 on one Player to ±30%.
8. Open Zhang et al. 2017 (Science) and the standard sources for Fieller and Box–Hunter intervals, so the novelty statement can cite them above E5.

## Claims

Scratch simulation means: inline Python and NumPy Monte Carlo executed in this session, seeds 0, 1, 3, 7 and 11, not saved.

| # | Claim | Level | Source |
| - | ----- | ----- | ------ |
| A1 | Dragonfly latency about 25 ms (head), 30 ms (wing); descending-neuron onset 29.9 ms | E1 | neuro #3, #15 |
| A2 | Interceptions last 400 ms or less (E2). Capture flights took 0.44 ± 0.18 s over 0.60 ± 0.26 m (E1) | E2 / E1 | neuro #6; Combes et al. 2012, J Exp Biol 215:903, DOI 10.1242/jeb.059394, Results "Biomechanics" |
| A3 | Prey before take-off: 1.0–1.1°, 324 ± 203 and 205 ± 157°/s, 0.20 and 0.37 m, 0.95 and 1.21 m/s | E1 | neuro #9 |
| A4 | Size and speed must co-vary within a privileged range; bounds not obtained | E1 | neuro #8 |
| A5 | Routine erratic turns cause more failures than evasion. Evasive responses in 8 of 50 trials; 43 of 50 captured | E1 | neuro #2; Combes 2012 Results and Discussion |
| A6 | Fruit-fly median turning rates 115.0–665.7°/s and median radii 0.097–0.475 m across flies; evasive manoeuvres flagged at peak:median above 2.5 | E1 | Combes 2012, Fig. 5B, Fig. 2E |
| A7 | Head trails prey by about 4 ms during pursuit | E2 | neuro #6 |
| A8 | Single-stimulus lock; gain focus about 4° ahead lasting over 500 ms; failure in clutter unless the stimulus outpaces the background | E1 | neuro #12–#14 |
| A9 | PN fits in two predatory flies: N ≈ 3 at 28 ms; N ≈ 1.5 at 18 ms | E1 | neuro #18 |
| A10 | Success 83–97% on chosen small prey; 20–43% on large prey | E1 / E2 | neuro #1 |
| A11 | Human joystick tracking delay: 220.86 ms (SD 109.78) for pseudorandom motion, 53.56 ms (SD 28.39) for sinusoidal; N = 28. Minimum visuo-manual feedback delay 100–150 ms. A position-extrapolation model was fitted | E1 | Parker et al., Exp Brain Res, DOI 10.1007/s00221-020-05962-0 (PMC7884356), Results Fig. 5c; Introduction; Method "Data modeling" |
| A12 | Visuomotor gain change of ×1.5: first movements overshoot by 46 ± 4%; 89% adapted by the end of a 144-trial block; uniform generalisation across distance and direction | E1 | Krakauer et al. 2000, J Neurosci 20(23):8916 (PMC6773094), Results; Figs. 2A, 4, 5 |
| A13 | Completion time flat across 0.45–1.8 °/mm while a rate measure separates all adjacent levels | E1 | motor #13 |
| A14 | More corrective submovements at high sensitivity; slower first submovement at low | E1 | motor #16 |
| A15 | The best-performing sensitivity depends on task difficulty | E1 | motor #17 |
| A16 | Sessions of 500 trials took about 10 minutes; the first 50% was discarded "as an adaptation period"; strong within-session learning in 50-trial blocks | E1 (preprint) | Boudaoud et al., arXiv 2203.12050v1, §3.3, §3.5, §4, §5.1 Fig. 10; motor #12, #19 |
| A17 | Limb speed ceiling 1,536 mm/s (97th percentile); usable range 30 cm or less; hand resolution about 0.2 mm | E1 | motor #4, #6 |
| A18 | Sensitivity affects angular precision only through a fixed noise floor and the ceilings | E5 | motor #39, resting on #25 |
| A19 | Patent claim 1 predicts efficiency per sensitivity level from movement data and the size of the object aimed at. The description mentions changing stimuli, looped refinement and "ranges of recommended mouse sensitivity levels" | E2 | patents.google.com/patent/US11801443B2/en, accessed 2026-11-30; claims 1–13 read as a tool summary; claims 14–20 not read |
| A20 | Human-in-the-loop Bayesian optimisation: Gaussian process and expected improvement; about 2 minutes per evaluation; converged in about 10 minutes against 21 for gradient descent; stationarity named as a limitation; no interval on the optimum | E1 | Kim et al. 2017, PLoS ONE 12(9):e0184054, DOI 10.1371/journal.pone.0184054, Methods 2.3.2, Results, Discussion |
| A21 | Zhang et al. 2017 optimised exoskeleton assistance with an evolution strategy across generations, 2-minute evaluations, about 64 minutes for four parameters | E5 | Search snippets and recall; DOI 10.1126/science.aal5054 not opened (404 twice) |
| A22 | PSA, Aim Lab and AutoGain as described | E2 / E2 / E1 | motor #33, #35, #29 |
| A23 | Raw dragonfly numbers at a 200 ms latency give 65 Prey diameters per latency | E5 | Arithmetic on A1, A3 |
| A24 | Σ_d = 9.7 and 5.6. Row 9 is consistent with angular speed ≈ v/d and size ≈ s/d (bodies of 3.5 and 7 mm) | E5 | Arithmetic on A3 |
| A25 | Θ_d = 3.5° to 20°. Reported radii match v/Ω at about 1 m/s (0.475 m × 2.0 rad/s = 0.95 m/s) | E5 | Arithmetic on A3, A6 |
| A26 | K_d = 13.3 and 14.7 | E5 | Arithmetic on A1, A2 |
| A27 | Prediction index: dragonfly 0.87; human joystick 0.76 | E5 | Arithmetic on A1, A7, A11 |
| A28 | The scaling law is a time dilation by λ at fixed angles; paths are identical for all Players | E5 | Derivation in 2.2 |
| A29 | The Candidate enters Fitness through reach, tremor and range numbers | E5 | Derivation on A17, A18 |
| A30 | Per-cell peaks ran from 0.40 °/mm (0.5°, Σ = 4) to 2.26 °/mm (2°, Σ = 11); whole deck 1.13 | E5 | Scratch mechanistic simulation, 1,080 Prey per value, seed 3 |
| A31 | Per-Prey CV of Fitness 0.76–1.25; CV from one clock minute 0.11–0.19; Capture ratio 0.63–0.91 at the peak | E5 | Scratch mechanistic simulation, seeds 7, 11 |
| A32 | Discriminability per minute 3.1–4.2 with a 3-latency lockout and the Prey staying; 1.5–2.8 with a 6.5-latency lockout or the Prey leaving | E5 | Scratch mechanistic simulation, seed 11 |
| A33 | Matching exact paths on top of stratification cut the SD of a contrast by 10–15% in four of six Simulated players | E5 | Scratch mechanistic simulation, seed 1 |
| A34 | After a 0.5- or 1-octave step, the Fitness deficit was confined to the first 9 Prey at 10% adaptation per submovement | E5 | Scratch mechanistic simulation, 40 replicates |
| A35 | SD(x_hat) ≈ CV1 / (2·c·w·√(0.556·N_s·G)) | E5 | Derivation in 3.4; agrees with scratch Level 0 in the benign case (39% at c = 0.05, 66% at c = 0.10 after 4 Generations) |
| A36 | Full mixed population, 4 Generations: within 15% in 63% (83% peaked); within 25% in 79%; coverage 90%; median width 0.95 octave (0.52 peaked, 2.3 flat); Fitness within 2% in 91%. At c = 0.2: 84% within 15% | E5 | Scratch Level 0, 2,000 Simulated players, seed 1 |
| A37 | Sweep against random order at 4 Generations: bias +0.06 against +0.10 octave and coverage 84% against 73% (time constant 0.5 minute); +0.11 against +0.22 and 71% against 43% (1.0 minute) | E5 | Scratch Level 0, 1,200 Simulated players, seed 0, before lead-in and inflation were added |
| A38 | Fallback table in section 7; false confirmation on flat Fitness 3% | E5 | Scratch Level 0, seed 1 |
| A39 | A tournament needs of the order of 100 Generations to separate neighbours 0.5 octave apart at c = 0.12 | E5 | Arithmetic: contrast error 0.85 × √(2/54) = 0.16; difference 0.03 |
| A40 | Model-matched gain points at the adapted value, so it is confounded with familiarity | E5 | Reasoning on A12 and motor #42 |
| A41 | One search found nothing linking dragonfly interception to aim training or mouse sensitivity; one search found no controlled first-person study of sensitivity with moving stimuli | E5 | Negative search results, 2026-11-30 |
| A42 | The ADR-0006 goals need c of at least about 0.12 | E5 | A35, A36 |

Levels per `docs/agents/evidence.md`. A2, A5, A6, A11, A12, A16, A19 and A20 were read through a fetch tool that summarises pages; verification request 1.7 asks for a spot-check.

## Decisions I made

- **Strict reading of ADR-0001 against ADR-0008.** No instrument output enters Selection anywhere. Reason: the guardrail asks for analysis and reporting only, and A40 shows model-matched gain tracks familiarity.
- **Latency probe feeds the Niche.** It is not a Selection input; a fixed 200 ms clock is the fallback.
- **Time is scaled; angles are not.** Scaling angles by precision would make the Niche depend on the Candidate.
- **τ_d = 30 ms and K = 13**, with 25 ms and K up to 20 as dials.
- **Camera degrees and a 103° field of view**, to respect ADR-0002 [FOV flag, see Normalizer notes B].
- **The Prey stays after a Miss, with a 3-latency lockout**, on scratch discriminability (A32). Flagged for helper 2.
- **Probes live in Warm-up Prey**, so scored decks stay clean.
- **X, Y, Z:** 15, 75, 4 for the peaked stratum; 25, 75, 4 for the whole population. Pass marks were set a few points below scratch results, not at them.
- **Population:** 2,000 Level 0 and 200 Level 1 Simulated players.
- **Two-level Simulated player**, so the peak is exactly known at one level and the real Niche is exercised at the other.
- **Estimand: the current peak** (draft ADR-0013).
- **90% confidence for the Ideal range.**
- **Window floor of ±0.75 octave.** The window re-centres; the Ideal range is what narrows.
- **Scratch simulations were executed inline and not saved**, so their numbers are E5.
- **Report number.** The brief carries no issue number, so the title has none.

## Contradictions and open questions

1. **ADR-0001 against ADR-0008** on model-matched gain: resolved by draft ADR-0010; wording change argued in the amendment section.
2. **"The timescale cannot be recreated" (neuro Answer) against a latency-scaled Niche.** No conflict: the law matches ratios, which neuro #3 allows and marks strained.
3. **K.** The neuro note's "about 13" comes from an upper bound of 400 ms; Combes 2012 gives a mean of 0.44 s (14.7). Both are flight durations, and the Player's task may map to the earlier head-tracking phase.
4. **Is Fitness peaked?** Static-stimulus evidence suggests a flat top (motor #13, #14). The scratch mechanistic model suggests a clear peak. No evidence exists for moving Prey. This decides whether ADR-0006's goals are reachable and needs the PI's own data.
5. **Ideal sensitivity is relative to the Niche.** The deck mix moves the peak (motor #17; A30). The PI should decide whether public wording says "in the Niche".
6. **ADR-0008's novelty sentence** against the patent's description and human-in-the-loop optimisation (A19 to A21). See amendment AM2.
7. **Current against familiarity-free peak.** Neuro ruling 1 implies the current peak; draft ADR-0013 makes it explicit. Whether Players should use the provisional result between Generations (F3) is a product decision for the PI.
8. **Declining Prey** has no glossary term.
9. **Combes 2012 internal inconsistency.** The Discussion gives both seven and five failed trials (as extracted here).
10. **Two different delays in A11.** The paper's abstract and results give different divergence thresholds; only the Fig. 5c tracking delays are used here.

## ADR amendments (separate section; the core design works if both are refused)

**AM1. ADR-0001, Considered options, model-matched gain.** Replace "Kept as a behavioural signal Selection may read, not as the definition" with "Kept as a behavioural signal the analysis reports beside Selection's result, not as the definition and not as an input to Selection." Argument: A40, and consistency with ADR-0008. If refused, nothing changes in the design: "may read" is a permission, and draft ADR-0010 records that Selection does not use it.

**AM2. ADR-0008, novelty paragraph.** Replace "Selection across Generations, and a result reported as an Ideal sensitivity with its Ideal range" with "a Niche scaled to each Player's latency, Selection of blind Candidates across Generations on an exposure schedule built for adaptation, and an Ideal range that is a calibrated confidence set for the Fitness peak." Argument: the patent description already mentions ranges, looped refinement and changing stimuli (A19), and optimisation across generations from a measured human objective exists elsewhere (A20, A21). If refused, the design is unaffected; only the case study's wording carries more risk.

## Change requests

- **`docs/adr/`:** file draft ADR-0010 to ADR-0014 after helper verification; consider AM1 and AM2. (ADR-0009 is already filed as "Player data stays in the browser".)
- **`GLOSSARY.md`:** consider entries for Encounter (one Prey from appearance to Capture or expiry), Deck, Visit, Sweep, Latency probe, Slip number, Turn number, Cycle number, Peakedness, Instrument, and a term for letting a Prey go.
- **`docs/agents/evidence.md`:** consider two rules. A source read through a summarising fetch tool needs a spot-check before its numbers enter the case study. A simulation that was not saved is E5.
- **Map issue #4:** add "measure peakedness and noise on the PI before any claim" to Fog; field of view is proposed as 103° [FOV flag, see Normalizer notes B: now decided by the PI].
- **Engine and Telemetry briefs:** unadjusted mouse counts are required; the latency probe and per-Prey Capture and time pairs must be logged.

## Not done

- **Lin and Leonardo 2017 numbers.** The publisher returned 403 and a mirror refused the connection. The size–speed bounds remain unknown.
- **Zhang et al. 2017.** Two 404s; it stays E5.
- **Mischiati 2015 full text.** Not attempted within budget.
- **Patent.** Claim 1 is a tool summary, not verbatim; claims 14 to 20 were not read.
- **Gain adaptation rate.** Krakauer 2000 gives completeness, not a time constant; the Warm-up lengths rest on E5.
- **Mouse-specific human latency.** Only joystick data were found.
- **E4 evidence.** None. All simulation is scratch and E5. No TypeScript was written.
- **The mechanistic Simulated player** used here is a toy with hard thresholds; its peakedness figures are indicative only.
- **Two-peak Fitness curves** were specified but not simulated.
- **Occlusion, jump and distractor probes** have ranges but no validated parameters.
- **The Standard procedure, the Benchmark and Calibration** were not touched (settled or out of scope).

---

## Normalizer notes

Sources read: `docs/agents/evidence.md`, `GLOSSARY.md`, ADR-0001, 0002, 0003, 0005, 0006, 0007, 0008, the brief, and the accepted neuro and motor notes in full or by targeted rows. I did not read `docs/agents/org.md` beyond the Chief Architect rows. I did not read ADR-0004 or ADR-0009, only their filenames. I could not run `gh issue view 4` because I have no shell tool, so map-issue statements are taken from the memo and your message.

### A. Renames applied (known issues 1 and 2)

1. **Claim IDs.** The memo's C1 to C41 are now A1 to A41 everywhere: Answer, parameter and mapping tables, pseudocode comments, risks, verification requests, Claims table, Decisions, Contradictions and amendments.
 - The memo's Claims table also holds a C42 ("ADR-0006 goals need c ≥ about 0.12"). It is now A42. The brief and your message said C1 to C41. Please confirm the table has 42 claims.
 - The pseudocode variable `C` (Candidate set) is not a claim ID and is unchanged.
 - Calibration-note IDs (C14, C16, C17 and so on) are untouched and no longer collide.
2. **Amendment IDs.** The memo's amendments "A1" and "A2" would have collided with the new claim IDs A1 and A2. They are now AM1 and AM2, including "Amendment AM2" in risk 9, contradiction 6 and the change requests. This was not in your list, so confirm the choice.
3. **Draft ADR numbers.** ADR-0009 already exists ("Player data stays in the browser"). Drafts are renumbered as follows, in headings and every cross-reference (3.3, risk 2, Level 0 table note, Decisions, Contradictions 1 and 7, AM1, change requests):

 | Memo number | Canonical number | Subject |
 | - | - | - |
 | 0009 | 0010 | Instruments never feed Selection |
 | 0010 | 0011 | The Niche is the dragonfly's hunt at the Player's clock |
 | 0011 | 0012 | Selection locates the peak with a there-and-back sweep |
 | 0012 | 0013 | The estimand is the current Fitness peak |
 | 0013 | 0014 | The Fitness clock counts Prey-available time |

 References to ADR-0001 to ADR-0008 are unchanged.

### B. Field of view (known issue 3), flagged

- **Memo says:** "103° horizontal, fixed" (2.4 table, row "Field of view"). The same fixed 103° appears in risk 6, draft ADR-0011 (formerly 0010), Decisions ("a 103° field of view") and the map change request ("proposed as 103°"). The memo's source for 103° is motor #12, chosen for comparability with the NVIDIA study.
- **PI decision:** the Niche runs at the horizontal field of view of the Player's main game, default 103°, fixed for all of Selection. Under the PI decision, 103° is the default and not a constant, and the value is per Player.
- **Text left as the memo wrote it.** I added "[FOV flag]" at five places: 2.4, risk 6, draft ADR-0011, Decisions, and the map change request. The orchestrator or memo author must reword them.
- **Consequences to resolve:**
- **Pixel floor.** The 0.5° Prey floor "≈ 7 pixels" (motor #38, E5) is tied to 103° and one resolution. It must be re-derived per Player (E5).
- **Reproducibility.** The "deck frozen per Player and published" statement stays coherent, because the field of view is fixed per Player. The published Niche must then record the field of view as a parameter.
- **Validation.** The Level 1 Simulated player has no field-of-view parameter, so V10 does not test the dependence.
- **Comparability.** The "motor #12 (comparability)" justification only holds at 103°.
- **Map issue #4.** Its Fog entry "field of view open" is now closed by the PI.

### C. Glossary drift

Changed to canonical terms (wording only):
- "habitual value" became "Current sensitivity" in: 3.3 (three places), the Level 0 table (two rows), V8, risk 2, draft ADR-0013 and Decisions. The memo defines it as the Player's own current Counts per 360, which matches the glossary's definition.
- The bullet header "Calibration." in 3.2 became "Coverage check." The glossary reserves Calibration for CPI, and its Selection entry lists "calibration" under Avoid. Risk 8 "GAMMA calibration" became "GAMMA tuning". Verification request 2 "Calibrate GAMMA" became "Tune GAMMA".

Kept, flagged:
- **Lowercase statistical "calibrated".** It appears in the novelty claims 4, AM2 and 2.2 prose ("calibrated Ideal range", "calibrated confidence set"). It means coverage matches the label. It is not glossary Calibration, but a reader may confuse it. Consider "coverage-tested".
- **"Confidence set".** It is used internally and in the draft ADRs. The glossary avoids "confidence band" only in player-facing text.
- **Unit "°/mm" in A30 and "counts per inch" in Level 1 and V9.** These are Simulated-player hidden units. Motor ruling 2 allows °/mm only as the sources' own unit; here it is the memo's own simulation output. Selection never sees it (ADR-0002). Consider CPI and Counts per 360.
- **"scored" and "score".** "Scored" is used as a verb throughout (scored deck, scored visit). The glossary avoids unqualified "score" only.
- **Terms outside the glossary and not proposed by the memo:** Miss lockout, Fitness clock, reach, tremor and range numbers, gap, reversal and occlusion numbers, CONFIRMED, CONFIRMED_FLAT and UNRESOLVED, Level 0 and Level 1 (they could be confused with evidence levels E1 to E5), and "Fitness clock minutes". The memo proposes glossary entries for Encounter, Deck, Visit, Sweep, Latency probe, Slip number, Turn number, Cycle number, Peakedness, Instrument and a term for declining Prey.
- **Symbol reuse.** R is the radius of curvature in 2.2 and the Ideal range in the pseudocode. The pseudocode variable `F` (rate) differs from the reversal number F and the fallbacks F1 to F4.
- **Undefined symbols in the law.** T_d, ω_d, θ_d, Ω_d (subscript d means the dragonfly value) are used without a definition line.

### D. Conflicts with ADRs

1. **Draft ADR-0014 conflicts with ADR-0005 and the glossary Fitness entry.** Both define Fitness as "Captures per minute, with each Miss costing a fixed time penalty".
 - The memo changes the denominator to minutes during which a Prey is available.
 - It also replaces the fixed penalty with a lockout of 3 latencies. That is τ_p-dependent, so it differs between Players although it is equal across Candidates.
 - The memo says the draft "fixes" ADR-0005, which is an amendment. Under the brief's guardrail it belongs in the amendments section, not as a draft ADR. The core design (A32, the Fitness clock) depends on it, so "the core works if refused" is not shown.
2. **AM2 against the accepted motor ruling 6.** Ruling 6 says "Novelty wording and prior art are settled by ADR-0008". AM2 reopens it. The orchestrator must rule.
3. **ADR-0006 numbers.** ADR-0006 as filed does not state "about 10-minute Generations" or "3 to 5 Generations". Those come from the brief. The memo's "goals in ADR-0006" wording should cite the brief, or ADR-0006 should be amended.
4. **Survivor rule and ADR-0006.** The glossary says survivors "seed the next Generation". The pseudocode's NEXT GENERATION step uses only x_hat and half-width(R). The survivor set is computed but never used to build the next Candidates. 3.3 says "Survivors are seen again on later days". Clarify whether this is a documented design (survivors only define R) or an omission.
5. **ADR-0008 text.** The filed ADR-0008 still says "moving, evasive Prey". Neuro ruling 2 says it is corrected to "erratic". The memo uses "erratic". No memo action, but the ruling is not yet applied in the file.
6. **ADR-0003.** The memo's probes (occlusion, jump, distractor) are Niche conditions in Warm-up Prey, and the PN fit and prediction are instruments or inside the Simulated player. I found no conflict. Note that the Simulated player's "Prediction" row builds predictive gain into a model of a human, not into the game.
7. **ADR-0007.** The scratch work was Python. The memo asks helper 2 to reproduce it in the TypeScript estimator as E4, which is consistent with ADR-0007.

### E. Contradictions with accepted research notes

1. **Combes 2012 numbers (A2, A5, A6).** The accepted neuro note records Combes 2012 as paywalled and abstract-only: "No numbers are quoted from these papers beyond what their abstracts state."
 - The memo reports full-text numbers: 0.44 ± 0.18 s, 8 of 50 evasive, 43 of 50 captured, 115.0 to 665.7°/s, 0.097 to 0.475 m.
 - Neuro row 2 reports "2500 trials with 9 dragonflies"; the memo's "50 trials" is a different set. These are unreconciled.
 - A5, A6 and the 3D-to-2D turning mapping are load-bearing for Θ.
2. **Row 9 pairing.** The neuro Normalizer note states row 9 does not say which distance and speed belong to which prey. A24 and A25 assume fruit flies are 0.20 m at 0.95 m/s. That assumption is E5.
3. **A1 and neuro row 15.** The memo cites neuro #3, #15 for descending-neuron onset (29.9 ms), consistent with row 15 (29.94 ± 5.75 ms).
4. **Neuro's row 6 and "400 ms or less".** Consistent with the memo's K = 13.3.
5. **No contradiction found** with the motor note on A13 to A17 (checked against #13, #16, #17, #4, #6).
6. **Evidence rule for preprints.** Motor ruling 4 says the rule is in `evidence.md`, and it now is (line 13). The memo's A16 "E1 (preprint)" is consistent. The memo's change request that `evidence.md` should "consider" new rules is separate.

### F. Evidence levels

- **Mixed levels in one claim.** A2 (E2 / E1), A10 (E1 / E2) and A22 (E2 / E2 / E1). Evidence.md says a claim takes its weakest link, which would be E2 for all three. I kept the memo's text. Split the claims, or take E2.
- **Summarised-fetch sources.** A2, A5, A6, A11, A12, A16, A19 and A20 are tagged E1 (A19 E2) but were read through a summarising fetch tool. Evidence.md requires "opened and read here". The memo asks for a spot-check (request 1.7). Treat them as provisional until that check.
- **Untagged statements, levels assigned:**
- 2.1 "would cross the 50° cone in less than one latency": E5, arithmetic on A23 and neuro #6 (tagged inline).
- 2.3 worked-example figures: E5, arithmetic on A28 (tagged inline).
- 3.2 and 3.3 mechanism bullets (stratification effect, pooling, lever arm, cancelling drift, time slope): E5, derivation resting on A35 and A37.
- Section 4 "Becomes" column and Kind column: E5, design choices. Dragonfly feature column: the cited neuro row's level.
- Section 8 claims "no listed method derives its task...", "none of the four controls for adaptation", "patent's 'ranges' are not described as statistical": E5, resting on A41, A19 and motor #41, #44.
- Section 7 "Scratch: 77% at c = 0.2; 39% of the whole population": E5 (scratch Level 0, seed 1; tagged inline). It is not in the Claims table.
- V-table scratch results for V4, V5a to V5c, V6, V8 and V3: E5. Only A36 and A38 are in the Claims table. A37 is stated "before lead-in and inflation were added", so A37 and V8 may not describe the final design.
- **Not reproducible.** All simulation is E5 and unarchived; none is E4.

### G. Arithmetic checks (read-through; not rerun)

- Verified: Σ_d, Θ_d, K_d, the 65-diameter figure, the 200 ms worked example, radii of curvature, prediction indices, the A24 body sizes and speeds, the SD table (0.0388/(c√G)), stratum shares (log-uniform: 40/30/30%), and "under 1% Fitness loss at 0.39 octave and c = 0.05".
- **Generations for 80% within 15% at c = 0.03:** I get 69, the memo says 68. Others match.
- **Share within 15% at c = 0.12:** I get about 78%, the memo says 79%.
- **"Neighbouring Candidates differ by at most 0.67 octave" (3.3).** This holds only without jitter. With the pseudocode's jitter j ~ U(−w/9, +w/9) at w = 1, adjacent gaps reach 0.78 (edge pair) and 0.89 octave (middle pair).
- **"One Generation = 330 Prey ≈ 10.2 minutes".** The count checks: 8 × 27 scored + 18 lead-in + 4 × 15 + 4 × 9 Warm-up = 330. The 10.2 minutes implies a mean of about 1.85 s per Prey including the 0.4 to 0.8 s gap. With T_life = 2.6 s, a Prey that expires uncaptured takes 3.0 to 3.4 s, so the figure depends on a mean time to Capture that the memo does not state. Treat 10.2 as unverified.

### H. Acceptance criteria (brief `A2-chief-architect-lead.md`)

1. **Alternatives: met.** Three designs are compared in a table with reasons for the choice. A fourth is excluded with reasons.
2. **Niche generator: met, with caveats.**
 - Every parameter has a value or range plus a source or E5. The law is an equation set. Symbols are defined except T_d, ω_d, θ_d and Ω_d, whose subscript d is not defined.
 - A worked example at 200 ms is given.
 - Open flags: the field of view row (note B), and one parameter source reading "Settled" (Link).
3. **Selection: met.** Pseudocode covers initialisation, Warm-up, scoring, survivor rule, stopping rule and Ideal range. Noise, adaptation and sample size with assumptions are stated. Caveats: survivor set not used (D4); the 0.67-octave claim fails with jitter (G).
4. **Mapping table: met.** Each dragonfly feature maps to Niche, Selection, instrument or none, with sources.
5. **Instruments: met.** I1 and I2 each have a stated role. The memo states that none enters the survivor rule, in general and per instrument.
6. **Simulated player: met.** Named parameters have ranges and sources or E5. Adaptation, signal-dependent noise, fixed noise floor, speed and range ceilings and a known Ideal sensitivity are all present. The noise floor, ceilings and signal-dependent noise are in Level 1 only.
7. **Numeric validation criteria: met.** X, Y and Z are given (15, 75, 4 and 25, 75, 4). Coverage and width criteria (V4, V5), the population and the ADR-0006 checks with fallbacks F1 to F4 are given. V9 and V10 are specified but not executed, and the stratum CONFIRMED figure was not measured.
8. **Novelty statement: met.** It is set against NVIDIA US11801443B2, AutoGain, PSA and Aim Lab, with motor #29, #30, #33 and #35 cited.
9. **Risks and draft ADRs: met, with caveats.** Twelve risks have mitigations. Five draft ADRs are given, and the ADR-0001/0008 wording resolution is draft ADR-0010. Caveat: draft ADR-0014 is an amendment to ADR-0005 (D1).
10. **Verification requests: met.** One request each for helper 1 and helper 2.

Other brief points:
- **Status.** The memo reports "done" with the budget fully used (15 of 15 fetches). The brief says to stop at budget and report "partial". Criteria 1 to 10 are all met, so I kept "done". The orchestrator should decide.
- **Guardrail on amendments.** AM1 and AM2 are in a separate section and the core design works if they are refused, except that ADR-0014 has no such separation (D1).

### I. Decisions the memo needs from the PI

1. **Field of view.** The memo says 103° fixed. The PI decided the Player's main-game horizontal field of view, default 103°, fixed through Selection. Confirm the wording and the effects in note B. This includes whether the Level 1 Simulated player should vary the field of view.
2. **Miss rule and Fitness clock (draft ADR-0014).** Accept or refuse changing "fixed time penalty" to a 3-latency lockout on a Prey-available clock. This amends ADR-0005 and the glossary Fitness entry. It is pending helper 2's Prey-stays against Prey-leaves comparison.
3. **Is Fitness peaked? (open question 4; risk 1; F4).** Measure peakedness c and CV1 on the PI first. Decide whether to accept the F4 headline change from "finds the peak" to "finds the range and shows the top is flat" if c < 0.06.
4. **Provisional result between Generations (F3).** Whether Players may use the provisional Ideal sensitivity between Generations.
5. **Public wording.** Whether the claim is "Ideal sensitivity in the Niche" (open question 5, risk 3).
6. **Latency coupling.** Whether the latency probe may set the Niche clock, or the fixed 200 ms clock should be used so there is no coupling (section 5 final paragraph; risk 5).
7. **ADR amendments.** Accept or refuse AM1 (ADR-0001) and AM2 (ADR-0008). AM2 contradicts motor ruling 6, so the orchestrator or PI must rule on whether prior art is reopened.
8. **Glossary additions.** Encounter, Deck, Visit, Sweep, Latency probe, Slip number, Turn number, Cycle number, Peakedness, Instrument, and a term for letting a Prey go. The terms in note C that the memo did not propose may also need entries.
9. **Declining Prey.** The memo makes declining implicit (a Prey not Struck leaves at T_life) and logs it as an instrument (I4). The neuro note says the Niche must decide whether Players may decline. Confirm.
10. **Choices that may need PI confirmation:** 90% confidence for the Ideal range; the current peak as the estimand (draft ADR-0013); the X/Y/Z pass marks and 2,000/200 population sizes; and the requirement for unadjusted mouse counts (risk 10), which the Engine and Telemetry seats need.

Source paths: report `/private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/reports/A2-algorithm-memo.md`; brief `/private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/scratchpad/briefs/A2-chief-architect-lead.md`.

## PI rulings (grilling round 5)

The PI accepted every recommendation, 2026-11-30. Verification findings that bear on a ruling are noted; the consolidation pass (#9) folds both in.

1. **Flat top.** When a Player's Fitness curve is flat at the top, the headline becomes "finds your Ideal range, and shows the top is flat". An honest wide range is the result; a false peak is a defect. Verification note: measuring peakedness c on one Player to ±30% needs about 10,000 scored Prey (selection-statistics.md), so "measure the curve's steepness first" must be redesigned in consolidation, not run as written.
2. **Provisional result between Generations.** Allowed: "usable after the first session" is the product promise. Verification note: F3 found no gain from it, and no harm.
3. **Wording.** The study says "Ideal sensitivity in the Niche"; the app uses plain wording. The three-arm Benchmark is the evidence that the result carries over to ordinary aiming.
4. **Clock.** Each Player's measured latency sets the Niche's clock, clamped, with a fixed fallback when the measurement is unreliable (recommended 120-400 ms, fallback 200 ms). Verification note: VA1 found the clamp floor should be 100 ms and that the fallback's basis may make Prey speeds 1.33-2× low; consolidation sets the final numbers from that evidence and states any change.
5. **Novelty (AM2).** Accepted. The claim narrows to what is new, and must also cite Martin et al. 2021 (prior art for the slip-number idea) and Zhang et al. 2017 (human-in-the-loop optimisation of a device setting from measured human performance; "across generations" was the orchestrator's wording, not the abstract's, and is dropped at #9).
6. **Declining Prey, confidence level, estimand.** A Player may let Prey go without striking; it leaves when its time runs out. The Ideal range is a 90% confidence set. The result is the Player's peak now: a lasting edge from familiarity with their Current sensitivity is measured and reported, not corrected away.
