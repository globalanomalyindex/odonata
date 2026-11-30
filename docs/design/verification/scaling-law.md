<!-- Verification of the algorithm memo's scaling law (ticket #5). Verifier: Neuroethologist (opus). Normalized by the Normalizer (sonnet). Accepted by the Orchestrator 2026-11-30; rulings at the end. -->

# Report: Verify the scaling law of the Niche against the dragonfly and motor literature (#5)

Status: done. Each of requests 1–7 has a verdict. Budget: 20 of about 20 fetches and 10 searches. Requests 1 and 4 are "not checkable" because their sources could not be reached; the list is under Not done. Nothing was written to disk.

Claim-ID mapping, applied throughout: the specialist cited the memo's old numbers. Matched by content to `docs/design/algorithm-memo.md` (claims table, lines 455–465), C2 = A2, C5 = A5, C6 = A6, C11 = A11, C12 = A12. C41 is mapped to A41 only tentatively (see Normalizer notes). Report claim IDs V1–V31 are unchanged.

## Answer

The scaling law survives as a ratio-matching hypothesis. No number I checked refutes it. Independent model work also identifies the slip number Σ as a governing quantity (V16). Four parts are weaker than the memo states: the turn number Θ, the clock τ_p, the cycle number K, and the reversal number F. Sizes are in the flaw table and the closing verdict line.

**1. Lin & Leonardo 2017 against Σ_d = 5.6–9.7: not checkable (confidence high).**
- **Not opened.** I tried three routes and none worked (V1):
  - The publisher PDF returned 403. Unpaywall lists it as the only open copy.
  - The Tübingen mirror refused the connection over both HTTPS and HTTP.
  - The paper is not in Europe PMC (PMID 28366742).
- **Consequence.** I cannot quote any size–speed bounds. I cannot say whether the paper calls the ratio ω/θ distance-free, and I cannot write "not stated" without opening it.
- **What still stands.** The abstract says size and speed "co-vary within a privileged range" (neuro #8). It gives no numbers.
- **The ratio is distance-free by geometry, not by citation (E5).** For small angles ω/θ = v⊥/s, where v⊥ is the speed across the line of sight and s the Prey's body size. It is distance-free but depends on the direction of motion.
- **Sizes implied by memo 2.1.** The memo's reading gives a 3.49 mm fruit fly. Combes 2012 implies a Drosophila body length of 2.6–3.0 mm, so 3.49 mm is 17–35% larger. That is plausible if wings add to the apparent size (V29, E5).
- **The anchor may be narrower than stated.** The neuro note records that Combes 2013 swaps the 1.0° and 1.1° sizes between its text and Fig. 5C. With the swap, Σ_d becomes 6.2–8.8 instead of 5.6–9.7: the endpoints move −0.9 and +0.6, and the width shrinks 37% (V26, E5). The deck levels 4, 7 and 11 are unaffected, because only 7 lies inside either range.

**2. Combes 2012: partly confirmed (numbers: high; mapping: medium).** I read the PDF in full (pp. 903–913).
- **Turning rates and radii are per-fly medians: confirmed.**
  - The text on p.909 reads: "median turning rates ranging from 115.0 deg s⁻¹ to 665.7 deg s⁻¹ and median radii of curvature ranging from 0.097 m to 0.475 m; Fig. 2A–C, Fig. 5B".
  - The Fig. 5B caption says these are medians for routine flight, calculated only for trials with at least four distinct turns (V2, V3, E1).
  - There is one pursued fly per trial, and 36 of 50 sequences qualified (p.912).
- **What the median is taken over is ambiguous (p.908).** It could be the identified turn peaks or all frames. The four-peak requirement suggests turn peaks (V4, E5). If so, the medians measure how strong turns are, not a sustained heading rate.
- **The 2.5 threshold: confirmed as a value; the locator is only partly right.**
  - The threshold is stated in the Fig. 2 caption on p.907: "2.5 times median" for turning rate and "median divided by 2.5" for radius.
  - It is applied in Results on pp.909–910 to the most extreme turn in each trial.
  - Fig. 2E is only one flagged example.
  - It is a classifier the authors chose after seeing two obvious evasions with ratios of 3.4 and 4.6 (V5, E1).
- **Mapping a 3D turning rate onto a 2D heading rate: defensible only as an upper-bound, order-of-magnitude anchor, not as a measured 2D value.** The reasoning (E5 except where marked):
  - (a) The source measures the change in direction of successive 3D velocity vectors, in the world frame, during flight (p.906, E1). The memo's θ and ω are image quantities from before take-off, so Θ mixes two phases.
  - (b) Projection. A turn in the plane perpendicular to the line of sight turns the image path at the same rate. A turn in a plane containing the line of sight does not rotate the image heading at all; instead it changes image speed and can flip the heading by 180° (V10). So per turn, the 2D rate lies between 0 and the 3D rate, plus occasional abrupt flips the memo does not model.
  - (c) Duty cycle. Fruit flies fly straight segments broken by saccade-like turns in random directions, each taking about 100 ms (pp.906–907, citing Tammero & Dickinson 2002; V7, E2). A continuous heading rate set at the median turn strength therefore overstates heading change per latency by an unreported factor.
  - (d) In flight the dragonfly also moves, so the image motion is relative motion.
  - Net: Θ = 3.5°–20° carries an unknown factor of at most 1, and it applies to all three tiers and the burst cap.
- **Time between reversals: none in the paper (V8).** Combes 2012 gives no interval between turns and no reversal statistic. My only bound is E5 (V9):
  - The 36 sequences had at least 4 turn peaks in about 0.54 s (0.44 s to capture plus about 0.1 s digitised afterwards).
  - So the mean interval between turn peaks is at most about 0.18 s.
  - The turns go in random 3D directions, so this is not a reversal interval.
  - For comparison, the memo's F tiers in dragonfly time are 240, 120 and 75 ms.
- **Side findings.**
  - Memo open question 9 is not an inconsistency (p.911). The 7 failures are 2 successful evasions ("4% of the time") plus "the other five": 1 undetermined and 4 from routine turns (V30, E1).
  - "Routine turns cause more failures" therefore rests on 4 failures against 2. The authors say the sample is too small for definitive conclusions (p.912, V12).

**3. Is K the right analog: partly confirmed (medium).**
- **Pre-take-off head-tracking duration: not found in any opened source.** Search snippets only (V18, E5):
  - Head saccades of 54 ± 11 ms, attributed to Lin & Leonardo 2017.
  - A conference abstract mentions a prediction made about 100 ms before take-off.
  - Neither is a tracking duration.
- **0.44 ± 0.18 s is confirmed as take-off to capture** for 43 captures of *Libellula cyanea* on Drosophila (V11, E1).
  - The sequence starts when the dragonfly took off and reached 0.5 m/s (p.906).
  - The value is on p.908, with 0.60 ± 0.26 m travelled.
- **Reconciliation:** the two cannot be reconciled as the same quantity. Combes's 0.44 s is a mean take-off-to-capture time, so a "400 ms or less" ceiling is exceeded by the mean itself by 40 ms. Under a normal approximation about 59% of captures also exceed it (E5). "400 ms or less" is an E2 review figure for *P. lydia* that I did not open.
- **What this does to K (E5, V19).**
  - K = 13 is 1.7 below the Combes mean of 14.7, that is 12%.
  - The dial 13–20 covers −0.28 to +0.88 SD of that distribution.
  - With τ_d = 25 ms, K would be 16.0 at 400 ms and 17.6 at 440 ms.
- **Whether flight time is the right analog is not checkable.** The memo maps the Player's task to the earlier head-tracking phase (memo 2.5), whose duration is unknown.

**4. Mouse-specific latency for corrections to unpredictable motion: not checkable (medium).**
- **No mouse-specific number found after 3 searches (V22).** I opened one mouse study, Bonnen et al. 2015 (V21):
  - It used "a standard USB mouse" to follow a 2D random walk, with 3 observers.
  - Its lag appears only as cross-correlogram plots (Figs 3, 4, 14), with no number in the text.
  - So the difference from the memo's joystick value of 221 ms cannot be computed: no mouse number exists to subtract.
- **The joystick value measures something different (V20).**
  - It is a frequency-domain phase lag on a one-dimensional, position-control joystick (Microsoft Sidewinder Force Feedback 2).
  - The memo's latency probe instead times the onset of a correction after a heading step.
  - The same paper's Introduction puts corrections after a displaced stimulus at 100–150 ms, with "100 ms ... a plausible minimum".
- **Size of the risk (E5, V28).**
  - The 200 ms fallback may be 50–100 ms long.
  - Because ω ∝ 1/τ_p, Niche speeds would then be 1.33–2.0× lower than a 100–150 ms clock gives.
  - This affects every time in the Niche.
  - The clamp floor of 120 ms is not in the source, which says 100 ms: a 20 ms difference.

**5. 0.5° Prey floor: partly confirmed (high).**
- **The motor note is present.** `docs/research/motor/sensitivity-literature.md` row #38 (itself E5) gives "about 0.071°/px from NVIDIA's 0.57° ≈ 8 px". 0.5 / 0.071 = 7.0 px, so the memo's "0.5° ≈ 7 pixels" is consistent with #38.
- **Pixel size of 0.5° (E5 arithmetic, V24).** Inputs: 103° horizontal field of view (memo 2.4), 16:9, rectilinear projection, Prey at screen centre (the smallest case), f = (W/2)/tan 51.5°.

| Resolution | Pixels per 0.5° at centre | At 25° eccentricity (radial) | Degrees per pixel at centre |
| - | - | - | - |
| 1080p | 6.66 px | 8.11 px | 0.0750 |
| 1440p | 8.89 px | 10.82 px | 0.0563 |
| 4K | 13.33 px | 16.23 px | 0.0375 |

- **Small discrepancies (E5).**
  - The note's 0.071°/px is 5% finer than 0.0750°/px at the centre of a 1080p screen.
  - The memo's "at least 7 pixels" (risk 6) falls short at 1080p by 0.34 px (5%).
  - On a 1366-wide display a 0.5° Prey is 4.74 px, 32% under 7.
  - Both affect the 0.5° size level, a third of the deck.
- **Hand-precision bound.** At 0.5° the bound from #38 is 2.5 °/mm, still above the top of NVIDIA's flat band (1.8 °/mm, motor #13).

**6. Prior dimensionless pursuit treatments: partly confirmed (medium).**
- **Howland 1974 was not opened** (J Theor Biol 47:333–350; not attempted within budget). Two opened accounts describe it: Combes 2012 p.905 and Martin et al. 2021 (Discussion). Its condition is that prey escape if V_prey/V_pred > √(r_prey/r_pred). It normalises by the predator's speed and turning radius, not by latency or prey size (V15, E2).
- **Closer prior art, opened and read in full: Martin, Gil, Fahimipour & Hein 2021, Oikos, DOI 10.1111/oik.08143 (V16, V17, E1).**
  - It is a 2D proportional-navigation pursuit model with a predator sensory-motor delay.
  - Its dynamics are "independent of the size of the prey when the spatial dimensions are scaled by the body length of the prey" (Methods, "Prey and predator body size").
  - Median miss distance, in prey body lengths, is "approximately proportional to the product of prey speed and the length of the sensory-motor delay of the predator" (Results; Fig. 3C inset).
  - It is largely independent of predator speed (Fig. 3D).
  - This is the memo's slip number in all but name. It is model-based, with aquatic parameters, not dragonfly data.
- **Seen in snippets or recalled only (E5):** Koopmans et al. 2026 (allometry of pursuit), Brighton & Taylor 2019 (hawks, 0.13 s delay), Haselsteiner et al. 2014 (delay expressed as half a stride), McRuer's crossover model, and normalised miss distance in missile guidance.
- **Effect.** This is no flaw in the law, but memo section 8 and A41 (old C41) need this antecedent.

**7. Spot-check of A2, A5, A6, A11, A12 (old C2, C5, C6, C11, C12): partly confirmed (high).**

| Claim | Where it sits in the memo | What I checked against the source |
| - | - | - |
| A2 (C2) | 2.2 bullet "K_d = … 14.7 from 0.44 ± 0.18 s take-off to capture"; section 4 row "Interception within 400 ms; 0.44 ± 0.18 s" | 0.44 matches; ±0.18 matches; 0.60 ± 0.26 m matches; "take-off to capture" matches. "400 ms or less" is not in Combes 2012: source unreachable |
| A5 (C5) | 2.4 row "Difficulty check … A5 (43 of 50)"; section 4 rows "Routine erratic turns cause failures …" and "Success of 83–97% …" | 43 of 50 matches (p.908). Evasion in 8 of 50 matches (p.911). Routine turns cause more failures than evasion matches (Abstract; p.911). "83–97%" is a mismatch if A5 is the source: Combes 2012 gives 0.83–0.95 (Table 1, V13) |
| A6 (C6) | 2.2 bullet "Θ_d … 115.0 to 665.7°/s"; 2.3 heading-rate bullet; 2.4 rows "Turn number Θ" and "Burst multiplier"; section 4 row "turning rates 115–666°/s" | 115.0, 665.7, 0.097, 0.475 and Fig. 5B match. 2.5 matches in value; the Fig. 2E locator only partly matches (the threshold is in the Fig. 2 caption and Results) |
| A11 (C11) | 2.3 paragraph "trails by 221 ms (SD 110)"; 2.4 rows "Latency probe" (clamp) and "Fallback clock" | 220.86, SD 109.78, 53.56, SD 28.39, N = 28, Fig. 5c, 100–150 ms and the extrapolation model all match. Nuance: it is a phase lag, not a step latency (V20) |
| A12 (C12) | Not located in memo 2.1–2.5 or 4. It appears only in 3.3, 5 and 6, so I do not count it | Checked anyway (V23): ×1.5, 144 trials, 46 ± 4% (n = 12), 89% (single-gain block, Fig. 2A) all match. "Uniform across distance and direction" matches (Figs 4A, 5), but the memo omits "incomplete relative to the training target" |

**Flaw table.** All levels E5, with inputs as given.

| Flaw | Size | Share of the law's range |
| - | - | - |
| Θ anchored on 3D medians of turn strength, applied as a continuous 2D rate | Unknown factor ≤ 1 | All 3 tiers and the burst cap (100%) |
| τ_p fallback and the A11 basis | 50–100 ms long; speeds 1.33–2.0× low; clamp floor 20 ms above source | Every Niche time (100%) |
| K = 13 | 12% below the Combes mean; the 400 ms figure is 40 ms under the mean | Every Prey lifetime |
| F has no anchor | No source number at all | 100% of F |
| Σ_d if Combes 2013 size labels are swapped | Endpoints −0.9 / +0.6; width −37% | Anchor only; deck unchanged |
| 0.5° Prey at 1080p | 6.66 px, not 7 (−5%) | 1 of 3 sizes |
| 2°, Σ = 11 cell | 733 °/s in dragonfly time, 2.0 SD above the fruit-fly mean | 1 of 9 cells |
| 1°, Σ = 11 cell | 367 °/s against the mosquito +1 SD of 362 (1.4% over); memo 2.3 says "inside" | 1 of 9 cells |
| "83–97%" difficulty anchor | 97 against 95 in Combes 2012 | Difficulty check only |

**ADR check:** no finding conflicts with ADR-0001, 0002, 0003 or 0005 (V31).

## Claims

| # | Claim | Level | Source (DOI/URL + locator, or data/script path) |
| - | ----- | ----- | ----------------------------------------------- |
| V1 | Lin & Leonardo 2017 full text unreachable: publisher 403, mirror refused HTTPS and HTTP, not in Europe PMC | E5 | DOI 10.1016/j.cub.2017.03.010; cell.com/article/S0960982217302798/pdf; whale.am28.uni-tuebingen.de copy; Europe PMC record PMID 28366742 |
| V2 | Median turning rates 115.0–665.7 °/s; median radii 0.097–0.475 m; IQR 26.2–552.0 °/s | E1 | Combes et al. 2012, J Exp Biol 215:903, DOI 10.1242/jeb.059394, p.909, Fig. 5B |
| V3 | One median per sequence, for routine flight, in sequences with ≥4 turn peaks; 36 of 50 (25 low-density + 11 high-density) | E1 | Combes 2012 p.908 Methods; Fig. 5B caption p.910; p.912 |
| V4 | The median is taken over turn peaks rather than all frames | E5 | The specialist's reading of p.908 (the 4-peak requirement) |
| V5 | Evasive cut-off 2.5 × median turning rate (and radius ÷ 2.5); 8 trials exceeded it; set after ratios of 3.4 and 4.6 | E1 | Combes 2012 Fig. 2 caption p.907; Results p.909–910 |
| V6 | Turning rate = change in direction of 3D velocity vectors per time step, world frame, in flight; 108 frames/s; 22 Hz filter | E1 | Combes 2012 p.906 |
| V7 | Drosophila fly straight segments with saccade-like turns in random directions; a saccade takes about 100 ms | E2 | Combes 2012 p.906–907, citing Tammero & Dickinson 2002 |
| V8 | Combes 2012 reports no interval between turns and no reversal statistic | E1 | Combes 2012, whole paper (read in full) |
| V9 | Mean interval between turn peaks ≤ about 0.18 s in the 36 sequences | E5 | Inputs: ≥4 peaks (p.908); 0.44 s + about 0.1 s (p.906, p.908) |
| V10 | The projected 2D heading rate lies between 0 and the 3D rate per turn, with 180° flips | E5 | Geometry |
| V11 | 43 of 50 captured; 0.44 ± 0.18 s and 0.60 ± 0.26 m; sequences start at take-off once 0.5 m/s is reached | E1 | Combes 2012 p.906, p.908 |
| V12 | Evasion before the capture attempt in 8 of 50 trials; failures: 2 by evasion, 4 by routine turns, 1 undetermined; authors call the sample too small | E1 | Combes 2012 p.911–912 |
| V13 | Median daily success 0.83–0.95 across 9 dragonflies | E1 | Combes 2012 Table 1, p.908; p.910 |
| V14 | Low against high Prey density: turning-rate IQR 217.6 vs 112.2 °/s (P = 0.007); fastest routine turn 627.0 vs 475.1 °/s (P = 0.06) | E1 | Combes 2012 p.912 |
| V15 | Howland's turning gambit: escape if V_prey/V_pred > √(relative turning radius); no latency or prey-size term | E2 | Combes 2012 p.905; Martin 2021 Discussion. Howland 1974 not opened |
| V16 | Miss distance in prey body lengths ∝ prey speed × predator delay; largely independent of predator speed | E1 | Martin et al. 2021, Oikos, DOI 10.1111/oik.08143 (par.nsf.gov/servlets/purl/10335153), Results, Fig. 3C inset, Fig. 3D; Discussion |
| V17 | Model dynamics are invariant to prey size when lengths are scaled by prey body length | E1 | Martin 2021, Methods "Prey and predator body size" |
| V18 | Head saccade 54 ± 11 ms; a prediction made about 100 ms before take-off; neither is a tracking duration | E5 | Search snippets (sicb.org/?p=21590; a search summary attributing the saccade figure to Lin & Leonardo 2017) |
| V19 | K = 13.3 / 14.7 / 8.7–20.7 (±1 SD); about 59% of captures exceed 400 ms | E5 | Arithmetic on V11 with τ_d = 30 ms, assuming normality |
| V20 | Joystick phase lag 220.86 ms (SD 109.78) for pseudorandom motion and 53.56 ms (SD 28.39) for sinusoidal, N = 28; 100–150 ms for corrections | E5 (verbatim passage from the opened full text, not read end to end) | Parker et al. 2021, DOI 10.1007/s00221-020-05962-0, PMC7884356; Results, Fig. 5c; Methods "Joystick"; Introduction |
| V21 | A mouse study of random-walk tracking reports its lag only in figures | E5 (as V20) | Bonnen et al. 2015, J Vis 15(3):14, DOI 10.1167/15.3.14, PMC4371613; Methods "Apparatus"; Figs 3, 4, 14 |
| V22 | No mouse-specific number for corrections to unpredictable motion found | E5 | Three searches (listed under Decisions) |
| V23 | Gain ×1.5; 144 trials; 46 ± 4% (n = 12); 89% adapted; uniform across distances and directions but incomplete relative to the training target | E5 (as V20) | Krakauer et al. 2000, DOI 10.1523/JNEUROSCI.20-23-08916.2000, PMC6773094; Results; Figs 2A, 4A, 5 |
| V24 | Pixel sizes in the request 5 table | E5 | Arithmetic; inputs stated in request 5 |
| V25 | 0.5° ≈ 7.0 px using the motor note's 0.071°/px | E5 | Motor note #38 |
| V26 | Σ_d = 6.2–8.8 if the 1.0° and 1.1° labels are swapped | E5 | Neuro note #9 and contradiction 3 |
| V27 | Deck cells in dragonfly time: 2°/Σ 11 = 733 °/s; 1°/Σ 11 = 367 °/s, above 362 | E5 | Memo 2.3 inputs |
| V28 | A 200 ms clock against a 100–150 ms correction latency slows Niche speeds by 1.33–2.0× | E5 | V20; ω ∝ 1/τ_p |
| V29 | Drosophila body length 2.6–3.0 mm against the 3.49 mm implied by memo 2.1 | E5 | Arithmetic on Combes 2012 p.908 (3.9 mm ≈ 1.3–1.5 body lengths) |
| V30 | Memo open question 9 is not an inconsistency (7 failed = 2 + 5) | E1 | Combes 2012 p.911 |
| V31 | No finding conflicts with ADR-0001, 0002, 0003 or 0005 | E5 | Reading of the ADRs against V1–V30 |

## Decisions I made

- **How I opened sources.** WebFetch summarises pages, so a number read through it would only be E5. Instead I read raw source text with curl piped into pdftotext or a tag stripper, and counted each such call as one fetch.
- **Files.** I saved nothing myself. The harness put two large outputs (the Combes 2012 and Martin 2021 texts) into its own tool-results folder.
- **Strict E1 rule.** Parker, Krakauer and Bonnen are left at E5 even though I quote them verbatim, because I read only the relevant passages, not the whole paper. A full read would upgrade them to E1.
- **The Combes 2012 copy.** I used the Harvard DASH deposit of the publisher PDF as "the PDF".
- **A12 (C12) is reported outside the counted spot-check.** It does not appear in memo 2.1–2.5 or 4, so I list its check separately and do not count it.
- **Projection assumption** for request 5: 103° horizontal field of view, 16:9, rectilinear projection, Prey at screen centre.
- **Searches run** for request 4:
  - "computer mouse tracking random walk … Bonnen 2015"
  - "computer mouse cursor online correction latency target jump …"
  - "mouse-controlled cursor tracking … sudden direction change …"
- **Search run** for request 6: "dimensionless analysis pursuit interception sensorimotor delay normalized by prey size …"

## Contradictions and open questions

- **Θ anchor.** Should Θ be anchored on Drosophila saccade statistics (interval and duty cycle) instead of per-sequence medians? Tammero & Dickinson 2002 was not opened.
- **Latency probe.** Should the probe's quantity (onset of a correction after a step) be matched to a source that measures the same quantity, rather than a phase lag?
- **K.** K needs the pre-take-off tracking duration from the Lin & Leonardo 2017 full text.
- **Possible replacements for Σ and F, which I did not test.** Martin 2021's miss-distance form could anchor Σ. A saccade-interval statistic could anchor F.
- **Memo open question 9** can be closed (V30).
- **Neuro note row 2** can be upgraded from "Abstract" to the page locators above.

## Change requests

- **Memo (A6, old C6):** relocate the 2.5 threshold to the Fig. 2 caption (p.907) and Results (pp.909–910). Add "n = 36 sequences".
- **Memo 2.4 difficulty row:** Combes 2012 supports 0.83–0.95. The 97% belongs to neuro #1's other sources.
- **Memo 2.3:** 367 °/s is outside 205 ± 157.
- **Memo risk 6:** 6.7 px at 1080p, not 7.
- **Memo 2.4 latency probe:** A11 (old C11) is a joystick phase lag. The source's floor is 100 ms, not 120 ms.
- **Memo section 8 and A41 (old C41):** cite Martin et al. 2021.
- **`docs/research/neuro/dragonfly-interception.md` row 2:** add Combes 2012 page locators.
- **`docs/agents/evidence.md`:** state the level for a passage read verbatim from a full text that was not read end to end.

## Not done

- **Lin & Leonardo 2017:** unreachable (request 1; part of request 3).
- **Not opened:**
  - Howland 1974 (paywalled; not attempted).
  - Bomphrey 2016, the source of the 400 ms figure.
  - Combes 2013, so the Σ_d inputs remain unchecked by me.
  - Tammero & Dickinson 2002, Olberg 2007 and Mischiati 2015 (not attempted within budget).
- **Bonnen 2015 lag values:** given only in figures.
- **Parker 2021 and Krakauer 2000:** not read end to end.

**Verdict:** the scaling law survives as a ratio-matching hypothesis. No checked number refutes it, and Martin et al. 2021 independently supports Σ. Its flaws are:
- Θ is an upper anchor of unknown size (factor ≤ 1) on 100% of the turn axis.
- τ_p may run 50–100 ms long, making Niche speeds 1.33–2.0× low on every Niche time.
- K = 13 is 12% below the only opened mean, and the 400 ms figure sits 40 ms under that mean.
- F is unanchored on 100% of its range.
- Σ_d's endpoints move −0.9 and +0.6 (width −37%) if the Combes 2013 size labels are swapped.
- 0.5° is 6.66, not 7, px at 1080p (−5%, a third of the deck).
- The 2°/Σ 11 cell sits 2.0 SD above the fruit-fly mean (1 of 9 cells).
- The 1°/Σ 11 cell exceeds the mosquito +1 SD by 5 °/s (1.4%).
- The difficulty anchor's 97% should be 95% if it rests on Combes 2012.

## Normalizer notes

**ID mapping.** The report's C2, C5, C6, C11 and C12 match memo A2, A5, A6, A11 and A12 by content and numbers (memo lines 455, 458, 459, 464, 465). The report's C41 is mapped to A41 with low confidence. Memo A41 is the negative-search claim ("nothing linking dragonfly interception to aim training..."). That is a novelty claim, not a pursuit-scaling claim, so it fits only loosely with "memo section 8 needs this antecedent". The orchestrator should check which A-number the specialist meant. I did not map C41 to anything else.

**Acceptance criteria (brief items 1–10).**
1. Met. Requests 1–7 each have a verdict and a confidence. Requests 1 and 4 are "not checkable".
2. Not met, and it cannot be met from this source. The paper was unreachable, so there are no quoted bounds and no "not stated". The report says why (V1) and gives the geometric argument as E5 instead.
3. Met, with one deviation from the brief's expected panels. Rates and radii are per-fly medians in Fig. 5B (met). The 2.5 threshold is in the Fig. 2 caption and Results, not Fig. 2E (the report's correction to the memo). The 3D-to-2D judgement and its reasoning chain are given (met). Reversal-interval data: none found, stated (met).
4. Partly met. No pre-take-off tracking duration with a locator was found (not met). The reconciliation is given as "cannot be reconciled", with a gap of 40 ms (met).
5. Met by the "none found" branch: 3 searches are named. The difference from the joystick value in ms is stated as not computable. The 200 ms fallback against 100–150 ms (50–100 ms) is given as an adjacent figure.
6. Met. The report is consistent with motor #38 (7.0 px) and gives the table at 1080p, 1440p and 4K, with inputs, as E5. I did not open the motor note to check row #38 and row #13 myself.
7. Partly met. Howland 1974 is marked not opened. Martin 2021 has citation, locator and E1. The five snippet-only items (Koopmans, Brighton & Taylor, Haselsteiner, McRuer, missile guidance) are E5 and carry no locator. They are not in the Claims table.
8. Met. Each number is marked as matching, mismatching with both values, or unreachable (the 400 ms figure). A12 is listed but not counted, and the report says why.
9. Partly met. The report ends with a verdict, but as a bulleted list, not one line. Most flaws are sized numerically. Θ is sized only as "unknown factor ≤ 1", and F as "no source number".
10. Partly met. Every V claim has a level and a locator. Several figures in the Answer have no V-ID: the hand-precision bound (2.5 °/mm against motor #13's 1.8 °/mm), the 1366-px case (4.74 px), the 1.7 and 12% K gap, and the "SD" coverage of the K dial. They are tagged E5 in prose. The five snippet-only sources in request 6 have no locator.

**Status.** The report says "done", while the brief says to report `Status: partial` at the budget limit. The budget is exhausted (20 of 20), but every request has a verdict, so "done" is defensible. The orchestrator decides.

**Memo parameter changes against sourcing-only changes.**
- *Change a memo parameter or a numeric claim in it:*
  - Θ = 3.5°–20° (an upper anchor, factor ≤ 1, all tiers and the burst cap).
  - The τ_p fallback of 200 ms (may be 50–100 ms long) and the clamp floor of 120 ms (source says 100 ms).
  - K = 13 against the 14.7 mean, and the 400 ms ceiling against 0.44 s.
  - F (no source number at all).
  - The 0.5° floor in pixels (risk 6, "at least 7 px"; 6.66 px at 1080p).
  - The 2°/Σ 11 and 1°/Σ 11 cells. 367 °/s is outside 205 ± 157, so the "inside" statement in memo 2.3 is wrong. Whether the cell values change is the orchestrator's call.
- *Sourcing only (the parameter stays):*
  - The 2.5 threshold locator, and adding n = 36.
  - The difficulty row: 83–97% against Combes's 83–95%. The parameter holds if the 97% is sourced to neuro #1's other sources.
  - The Σ_d swap. It changes the anchor range to 6.2–8.8 only if Combes 2013 is confirmed, and the deck levels 4, 7 and 11 are unchanged.
  - Citing Martin 2021 in section 8 and at A41.
  - The neuro note row 2 locators.
  - Closing open question 9.
  - Describing A11 as a phase lag.
  - A12's omitted caveat ("incomplete relative to the training target").

**Level conflict with the memo.** The memo's claims table tags A11 (Parker) and A12 (Krakauer) as E1. The report holds both at E5 (V20, V23), because it read only the relevant passages. That is a contradiction between the report and the memo until the orchestrator rules on the evidence.md question below. The memo also tags A2 as "E2 / E1", which agrees with the report's split (the 400 ms figure E2, unopened; the Combes figures E1).

**The evidence.md question.** `docs/agents/evidence.md` defines E1 as "peer-reviewed primary source, opened and read here", with a locator. It says nothing about reading end to end. The brief's own wording is stricter: "opened and read in full". So the question is open. When a passage is read verbatim from a full text that was opened but not read end to end, is its level E1 (the source was opened, the locator was recorded) or E5? The specialist chose E5, and the memo chose E1 for A11 and A12. A tidy answer would add one sentence to evidence.md, as the report requests. The specialist's E5 is also a stricter reading than the brief's own E1 test: the brief requires "opened and read in full", and a passage-level read may not satisfy it. I applied no ruling and kept V20, V21 and V23 at E5 as reported.

**Glossary and wording.**
- I kept "Prey", "Niche", "Player" and "Capture" in their canonical forms. Lower-case "captures" for dragonfly events and "target" in "training target" and in the quoted search strings come from the sources and were left unchanged.
- Memo-internal words are not in `GLOSSARY.md`: "deck", "dial", "tier", "cell", and the symbols Σ, Θ, τ_p, K, F. They are used consistently but are undefined there.
- "Fitness", "Counts per 360" and "Ideal sensitivity" are not used in the body. There is no drift to flag against them.

**ADR conflicts.** None for ADR-0001, 0002, 0003 or 0005 (V31). I did not independently re-read the ADRs against the findings.

**Contradictions with accepted reports in `docs/research/`.** I did not open `docs/research/` for this normalization, so the following were not checked by me:
- The report cites neuro #8, #9, #1 and row 2 and motor #13 and #38, and I did not check those citations.
- It asks for an upgrade to neuro row 2 (locators).
- It reports a disagreement with neuro #1 on the 97% figure.
- Combes 2013's swapped size labels are taken from the neuro note's own contradiction 3.

Files read: `/private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/reports/A3-VA1.md`, the brief (`.../scratchpad/briefs/A3-VA1.md`), `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/agents/evidence.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/GLOSSARY.md`, the report template, and `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/design/algorithm-memo.md` (claims table only). I did not read `docs/agents/org.md` or the ADR files. The ADR check relies on the specialist's V31.

## Orchestrator rulings

1. **Evidence level for passage reads.** A passage read verbatim from an opened full text, in the context of its section and with a locator, is E1 for what that passage states; the claim must not reach beyond it. V20, V21 and V23 therefore rise to E1, which also settles the conflict with memo A11 and A12. Rule added to docs/agents/evidence.md.
2. **Status.** "done" is accepted: every request has a verdict and the budget overrun is nil.
3. **C41 mapping.** The specialist meant the memo's novelty statement (section 8, A41). Martin et al. 2021 is prior art for the slip-number idea and must be cited there; the novelty claim narrows to anchoring the ratio on dragonfly data and using it to fit a human's sensitivity.
4. **Parameter findings** (Θ upper anchor, τ_p basis and clamp floor, K, F, the 0.5° pixel floor, the two fast deck cells, the 95% difficulty anchor) are held for a single consolidation pass once the Statistician's verification (#6) lands, rather than reopening the memo twice.
5. **Neuro note row 2** gains the Combes 2012 page locators (p.908, pp.911-912) at that consolidation.
