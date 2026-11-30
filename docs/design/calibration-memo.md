<!-- Design memo, cell B phase 1. Author: Chief Architect (fable, effort xhigh) as research lead. Normalized by the Normalizer (sonnet). Status: PI rulings received (round 4, below); awaiting phase-2 verification of M8 (#7) and M9/M10 (#8). Not yet accepted. -->

# Report: Calibration with no Physical reference: Self-reference methods invented, evaluated and ranked (design cell B, phase 1; brief B2, no issue number given)

Status: done

Budget: 15 of 15 calls, counted conservatively (7 WebFetch, 5 WebSearch, 3 Context7 MDN lookups). One fetch (PMW3360 datasheet) returned nothing; the PMW3330 datasheet replaced it. All sources accessed 2026-11-30.

Conventions:
- New methods continue the calibration note's labels as M8–M13. Claims are D1–D38; C-numbers are the note's.
- Accuracy means 1σ relative CPI error, as in the note.
- Two numeric checks were run inline in Python and not kept. They are tagged E5, not E4, because no script exists on disk.
- A tape or ruler appears only in the validation experiments (section 5), never in a Player's flow.
- Normalizer convention: "candidate method" means one of M8–M13. The glossary reserves **Candidate** for a Counts per 360 value under evaluation in Selection. Where the memo wrote "Candidate" for a method, this version writes "method" or "candidate method". A claim the specialist left untagged is marked **[E5*]**; see Normalizer notes.

## Answer

**Bottom line.**
- Tracking the cursor cannot work. Two physical laws a browser can time can: gravity and the speed of sound [D1–D3, E5].
- **M8 Gravity toss** (new) is my first choice. The mouse slides freely up and down a steep surface and must decelerate at g, so the mouse acts as its own accelerometer. I estimate about 0.5% on a rigid surface with a wireless mouse [D24, E5]. It needs no permission and no hardware beyond the mouse.
- **M9 Acoustic beacon** is second, at about 0.6% [D28, E5]. An earbud rides on the mouse and the computer's microphone measures its travel in wavelengths of sound. It measures CPI under the Player's real hand load, which M8 does not.
- **M13 Anchored prior** (firmware DPI setting plus a learned per-model correction) runs always, as a prior and a gross-error check, not as a method.
- **M12 Phone inertial** would rank second on practicality, but a phone is not "already in the computer or mouse". It needs a PI ruling.
- Seed 2 (display as a moving surface) is discarded. M10 (echo) and M11 (trackpad) are weak or narrow.
- Nothing here is measured. Every accuracy figure is E5 until the three experiments in section 5 run.

### 1. The PI's question

**Plain answer.** Yes, there is a way, but not by tracking the cursor. The cursor is drawn by software from the same counts the mouse sends. Comparing the two only recovers the software's multiplier, never an inch. What is needed is a second, independent measurement of how far, or how hard, the mouse really moved, in real units. A browser can get that from sound or from gravity. Your "interim area" is a real quantity: it is the ratio of cursor travel to mouse travel. It fails as a route only because the browser cannot learn the physical size of a pixel, and nothing in the computer watches both the desk and the screen.

**Technical argument.**
- Counts and cursor pixels are both dimensionless. Their ratio is the OS or browser gain [D1, E5; C2, C6].
- CPI has dimension 1/length. Calibration must therefore import a quantity that carries a length [D2, E5]. There are only three kinds:
1. a stored number (firmware DPI setting, display size, a digitizer's declared extents);
2. a dimensional constant combined with a clock;
3. a sensor that reports in SI units.
- At desk scale and millisecond timing, two constants are usable [D3, E5]:
- sound: 343 m/s gives 34 cm per millisecond;
- gravity: 9.8 m/s² gives 20 cm in 0.2 s.
Light needs sub-nanosecond timing.
- The PI's gain route: let G = cursor mm / mouse mm = k · p · CPI / 25.4, with k pixels per count and p mm per pixel. Then CPI = 25.4 G / (k p). k is known. p is hidden from browsers [C30, C31]. G needs an observer of both spaces. With p from a native EDID read and the Player's eye nulling G = 1 with the mouse on the screen, this becomes a ruler test with the screen as ruler (item I3b in section 6).

### 2. Seed verdicts

| Seed | Verdict |
|---|---|
| 1 | Affirmed and sharpened. Screen space is irrelevant. The instrument must measure desk-side displacement, or its time derivatives, in SI units, time-aligned with the counts [D2, E5]. |
| 2 | Discarded (I3). It respects ADR-0004 by the letter if pixel pitch comes from EDID, which is device self-report. A typed diagonal or a model lookup would not. It fails on optics and on browser access. |
| 3 | Developed into M9 (strong) and M10 (weak). |
| 4 | Kept as the prior M13. The vendor's own typical resolution error is 3% [D18, E2], which matches C24's +1.6% to +6.7% [D19, E5]. |

### 3. Candidate methods

ADR-0002 holds for all six: each outputs only a CPI estimate with an interval, at the edge. cm/360 = 2.54 × Counts per 360 / CPI. No Candidate or Fitness record stores CPI. If a gate fails, cm/360 is withheld or shown from the prior with its wide interval, and Counts per 360 is untouched.

All six need raw counts: `requestPointerLock({unadjustedMovement:true})`, refusing on `NotSupportedError` [C1, C48], and one event stream only [C49]. That limits every method to Chrome/Edge 88+ on Windows, macOS and ChromeOS, Firefox 152 and Safari 18.4, not Chromium on Linux [C3].

#### M8 Gravity toss (new)

**Length scale and ADR-0004.** g × t², a physical law measured through time. The slide surface supplies no size, the toss distance is arbitrary, and nothing is looked up. Latitude, if used to refine g, is a number, not a thing's size.

**Player steps (about 2.5 min).**
1. Lean a rigid flat surface about 10° back from upright: a hard pad, or the cloth pad laid on a large book or tray, held at the top with the off hand (20 s).
2. Lay the mouse on it, pointing up the slope. Flick it about 10 cm up the slope, let go, and catch it as it slides back. Repeat until the page has accepted ten tosses (40 s).
3. Turn the mouse sideways and do ten more (40 s). This axis sets cm/360.
4. Lay the surface flat. Flick and release five times so the mouse coasts to a stop (20 s).

**Software steps.**
1. Record every report (dx, dy, t) from `pointerrawupdate`, or from `getCoalescedEvents()` where that event is missing [C4, C5].
2. Use `Event.timeStamp` where reports carry distinct stamps. Otherwise rebuild time as report index × polling period, estimated from 10 s of continuous motion. Serve the page cross-origin isolated, which sharpens stamps from 0.1 ms to 0.005 ms in Chrome and from 1 ms to 0.02 ms in Safari and Firefox [D15, E2].
3. Find free-flight segments: velocity along the main axis is linear through zero, each side lasts at least 100 ms, and sideways velocity stays under 3% of peak.
4. Fit a_up and a_down (counts/s²) separately, excluding ±10 ms around the apex. Fit a_flat from the coasts.
5. cos θ̂ = (a_up − a_down) / (2 a_flat). Reject the session if θ̂ < 78°.
6. **CPI = 0.0254 × median[(a_up + a_down)/2] / (g × sin θ̂)**, with g from the latitude formula [D12, E2] or 9.806.

Why near-vertical only: one incline gives two observables (K g sin θ and K g μ cos θ, with K = CPI/0.0254) for three unknowns. The flat coast closes the system, but friction varies with load, so the closure is only safe where cos θ is small [D23, E5].

**Error budget.** δCPI/CPI = δā/ā ⊕ δg/g ⊕ cot²θ · (δcos θ / cos θ) ⊕ F_cable/(m g) ⊕ (∂ln CPI/∂Z) ΔZ

| Term | Size | Basis |
|---|---|---|
| Fit noise δā/ā | 0.4% per toss, 0.13% over 10 | D22, E5: 1600 CPI, 1 kHz, 0.3 ms timestamp noise |
| g | ±0.27% with no location; under 0.05% with latitude ±5° | D12, E2; D13, E5 |
| Tilt | 0.2% at 85°, 0.5–0.8% at 80°, 1.5–2% at 75° | D23, E5 |
| Friction, air drag | Cancel to first order in the up/down mean; residual bias under 0.10% | D21, D22, E5 |
| Cable (wired only) | About 1% per 1% of weight-equivalent force | D22, E5 |
| Height and load | Unmeasured. The mouse slides with almost no normal load, so its feet do not sink into a cloth pad as they do under a hand. Vendor Z window is 2.2–2.6 mm | D18, E2; D20, E5; C23 |
| **Total** | **About 0.5%**, wireless on a rigid surface at 80–85°, plus the load term on soft pads | D24, E5 |

**Coverage.** Pointer Lock only; no further permission [E5*, inference from C1]. Laptop and desktop alike.

| Mouse class | Expectation |
|---|---|
| Wireless gaming | Best case |
| Wired | Cable term; result flagged lower confidence |
| Office, 125 Hz | About 35 samples per toss; I expect 1–2% per toss (E5) |
| Trackball | Not applicable |

**Failure modes and detection.**
- Mouse hovers or leaves the surface. Hover inside the lift-off window (2–3 mm [D18, E2]) lowers counts without breaking the parabola, so it is not visible in one toss [D38, E5]. Detect by robust spread across tosses above 1%, and estimate from the upper part of the distribution, since hover only lowers counts (E5).
- Hand still pushing: non-constant acceleration, residual gate.
- Mouse spins: heading drift over 2°, rejected.
- Tilt too shallow: θ̂ gate.
- Sensor does not track the surface (glossy): no accepted tosses.
- Physical sanity: a_up must exceed a_down.

**Prior-art risk: low to moderate.** Optical mice have been used as displacement sensors in physics teaching and robot odometry, always scaled against a known length [E5*, no source opened]. Two searches found no use of gravity to scale a mouse [D25, E5]. Searches for the verifier:
- "optical mouse" with "acceleration due to gravity", "free fall" or "inclined plane";
- T. W. Ng "optical mouse" displacement sensor pendulum;
- "optical mouse" odometry calibration height (Bonarini, Palacín);
- patents: "optical navigation" sensor calibrat* gravit*; "self-calibrating" mouse resolution.

#### M9 Acoustic beacon (seed 3, extended)

**Length scale and ADR-0004.** The wavelength c/f. Speed of sound is a physical law; f comes from the audio clock. The earbud's and microphone's sizes and positions are never used. Whether an earbud or headset counts as "already in the computer" needs a ruling (R1 below).

**Player steps (about 2.5 min).**
1. Grant the microphone (10 s).
2. Hold one earbud on top of the mouse, over the sensor. If the computer's microphone sits high on the lid, swap roles: the inline microphone rides and the base speakers play (20 s).
3. Push and pull the mouse toward and away from the laptop 14 times, pausing a second at each end (60 s).
4. Six side-to-side strokes, mouse kept pointing straight (25 s).
5. Turn the mouse sideways and repeat step 3 briefly for the other axis (40 s).

**Software steps.**
1. Probe which tones survive. Play 8–16 tones at least 350 Hz apart in 17–21 kHz, following LLAP's plan [D4, E1]. Capture with `echoCancellation`, `noiseSuppression` and `autoGainControl` set false, and confirm with `getSettings()`, because non-exact constraints can be silently unmet [D14, E2].
2. I/Q-demodulate each tone [D7, E1].
3. Whenever counts are zero for 200 ms or more, the mouse is at rest. Measure each tone's residual phase slope there and remove it. LLAP needed no such step because one device both played and recorded [D7, E1]; here the two ends may run on different clocks.
4. Unwrap phase using the count stream as the predictor. Path change ρ_k(t) = −(c/f_k) Δφ_k / 2π, one way [D7, E1]. Combine tones by robust regression [D7, E1].
5. Fit ρ(t) = g · u(t) + b over all strokes, with u the cumulative counts. ŝ = |ĝ| / cos ε, **CPI = 0.0254 / ŝ**, c = 331.3 √(1 + T/273.15) [D10, E2].

The two-dimensional gradient removes the horizontal cosine error without the Player aiming at anything [D26, E5]. ε is the height angle between the two transducers. It is kept small by setup and corrected at mid-range.

**Error budget.** δCPI/CPI = δT / (2 T_K) ⊕ δ_RH ⊕ (1 − cos ε) ⊕ r_e Δψ / L ⊕ multipath ⊕ plume

| Term | Size | Basis |
|---|---|---|
| Temperature | 0.17% per °C; ±3 °C unknown gives 0.30% | D10, E2; D11, E5 |
| Humidity | ±0.15% around mid-range (full range 0.1–0.6%) | D10, E2 |
| Height angle ε | 0 to −0.5% for 3 cm height difference at 30 cm; ±0.25% after correction. 15° gives −3.5%, so setup must prevent it | D27, E5 |
| Lever arm × yaw | 0.04–0.27% for a 0.5–3 cm offset | D27, E5 |
| Multipath | About 0.16% with reflections at 0.3 and 0.2 relative amplitude | D27, E5 |
| Warm air near the laptop | ±0.2% | E5 |
| **Total** | **About 0.6%** | D28, E5 |

**Coverage.** `getUserMedia`, Web Audio (AudioWorklet), Pointer Lock.

| Setup | Status |
|---|---|
| Laptop + wired earbuds | Good in every listed browser [E5*] |
| Desktop with only a headset | Not possible: both transducers sit on one rigid body [E5*] |
| Desktop with headset plus webcam microphone or speakers | Possible [E5*] |
| Bluetooth earbuds | Unverified: codec low-pass and resampling (E5) |
| Mouse class | Any [E5*] |

**Failure modes and detection.**
- Hardware cannot play or record 17 kHz and above: probe SNR.
- OS voice processing alters phase: `getSettings()` and a phase-linearity check.
- Cycle slips: tones disagree with each other.
- Large height angle: curvature test on the radial strokes, then a warning.
- Gates: inter-tone spread of ŝ at most 0.5%, stroke-to-stroke CV at most 1%, phase-to-count correlation at least 0.999.

**Prior-art risk: moderate.** Acoustic tracking of a device that carries the transducer is established: AAMouse at 1.4 cm [D9, E1 as cited in LLAP], MilliSonic at 0.7 mm median in 1-D [D9, E2], CAT at "mm-level" (search snippet only [D9, E5]). What I believe is new is using it to scale another sensor, the count-locked estimator, and doing it in a browser [E5*]. One search found no acoustic mouse scaling [D25, E5]. Searches:
- acoustic OR ultrasound "mouse" CPI OR DPI calibration;
- "acoustic ranging" scale calibration "optical flow" OR odometry;
- citations of LLAP, CAT, MilliSonic, Vernier, 2019–2026;
- "Web Audio" ultrasound sensing browser;
- patents: mouse microphone "surface calibration" OR resolution.

#### M10 Count-locked echo (seed 3, zero hardware)

**Length scale and ADR-0004.** Wavelength, as M9. Only the built-in speaker and microphone are used, so this passes the strictest reading.

**Player steps (about 1 min).** Grant the microphone. Push and pull the mouse toward the laptop 20 times at normal grip, slowly.

**Software steps.** Model each tone's baseband as B_k(t) = S_k + D_k exp(−j 2π f_k γ · u(t) / c) and fit the 2-vector γ over all strokes. The counts act as the lock-in reference, replacing LLAP's extreme-value heuristic. **CPI = 0.0254 × 2 cos(β/2) / |γ|**, with β the angle at the mouse between speaker and microphone.

**Error budget.** δ = δ_hand ⊕ δ_β ⊕ δ_c.
- LLAP's mean error was 3.5 mm on a 10 cm hand movement at 20 cm (3.5%), with a 90th percentile of 7.3 mm [D5, E1].
- The hand is an extended reflector and the method systematically underestimates [D6, E1].
- β is unknown: 10–25 cm transducer spacing at 25–35 cm gives a factor of 0.89–0.99 [D29, E5].
- Total 3–6% [D29, E5]. That is no better than the firmware prior.

**Coverage.** Laptops with built-in speakers and microphone. Desktops need speakers and a separate microphone [E5*].

**Failure modes and detection.** LLAP degraded above 15 cm/s and with other moving bodies, including the Player's own [D8, E1]. Gate on coherence with counts of at least 0.8.

**Use.** A free sanity check that catches a wrong firmware DPI stage. Not a Calibration on its own [E5*].

**Prior-art risk: high for the sensing, low for the lock-in use.** Searches: LLAP, FingerIO, Strata follow-ups; "lock-in" OR "reference-aided" acoustic phase tracking.

#### M11 Digitizer tether (new)

**Length scale and ADR-0004.** A trackpad's own HID descriptor. A Windows precision touchpad declares logical and physical extents and units for X and Y, at 300 DPI or better, and stamps scans in 100 µs units [D17, E2]. This is device self-report plus a sensor used as an instrument. The extents are a thing's size, though self-reported and never looked up, so I ask for a ruling (R4).

**Player steps (about 1 min).** Rest the mouse beside the trackpad. Drag one fingertip of the mouse hand along the trackpad while hand and mouse move as one. Ten strokes.

**Software steps.** WebHID `requestDevice` filtered to usage page 0x0D, usage 0x05. Parse the extents. **CPI = 0.0254 × Δcounts / Δx**, with Δx in metres.

**Error budget.** δ = δ_descriptor ⊕ δ_linearity / L ⊕ δ_fingertip / L. With L about 80 mm, 0.5 mm linearity and 1 mm fingertip shear give about 1–1.5% [D31, E5].

**Coverage.** Chromium only [C15]. The Digitizer page is not on the blocklist [C13], but whether Windows lets Chromium open the collection is unverified [D31, E5]. macOS trackpads do not present this collection (E5). No desktop coverage [E5*]. A pen tablet is a stiffer variant for the few Players who own one.

**Failure modes and detection.** Fingertip slip shows as a poor fit between touch and count traces. Descriptor extents of zero are refused.

**Prior-art risk: moderate.** Searches: touchpad "physical maximum" ruler; "precision touchpad" WebHID raw reports; digitizer-based mouse resolution test.

#### M12 Phone inertial (new; needs ruling R2)

**Length scale and ADR-0004.** The phone accelerometer's m/s² [D16, E2], normalised against g at rest. The phone's size is never used. But a phone is not "already in the computer or mouse", so by the letter it is excluded.

**Player steps (about 3 min).**
1. Open the page on the phone and allow motion access (30 s).
2. Stand the phone on each edge and lay it flat, 2 s each (20 s).
3. Lay the phone flat on the pad, directly behind the mouse, and move both together in brisk push-pull strokes for 30 s.
4. Repeat with the mouse turned sideways (40 s).

**Software steps.** Regress phone acceleration on the second derivative of counts, with identical filters on both: a(t) = s R(ψ) ü(t) + α × r + b. The phone's gyroscope supplies yaw ψ and angular acceleration α. **CPI = 0.0254 / ŝ.**

**Error budget.** δ = δ_scale ⊕ g Δtilt / A ⊕ α r / A ⊕ δ_sync.
- Accelerometer scale: 1–3% as shipped (E5), about 0.2–0.3% after normalising each axis to g.
- Lever arm: a ±3° yaw wobble at 3 Hz on a 10 cm lever adds 1.9 m/s² against 17.8 m/s² of stroke, about 10%, unless the phone sits in line with the stroke or the gyroscope term is fitted [D32, E5].
- Total about 0.6% with normalisation, 1–3% without [D32, E5].

**Coverage.** Any computer browser with raw counts, plus any phone browser with `devicemotion`. iOS needs `DeviceMotionEvent.requestPermission()` on a tap [D16, E2]. Needs a relay between the two pages. Covers desktops with no speakers or microphone [E5*].

**Failure modes and detection.** Phone tilts or slips: gyroscope gate and regression residual. Low sample rate: check `interval`.

**Prior-art risk: moderate to high at concept level.** Metric scale from an accelerometer plus optical flow is standard in visual-inertial odometry [E5*, no source opened]. I found no application to mouse CPI [D25, E5]. Searches: "optical flow" accelerometer "scale estimation"; PX4Flow; mouse accelerometer DPI calibration; patents on hybrid optical-inertial mice (Logitech "Fusion Engine").

**What a phone buys.** Coverage of every desktop, hand-loaded CPI, and yaw observability. It costs a second device, a relay and an ADR amendment. A phone would also give M8 its tilt angle as an inclinometer (an angle, not a length), and could be M9's moving emitter [E5*].

#### M13 Anchored prior and fusion (seed 4, M1 extended)

**Length scale and ADR-0004.** Firmware DPI setting, device self-report [C16]. The per-model correction is learned from other Players' M8 and M9 results, so its scale traces back to gravity and sound. A correction taken from third-party rig reviews would trace to a ruler at one remove (R5).

**Player steps.** One device-chooser click (10 s).

**Software steps.** ln CPI = ln(firmware DPI setting) + b_model + e_unit. Start with σ about 3% [D18, E2; C24]. Pool measurements per model in a hierarchical model, so b_model tightens toward the unit-to-unit spread (unknown; my guess 1–2%, E5) [D33, E5]. Fuse in log space: ln CPI_post = Σ w_i ln CPI_i / Σ w_i, w_i = 1/σ_i². Flag any pair that disagrees by more than 3σ.

**Coverage.** Logitech over WebHID in Chromium [C46; C22 still unverified]. Elsewhere the Player-typed value is a cross-check only, per ADR-0004.

**Failure modes and detection.** Wrong DPI stage or per-axis settings show as a factor-of-two disagreement with any measurement [E5*].

**Prior-art risk: moderate.** Crowd-sourced sensor correction is known [E5*]. The by-product would be the first population dataset of nominal against actual CPI, which the note could not find [C53]. Searches: crowdsourced sensor calibration hierarchical; RTINGS CPI dataset licence.

### 4. Which methods survive each reading of ADR-0004

| Reading | Accurate methods left |
|---|---|
| Only built-in transducers; no phone, no earbud | M8, with M10 and M13 as checks |
| Peripherals such as earbuds count as "in the computer" | M8, M9 |
| A phone is admissible as an instrument | M8, M9, M12 |

### 5. Feasibility experiments

Each is one HTML page, 15 minutes or less. I assume the PI's machine is a Mac with a Chromium browser and a gaming mouse [D37, E5]. A tape measure is the ground truth, in validation only.

**EXP-1, M8 (12 min).**
1. Move in circles for 10 s. The page reports polling rate and timestamp granularity.
2. 15 tosses with the mouse pointing up, on a rigid surface at about 80°.
3. 15 tosses with the mouse sideways.
4. 8 flat coasts.
5. Three tape slides of at least 200 mm on the same surface laid flat, pushed by a fingertip, then three with normal hand load.

Pass, all three:
- at least 10 of 15 tosses accepted per axis (residual RMS at most 0.5% of excursion, each phase at least 100 ms);
- robust CV of the mean acceleration across accepted tosses at most 1.0%;
- |CPI_M8 / CPI_tape,unloaded − 1| at most 1.5% on both axes.

Kill: fewer than 8 of 15 accepted, or error above 3%. Also report the loaded-against-unloaded tape difference; it sizes the load term.

**EXP-2, M9 with M10 as by-product (13 min).**
1. Probe: 8 tones at 17–20 kHz from the built-in speakers. Pass: at least 4 tones with SNR of 30 dB or more in a 50 Hz band. If not, repeat at 10–14 kHz and record that the inaudible band failed.
2. Echo: 20 slow push-pull strokes, hand on mouse. Pass for M10 as a check: coherence with counts at least 0.8, stroke CV at most 5%, within 10% of tape.
3. Beacon: wired earbud on the mouse, 14 radial and 6 lateral strokes with pauses. Pass: inter-tone spread at most 0.5%, stroke CV at most 1.0%.
4. Three hand-loaded tape slides on the pad. Pass: |CPI_M9 / CPI_tape − 1| at most 1.5% with a thermometer reading, or 2.0% assuming 22 °C.

**EXP-3, M12, only if R2 is granted (10 min).** The same page opens on phone and computer; no server.
1. Phone at rest on three axes. Pass: |a| within 1% of 9.81 m/s² on each, or record the scale factors.
2. 30 s of brisk strokes, phone flat behind the mouse. The phone shows band-limited RMS acceleration (1–8 Hz); the PI types it into the computer page, which divides its own RMS of count acceleration by it.
3. Three repeats, then tape. Pass: CV at most 1.5% and within 2% of tape.

### 6. What cannot work

| # | Approach | Reason |
|---|---|---|
| I1 | Any analysis of counts against cursor pixels, gain or acceleration curves | Dimensionless on both sides; no length enters [D1, E5] |
| I2 | Behavioural priors (tremor, top hand speed, typical cm/360) | The Player's body, excluded by ADR-0004; ±20–50% anyway (E5) |
| I3 | Seed 2: display scrolls a texture under a resting mouse | Four reasons [D34, E5; D35]: (a) a browser cannot read pixel pitch [C30, C31]; (b) the sensor lights the surface with its own IR LED and images at 1:1 inside a 2.2–2.6 mm window [D18, E2], while the pixels sit under the cover layers, outside that window, so the magnification is not the pad's; I estimate a 10–20% bias of unknown size [E5*]; (c) the static pixel grid and anti-glare texture anchor the tracker at zero [E5*]; (d) an LCD refresh is a cross-fade, not a translation [E5*]. A five-minute curiosity test is cheap, but it cannot yield pad CPI |
| I3b | Slide the mouse across the screen, nulling an on-screen mark | Needs pixel pitch, so a native helper; it is "slide the mouse along something of known size" in ADR-0004's own words; it measures CPI on the screen surface, not the pad. For a ruling only if a fallback is wanted [E5*] |
| I4 | Webcam | Angles only. Scale needs a known size (M5) or a baseline (E5) |
| I5 | Microphone arrays locating mouse noises | Far field gives bearing only; the array baseline is a physical size (E5) |
| I6 | Mouse click as a sound beacon timed against the button event | 1 ms polling is 0.29 ms of jitter, or 99 mm per click; about 2,200 clicks per endpoint for 1% over 300 mm [D30, E5] |
| I7 | Radio ranging (Wi-Fi, Bluetooth, UWB) | Not exposed to pages; decimetre resolution at best (E5) |
| I8 | Reading the sensor's image or surface-quality registers to self-measure magnification | Those registers are on the sensor's SPI bus [D18, E2]; vendor firmware does not pass them over USB (E5) |
| I9 | Sensor's top tracking speed as a known velocity | A "typical" figure that varies by surface (150 ips, 220 on some [D18, E2]) |
| I10 | Pivot the mouse through a known angle | Arc = radius × angle; the radius is a physical size [E5*] |
| I11 | Mouse as a pendulum on its cable | Wireless mice have no cable; the sensor needs a surface within 2–3 mm [D18, E2]; the effective length differs from pivot-to-sensor distance by the mouse's internal geometry [E5*] |
| I12 | Gentle inclines without tilt knowledge | Three unknowns, two observables; the friction closure costs 1.5–2% at 75° and worse below [D23, E5]. This bounds M8 |
| I13 | Intensity laws (inverse-square light or sound) | Ratios only [E5*] |
| I14 | Mouse HID report descriptor | Carries no physical units for relative axes [C44] |

### 7. Ranking

| Method | Accuracy (1σ, E5) | Universality | Player effort | Publishable novelty |
|---|---|---|---|---|
| M8 Gravity toss | 0.5% rigid and wireless; unmeasured load term on cloth | Highest: any mouse, no permissions, laptop or desktop | 2.5 min; unusual act; mild drop risk | Highest: a new principle for this problem |
| M9 Acoustic beacon | 0.6%, under real hand load | Medium: needs microphone and earbud; weak on headset-only desktops | 2.5 min; one permission | High: new estimator and use |
| M13 Anchored prior | 3%, toward 1–2% with pooled data | Low for auto-read (Logitech, Chromium) | None | Medium: the dataset |
| M12 Phone inertial | 0.6% normalised | High, if admitted | 3 min; two devices | Medium |
| M10 Echo | 3–6% | Medium: laptops | 1 min | Medium |
| M11 Digitizer | 1–1.5% | Lowest; access unverified | 1 min | Low to medium |

Reasoning [D36, E5]:
- M8 leads because it is the only accurate method that survives the strictest reading of ADR-0004, needs nothing but the mouse, and is the least anticipated by prior art. Its risks are testable in 12 minutes: seating at low normal load, and the load term.
- M9 is second because it measures CPI as the Player actually holds the mouse, and M8 does not. Together they also measure the load effect, which is itself a finding.
- M13 is ranked as a component. It always runs and it catches gross errors.
- M12 is placed fourth only because of the ruling.

Recommended shape: M13 always; M8 or M9 as the measurement, chosen by hardware; M10 runs silently whenever a microphone is granted; fuse in log space. No native helper is justified for the top candidates. A helper would buy only M11 on more machines, non-Logitech firmware reads for M13, and I3b.

### 8. Verification requests for phase 2

**M8**
- Prior art: run the M8 searches. Look specifically for any paper or patent that inverts the usual classroom experiment, using g to scale the sensor.
- Physics and API:
- open PixArt datasheets (3360, 3389, 3395) for resolution against Z-height curves;
- find measured friction of PTFE feet on cloth and hard pads, and its load dependence;
- confirm from Pointer Events spec text and Chromium source whether coalesced and raw-update events carry per-report timestamps on macOS and Windows;
- check whether any source measures CPI against normal load.

**M9 and M10**
- Prior art: run the M9 searches. Open the CAT paper for its real figures and confirm MilliSonic's venue.
- Physics and API:
- can Web Audio emit, and `getUserMedia` capture, 17–20 kHz on MacBooks and common Windows laptops;
- does Safari honour `echoCancellation: false`;
- do input and output run on one clock in each browser;
- Bluetooth codec pass-band and phase stability;
- check the temperature and humidity formula against a standard (ISO 9613-1 or Cramer 1993);
- re-derive the lever-arm and height-angle errors independently.

**M12, if R2 is granted**
- Prior art: visual-inertial scale estimation; mice with internal inertial sensors.
- Physics and API: `devicemotion` rate and filtering on current iOS and Android; shipped accelerometer scale tolerance; whether Generic Sensor `Accelerometer` gives a higher rate.

**M13**
- Confirm HID++ over WebHID on real hardware [C22]. Check data licensing for any third-party CPI measurements.

## Claims

| # | Claim | Level | Source (DOI/URL + locator, or data/script path) |
| - | ----- | ----- | ----------------------------------------------- |
| D1 | Counts and cursor pixels are dimensionless software quantities; their ratio is the OS or browser gain | E5 | Reasoning; rests on C2, C6 |
| D2 | CPI has dimension 1/length, so Calibration must import a stored number, a dimensional constant with a clock, or an SI-reporting sensor | E5 | Dimensional analysis |
| D3 | At desk scale with ms timing only sound (34 cm/ms) and g (20 cm in 0.2 s) are usable; light needs sub-ns timing | E5 | Arithmetic on D10, D12 |
| D4 | LLAP uses CW tones in 17–23 kHz, 16 tones 350 Hz apart, 48 kHz sampling, on a phone's own speaker and microphones | E1 | Wang, Liu, Sun, MobiCom 2016, doi:10.1145/2973750.2973764, §3.3, §4.2 (author PDF https://samsonsjarkal.github.io/KeSun/files/mobicom16_ultrasound.pdf) |
| D5 | LLAP: mean error 3.5 mm for a 10 cm hand movement at 20 cm; 90th percentile 7.3 mm; under 8.7 mm within 35 cm; over 14 mm beyond 40 cm | E1 | Same, §6.2, Fig. 11(a)–(b) |
| D6 | LLAP: the extended hand causes systematic underestimation; a flat 12×4 cm reflector does better (2.68 mm close, 5.32 mm at 40 cm) | E1 | Same, §3.7, §6.2, Fig. 11(c) |
| D7 | LLAP: path change = −Δφ/2π × λ; static vector removed; tones combined by linear regression; no carrier offset because one device plays and records | E1 | Same, eq. (2), §3.4–3.6 |
| D8 | LLAP: reliable at 4–25 cm/s, error grows above 15 cm/s; disturbed by other moving bodies including the Player's; hardware echo cancellation had to be bypassed | E1 | Same, §6.2 Fig. 12(a), §7, §5 |
| D9 | Device-carried acoustic tracking: AAMouse 1.4 cm; MilliSonic 0.7 mm median 1-D and 2.6 mm 3-D; CAT "mm-level" | E1 (AAMouse, as stated in LLAP §2); E2 (MilliSonic, abstract only, https://arxiv.org/abs/1901.06601); E5 (CAT, search snippet) | As listed |
| D10 | Speed of sound in air ≈ 331.3 √(1 + θ/273.15) m/s, about 343 m/s at 20 °C; humidity raises it 0.1–0.6% (about 1.5 m/s from 0 to 100%); pressure has no effect; frequency negligible | E2 | https://en.wikipedia.org/wiki/Speed_of_sound, lead and "Details" sections; accessed 2026-11-30 |
| D11 | 0.17% per °C; ±3 °C uniform gives 0.30% at 1σ | E5 | Derived from D10 |
| D12 | Sea-level g runs from about 9.780 to 9.832 m/s²; standard 9.80665; g(φ) = 9.780327 (1 + 0.0053024 sin²φ − 0.0000058 sin²2φ); 9,000 m altitude lowers weight about 0.29% | E2 | https://en.wikipedia.org/wiki/Gravity_of_Earth; accessed 2026-11-30 |
| D13 | With no location g is known to ±0.27%; with latitude ±5°, under 0.05%; 1,000 m altitude −0.03% | E5 | Derived from D12 |
| D14 | `echoCancellation`, `noiseSuppression`, `autoGainControl` are constraints; `false` means no processing; a non-exact constraint may go unmet without error | E2 | MDN, MediaTrackConstraints pages (mdn/content `files/en-us/web/api/mediatrackconstraints/…`, via Context7); accessed 2026-11-30 |
| D15 | Timestamp rounding: Chrome 0.1 ms, 0.005 ms cross-origin isolated; Safari and Firefox 1 ms, 0.02 ms isolated | E2 | MDN `event/timestamp`, `performance/now`, `high_precision_timing`; accessed 2026-11-30 |
| D16 | `devicemotion` gives acceleration and accelerationIncludingGravity in m/s², rotationRate in °/s, interval in ms; `requestPermission()` needs transient activation | E2 | MDN `devicemotionevent`, `requestpermission_static`; accessed 2026-11-30 |
| D17 | A Windows precision touchpad is HID Digitizer/Touch Pad (0x0D/0x05); X and Y should declare logical and physical min/max, unit and exponent, at 300 DPI or more; Scan Time is in 100 µs units | E2 | https://learn.microsoft.com/en-us/windows-hardware/design/component-guidelines/touchpad-windows-precision-touchpad-collection, "Input Reports"; accessed 2026-11-30 |
| D18 | PixArt PMW3330: IR LED; 1:1 lens; lens-to-surface Z 2.2/2.4/2.6 mm; resolution error 3% typical (to 150 ips, QCK, 3000 cpi); 150 ips typical, 220 on some surfaces; 30 g; up to 8000 fps; to 7200 cpi in 50 cpi steps; lift detection 2 mm or 3 mm; Pix_Grab and SQUAL registers on SPI | E2 | PMW3330DM-TZQU datasheet v1.10, p.1, Table 3 (p.7), §1.9 (p.9), https://www.epsglobal.com/Media-Library/EPSGlobal/Products/files/pixart/PMW3330DM-TZQU.pdf; accessed 2026-11-30 |
| D19 | The vendor's typical 3% matches C24's +1.6% to +6.7%; firmware DPI alone is about a 3% prior | E5 | D18 with C24. One sensor model only |
| D20 | CPI varies with sensor-to-surface distance at roughly the percent-per-0.1 mm scale | E5 | Inference from D18 (1:1 lens, Z window) and C23. No curve was opened |
| D21 | In a free slide the mean of up and down accelerations equals K g sin θ; Coulomb friction, drag and any velocity-opposed force cancel to first order | E5 | Newtonian mechanics |
| D22 | Numeric check of M8: bias within ±0.10%; per-toss SD about 0.4% (1600 CPI, 1 kHz, 0.3 ms timestamp noise, 200 tosses per case); 1.2% per toss at 400 CPI with a slow toss; a cable force of 1% of weight shifts the result about −1% (one run: −1.4%) | E5 | Inline Python, seed 20261130, not kept (no script on disk, so not E4). θ 75–88°, μ 0.10–0.35, drag 0.01875 /m |
| D23 | Tilt error = cot²θ × δcos θ / cos θ, with cos θ from the flat coast; per-toss scatter about 0.5% at 85–88°, 0.8% at 80°, 1.5–2% at 75°, assuming 15% friction variation with load | E5 | Same check |
| D24 | M8 total about 0.5% for a wireless mouse on a rigid surface at 80–85°, plus an unmeasured load term on soft pads | E5 | Rests on D13, D22, D23 |
| D25 | Two searches found no gravity-based, acoustic or inertial scaling of a mouse; all results were ruler-based tools | E5 | Negative search results; thin |
| D26 | One-way beacon model; rest-period offset removal; the 2-D gradient magnitude equals s cos ε whatever the stroke direction | E5 | Geometry, with D7 |
| D27 | Numeric check of M9: 2-D gradient estimator biased −0.2% to −0.5% (≈ cos ε − 1), SD 0.04–0.27% across lever 0.5–3 cm, yaw 1.5°/8°, multipath to 0.3; 15° height angle gives −3.5%; a 4-parameter near-field fit is unstable under yaw (−1.5 ± 1.2%) | E5 | Inline Python, seed 7, not kept (no script on disk, so not E4). 8 tones 17–20 kHz, range 30–50 cm, 40 runs per case |
| D28 | M9 total about 0.6% | E5 | Rests on D11, D10, D27 |
| D29 | M10 total 3–6%; bistatic factor 2 cos(β/2) spans 0.89–0.99 | E5 | Rests on D5, D6 and geometry |
| D30 | Click beacon: 99 mm per click at 1 kHz polling; about 2,200 clicks per endpoint for 1% over 300 mm | E5 | Arithmetic on D10 |
| D31 | M11 about 1–1.5%; WebHID access to the touchpad collection is unverified | E5 | D17, C13, C15 |
| D32 | M12 about 0.6% with g-normalisation, 1–3% without; lever-arm term up to 10% unless in line or gyro-corrected | E5 | Kinematics; D16 |
| D33 | M13: prior σ about 3%, tightening toward unit spread with pooled data; log-space fusion | E5 | D19, C24, C53 |
| D34 | Seed 2 cannot yield pad CPI | E5 | D18, C23. Not tested |
| D35 | A browser cannot learn pixel pitch | E2 | C30, C31 (the note) |
| D36 | Ranking and recommended shape | E5 | Judgement over D24, D28–D33 |
| D37 | The PI's machine is assumed to be a Mac with a Chromium browser | E5 | Repository path on a macOS volume |
| D38 | Hover inside the lift-off window lowers counts without breaking the parabola | E5 | D18, D20 |

## Decisions I made

- **Counted searches and MDN lookups against the fetch budget.** The brief says "web fetches"; I took the strict reading, so the budget was reached exactly when acceptance was met.
- **Labelled new methods M8–M13**, so they sit beside the note's M1–M7.
- **Split seed 3 into two candidate methods.** Echo and beacon have different error budgets and different ADR standing.
- **Chose near-vertical tosses for M8.** Gentle slopes need a tilt angle the browser cannot get.
- **Chose the 2-D gradient estimator for M9** over a near-field fit, after the check showed the fit breaks under yaw.
- **Treated a phone as needing a ruling**, not as excluded outright, and wrote M12 in full so the ruling can be made on its merits.
- **Tagged my numeric checks E5.** They have seeds and parameters but no script on disk.
- **Put seed 2 in the impossibility section** instead of ranking it last.
- **Gave three experiments.** The third is conditional on R2.

## Contradictions and open questions

Rulings needed above this seat (the PI's decisions are collected in Normalizer notes):
- **R1.** Do earbuds, headsets and webcam microphones count as "already in the computer"? M9 depends on it.
- **R2.** Is a phone admissible as an instrument when its size is never used? ADR-0004's exclusion clause allows it; its inclusion clause does not. M12 and the phone variants of M8 and M9 depend on it.
- **R3.** Is a rigid surface used only to slide on acceptable? I assumed yes: no size enters.
- **R4.** Are a trackpad's self-declared extents device self-report, or a physical thing's size?
- **R5.** May a prior use third-party rig measurements, which trace to a ruler in someone else's lab?
- **R6.** May the Player enter room temperature? It is a reading, not a size. It would halve M9's largest term.

Open questions:
- **What "actual CPI" means.** The glossary says "on the player's surface". CPI also depends on hand load and speed [C23, C25; D20]. M8 measures unloaded CPI at 0–1.5 m/s; M9 and M12 measure loaded CPI at 0.1–0.5 m/s. The study needs to pick one. I suggest loaded, at play speeds.
- **C50 still stands.** These methods calibrate whatever unit the browser's stream delivers. cm/360 is right as long as Counts per 360 uses the same stream. The CPI shown to the Player could differ from the sensor's if a browser rescales.
- **Humidity.** One source page gives both "0.1%–0.6%" and "about 1.5 m/s". They agree roughly; I used the wider.
- **ADR-0007.** I found no gain that justifies a native helper for the top candidates.

## Change requests

- Run EXP-1, EXP-2 and, if R2 is granted, EXP-3. Store raw logs and scripts so results become E3.
- Add an E3 measurement of CPI against normal load and surface, with tape ground truth. It sizes M8's largest unknown and settles the definition above.
- Port both estimators to TypeScript with a seeded simulation in the repository, so the checks in D22 and D27 become E4 and the validated estimator is the shipped one (ADR-0007).
- ADR-0004 and the glossary entry for Self-reference: state whether peripherals and phones may serve as instruments.
- Glossary, CPI: note the dependence on load and speed once measured.
- The calibration note still says "reference-free" in places. (The memo's original second clause, that `org.md` describes cell B in the reverse order, is stale; see Normalizer notes.)

## Not done

- No hardware measurement. Every accuracy figure is E5.
- No datasheet curve of resolution against height was opened. D20 is inference.
- CAT's figures and MilliSonic's venue are unconfirmed.
- Not checked: per-report event timestamps; near-ultrasound on real laptops; Bluetooth audio; WebHID access to a touchpad.
- Prior-art search was two queries. Novelty claims are provisional until phase 2.
- Friction and cable forces are assumed ranges, not sourced.

## Normalizer notes

### A. Rulings the report asks the PI to make (exact decisions)

- **R1.** Decide whether earbuds, headsets and webcam microphones count as sensors "already in the computer" under ADR-0004. M9 (second-ranked, about 0.6%) depends on it. Without it, M8 is the only accurate method (section 4).
- **R2.** Decide whether a phone is admissible as an instrument when its size is never used. The exclusion clause of ADR-0004 allows it; the inclusion clause ("sensors already in the computer or mouse") does not. M12, EXP-3 and the phone variants of M8 (inclinometer) and M9 (moving emitter) depend on it.
- **R3.** Decide whether a rigid surface used only to slide on (a hard pad, or a cloth pad on a book or tray) is acceptable. The memo assumed yes because no size enters. M8 depends on it.
- **R4.** Decide whether a trackpad's self-declared HID extents count as device self-report or as a physical thing's size. M11 depends on it.
- **R5.** Decide whether a prior may use third-party rig measurements, which trace to a ruler in someone else's lab. M13's per-model correction depends on it.
- **R6.** Decide whether the Player may enter room temperature, a reading and not a size. It would halve M9's largest error term.
- **Loaded-versus-unloaded CPI definition.** Decide which CPI the study defines. M8 measures unloaded CPI at 0–1.5 m/s. M9 and M12 measure loaded CPI (real hand load) at 0.1–0.5 m/s. The glossary says only "on the player's surface". The memo suggests loaded, at play speeds, and proposes an E3 load-and-surface measurement to settle it. The choice also fixes EXP-1's pass reference (tape, unloaded).

### B. Terminology drift (against GLOSSARY.md)

- "Candidate" is used throughout for methods (M8–M13). The glossary defines Candidate as a Counts per 360 value under evaluation in Selection. Normalized to "candidate method" or "method". Left in place: the ADR-0002 sentence "No Candidate or Fitness record stores CPI", which uses the glossary sense correctly.
- Lower-case "calibrate" and "calibration" for the verb and the process, and "actual CPI" for the glossary's CPI, are tolerated. "DPI" appears only for vendor or firmware settings and LLAP/touchpad sources, which the glossary allows. No uses of "user", "sens", "eDPI", "reference object" or "built-in reference" were found. "reference-free" appears only as a quote of the note's wording.
- "Physical reference" is never named in the memo. It speaks of "ruler" and "something of known size". The meaning is carried, but the glossary term is absent.
- The memo's title says "Self-reference methods". That is the glossary term.

### C. Conflicts with ADRs and with the calibration note

- **ADR-0009 (not addressed by the memo).** M13 pools measurements per model "from other Players" and builds a "population dataset". ADR-0009 keeps Player data in the browser and bars any upload or sync backend without an explicit per-upload opt-in and a new ADR. M13's pooling therefore needs an opt-in path or an ADR. This is not among R1–R6.
- **ADR-0004, M12 and the calibration note's M7.** The note rules M7 (phone as an on-screen ruler) out as an introduced object, hence a Reference object. M12 uses the phone as an accelerometer, not as a size. The memo does not cite the note's M7 ruling. It should, since R2 may be read against it.
- **ADR-0004 and the Player's off hand and equipment.** M8 steps use a book, tray or hard pad and the off hand holding the surface. M9 uses an earbud on the mouse. None supplies a size by the memo's argument, but R1 and R3 are the open judgments.
- **ADR-0002.** Honoured for all six methods in the section 3 preamble. Met.
- **ADR-0007.** Consistent. The memo's Change request to port the estimators to TypeScript matches it.
- **org.md.** The memo's last change request said `org.md` describes cell B in the reverse order. `org.md` now has a "Fable-led variant" paragraph that says "Cell B runs this way". The request is stale. Brief "Could not place" items 2 and 3 are likewise resolved.
- **Contradiction inside the report.** The Answer says M12 "would rank second on practicality". Section 7 ranks M12 fourth, "only because of the ruling". The two are compatible only if "practicality" and "rank" are read as different measures. Flagged for the PI.
- **Accuracy inconsistency to check.** M8 states about 0.5% total. Its own term table lists tilt 0.5–0.8% at 80° and 0.2% at 85°. 0.5% holds at 85° and the lower end at 80°, so "80–85°" is a range of 0.5% to roughly 0.9%. No arithmetic error was found in the D3, D11, D12 or D30 figures; I re-derived them.

### D. Evidence-level adjustments

- Claims with no tag or source in the original were marked **[E5*]**. These were the following: the M8 "no further permission" coverage; the M8 prior art on physics teaching and robot odometry (author names Ng, Bonarini, Palacín unsourced); the M9 coverage rows other than Bluetooth; the M9 "what I believe is new" statement; M10 desktop coverage and "Use"; M11 "No desktop coverage"; M12 desktop coverage, the visual-inertial odometry statement and "what a phone buys"; M13's wrong-DPI-stage detection and crowd-sourcing prior art; I3 (b), (c) and (d); I3b; I10, I11 and I13.
- D9 mixes E1, E2 and E5 and is left as written. AAMouse's E1 is secondhand (stated in LLAP §2, not opened). By the weakest-link rule it is arguably E2. Flagged for the PI.
- D22 and D27 are simulations without a script on disk. The specialist tagged them E5, which is correct by `evidence.md`, since E4 needs a script path.
- D10 and D12 rest on Wikipedia and are tagged E2 as the specialist gave. E2 allows "secondary source" but the evidence note does not name encyclopedias. The ISO 9613-1 and Cramer 1993 check is already a phase-2 request.
- Accuracy figures for M8, M9, M12 and M11 are all E5 (stated in the report).

### E. Acceptance criteria (from the brief)

1. Direct answer, plain language first, technical second, with possible and impossible and why. **Met** (sections 1 and 6).
2. 4–8 candidate methods, at least 2 not among seeds 1–4, none M2–M7. **Met.** Six methods. M8, M11 and M12 are new; M9, M10 and M13 extend seeds 3 and 4. M12 is close to M7 in spirit (a phone), though its length scale differs (see C).
3. Each candidate has: length-scale source with ADR-0004 argument; Player steps with times; software steps with CPI formula; error budget as equations, sourced or E5; coverage across browsers × OSes × laptop/desktop × mouse classes naming APIs; failure modes and detection; prior-art risk with searches. **Partly met.**
 - M8 and M9 meet every sub-item. M9's coverage has no mouse-class matrix beyond "Any", and no per-browser table (Safari's `echoCancellation: false` is a phase-2 question).
 - M10: no per-browser or mouse-class coverage; error budget is a three-term sum with numbers on terms; Player step time "about 1 min" is a total only.
 - M11: Player step time is a total only; software formula present; browsers are Chromium only.
 - M12: coverage names the APIs and iOS permission but gives no mouse-class entry; steps have times.
 - M13: Player steps (10 s) and the fusion formula are given, but there is no error-budget equation beyond σ ≈ 3% prior. Coverage lacks mouse class and OS detail.
 - Shared browser list for all six sits in the section 3 preamble (C3).
4. Minimal feasibility experiment, one browser page, at most 15 min, numeric pass/fail, for each of the top 2–3. **Met.** EXP-1 (12 min), EXP-2 (13 min), EXP-3 (10 min, conditional). Whether each fits in one page and in time on the PI's hardware is **not checkable** until run. EXP-3 needs the same page on two devices.
5. Impossibility section with reasons. **Met** (section 6).
6. Ranking on accuracy, universality, Player effort and publishable novelty, with reasoning. **Met** (section 7).
7. Per top candidate, verification requests covering prior art and physics/API. **Met** for M8, M9 and M10, M12, M13. M11 has none, which fits it not being a top candidate.
8. Every claim carries E1–E5; every design choice cites a C-number, a fetched source or E5. **Met after normalization** (see D). Seventeen-odd untagged statements were tagged E5*.
9. Every candidate states how it respects ADR-0002. **Met** (one shared statement in the section 3 preamble covers all six).
10. No ground-truth instrument in the Player's flow. **Met.** The tape appears only in section 5; I3b, which puts the screen as ruler in the flow, is classed as excluded.
11. Returned in `docs/agents/templates/report.md` format. **Met.** Sections are Status, Answer, Claims, Decisions I made, Contradictions and open questions, Change requests, Not done. The memo adds Budget and Conventions lines under Status and a long Answer with numbered subsections, which the template allows as a sub-structure of Answer.

Paths read: /private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/reports/B2-calibration-memo.md; /private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/scratchpad/briefs/B2-chief-architect-lead.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/GLOSSARY.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0002-counts-per-360-is-the-core-unit.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0004-calibration-uses-no-physical-reference.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0007-one-typescript-codebase.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0009-player-data-stays-in-the-browser.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/research/calibration/reference-free-calibration.md (searched for C-numbers and M-labels only); /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/agents/org.md (searched for cell B only).

## PI rulings (grilling round 4)

The PI accepted every recommendation, 2026-11-30.

1. **Sliding surface (R1).** A surface the mouse only slides on is allowed. Gravity supplies the length; the surface's size is never used. M8 stays in. Player instructions must get the surface to 85° or steeper. Verification (#7, docs/design/verification/gravity-toss.md) replaced the memo's estimate: about 0.2–0.5% at 85° or steeper on a rigid hard pad, 0.7–1.3% at 80°, cloth pads unknown until the load term is measured.
2. **Audio instruments (R3).** Earbuds, a headset or a webcam microphone may serve as instruments; their sizes are never used. M9 stays in.
3. **Phone (R2).** Not in v1. M12 is revisited only if both M8 and M9 fail their tests.
4. **Trackpad extents.** A trackpad's self-declared size counts as the device reporting on itself. It ranks low and gets no test.
5. **What the prior learns from.** M13's per-model corrections learn only from Odonata's own M8 and M9 measurements, never from reviewers' rig data (which traces back to a ruler in someone else's lab).
6. **Room temperature.** A Player may optionally type in the room temperature for M9; it is a reading, not a size.
7. **What "actual CPI" means.** CPI is defined as the mouse is held in play, at play speeds. M8 measures it unloaded, so EXP-1 also measures the loaded-to-unloaded difference to size M8's correction.
8. **M13 pooling and ADR-0009.** Pooling uses only results a Player explicitly opts in to share, one upload at a time; ADR-0009 stays unchanged. Until enough Players opt in, M13 is a rough prior (about ±3%) and acts only as a gross-error check.
