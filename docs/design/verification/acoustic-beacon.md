<!-- Verification of the calibration memo's M9 Acoustic beacon and M10 Count-locked echo (ticket #8). Verifier: Input & calibration engineer (opus). Normalized by the Normalizer (sonnet). Accepted by the Orchestrator 2026-11-30; rulings at the end. -->

# Report: V2, Verify the M9 Acoustic beacon and M10 Count-locked echo candidate methods for Calibration (#8)

Status: partial. The specialist hit the fetch budget: 20 WebFetch calls, 9 of which failed, plus 19 WebSearch queries and 1 Context7 query. Three questions stay open: the CAT full text could not be opened; no source settles Chrome's or Safari's input/output clock behaviour; no source settles the Bluetooth A2DP pass-band. Acceptance items 1-6 are each addressed, and the open items are marked.

Claim IDs are renumbered V<n> to B3V2-<n> (see Normalizer notes 1). Level changes are marked "(specialist: Ex)". Rows B3V2-37 to B3V2-42 were added by the Normalizer for statements the Answer made without a table row. Other text is the specialist's, unchanged.

## Answer

### Verdicts on the eight verification requests

**(a) Prior art: confirmed, with a narrower novelty claim.**
- Nineteen queries found no acoustic, or any other non-ruler, scaling of a computer mouse's CPI. [B3V2-1]
- Every mouse-CPI calibration hit uses a ruler, a printed pattern or a factory preset: US 11609646, US 11914798, US 11150748, and RTINGS' CPI test. [B3V2-1]
- Using acoustic ranging to scale another motion sensor is not new:
  - PX4FLOW (Honegger et al., ICRA 2013) uses an ultrasonic range sensor to give an optical-flow sensor metric units. [B3V2-2]
  - Echosounder depth fixes monocular-SLAM scale (Dartmouth RLab). [B3V2-3]
  - A patent scales an optical-flow sensor using a gyroscope (US 12529710). [B3V2-4]
- All of these were seen only in search snippets (E5).
- The memo's novelty line, "using it to scale another sensor", should narrow to three things: acoustic phase-displacement scaling of mouse counts, the count-locked estimator, and running it in a browser.

**(b) CAT: partial. The paper was not opened.**
- DOI 10.1145/2973750.2973755 is closed access. ACM DL, the UT Austin site and CORE all returned 403. [B3V2-6]
- The only real figures come from MilliSonic's reimplementation of CAT (same 6 kHz FMCW band, no IMU): [B3V2-7]
  - median 1-D error 4 mm within 1 m, and 6.89 mm at 1-2 m;
  - median 3-D error 10.6 mm, using a 15 cm microphone separation (CAT was designed for 90 cm).
- MilliSonic calls prior 1-D accuracy "5-10 mm", citing CAT. [B3V2-7]
- The memo's "mm-level" fits "a few mm", but it must not be read as sub-mm. No number in the memo depends on CAT.

**(c) MilliSonic venue: confirmed.**
- CHI '19, Glasgow; ACM, pp. 1-11; doi:10.1145/3290605.3300248. [B3V2-8]
- Because a peer-reviewed version exists, D9-MilliSonic can rise from E2 to E1 (preprint).
- Its figures come from dedicated hardware: phones playing 17.5-23.5 kHz FMCW into MAX9814 electret microphones on an Arduino Due. No laptop microphone or browser was involved. [B3V2-9]
- Ground truth was a linear actuator and HTC Lighthouse (validation only). [B3V2-9, B3V2-40]
- It removes a constant clock drift using a 5 s calibration at session start. [B3V2-10]

**(d) Speed-of-sound formula: quantified.**
- The memo's c = 331.3√(1+T/273.15) is a dry-air formula. It matches ISO 9613-1 Formula A.5 within 0.01%. [B3V2-11, B3V2-12]
- Compared with Cramer 1993: [B3V2-12]
  - dry air: -0.04%;
  - 50% RH: -0.22% at 20 °C, -0.25% at 22 °C, -0.29% at 25 °C;
  - the 0→100% RH span is 0.37% at 20 °C and 0.41% at 22 °C.
- Temperature slope: 0.171%/°C from the memo's formula, 0.182%/°C from Cramer at 50% RH. [B3V2-12]
- Pressure (90 vs 101.3 kPa) changes c by 0.02%; CO₂ (425→1500 ppm) by -0.03%. [B3V2-39]
- **Flaw:** M9 software step 5 has no humidity term. As written, CPI is biased high by about +0.25% at 50% RH (from +0.04% at 0% RH to +0.45% at 100% RH, at 22 °C). The budget's "±0.15% around mid-range" assumes a humidity correction that the steps do not contain. [B3V2-13]

**(e) 17-20 kHz on MacBooks and Windows laptops: not confirmed.**
- The API allows it: an AudioContext can run at 3,000-768,000 Hz and defaults to the output device's preferred rate. [B3V2-14]
- The only peer-reviewed hardware evidence is old. Tarzia et al. (UbiComp 2009) sensed 20 kHz echoes with a 2007 Lenovo T61's built-in speakers and microphone, sampling at 96 kHz. It reports only "preliminary" success on "several" other laptops, and names high-frequency noise-filtering circuitry as the main obstacle. [B3V2-15]
- No source I opened covers current MacBooks or Windows laptops, a browser capture path, or SNR good enough for phase tracking.
- A user report says Safari 12 filtered out an 18 kHz tone that Chrome captured. [B3V2-16]
- EXP-2 step 1 has to settle this.

**(f) Does Safari honour `echoCancellation: false`? Largely, per a WebKit maintainer; unverified for the band.**
- A WebKit maintainer wrote on 2023-07-17: "We are no longer using VPIO if echoCancellation is false" (bug 192932, closed CONFIGURATION CHANGED, no version given). [B3V2-17]
- No source confirms that the 18 kHz low-pass is gone.
- A snippet of bug 281978 says that on Safari 18 / macOS 15 this setting gives left-channel-only audio. [B3V2-18]
- Verify on the PI's Safari with `getSettings()` and an 18 kHz probe.

**(g) Shared input/output clock: quantified for Firefox, unknown for Chrome and Safari.**
- **Firefox:** `AudioDriftCorrection` corrects "the drift between two independent clocks". The output (target) clock is the master and the input is resampled. [B3V2-19] `DriftController` recomputes the rate about every 1 s [B3V2-38], changes it by at most 0.1% of nominal per correction, and applies a hysteresis of about 1 frame/s [B3V2-20].
- **Chrome and Safari:** no public statement found. [B3V2-21]
- **What rest-period offset removal needs** (the specialist's derivation) [B3V2-22]:
  - The path error grows at c·δ, where δ is the fractional rate mismatch: 50 ppm gives 17 mm/s.
  - The I/O time-warp must be linear within each stroke-plus-rests window to about 0.6 ppm. That keeps the error at or below 0.1% of a 20 cm, 1 s stroke.
  - Precision is adequate. A 200 ms rest at 30 dB in a 50 Hz band gives about 0.02 Hz per tone, or about 0.007 Hz (0.4 ppm) jointly over 8 tones. Pooling rests improves this if the drift is constant.
  - There must be no discontinuity. One dropped or inserted sample at 48 kHz shifts the path by c/fs = 7.1 mm on every tone at once, so it passes the inter-tone gate.
  - A Firefox correction step of about 21 ppm (1 frame/s at 48 kHz) during a stroke adds 7 mm/s, about 3.6% on that stroke.
  - Only a step test on the phase-minus-counts residual, or frame accounting in the AudioWorklet, would catch either event.
  - If input and output share a clock, the offset is zero and the removal step does no harm.

**(h) Bluetooth: refuted whenever the earbuds' microphone is open (Windows source only); unverified in A2DP.**
- On Windows, opening the Bluetooth microphone switches the headset to HFP at 8 or 16 kHz sampling, which tops out at 8 kHz. 17-20 kHz cannot pass in either direction. [B3V2-23, B3V2-41]
- This kills two setups: the role-swap variant using Bluetooth earbuds, and any session where the earbuds are the default input.
- LE Audio voice at 32 kHz (snippet only) still tops out at 16 kHz. [B3V2-24, B3V2-41]
- In A2DP (playback only), no source I opened establishes the codec pass-band above 17 kHz or its phase stability. [B3V2-25] The earbud's DAC runs on its own clock, so (g)'s requirements apply, plus device-specific buffer handling.

### Independent re-derivation of D26-D28

Analytic geometry plus a numerical model: 8 tones from 17 to 20 kHz; 14 radial push-pull cycles from 30 to 50 cm; 3 lateral cycles of ±5 cm at 40 cm; one 2-D least-squares fit with a single intercept; tones averaged; earbud at 4 cm and microphone at 1 cm unless stated. The script is in Change requests. All figures in this subsection are E5 (model not yet committed; see B3V2-26 to B3V2-31).

**D26 is confirmed.** [B3V2-26]
- One-way path d = √(r²+h²). Its horizontal gradient has magnitude r/d = cos ε, in any stroke direction.
- A constant mouse yaw of 20° leaves |ĝ| unchanged (+0.009% in both cases).

**Height angle, D27: the memo's numbers reproduce.** [B3V2-27]
- For a 3 cm height difference, cos ε - 1 is -0.50%, -0.28% and -0.18% at 30, 40 and 50 cm. The fit over 30-50 cm gives -0.28%.
- With ε = 15° defined at 40 cm, the fit gives -3.53%. That matches the memo's -3.5%, against a pure 1 - cos 15° of 3.41%.
- **Gap:** "corrected at mid-range" needs h and r. The method measures neither: the only route is the near-field fit, which D27 itself calls unstable. So the correction is really an assumed-geometry prior.

**Lever arm × yaw, D27: the memo understates it.** [B3V2-29]
- The first-order bias is r⊥·Δψ/L, where r⊥ is the earbud offset perpendicular to the stroke.
- If the yaw is tied to stroke position (an arc), it is a bias rather than noise:

  | Lever r⊥ | Yaw 1.5° per stroke | Yaw 8° per stroke |
  | --- | --- | --- |
  | 0.5 cm | +0.07% | +0.40% |
  | 1 cm | +0.13% | +0.74% |
  | 2 cm | +0.26% | +1.42% |
  | 3 cm | +0.38% | +2.10% |

- The memo's 0.04-0.27% holds only for random yaw of about 1.5° (the specialist's model gives 0.02-0.18% SD).
- The systematic bias passes every M9 gate: the tones agree, the strokes repeat, and the phase-to-count correlation stays high.
- In step 5 (mouse turned sideways), the earbud's front-to-back offset becomes r⊥.

**Terms missing from the memo's budget:**
- **Heading wander between strokes** with no lever arm: SD 0.02% at 1.5°, but 0.60% at 8°. [B3V2-30]
- **Specular desk reflection**, modelled as an image source with amplitude a (ignoring any shadowing by the laptop body): [B3V2-28]
  - earbud 4 cm, microphone 1 cm: an extra -0.10 to -0.26 points (a = 0.3-1);
  - earbud 5 cm, microphone 1.5 cm: an extra -0.13 to -0.48 points;
  - both at 4 cm: +0.7% to +2.8% for a = 0.3-0.9, and erratic (-5.3%) near a = 1, where nulls appear.
- **Generic multipath** (a = 0.3 and 0.2) is at most 0.04% in the specialist's model. The memo's 0.16% is conservative, not wrong. [B3V2-31]

**D28 arithmetic:** the root-sum-square of the memo's upper table values is 0.56%, so "about 0.6%" checks out. It is the case without a typed temperature. [B3V2-33]

**D30 is also confirmed:** (1 ms/√12) × 343 m/s = 99 mm, and N ≈ 2,180 clicks per endpoint. [B3V2-36]

### Does the M9 claim of 0.6% survive? Conditionally only. [B3V2-33, B3V2-42]

**With favourable conditions**, root-sum-square:
- 0.35% with a typed temperature (±1 °C);
- 0.46% without one (±3 °C).

Both stay under 0.6%. The favourable conditions are all of these:
1. A humidity term is added to step 5.
2. The transducer height difference is at most 3 cm at a range of 30 cm or more, and the desk reflection is shadowed or small.
3. Yaw is at most about 1.5° per stroke, or r⊥ is at most about 1 cm, in both orientations.
4. The I/O timing is linear to about 0.6 ppm, with no sample slips or resampler steps during a stroke.
5. 17-20 kHz reaches the page at 30 dB or better with processing off.

**Any one of these breaks 0.6%:**
- humidity omitted (+0.25% bias) [B3V2-13];
- systematic yaw of 8° with a 2-3 cm lever (1.4-2.1%) [B3V2-29];
- both transducers raised to equal heights with a strong desk reflection (+0.7% to +2.8%) [B3V2-28];
- a webcam microphone on a monitor, with ε of 27-35° (-10.6% to -18%) [B3V2-32];
- one slip or step during a stroke (about 3.6% on that stroke) [B3V2-22].

**By hardware, browser and OS** (each status is an E5 judgement, B3V2-42):

| Setup | Browser and OS | Status of the 0.6% claim |
| --- | --- | --- |
| Laptop with deck microphone + wired earbuds | Chrome, macOS or Windows | Unverified: clock behaviour and the band are both unknown |
| Same | Firefox | At risk when input and output clocks are independent (drift-corrector steps) |
| Same | Safari, builds after July 2023 | Unverified: VPIO is bypassed, but the band is not confirmed |
| Same | Safari 12-era | Refuted: 18 kHz filtered (user report) |
| Desktop + webcam microphone on a monitor | Any | Refuted by geometry |
| Bluetooth earbuds with their microphone open | Any (HFP) | Refuted |
| Bluetooth earbuds, playback only (A2DP) | Any | Unverified |

### Does the M10 claim of 3-6% survive? As an order of magnitude only. [B3V2-34]

- The specialist re-derived the bistatic factor 2cos(β/2) as 0.894-0.990. Corrected to the midpoint, that leaves ±5.3%.
- Combined with LLAP's 3.5% hand bias and the 0.3% speed-of-sound term, the root-sum-square is about 4.7% (1σ). The worst case is about 9%.
- The hand term rests on phone-based LLAP data (D5, D6) that was not re-opened here. A Strata snippet reports LLAP's 2-D error as 1.9 cm [B3V2-35], which suggests the phone figures do not carry over to other geometries.
- M10's steps contain no clock-offset removal, so (g) applies if the built-in microphone and speakers do not share a clock.
- It applies only to laptops with built-in transducers, and is unverified in every browser.
- The memo's "sanity check, not a Calibration" stands.

### One line per candidate method

- **M9:** 0.6% survives only under conditions 1-5, and none of the hardware or browser conditions is verified yet. It drops below M8 if the spike shows any of: the 17-20 kHz band fails (EXP-2 step 1), the I/O timing steps or slips during strokes, or EXP-2 step 4 exceeds 1.5% in either mouse orientation. It could challenge M8 only by passing step 4 in both orientations on two browsers, because it measures CPI under hand load.
- **M10:** 3-6% survives as an order of magnitude (about 4.7% at 1σ, about 9% worst case). No plausible finding lifts it toward M8, because the unknown bistatic angle alone caps it at about ±5% unless some physical size is used. The ranking does not change.

## Claims

All "accessed" dates are 2026-11-30. Levels per `docs/agents/evidence.md`.

| # | Claim | Level | Source (DOI/URL + locator, or data/script path) |
| - | ----- | ----- | ----------------------------------------------- |
| B3V2-1 | No acoustic (or other non-ruler) scaling of a computer mouse's CPI was found. Every mouse-CPI calibration hit uses a ruler, a printed pattern or a factory preset. | E5 | Negative search; queries listed under Decisions. Snippets: US 11609646, US 11914798, US 11150748; rtings.com/mouse/tests/control/cpi |
| B3V2-2 | PX4FLOW uses an ultrasonic range sensor to give its optical flow metric units. | E5 | Snippet. Honegger, Meier, Tanskanen, Pollefeys, ICRA 2013. The scispace PDF came back empty. |
| B3V2-3 | Echosounder data has been used to fix monocular-SLAM scale. | E5 | Snippet. cs.dartmouth.edu/~rlab/publications/rahman2018icra.pdf (or roznere2020iros.pdf) |
| B3V2-4 | A patent calibrates an optical-flow sensor's scale with a gyroscope while the robot rotates in place. | E5 | Snippet. US 12529710 |
| B3V2-5 | An acoustic stylus-tracking "mouse" with a calibration transducer exists. | E5 | Snippet. US 5144594 |
| B3V2-6 | CAT is MobiCom 2016, doi:10.1145/2973750.2973755, and its open-access status is CLOSED. | E2 | api.semanticscholar.org/graph/v1/paper/DOI:10.1145/2973750.2973755, accessed |
| B3V2-7 | MilliSonic's CAT reimplementation measured median 1-D errors of 4 mm (0-1 m) and 6.89 mm (1-2 m), and a median 3-D error of 10.6 mm with 15 cm microphone separation. Prior 1-D accuracy is described as "5-10 mm" [CAT]. | E1 | arXiv:1901.06601 (preprint), §6 "1D Localization Accuracy", Fig. 7; "3D Localization Accuracy", Fig. 9; §1. The level covers what MilliSonic reports and states, not CAT's own accuracy. |
| B3V2-8 | MilliSonic appeared at CHI '19 (Glasgow), ACM, pp. 1-11, doi:10.1145/3290605.3300248. | E2 | api.crossref.org/works/10.1145/3290605.3300248, accessed |
| B3V2-9 | MilliSonic: median 0.7 mm 1-D (up to 1 m), 1.74 mm (1-2 m), 2.6 mm 3-D. 45 ms FMCW chirps at 17.5-23.5 kHz from Galaxy phones into MAX9814 microphones on an Arduino Due. Ground truth was a linear actuator (validation only). | E1 | arXiv:1901.06601 (preprint), Abstract, §5, §6, Fig. 7 |
| B3V2-10 | MilliSonic removes a constant clock drift found during a 5 s calibration at session start. Its drift after 10 minutes is a few mm. | E1 | arXiv:1901.06601 (preprint), §3 "Addressing practical issues" 2); §6 "Distance drift over time", Fig. 10b |
| B3V2-11 | Cramer 1993 coefficients and auxiliary equations (enhancement factor, saturation vapour pressure, mole fraction). ISO 9613-1 Formula A.5: c = 343.2√(T/293.15). | E5 (specialist: E2) | pyfar.readthedocs.io/en/stable/_modules/pyfar/constants/speed_of_sound.html, accessed. Cites doi:10.1121/1.405827; the primary text was not opened. The ISO text was not opened. What pyfar documents is B3V2-37 (E2). |
| B3V2-12 | The memo's formula reads low by 0.04% against Cramer in dry air, and by 0.22%, 0.25% and 0.29% at 50% RH at 20, 22 and 25 °C. ISO A.5 matches the memo's formula within 0.01%. Humidity span 0.37-0.41%. Temperature slope 0.182%/°C (Cramer) vs 0.171%/°C (memo). | E5 | Arithmetic on B3V2-11; inline Python, not kept |
| B3V2-13 | As written, step 5 biases CPI by +0.25% at 50% RH, ranging from +0.04% to +0.45% across 0-100% RH at 22 °C. | E5 | Rests on B3V2-12 and on CPI ∝ 1/c |
| B3V2-14 | An AudioContext's `sampleRate` may be 3,000-768,000 Hz. It defaults to the output device's preferred rate. | E2 | MDN, files/en-us/web/api/audiocontext/audiocontext/index.md (mdn/content via Context7), accessed |
| B3V2-15 | A 2007 Lenovo T61's internal speakers and microphone sensed 20 kHz echoes at 96 kHz sampling. "Several different laptop models" worked in preliminary tests. The authors name high-frequency filtering circuitry as the key factor. | E1 | Tarzia, Dick, Dinda, Memik, UbiComp 2009; users.cs.northwestern.edu/~pdinda/Papers/ubicomp09.pdf, "Experimental setup" (Table 2), "Results" (Table 3), "Conclusion" |
| B3V2-16 | Safari 12 (desktop and iOS 12.1) filtered an 18 kHz tone even with all three processing constraints set false. Chrome detected it. | E5 | User report: bugs.webkit.org/show_bug.cgi?id=192932, comments 0-1 |
| B3V2-17 | WebKit stopped using VPIO when `echoCancellation` is false (stated 2023-07-17; version not given). | E5 (specialist: E2) | bugs.webkit.org/show_bug.cgi?id=192932, comment 4 (maintainer), accessed. A tracker comment is not an E2 source type, and it names no shipped version. |
| B3V2-18 | On Safari 18 / macOS 15, `echoCancellation: false` gives left-channel-only audio. | E5 | Snippet. bugs.webkit.org/show_bug.cgi?id=281978 |
| B3V2-19 | Firefox's `AudioDriftCorrection` corrects drift between two independent clocks. The target clock is the master and the input is resampled. | E2 (see note 2) | raw.githubusercontent.com/mozilla-firefox/firefox/main/dom/media/driftcontrol/AudioDriftCorrection.h, class comment, accessed. Branch `main` at the access date, not a named release. |
| B3V2-20 | Firefox's `DriftController` changes the rate by at most 0.1% of nominal per correction, uses about 1 frame/s of hysteresis, and buffers at least 50 ms. | E2 (see note 2) | …/dom/media/driftcontrol/DriftController.h, comments, accessed |
| B3V2-21 | No public statement was found on whether Chrome or Safari drift-compensates a `getUserMedia` track against the AudioContext's output clock. | E5 | Negative search, query 17 |
| B3V2-22 | Rest-period removal needs: I/O time-warp linear to about 0.6 ppm per stroke window; about 0.007 Hz joint slope precision per 200 ms rest; and no discontinuities. One sample at 48 kHz is a 7.1 mm path step on all tones. A 21 ppm step adds 7 mm/s, about 3.6% per stroke. | E5 | Arithmetic: path-error rate c·δ; rests on B3V2-11 and B3V2-20 (and B3V2-38 for the 21 ppm step) |
| B3V2-23 | On Windows, opening a Bluetooth headset's microphone (or a Communications-category stream) switches it to HFP at 8 or 16 kHz. A2DP carries playback only (SBC, aptX, AAC, aptX Adaptive). | E2 | learn.microsoft.com/windows-hardware/drivers/bluetooth/bluetooth-classic-audio, accessed |
| B3V2-24 | LE Audio voice reaches up to 32 kHz sampling. | E5 | Snippet. developer.android.com/guide/topics/connectivity/ble-audio/overview |
| B3V2-25 | The A2DP pass-band above 17 kHz and its phase stability are not established. | E5 | No source opened |
| B3V2-26 | D26 holds: the horizontal gradient magnitude is cos ε in any direction. A constant 20° mouse yaw leaves \|ĝ\| unchanged. | E5 | Analytic, plus the script under Change requests |
| B3V2-27 | Height angle for 3 cm: -0.50%, -0.28%, -0.18% at 30, 40, 50 cm; the fit over 30-50 cm gives -0.28%. ε = 15° at 40 cm gives -3.53%. | E5 | Same script |
| B3V2-28 | Desk image-source reflection: earbud 4 / microphone 1 cm adds -0.10 to -0.26 points; 5 / 1.5 cm adds -0.13 to -0.48; equal heights of 4 cm give +0.7% to +2.8% (a = 0.3-0.9), erratic near a = 1. | E5 | Same script; rigid desk, laptop shadowing ignored |
| B3V2-29 | Lever arm × systematic yaw: +0.07% (0.5 cm, 1.5°) to +2.10% (3 cm, 8°), matching r⊥·Δψ/L. Random yaw of 1.5° gives 0.02-0.18% SD. | E5 | Same script |
| B3V2-30 | Heading wander between strokes with zero lever arm: SD 0.02% at 1.5° and 0.60% at 8°. | E5 | Same script, seeds 0-39 |
| B3V2-31 | Generic multipath with a = 0.3 and 0.2 stays at or below 0.04% in the specialist's model, against the memo's 0.16%. | E5 | Inline model; path-rate factors m = +1, 0, -1; 40 random offsets. Not in the supplied script. |
| B3V2-32 | A webcam microphone on a monitor (h about 20-35 cm at r of 40-50 cm) gives ε of 27-35° and errors of -10.6% to -18%. | E5 | Geometry; the heights are assumptions |
| B3V2-33 | M9 root-sum-square: 0.35% with a typed temperature and 0.46% without, under conditions 1-5. The memo's table gives 0.56%. | E5 | Rests on B3V2-12 and B3V2-27 to B3V2-31, and on the memo's unchecked plume term (±0.2%) |
| B3V2-34 | M10's factor 2cos(β/2) spans 0.894-0.990, which is ±5.3% about the midpoint. Root-sum-square about 4.7%, worst case about 9%. | E5 | Geometry. Rests on D5 and D6 (memo, E1, not re-opened) |
| B3V2-35 | Strata reports LLAP's 2-D trajectory error as 1.9 cm. | E5 | Snippet. Strata, MobiSys 2017 (cs.sjtu.edu.cn/~yichao/…/mobisys17_strata.pdf), not opened |
| B3V2-36 | D30 checks out: (1 ms/√12) × 343 m/s = 99 mm, and about 2,180 clicks per endpoint give 1% over 300 mm. | E5 | Arithmetic |
| B3V2-37 | (Added by the Normalizer.) pyfar's `speed_of_sound` module documents a Cramer 1993 implementation (citing doi:10.1121/1.405827) and ISO 9613-1 Formula A.5, c = 343.2√(T/293.15). | E2 | pyfar.readthedocs.io/en/stable/_modules/pyfar/constants/speed_of_sound.html, accessed 2026-11-30 |
| B3V2-38 | (Split from the specialist's V20 by the Normalizer.) `DriftController` adjusts the rate every 1 s. | E5 (specialist: E2) | …/dom/media/driftcontrol/DriftController.h, declaration. "The 1 s value was read from the declaration by the fetch summary", not read verbatim. |
| B3V2-39 | (Added by the Normalizer.) Pressure (90 vs 101.3 kPa) changes c by 0.02%; CO₂ (425→1500 ppm) by -0.03%. | E5 | Stated in the Answer with no source or computation recorded |
| B3V2-40 | (Added by the Normalizer.) MilliSonic's ground truth also included HTC Lighthouse (validation only). | E5 | Stated in the Answer with no locator recorded; presumably arXiv:1901.06601 §5-6 |
| B3V2-41 | (Added by the Normalizer.) With the Bluetooth microphone open (HFP at 8 or 16 kHz sampling), 17-20 kHz cannot pass in either direction; LE Audio voice at 32 kHz tops out at 16 kHz. | E5 | Nyquist deduction from B3V2-23 (E2, Windows only) and B3V2-24 (snippet). No source covers other operating systems. |
| B3V2-42 | (Added by the Normalizer.) The verdicts "survives conditionally", "refuted", "unverified", "at risk" in the hardware/browser/OS table and the one-line M9 and M10 conclusions. | E5 | Judgement over B3V2-13, B3V2-16, B3V2-21, B3V2-22, B3V2-25, B3V2-28 to B3V2-34, B3V2-41 |

## Decisions I made

- **Inputs:** I read the extract in place of the memo, following the orchestrator's note.
- **Budget:** I counted "about 20 web fetches" as WebFetch calls and counted the 19 searches separately. That makes 20 fetches in total, 9 of them failures:
  - CORE, ACM DL and the UT site returned 403;
  - par.nsf.gov served an unrelated PDF (DeepRange);
  - the NPL speed-of-sound page gave a certificate error, then a 404 for the q-a URL;
  - Searchfox returned no file content;
  - the typeset.io PDF redirected, and the scispace copy came back empty.
- **Search engine:** all searches used Claude Code's WebSearch tool (US-only; its backend is not named). The exact queries:
  1. `acoustic OR ultrasound "mouse" CPI OR DPI calibration`
  2. `"acoustic ranging" scale calibration "optical flow" OR odometry`
  3. `CAT high-precision acoustic motion tracking Mao He Qiu MobiCom 2016 pdf`
  4. `"CAT: High-Precision Acoustic Motion Tracking" utexas.edu pdf`
  5. `Wenguang Mao CAT acoustic motion tracking "median error" mm FMCW Doppler desktop speakers`
  6. `"CAT" "distributed Frequency Modulated Continuous Waveform" acoustic tracking unsynchronized speakers microphone pdf`
  7. `"Web Audio" ultrasound sensing browser`
  8. `patent mouse microphone "surface calibration" OR resolution acoustic`
  9. `ultrasonic sonar range sensor scale optical flow metric velocity PX4FLOW Honegger ICRA 2013`
  10. `acoustic phase tracking LLAP OR Strata OR Vernier OR MilliSonic laptop speaker microphone calibrate scale another sensor 2020..2026` (stands in for the memo's citation search)
  11. `"lock-in" OR "reference-aided" acoustic phase tracking ultrasound motion`
  12. `FingerIO Strata LLAP follow-up device-free acoustic tracking laptop browser hand displacement accuracy`
  13. `Cramer 1993 speed of sound humid air coefficients 331.5024 0.603055 51.471935`
  14. `Getreuer Gnegy Lyon Saurous "Ultrasonic Communication Using Consumer Hardware" laptop frequency response 18 kHz pdf`
  15. `Tarzia Dick Dinda Memik "Sonar-based measurement of user presence and attention" laptop 20 kHz pdf`
  16. `Firefox audio input drift correction different device clock AudioDriftCorrection MediaTrackGraph bugzilla`
  17. `Chromium WebAudio MediaStreamAudioSourceNode microphone different clock output device drift FIFO glitch resampler "AudioShifter" OR "drift"`
  18. `Safari getUserMedia echoCancellation false ignored macOS WebKit bug voice processing`
  19. `Bluetooth HFP mSBC 16 kHz sampling wideband speech LC3 32 kHz super wideband headset microphone active switches from A2DP`
- **Model geometry:** I read "push and pull 14 times" as 14 cycles. Lateral strokes were ±5 cm (my assumption). Range 30-50 cm and yaw values of 1.5° and 8° come from D27.
- **Error-budget assumptions:** a typed temperature is good to ±1 °C uniform. Without one, the room is 22 ± 3 °C uniform.
- **Levels:** I kept my simulation at E5, because the brief forbids writing to disk and E4 needs a script path. The script is supplied below so it can be committed.
- **Source levels:** I rated a maintainer's statement in an official bug tracker, and browser source code, as E2. I rated user reports in trackers as E5. (The Normalizer changed the first of these; see Normalizer notes 2.)

## Contradictions and open questions

1. **Novelty.** "Using it to scale another sensor" (extract line 52) conflicts with ultrasonic scaling of optical flow (B3V2-2) and gyroscope scaling of an optical-flow sensor (B3V2-4). The claim should narrow to the mouse, the phase-displacement method, the count-locked estimator and the browser.
2. **Coverage, wired earbuds.** The table row "Laptop + wired earbuds: Good in every listed browser" has no evidence behind it. Safari before 2023 failed at 18 kHz (B3V2-16), Firefox resamples whenever it treats the clocks as independent (B3V2-19, B3V2-20), and Chrome's behaviour is unknown (B3V2-21). The row should read "unverified".
3. **Coverage, desktop with a webcam microphone.** The row "headset plus webcam microphone … Possible" misses the height angle: -10.6% to -18% with the webcam on a monitor (B3V2-32). The role-swap remedy does not apply, because a webcam has no speaker.
4. **The ε correction needs h and r**, which the method cannot measure. D27 calls the near-field fit unstable. Assuming "h ≤ 3 cm" is a geometric prior. Whether that counts as using a physical thing's size under ADR-0004 is a ruling above this seat.
5. **Missing humidity term** in step 5 (B3V2-13). The budget row assumes a correction the steps do not contain.
6. **Lever arm × yaw is understated, and the gates cannot see it** (B3V2-29). If the yaw is systematic, the bias goes up to 2.1%. Only the tape step (validation only) would reveal it.
7. **Two terms are absent from the budget:** the desk reflection (B3V2-28), which can flip sign at equal heights, and heading wander between strokes (B3V2-30).
8. **D10's source is Wikipedia**, which is not one of evidence.md's E2 types. B3V2-37 replaces it (with B3V2-11 as the standard-level claim, E5 until the primary texts are opened).
9. **"Play speeds".** M9 strokes run at about 20 cm/s, and ADR-0004 defines CPI "at play speeds". Whether that qualifies needs a ruling. No source was checked on speed dependence.
10. **Device-selection failure mode** (E5, not sourced). When TRRS or Bluetooth earbuds connect, they may become the OS default input. A default-device `getUserMedia` call could then capture from the riding transducer, or force HFP (B3V2-23).

## Change requests

- **Memo D9:** raise MilliSonic to E1 (preprint), with locators B3V2-8 to B3V2-10. Keep CAT's own figures at E5, and add MilliSonic's measurements of its CAT reimplementation (B3V2-7).
- **Memo D10 and D11:** replace the source with B3V2-11 and use the numbers in B3V2-12 (slope 0.18%/°C at 50% RH).
- **M9 budget table:**
  - Humidity: "+0.25% bias as written, ±0.12% if corrected to 50% RH".
  - Lever arm: "0.07-2.1% bias if yaw is tied to the stroke".
  - Add a desk-reflection row and a heading-wander row.
  - Coverage: rows per Contradictions 2-3. Bluetooth: "fails when the earbuds' microphone is open (HFP, 8/16 kHz)".
- **Commit this script** to `docs/research/calibration/` (owned by this role) so that B3V2-26 to B3V2-30 become E4. It reproduces every figure above. (Normalizer: this wording is wrong on two counts; see Normalizer notes 4 and 5.)
```python
import numpy as np  # M9 re-derivation (V2). cm; mic at origin; radial = +x; s = 1 count/cm
C=34300.0; F=np.linspace(17000,20000,8); PTS=400
def traj(R0=30,R1=50,ncyc=14,lat=5,nlat=3):
    x,y=[],[]
    for _ in range(ncyc):
        for a,b in ((R0,R1),(R1,R0)): x+=list(np.linspace(a,b,PTS)); y+=[0]*PTS
    xm=(R0+R1)/2; x+=list(np.linspace(R0,xm,PTS)); y+=[0]*PTS
    for _ in range(nlat):
        y+=list(np.linspace(0,lat,PTS//2))+list(np.linspace(lat,-lat,PTS))+list(np.linspace(-lat,0,PTS//2)); x+=[xm]*2*PTS
    return np.array(x,float),np.array(y,float)
def run(he=4,hm=1,a_desk=0.,psi0=0.,yaw_sys=0.,yaw_walk=0.,r_perp=0.,seed=0,R0=30,R1=50):
    rng=np.random.default_rng(seed); x,y=traj(R0,R1); n=len(x)
    psi=np.deg2rad(yaw_sys)*(x-R0)/(R1-R0)
    if yaw_walk:
        e=rng.normal(0,np.deg2rad(yaw_walk),n//PTS+2); e[0]=0; psi=psi+np.interp(np.arange(n)/PTS,np.arange(len(e)),e)
    th=np.deg2rad(psi0)+psi; fwd=np.c_[-np.cos(th),-np.sin(th)]; lat=np.c_[np.sin(th),-np.cos(th)]
    ex,ey=x+r_perp*lat[:,0],y+r_perp*lat[:,1]
    dx,dy=np.diff(x,prepend=x[0]),np.diff(y,prepend=y[0])
    U=np.c_[np.cumsum(dx*fwd[:,0]+dy*fwd[:,1]),np.cumsum(dx*lat[:,0]+dy*lat[:,1])]
    rho=0
    for f in F:
        k=2*np.pi*f/C; r2=ex**2+ey**2
        sig=np.exp(-1j*k*np.sqrt(r2+(he-hm)**2))+a_desk*np.exp(-1j*k*np.sqrt(r2+(he+hm)**2))
        ph=np.unwrap(np.angle(sig)); rho=rho-(ph-ph[0])/k/len(F)
    g=np.linalg.lstsq(np.c_[U,np.ones(n)],rho,rcond=None)[0][:2]
    return 100*(np.hypot(*g)-1)   # % error of |g| before any cos(eps) correction
# run() -> -0.283; run(he=1+40*np.tan(np.radians(15))) -> -3.526; run(r_perp=3,yaw_sys=8)-run() -> +2.098
```

## Not done

- **CAT full text** was not opened: it is closed access, and three hosts returned 403. CAT's own figures stay E5.
- **Chrome and Safari input/output clock behaviour:** no source found. The hardware spike must measure it, for example by checking phase-slope linearity during rests and looking for 7.1 mm steps.
- **Bluetooth A2DP** pass-band and phase stability above 17 kHz: no source opened.
- **17-20 kHz on current MacBooks and Windows laptops, and Windows audio enhancements:** no source opened. EXP-2 step 1 must decide.
- **Citation-index search** (papers citing LLAP, CAT, MilliSonic or Vernier) was not run as a true citation search; query 10 only approximates it.
- **Primary texts not opened:** Cramer 1993 and ISO 9613-1 (used via pyfar), and the PX4FLOW paper (scispace came back empty).
- **Not re-checked:** LLAP's figures (D4-D8), the plume term (±0.2%), and speed dependence of CPI.

---

## Normalizer notes

### 1. Claim ID prefix (decision for the orchestrator)

- The specialist's V1-V36 collide with V-numbers already in the repo. The search found `V`-numbers in `docs/design/algorithm-memo.md`, `docs/design/verification/scaling-law.md`, `docs/design/verification/selection-statistics.md`, `docs/research/calibration/reference-free-calibration.md` and `docs/orchestration/events.jsonl`. They also collide with VA1's and the memo's.
- Proposed prefix: **`B3V2-<n>`**. It names the ticket batch and the report, and cannot be read as a bare V-number. Mapping: old V<n> = B3V2-<n> for n = 1 to 36.
- New IDs B3V2-37 to B3V2-42 are Normalizer additions. The old V20 is split into B3V2-20 and B3V2-38.
- Suggest the sibling report use `B3V1-<n>`.
- Cross-references in the Answer, Claims and Contradictions were renumbered mechanically.
- The report's own name "V2" and the script comment "(V2)" are unchanged. Memo IDs D4 to D30 are unchanged.

### 2. Evidence-level changes (specialist's level in the table; reason here)

| Claim | Was | Now | Reason |
| --- | --- | --- | --- |
| B3V2-11 | E2 | E5 | The claim states what Cramer 1993 and ISO 9613-1 contain. Only pyfar's documentation was opened, and neither primary text was. A library's documentation is not the standard. The narrower claim "pyfar documents X" is B3V2-37 (E2). B3V2-12 and B3V2-13 stay E5, but the standard-check in verdict (d) is "checked against a library's implementation of the standards", not "against the standard". |
| B3V2-17 | E2 | E5 | A maintainer's comment in a bug tracker is not one of evidence.md's E2 types (review, textbook, standard, vendor spec, official API doc). The comment also names no shipped version, so the claim "Safari builds after July 2023" in the hardware table is an inference. Option: if the orchestrator rules that vendor-maintainer statements are E2, restore E2 here and for B3V2-19 and B3V2-20, but not for the version inference. |
| B3V2-20 / B3V2-38 | E2 | E2 for the 0.1%, hysteresis and 50 ms parts; E5 for the 1 s interval | The specialist's own note says the 1 s value "was read from the declaration by the fetch summary". That is not a verbatim passage read. B3V2-22 rests on this value, and is E5 anyway. |
| B3V2-7, B3V2-9, B3V2-10 | "E1 (preprint)" in the Level column | E1, with "(preprint)" moved to the locator | evidence.md puts "(preprint)" in the locator. E1 is allowed because B3V2-8 shows a peer-reviewed CHI '19 version, but that existence rests on Crossref metadata (E2). The identity of arXiv v. and CHI text was not compared. |
| B3V2-19 | E2 | E2, flagged | Source code at branch `main`, read directly. evidence.md does not list source code as a source type, and `main` is not a shipped release. Needs an evidence.md ruling (decision 2 below). |
| B3V2-39 to B3V2-42 | untagged | E5 | Statements in the Answer with no table row. See the rows. |
| B3V2-6, B3V2-8, B3V2-14, B3V2-23 | E2 | E2, unchanged | The cells say "accessed" without a date. The global date (2026-11-30) applies. |

Further level observations:
- The hardware table uses "Refuted" for three rows. Two rest on E5 evidence alone: "Safari 12-era" on one user report (B3V2-16), and "Desktop + webcam" on assumed heights (B3V2-32). "Refuted" in the brief's vocabulary (confirmed, refuted, quantified, with source and level) should not be read as stronger than E5. Only the Bluetooth-HFP row has an E2 source (B3V2-23), and that is Windows only (B3V2-41). The table's "Any (HFP)" is not supported for macOS, Android or iOS.
- The WebFetch tool returns a model summary, not verbatim text. E1 needs "a passage read verbatim". Only B3V2-17 and B3V2-20 flag a summary. The orchestrator should ask whether B3V2-7, B3V2-9, B3V2-10, B3V2-15 and B3V2-19 were read verbatim before the science reviewer opens them.
- I could not run the script (no execution tool in this seat). Levels B3V2-26 to B3V2-30 are E5 whether or not it runs.

### 3. Glossary

- **Candidate.** The report uses "candidate" for methods (title, "One line per candidate"). GLOSSARY.md reserves **Candidate** for a Counts per 360 value under evaluation in Selection. Normalised to "candidate method". The memo's own normalizer note B did the same.
- **"user report"** (B3V2-16, Answer (e)) is kept. It means a person filing a bug-tracker report, not a Player. GLOSSARY.md's Avoid on "user" covers study text about Players. A neutral alternative is "bug-tracker reporter".
- **"calibration"** in lower case is used for patents' and MilliSonic's processes (B3V2-4, B3V2-10, "mouse-CPI calibration hit"). That is tolerated as in the memo's note B. "Calibration" in the title is correct.
- **"Physical reference"** is not named. The report says "ruler", "printed pattern", "tape". The meaning is carried. "Tape" and "ruler" appear only as prior art or validation only, which complies with the brief.
- **"clicks"** (B3V2-36) means mouse clicks used as sound beacons (D30), not Strikes. GLOSSARY.md Avoid: "click (in study text)" applies to Strike. It is ambiguous only if the text moves out of the calibration context.
- "CPI", "Player", "cm/360" and "Counts per 360" are used correctly. "DPI" appears only inside the quoted query 1 and as the mouse "firmware" setting. No "sens", "eDPI" or "reference object".
- The report does not use "Self-reference"; it uses "instrument" and "transducer". ADR-0004's paragraph and the glossary entry use both "instrument" and "Self-reference".

### 4. ADR conflicts and flags

- **ADR-0004, the transducer-height prior (Contradiction 4).** This is a real ambiguity, not a clear conflict.
  - Literal reading: ADR-0004's first paragraph bars a size that "supplies the length scale". The length scale in M9 is c/f. A height prior for the ε correction (|cos ε - 1| of 0.18-0.50% at 3 cm) is a correction term, not the scale.
  - Stricter readings: the "instruments and tracks" paragraph says a thing may serve "when its size is never used". The glossary says Self-reference is used "never for its size". PI ruling 2 says "their sizes are never used". The memo (M9 "Length scale and ADR-0004", line 115) says "sizes and positions are never used", yet step 5's ε "corrected at mid-range" needs the height difference h and range r (B3V2-27 "gap"). An assumed "h ≤ 3 cm" uses the setup's geometry.
  - A ruling is needed. See PI decision 1.
- **ADR-0007 (one TypeScript codebase).** The supplied Python script is a second implementation of M9's gradient estimator and forward model. ADR-0007 declines Python for research analysis because "two implementations of the estimator would drift". The memo's own change request is to port both estimators to TypeScript with a seeded simulation so that D22 and D27 become E4 "and the validated estimator is the shipped one". Committing the script under `docs/research/calibration/` as the E4 path therefore contradicts ADR-0007 and the memo. See decision 3.
- **ADR-0004, typed temperature.** The report states M9's error with and without it (0.35% and 0.46%), as PI ruling 6 requires. The report's humidity fix ("corrected to 50% RH", ±0.12%) assumes a fixed prior. PI ruling 6 covers temperature only; a Player-typed humidity is not ruled on. See PI decision 2.
- **ADR-0004, "play speeds".** The report raises it (Contradiction 9). ADR-0004 and PI ruling 7 define CPI "at play speeds" without a number. M9's strokes run at about 20 cm/s and LLAP degrades above 15 cm/s (memo D8). See PI decision 3.
- **ADR-0004, webcam microphone.** PI ruling 2 allows webcam microphones as instruments. The report shows the webcam-on-monitor geometry gives -10.6% to -18% (B3V2-32, E5, assumed heights). The ruling stands; the usable coverage shrinks. See PI decision 4.
- **ADR-0002 and ADR-0009.** No conflict. cm/360 stays derived at the edge; microphone audio is processed in the browser; the report proposes nothing that leaves it.
- **ADR-0004, "ground truth only as validation".** Complies. The tape step is named "validation only" throughout.

### 5. Contradictions with the memo, the repo and accepted reports

- **Extract line numbers.** The report cites "extract line 52" and "the table row" from the scratch extract. In `docs/design/calibration-memo.md` the M9 prior-art risk is line 162, the M9 coverage table is lines 147-153, the budget table is lines 135-143, and the claims D26-D30 are lines 378-382. Orchestrator: map before the Change requests are applied to the memo.
- **Memo line 115 vs line 131.** The memo says the earbud's and microphone's "sizes and positions are never used" and also says ε is "corrected at mid-range". The report found that contradiction in substance (Contradiction 4).
- **EXP-2 step 4 and its thresholds.** The one-line M9 conclusion says "EXP-2 step 4 exceeds 1.5% in either mouse orientation".
  - The memo's EXP-2 step 4 (lines 272-276) is three hand-loaded tape slides with pass at 1.5% with a thermometer reading, or **2.0%** assuming 22 °C. It has no per-orientation clause.
  - The report's 1.5% applies to both cases, and the orientation condition is not in the memo. Confirm which gate the ranking test uses.
- **Accepted research note C25.** `docs/research/calibration/reference-free-calibration.md` C25 says RTINGS' CPI test uses an actuator rig plus a web analyser. B3V2-1 groups RTINGS with "a ruler, a printed pattern or a factory preset". It is still a physical reference, but not one of those three.
- **The note has no acoustic claims.** A search of `reference-free-calibration.md` and the motor note for acoustic, microphone, LLAP, MilliSonic found nothing. There is no other contradiction with accepted reports.
- **Memo D9** (E1/E2/E5 mix). B3V2-7 to B3V2-10 raise MilliSonic to E1 and keep CAT at E5. This matches the memo normalizer's note D.
- **Memo R-numbers.** The memo's list (R1 audio, R3 sliding surface) and its "PI rulings" section (1 sliding surface "(R1)", 2 audio "(R3)") are swapped. Not this report's issue; noting it because the brief and report cite "PI ruling 2".

### 6. Arithmetic and consistency observations (Normalizer's own checks; not the specialist's claims)

- **B3V2-34, the M10 factor.** 0.894-0.990 is the range of cos(β/2) for transducer spacings of 10-25 cm at 25-35 cm (β of about 16° to 53°). It is not 2cos(β/2), which is 1.79-1.98. The memo's D29 carries the same label. The relative spread is the same, so the ±5% conclusion is unaffected. Half-range over midpoint is ±5.1%, not ±5.3% (the 4.7% root-sum-square and 9% worst case follow from 3.1% 1σ and 5.3%; with 5.1% the worst case is 8.9%).
- **B3V2-32, ε range.** ε of 27-35° corresponds to the matched pairs h = 20 cm at r = 40 cm and h = 35 cm at r = 50 cm. The stated ranges h 20-35 cm and r 40-50 cm give 22° to 41°. The error range in the same assumption would be -7% to -25%. The figures are unchanged here.
- **B3V2-33, root-sum-square.** The terms behind 0.35% and 0.46% are not tabulated. With uniform ±1 °C (0.10%) and ±3 °C (0.30%), and the other terms constant, 0.35% implies the others are 0.34%, which gives 0.45% without a typed temperature, not 0.46%. A rounding difference. A term table is needed to check it.
- **The memo's 0.56%** reproduces from 0.30, 0.15, 0.25, 0.27, 0.16, 0.20: root-sum-square 0.560%.
- **B3V2-22**: 50 ppm × 343 m/s = 17 mm/s; 1 frame/s at 48 kHz = 20.8 ppm, 7.1 mm/s, 3.6% of 200 mm; 0.1% of 20 cm needs 0.58 ppm; c/fs = 7.15 mm. All reproduce.
- **B3V2-27**: the cos ε - 1 values at 30, 40, 50 cm and the 3.41% for 15° reproduce.
- **B3V2-36**: 99 mm and 2,178 clicks reproduce, with two endpoints combined.
- **"The script reproduces every figure above" is not true.** It covers B3V2-26 to B3V2-30 only. It does not contain the generic multipath model (B3V2-31), the root-sum-square (B3V2-33), the M10 geometry (B3V2-34), the webcam geometry (B3V2-32), or the I/O timing arithmetic (B3V2-22). It does not set up the "random yaw" or "seeds 0-39" runs explicitly, though `yaw_walk` and `seed` allow them.
- **M10 prior-art outcome** (queries 11 and 12; memo "prior-art risk: high for the sensing, low for the lock-in use") is not reported. No hits or negative result for the lock-in claim are stated, and queries 11-12 are listed without results.

### 7. Acceptance criteria (brief items 1-6)

| # | Criterion | Verdict | Reason |
| - | --------- | ------- | ------ |
| 1 | Each of the eight requests (a-h) gets a verdict (confirmed, refuted or quantified) with source and level | **Partly met** | (a) confirmed and (c) confirmed: met. (d) quantified, but against pyfar, not the standard: partly (B3V2-11 is E5). (b) "partial", CAT not opened: not met for "opened"; real figures obtained through MilliSonic. (e) "not confirmed": no verdict in the brief's vocabulary and no current-hardware source: not met. (f) "largely, unverified for the band": partly. (g) quantified for Firefox only; Chrome and Safari unknown: partly. (h) refuted for Windows with the microphone open, A2DP unverified: partly. |
| 2 | Prior-art section lists hits with locators; for a null result, every exact query with its search engine | **Partly met** | Hits carry patent numbers, DOIs or URLs; all 19 queries are listed. The engine is "Claude Code's WebSearch tool; backend not named", so "its search engine" is not named. Results for queries 11 and 12 (M10 prior art) are not reported. The memo's citation search was only approximated (query 10). |
| 3 | Independent re-derivation of D26-D28; discrepancies numeric; memo mistakes flagged by claim number | **Met, with caveats** | D26 confirmed; D27 numbers reproduce (-0.28%, -3.53% vs -3.5%); lever arm understated (up to +2.10%); missing terms (desk reflection, wander, humidity) quantified; D28 arithmetic checked; D30 checked. Caveats: all E5 (script not committed; not run by the Normalizer); locators refer to the extract, not memo lines (note 5); the script covers only part of what is claimed (note 6). |
| 4 | Separate statements for M9 (0.6%) and M10 (3-6%) with conditions (hardware, browser, OS) | **Met** | Conditions 1-5 and the hardware/browser/OS table for M9; M10 gets "order of magnitude only" with ±5.3%, 4.7% and 9%. Most cells say "unverified", which is an honest result. The "refuted" labels rest on E5 (note 2). |
| 5 | One line per candidate method; what finding changes the ranking against M8 | **Met, with flags** | The two lines exist (at the end of the Answer, as the template places them). The M9 threshold (1.5%, two orientations, two browsers) differs from the memo's EXP-2 step 4 gate (1.5% or 2.0%, no orientation clause). |
| 6 | Report format per `templates/report.md`; evidence level on every claim | **Met after normalization** | All template sections present. Seven statements in the Answer had no table row; they are B3V2-37 to B3V2-42 (and the 1 s split). Three levels were corrected. |

**Is "Status: partial" justified?** Yes, on two grounds. The brief says to stop at the budget and report `Status: partial`, and the specialist reached 20 fetches with 9 failed. Independently, acceptance item 1 is partly met and item 2 is partly met. One caveat on the budget: the specialist counted WebFetch calls as the budget and treated the 19 WebSearch queries and 1 Context7 query as separate. The brief said "about 20 web fetches". If searches count, the budget was exceeded by a factor of two. The memo's specialist took the strict reading (searches counted). The orchestrator should rule so that the budget reading is consistent across tickets.

### 8. Decisions needed

**PI**
1. **Transducer-height prior and ADR-0004.** Does an assumed height difference (h ≤ 3 cm, and r⊥ ≤ 1 cm in the yaw condition) count as using the size or position of an instrument?
   - If yes: M9 may not apply the cos ε correction. The uncorrected height term is a bias of -0.18% to -0.50% at 3 cm and 30-50 cm, and it grows to -3.5% at 15° (B3V2-27). It would be stated as an uncertainty term, not corrected; that changes M9's budget but not its method.
   - If no: ADR-0004's "instruments and tracks" paragraph and the glossary Self-reference entry should say that a prior on setup geometry used only for a correction is allowed. The memo's line 115 ("sizes and positions are never used") would need rewording.
2. **Humidity.** The step-5 fix needs either a fixed 50% RH prior (±0.12%) or a Player-typed relative humidity. PI ruling 6 covers temperature only. Is typing humidity allowed?
3. **"Play speeds".** Give a number or range for the speeds at which CPI is defined. M9's strokes run at about 20 cm/s and M10's are "slow".
4. **Coverage.** PI ruling 2 allows webcam microphones, but the webcam-on-monitor setup gives -10.6% to -18% (E5, assumed heights). Bluetooth earbuds fail when their microphone is open (Windows source). Confirm that M9's supported setups are narrowed accordingly, or order a measurement first (EXP-2).

**Orchestrator**
1. **Prefix.** Accept `B3V2-` and `B3V1-` for the sibling.
2. **evidence.md.** Rule whether vendor-maintainer statements in a bug tracker and vendor source code (Firefox `main`) can be E2. The Normalizer has applied E5 to the former and kept E2, flagged, for the latter.
3. **ADR-0007 and the script.** Choose one: (a) port the model to TypeScript under `packages/calibration/` (owned by this role) with a seed, so B3V2-26 to B3V2-30 become E4 under the ADR; (b) record a documented exception in ADR-0007 for an independent cross-check in another language, which the ADR's text does not allow now; (c) keep the figures at E5. The script is not suitable for `docs/research/calibration/` while (a) or (b) is open.
4. **Re-scope once or move to the hardware spike.** The open items (CAT full text, Chrome and Safari clocks, A2DP, 17-20 kHz on current laptops, M10 prior-art results, the missing Lighthouse locator, the term table behind 0.35%/0.46%) are mostly spike items. The ticket's one re-scope allowance applies. The Normalizer cannot say whether the ranking changes; the specialist says it does not (M9 stays second, M10 unchanged).
5. **Memo edits.** Whether the Chief Architect finalises, given that verification narrowed the novelty line, added three budget terms, and made the humidity fix necessary. `org.md` says the Chief Architect finalises only if verification changes the ranking; the specialist says it does not.
6. **Budget reading** for web fetches versus searches (note 7), applied consistently to V1 and later tickets.
7. **Ask the specialist, or confirm in the spike,** for: the search engine behind the WebSearch tool; results of queries 11 and 12; the locator for the HTC Lighthouse claim; whether fetched passages were read verbatim (note 2).

Files used: /private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/reports/B3-V2.md; /private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/scratchpad/briefs/B3-V2.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/design/calibration-memo.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/GLOSSARY.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0004-calibration-uses-no-physical-reference.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0007-one-typescript-codebase.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0002-counts-per-360-is-the-core-unit.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0009-player-data-stays-in-the-browser.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/agents/evidence.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/agents/org.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/agents/templates/report.md; /Volumes/WD_BLACK/Claude/campeon-aim-new/docs/research/calibration/reference-free-calibration.md (claims C1-C60).

## Orchestrator rulings

1. **Status.** Partial is accepted, with no re-scope. The open items (Chrome and Safari audio clocks, the A2DP pass-band, 17–20 kHz on current laptops) are hardware facts that no source holds; the hardware spike measures them. The CAT full text is not needed, because no number in the design rests on it. M10's prior-art results (queries 11–12) are not pursued, because M10 stays a sanity check.
2. **Claim IDs.** `B3V2-<n>` is accepted. The sibling report's IDs become `B3V1-<n>` (applied in gravity-toss.md).
3. **Evidence levels.** Two rules are added to docs/agents/evidence.md:
   - Browser or OS source code at a recorded commit, and a statement by the vendor's own engineer in the vendor's official tracker, are E2 for what they state. A version or date they do not state is an inference (E5). So B3V2-17 returns to E2 for the statement that WebKit stopped using VPIO when echoCancellation is false. "Safari builds after July 2023" stays E5. B3V2-19 is E2 once pinned to a commit.
   - A passage-read E1 needs the quoted words from the raw text. A fetch tool that returns a summary does not count as a verbatim read. B3V2-7, B3V2-9, B3V2-10 and B3V2-15 stay as tagged until the Science reviewer opens them. That reviewer re-checks every E1 claim in the study against raw text before publication.
4. **Standards (B3V2-11).** E5 is accepted. The humidity finding stands regardless: the dry-air formula matches ISO 9613-1 A.5 as implemented, and humidity raises c by about 0.2–0.4%, which is textbook physics. The primary texts are opened before the formula ships.
5. **Python script.** Not committed, as under #7 ruling 4 (ADR-0007). B3V2-26 to B3V2-30 stay E5 until the spike ticket ports the model to TypeScript in packages/calibration/.
6. **Ranking.** Unchanged: M8 first, M9 second, M10 a sanity check. Both verifications make the ranking conditional on the spike: M8 drops if r ≥ 1.3 or the cloth-pad load term exceeds about 1%; M9 drops if the band, the clock or the hand-loaded gate fails. Because verification did not change the ranking, the Chief Architect does not finalise now (org.md). The corrected method steps go into the spike brief.
7. **EXP-2 gate.** The memo's gate stands (1.5% with a typed temperature, 2.0% at an assumed 22 °C), run in both mouse orientations, because the lever-arm bias changes with orientation.
8. **Budgets.** Research budgets count fetches (any retrieval of a page or file: WebFetch, curl, API reads) and searches separately, and briefs state both. Added to org.md's stop rules.
9. **Corrections (Normalizer note 6).** B3V2-34: the factor is cos(β/2), not 2cos(β/2); its half-range is ±5.1% and the worst case 8.9%. B3V2-32: the stated ranges give ε of 22–41° and errors of −7% to −25%. The script reproduces B3V2-26 to B3V2-30 only.
10. **Decisions for the PI.** The transducer-height prior, humidity, the speeds at which CPI is defined, and M9's supported setups go to grilling round 6.
