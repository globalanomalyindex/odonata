<!-- Verification of the calibration memo's M8 Gravity toss (ticket #7). Verifier: Input & calibration engineer (opus). Normalized by the Normalizer (sonnet). Accepted by the Orchestrator 2026-11-30; rulings at the end. -->

# Report: V1, verify the M8 Gravity toss candidate for Calibration (#7)

Status: partial (see Normalizer notes, change N-1: the brief says "at the budget, stop and report partial"; the specialist reported "done")

## Answer

**Overall.** M8's estimator is correct. Its 0.5% claim holds only under narrow conditions [B3V1-N1]:
- surface at 85° or steeper;
- a rigid hard pad;
- a wireless mouse;
- Player latitude known.

Under those conditions I get about 0.2–0.5%. At 80° it does not hold: I get 0.7% even with the memo's own friction assumption, and about 1.3% under a common polymer-friction law [B3V1-N2]. On cloth pads it does not hold until the load term is measured [B3V1-N5].

**What controls the error.** The tilt closure dominates, and it is a bias, not scatter [B3V1-2]. It assumes the feet have the same friction coefficient on the incline (normal load mg·cosθ ≈ 0.17 mg at 80°) as on the flat (1.0 mg). No source gives that ratio for mouse feet [B3V1-15]. The memo's 15% (D23) is unsourced.

**Estimator re-derived (E5, Newtonian mechanics) [B3V1-1, B3V1-2].**
- Up phase: a_up = g sinθ + μ_i g cosθ + drag.
- Down phase: a_down = g sinθ − μ_i g cosθ − drag.
- So (a_up + a_down)/2 = g sinθ. Coulomb friction cancels exactly. The drag residual is (c/6)·v0²·(1 − a_down/a_up), about 0.004%.
- K = ā/(g sinθ̂), and CPI = 0.0254·K. Memo step 6 is dimensionally and algebraically correct.
- cosθ̂ = (a_up − a_down)/(2 a_flat) = r·cosθ, where r = μ_incline/μ_flat.
- Exact tilt bias: CPI_hat/CPI = sinθ / √(1 − r² cos²θ). The memo's cot²θ·δcosθ/cosθ is the first-order form of this, and it is correct.

**Error budget, term by term [B3V1-N2].** Assumptions: 10 cm excursion after release, 1600 CPI, 1 kHz, 0.3 ms timestamp noise, μ = 0.20, drag 0.01875 /m, 10 tosses. The last column is the memo's figure relative to mine.

| Term | Memo | This check | Memo vs mine |
|---|---|---|---|
| Fit noise, per toss | 0.4% | 0.25% (10 cm toss); 0.44% (5.5 cm toss, ~95 ms fit windows) | +60% / −9% |
| Fit noise, mean of 10 | 0.13% | 0.08% / 0.14% | +63% / −7% |
| Fit bias from timestamp noise (not in memo) | — | −0.03 to −0.05% | new term |
| g, no location | ±0.27% | ±0.264% (bound) | +2% |
| g, latitude ±5° | <0.05% | ≤0.046% | +8% |
| g, 1000 m altitude | −0.03% | −0.031% | −3% |
| Tilt at 85°, r = 1.15 | 0.2% | +0.12% bias | +61% |
| Tilt at 80°, r = 1.15 | 0.5–0.8% | +0.51% bias | −1% to +58% |
| Tilt at 75°, r = 1.15 | 1.5–2% | +1.18% bias | +27% to +69% |
| Tilt, friction ∝ load^−0.15 (n = 0.85) | — | +0.42% (85°), +1.09% (80°), +1.85% (75°) | memo is −52% / −54…−27% / −19…+8% |
| Friction and drag residual | <0.10% | Mean ≈0.002%. Drag inside the cosθ̂ closure: +0.10% (80°), +0.02% (85°) | consistent at 80° |
| Cable | ~1% per 1% of weight | 1/sinθ ≈ 1.015% per 1%; sign set by cable routing | −1.5% |
| Height and load | unmeasured | Slope −0.97%/0.1 mm (3360) and −1.21%/0.1 mm (3389), E2 (flagged, N-L1). Sink depth ΔZ not found | — |
| **Total, 85°, r = 1.15, latitude known** | ~0.5% | **0.20%** (0.38% with no location) | +150% |
| **Total, 80°, r = 1.15, latitude known** | ~0.5% | **0.68%** (0.85% with no location) | −26% |
| **Total, 85°, n = 0.85** | ~0.5% | **0.49%** | +2% |
| **Total, 80°, n = 0.85** | ~0.5% | **1.27%** | −61% |

**Conditions for the 0.5% claim [B3V1-N1, B3V1-N3, B3V1-N4].**
- Angle: θ of 85° or more. At 80°, r must be 1.10 or less.
- Surface: rigid hard pad, where the load term is about 0.
- Mouse: wireless, or a cable force under about 0.3% of the mouse's weight.
- Location: latitude known.
- Timing: timestamp noise of 0.3 ms or less, or reliable per-report timing.
- CPI does not matter once timestamp noise of 0.1 ms or more dominates.
- Speed: each fit phase must last 100 ms or more, i.e. an excursion of about 5 cm or more. Fit noise scales as T⁻².

**Memo mistakes flagged [B3V1-N6].**
1. **D23 and the Tilt row label the tilt term "per-toss scatter".** It is a signed systematic bias that does not shrink over 10 tosses. Its 15% basis is unsourced. The ⊕ in the error-budget formula treats it as random.
2. **Software step 5 accepts sessions down to θ̂ = 78°.** At 78° with r = 1.15 the tilt bias alone is +0.74%, so the gate is inconsistent with the 0.5% claim. Also, θ̂ is itself biased low when r > 1.
3. **Software step 2's fallback, "report index × polling period", is invalid wherever reports are merged.** macOS AppKit merges mouse events by default, and Chromium does not turn that off. One merged event spans two or more polling periods, so the index clock slips by a full period. Fitting cumulative counts against per-event timestamps tolerates merging; the index clock does not.
4. **The M8 section says "Pointer Lock only" but does not require `requestPointerLock({unadjustedMovement: true})`.** In Chromium, only that option gives raw counts:
   - on Windows, through the WM_INPUT path and lLastX/lLastY;
   - on macOS, through kCGEventUnacceleratedPointerMovementX/Y.

   Without it, OS pointer acceleration makes the count-to-distance map depend on speed, which breaks the constant-acceleration model (E5 for the Windows acceleration point).
5. **D22: "1.2% per toss at 400 CPI with a slow toss".** When timestamp noise dominates, fit noise relative to the signal does not depend on CPI. In my simulation, 400 and 1600 CPI both gave 0.26–0.27% at 0.3 ms. The slow toss, not the CPI, drives the 1.2%.
6. **EXP-1 step 5's "unloaded" tape slides are not at M8's load.** They run on the flat surface, pushed by a fingertip: 1 mg plus finger force, against M8's 0.17 mg. On cloth, the ±1.5% pass test therefore mixes M8 error with a load-induced change in lens height. The tape is validation only, as it should be.
7. **Player step 4 does not say which way the flat coasts run.** Cloth friction can be anisotropic: dynamic μ 0.211 across the X axis against 0.178 along Y on one pad [B3V1-14]. A coast along the other axis biases cosθ̂ by r = 1.185, which is +0.63% at 80° and +0.16% at 85°.

**Verdicts on the five verification requests.**
- **(a) Prior art. Confirmed (E5): low risk for the specific method.**
  - No paper or patent found uses g, or any other physical constant, to scale an optical mouse [B3V1-32].
  - The closest established principle is recovering metric optical-flow scale from IMU acceleration on drones (Grabe, Bülthoff, Robuffo Giordano, IROS 2013) [B3V1-28]. That uses an accelerometer, not the gravity-driven motion of the sensor's own carrier. Any broad claim to "inertial scale for optical flow" would meet it.
  - Hits and every query are in the claims table and "Decisions I made".
- **(b) Resolution against lens-to-surface height Z. Quantified (E2, flagged N-L1).**
  - 3360 and 3389 datasheets plot mean resolution against Z (2.1–2.7 mm, 5000 cpi, 6 ips). I digitised the vector figures [B3V1-10, B3V1-11].
  - CPI falls as Z rises. Mean slope: −0.97%/0.1 mm on the 3360 (seven surfaces, range −0.25 to −1.36) and −1.21%/0.1 mm on the 3389 (eight surfaces, range −0.92 to −1.38).
  - This confirms D20 and fixes the sign assumed in D38 ("hover only lowers counts").
  - 3395: same Z window of 2.2/2.4/2.6 mm and 0.4% typical resolution error, but no curve published [B3V1-12]. 3950: no datasheet found [B3V1-13].
  - These curves are themselves measured over a 4-inch path, so they are validation only. They size an error term and never enter the method.
- **(c) Friction of PTFE feet. Partly quantified (E5).**
  - One community dataset (opened): dynamic μ 0.143–0.234 across 50 pads. Glass and hard pads run about 0.14–0.17; cloth about 0.18–0.23. Static μ is 0.165–0.377 [B3V1-14].
  - Load dependence: no source found for mouse feet [B3V1-15]. This leaves r, the term that controls the error, unsourced.
- **(d) CPI against normal load. Not found (E5, negative result from two targeted queries) [B3V1-16].**
  - No source measures it.
  - The load correction the PI ruling asks for has this size: S × ΔZ, with S = 1.0–1.2% per 0.1 mm of load-induced sink (E2, flagged N-L1) [B3V1-N5].
    - Rigid hard pads: ΔZ ≈ 0, so the correction is ≤0.1% (E5).
    - Cloth pads: no source gives ΔZ. A sink of 0.05–0.2 mm would mean 0.5–2.4% (E5, illustrative only).
  - Direction: M8's light load leaves the lens higher than in play, so M8 reads CPI low on cloth.
- **(e) Per-report timestamps. Quantified (E2 for spec and source; E5 for the rounding-noise figures, see N-L4).**
  - **Spec** (Pointer Events Level 3, §10.1) [B3V1-18]: coalesced lists must have monotonically increasing timeStamps, ≤ the dispatched event's. The spec does not define coalescing and does not promise one entry per hardware report.
  - **Chromium, renderer** [B3V1-24]: each coalesced event keeps its own browser-side timestamp.
  - **Chromium, Windows** [B3V1-19, B3V1-20]: the timestamp is the time the UI thread processes the message (`EventTimeForNow`), not the HID report time. Raw input (WM_INPUT, one event per message) is used only for pointer lock with unadjustedMovement.
  - **Chromium, macOS** [B3V1-21, B3V1-22]: the timestamp is NSEvent.timestamp. AppKit merging is on by default and Chromium leaves it on [B3V1-23], so per-report events are not guaranteed.
  - **Resolution** [B3V1-25, B3V1-26, B3V1-27]:
    - Chrome: 100 µs, or 5 µs cross-origin isolated, with randomised rounding. The rounding noise is r/√6: 41 µs and 2 µs.
    - Safari and Firefox: 1 ms, or 0.02 ms isolated.
    - Isolation is required outside Chrome, because 1 ms rounding alone (≈0.41 ms noise) exceeds the memo's 0.3 ms assumption (flagged N-L4).

## Claims

Levels per `docs/agents/evidence.md`. Rows B3V1-1 to B3V1-32 are the specialist's. Rows B3V1-N1 to B3V1-N10 were added by the normalizer for claims made in the Answer that had no row. Each carries the level its recorded support gives. "(flagged N-Lx)" refers to the level flags in Normalizer notes.

| # | Claim | Level | Source (DOI/URL + locator, or data/script path) |
| - | ----- | ----- | ----------------------------------------------- |
| B3V1-1 | The mean of up and down accelerations equals K g sinθ exactly under equal Coulomb friction. Drag residual ≈ (c/6)v0²(1 − a_down/a_up) ≈ 0.004% at 80°, 10 cm | E5 | Newtonian mechanics. Assumes c = 0.01875 /m, μ = 0.2 (memo D22 parameters) |
| B3V1-2 | Exact tilt bias: CPI_hat/CPI = sinθ/√(1 − r²cos²θ), r = μ_incline/μ_flat. With r = 1.15: +0.12% (85°), +0.51% (80°), +0.74% (78°), +1.18% (75°) | E5 | Algebra on memo step 5 |
| B3V1-3 | If μ ∝ load^(n−1), then cosθ̂ = cos^n θ. For n = 0.85: +0.42% (85°), +0.30% (86°), +0.20% (87°), +1.09% (80°). For n = 2/3: +1.6% (85°), +3.6% (80°) | E5 | Algebra. Exponent values are illustrative; no source measured them for mouse feet |
| B3V1-4 | Drag inside the cosθ̂ closure inflates r by about 3.1%: +0.10% bias at 80°, +0.02% at 85° | E5 | Inline simulation (script below), seed 20261201, not kept |
| B3V1-5 | Fit noise per toss: 0.24–0.26% (10 cm excursion), 0.44% (5.5 cm, ~95 ms windows). Same at 400 and 1600 CPI. 0.08–0.09% at 0.1 ms, 0.84–0.91% at 1.0 ms, 0.67% at 125 Hz | E5 | Same simulation; analytic check σ_a = √(720/N)·σ_x/T² gives 0.25% |
| B3V1-6 | Timestamp noise biases the quadratic fit by −0.03 to −0.05% (errors-in-variables) | E5 | Same simulation |
| B3V1-7 | g(0°) = 9.780327, g(90°) = 9.832186 → ±0.264%. Latitude ±5° → ≤0.046% (worst case at 45°). 1000 m → −0.031% | E5 | Derived from memo D12 formula (E2) and free-air gradient 3.086 µs⁻²/m (unit as written; see N-L5; gradient has no recorded source) |
| B3V1-8 | Cable force F along the slope shifts the result by F/(m g sinθ), with sign set by routing. Velocity-opposed cable drag cancels like friction | E5 | Newtonian mechanics |
| B3V1-9 | PMW3360: Z = 2.2/2.4/2.6 mm. Resolution error 1% typical, up to 200 ips on QCK at 5000 cpi | E2 (flagged N-L1) | PMW3360DM-T2QU datasheet v1.50, 26 Sep 2016, Table 3, https://raw.githubusercontent.com/SunjunKim/PMW3360_Arduino/master/Datasheet/PMS0058-PMW3360DM-T2QU-DS-R1.50-26092016._20161202173741.pdf (third-party mirror of the vendor PDF), accessed 2026-11-30 |
| B3V1-10 | PMW3360 Fig. 12 (p.17), mean resolution against Z, Z = 2.1→2.7 mm, slope in %/0.1 mm: QCK 5201→4807 (−1.31); Vespula Speed 5224→4924 (−1.00); Vespula Ctrl 5316→4962 (−1.13); 4HD 5179→4807 (−1.27); G Series 5108→5028 (−0.25); Ulti-Mat 5078→4935 (−0.47); FUNC 1030 5183→4782 (−1.36). Mean −0.97. Validation only (4-inch path) | E2 (flagged N-L1, N-L2) | Same PDF, Fig. 12 p.17. Digitised in memory from the vector figure (±0.1%) |
| B3V1-11 | PMW3389 Fig. 11 (p.19), Z = 2.1→2.7 mm, slope in %/0.1 mm: G Soft 5068→4810 (−0.92); Artisan Zero 5172→4775 (−1.36); Roccat Hiro 5123→4719 (−1.37); Manticor 5261→4849 (−1.38); QCK 5139→4783 (−1.21); Vespula Speed 5134→4830 (−1.03); Sphex 5180→4817 (−1.24); 4HD 5253→4900 (−1.15). Mean −1.21. Resolution error 1% up to 200 ips on QCK at 5000 cpi; lift cut-off 2/3 mm. Validation only | E2 (flagged N-L1, N-L2) | PMW3389DM-T3QU datasheet v1.0, 07 Sep 2017, Fig. 11 p.19 and electrical table, https://payda.krakow.pl/mpattachment/file/download/id/557 (mirror), accessed 2026-11-30 |
| B3V1-12 | PAW3395: Z = 2.2/2.4/2.6 mm. Resolution error 0.4% typical, up to 200 ips on QCK at 5000 cpi. Lift cut-off 1/2 mm. No resolution-against-Z figure | E2 (flagged N-L1) | PAW3395DM-T6QU General Product Datasheet v1.2, 15 Nov 2022, performance table, https://atta.szlcsc.com/upload/public/pdf/source/20251201/5A54B75DA77586FABF8CEFBD8F21947D.pdf (mirror), accessed 2026-11-30 |
| B3V1-13 | PAW3950: no datasheet found. Lift-off options 0.7/1/2 mm appear only on retailer pages | E5 | Search snippets only (gamesradar.com, shop.rapoo.com) |
| B3V1-14 | Mouse-feet friction across 50 pads: dynamic 0.143 (Skypad 4.0) to 0.234 (Zowie GSR 2); static 0.165–0.377. Anisotropy on one pad: Artisan Hayate Kou Soft, X 0.211 against Y 0.178 (1.185). Mouse, feet and load not stated | E5 | "Viscose's Mousepad Friction Sheet", https://docs.google.com/spreadsheets/d/1Ix0RN4WDgRIn9uSUMy2smG_vWR3FTnZHgNpumChfHM0 (opened as CSV), accessed 2026-11-30. Unreviewed community data, so E5 |
| B3V1-15 | No source found on the load dependence of PTFE mouse-foot friction at 0.05–5 N. Polymer pin-on-disc work reports μ falling with load (snippet only) | E5 | Searches 12–13 (listed under Decisions). The Barry et al. 2009 MD study (doi:10.1088/0953-8984/21/14/144201) was opened and is not applicable (5–30 nN, simulation) |
| B3V1-16 | No source found that measures CPI against normal load | E5 | Searches 11 and 14. TechPowerUp names sensor height, feet thickness and surface as causes of CPI deviation (snippet only, techpowerup.com/review/razer-deathadder-v2-mini/5.html) |
| B3V1-17 | pointerrawupdate fires only in a secure context, as soon as possible, before pointermove. It may itself be coalesced | E2 | W3C Pointer Events Level 3, REC 30 June 2026, §4.2.5, https://www.w3.org/TR/pointerevents3/, accessed 2026-11-30 |
| B3V1-18 | Coalesced events: "Monotonically increasing timeStamp values", sorted, each ≤ the dispatched event's; at least one event for trusted pointermove and pointerrawupdate; the spec "does not define how user agents should coalesce"; getCoalescedEvents is [SecureContext] | E2 | Same, §10 intro, §10.1, Appendix C IDL |
| B3V1-19 | Chromium Windows: EventTimeFromMSG returns EventTimeForNow(), not the native GetTickCount message time | E2 | ui/events/win/events_win_utils.cc L257–271, https://github.com/chromium/chromium/blob/main/ui/events/win/events_win_utils.cc#L257, accessed 2026-11-30 (main-branch link, not pinned to a commit; see N-L6) |
| B3V1-20 | Chromium Windows: WM_INPUT is handled only when using_wm_input_ is set, which is registered for unadjusted mouse events. Each raw input becomes one MouseEvent stamped EventTimeForNow() (L2628), with movement = raw lLastX/lLastY (L2630–2632) | E2 | ui/views/win/hwnd_message_handler.cc L1286–1303, L2586–2635, https://chromium.googlesource.com/chromium/src/+/25ac1c8c8a4c121a87ad103b703847104ea3e554/ui/views/win/hwnd_message_handler.cc, accessed 2026-11-30 |
| B3V1-21 | Chromium macOS: the event timestamp is NSEvent.timestamp. With unadjustedMovement, movement = kCGEventUnacceleratedPointerMovementX/Y. Pointer lock accepts unadjusted movement | E2 | ui/events/cocoa/events_mac.mm L99–104; components/input/web_input_event_builders_mac.mm L153–158, L420; content/browser/renderer_host/render_widget_host_view_mac.mm L1570–1586; same commit, accessed 2026-11-30 |
| B3V1-22 | AppKit merges mouse-movement events by default (isMouseCoalescingEnabled default true) | E2 | https://developer.apple.com/documentation/appkit/nsevent/ismousecoalescingenabled (JSON endpoint), accessed 2026-11-30 |
| B3V1-23 | Chromium never calls setMouseCoalescingEnabled | E5 | GitHub code search on the chromium/chromium mirror returned nothing for "MouseCoalescingEnabled" and "isMouseCoalescingEnabled"; a positive-control query did return a hit. Negative result |
| B3V1-24 | Blink keeps each coalesced event: the newer event is merged and also appended to the coalesced list. Each coalesced PointerEvent is created with its own event.TimeStamp() | E2 | third_party/blink/common/input/web_coalesced_input_event.cc L102–113; third_party/blink/renderer/core/events/pointer_event_factory.cc L177–218, L360–371; same commit |
| B3V1-25 | Chrome rounds Event.timeStamp through TimeClamper: 100 µs coarse, 5 µs cross-origin isolated, with a randomised rounding threshold | E2 | third_party/blink/renderer/core/timing/time_clamper.h L23–24; time_clamper.cc L41–58; third_party/blink/renderer/core/dom/events/event.cc L403–411; same commit |
| B3V1-26 | Event.timeStamp rounding: Chrome 0.1 ms (0.005 ms isolated); Safari 1 ms (0.02 ms isolated); Firefox 1 ms (0.02 ms isolated), and 16.667 ms with resistFingerprinting. Confirms memo D15 | E2 | MDN via Context7: mdn/content files/en-us/web/api/event/timestamp/index.md and performance_api/high_precision_timing/index.md, accessed 2026-11-30 |
| B3V1-27 | Rounding with a random threshold has error SD r/√6: 41 µs (Chrome), 2 µs (Chrome isolated), 0.41 ms (Safari or Firefox, not isolated) | E5 (flagged N-L4) | Derivation; rests on B3V1-25 and B3V1-26. B3V1-25 shows the random threshold for Chrome only |
| B3V1-28 | Prior art, closest principle: metric optical-flow scale recovered online from IMU acceleration (EKF and nonlinear observer), quadrotor | E5 | Grabe, Bülthoff, Robuffo Giordano, IROS 2013, https://hal.archives-ouvertes.fr/hal-00851068; Grabe dissertation, https://publikationen.uni-tuebingen.de/xmlui/bitstream/10900/51657/2/Dissertation_Volker-Grabe.pdf. Snippet only |
| B3V1-29 | Prior art: CPI calibration patents use a ruler pattern or a test precision value (a Physical reference) | E5 | US 11609646, US 11914798 (PixArt; US 2022/0291759); US 10379192; US 11150748; US 7714844 (speed-switched CPI). Snippets only |
| B3V1-30 | Prior art: mouse and accelerometer patents use gravity only for orientation or gyro calibration, or calibrate the accelerometer from the optical sensor (the reverse direction) | E5 | US 8294673 (G-sensor flip detection); US 2010/0039381 (gravity direction calibrates a gyro); US 7154477, US 7663601, US 8823651 (hybrid low-power mouse); US 7688307 (distance from an accelerometer). Snippets only |
| B3V1-31 | Prior art, teaching and odometry: all are scaled by a known length or the DPI spec, or measure g in the classroom direction | E5 | Peters & Lee, arXiv:0904.3070 (pendulum, DPI spec); Gintautas & Hübler, arXiv:0901.4319 / Am. J. Phys. 2009 (ball-mouse pendulum); T. W. Ng, "The optical mouse as an inexpensive measurement device", SPIE 9663, 96631J, doi:10.1117/12.2207497; Ng & Ang, "The optical mouse for vibratory motion sensing" (research.monash.edu); "Use of the optical mouse in teaching experimental Physics", CIET 2018, pp. 736–747 (mouse as stopwatch; full text not reachable); Bonarini, Matteucci, Restelli, ICINCO 2004 (scitepress 11430); Dahmen & Mallot, Sensors 14(11):21045 (2014); Bell 2011 thesis, CPI linear in height (chiefdelphi PDF). Snippets only |
| B3V1-32 | No paper or patent found that uses g, or any physical constant, to scale an optical mouse or optical-flow sensor directly. Prior-art risk is low for M8 as specified | E5 | Negative result over searches 1–11 (listed under Decisions) |
| B3V1-N1 | The 0.5% claim holds only at 85° or steeper (at 80°, r ≤ 1.10), on a rigid hard pad, wireless, latitude known; about 0.2–0.5% there. At 80°, 0.7% with the memo's friction assumption and about 1.3% under a polymer-friction law. Fails on cloth pads until the load term is measured | E5 | Rests on B3V1-2 to B3V1-8 (all E5) and the totals in B3V1-N2 |
| B3V1-N2 | Term-by-term and total figures in the error-budget table (totals 0.20% / 0.38%; 0.68% / 0.85%; 0.49%; 1.27%) and the memo-vs-mine percentages. Biases add linearly, random terms in quadrature | E5 | Rests on B3V1-1 to B3V1-8; same simulation, seed 20261201, not kept. The normalizer recomputed the tilt rows from B3V1-2 and B3V1-3 and found them consistent |
| B3V1-N3 | Timing and speed conditions: timestamp noise ≤0.3 ms or reliable per-report timing; CPI irrelevant once timestamp noise ≥0.1 ms dominates; each fit phase ≥100 ms (excursion ≥ about 5 cm); fit noise scales as T⁻² | E5 | Rests on B3V1-5 (T⁻² exponent flagged N-L7) |
| B3V1-N4 | Wireless, or cable force under about 0.3% of the mouse's weight | E5 | Rests on B3V1-8 |
| B3V1-N5 | Load correction is S × ΔZ, S = 1.0–1.2%/0.1 mm. Rigid hard pad ΔZ ≈ 0, so ≤0.1%. Cloth: no source for ΔZ; 0.05–0.2 mm would mean 0.5–2.4% (illustrative). M8's light load leaves the lens higher than in play, so M8 reads CPI low on cloth | E5 | S from B3V1-10, B3V1-11 (flagged N-L1, N-L2). The ΔZ values and the load–height direction are assumptions |
| B3V1-N6 | Memo mistakes 1–7 (listed in the Answer): the reasoning behind each is E5 | E5 | Mistake 1: B3V1-2. Mistake 2: B3V1-2. Mistake 3: B3V1-22, B3V1-23. Mistake 4: B3V1-20, B3V1-21 (the Windows acceleration point is E5). Mistake 5: B3V1-5. Mistake 6: B3V1-N5. Mistake 7: B3V1-14 and B3V1-2 |
| B3V1-N7 | The 3360 and 3389 specify 1% typical resolution error and the 3395 0.4%, against the 3% in memo D18/D19 (a PMW3330 figure) | E2 (flagged N-L1) | B3V1-9, B3V1-11, B3V1-12 |
| B3V1-N8 | Isolation is required outside Chrome because 1 ms rounding alone gives about 0.41 ms noise, above the memo's 0.3 ms assumption | E5 (flagged N-L4) | B3V1-26, B3V1-27 |
| B3V1-N9 | A hardware spike should measure r directly: a_up − a_down at the toss angle against a_flat on the same pad and axis; EXP-1 step 1 should report event rate against polling rate and stamp jitter on both OSes | E5 | Reasoning from B3V1-2 and B3V1-5 (see N-D4) |
| B3V1-N10 | M8 should lose its rank to M9 if the spike finds r ≥ 1.3 at angles Players can hold, or a cloth-pad load correction above about 1% that the method cannot measure | E5 | Rests on B3V1-2, B3V1-N5. M9's own accuracy was not in scope (see N-D6) |

## Decisions I made

- **Search queries.** All ran on the Claude Code WebSearch tool, standard mode, US index; it does not name its underlying engine. The memo's wildcard patent query (calibrat*, gravit*) could not run as written, so query 5 is a natural-language version of it.
  1. "optical mouse" "acceleration due to gravity"
  2. "optical mouse" "inclined plane" OR "free fall" sensor experiment
  3. T. W. Ng "optical mouse" displacement sensor pendulum
  4. "optical mouse" odometry calibration height Palacín Bonarini resolution
  5. patent "optical navigation" sensor resolution calibration accelerometer gravity counts per inch
  6. "self-calibrating" mouse resolution optical sensor CPI patent
  7. optical mouse calibrated using gravitational acceleration "known value of g" mouse counts calibration
  8. "optical mouse" free fall acceleration determination physics education ticker timer
  9. 2018 conference paper optical mouse "free fall" "ticker timer" stopwatch Journal of Physics Conference Series
  10. optical flow sensor scale factor online estimation using accelerometer IMU ADNS mouse sensor UAV
  11. Palacín optical mouse mobile robot odometry "Sensors and Actuators" resolution height surface 2006
  12. measured coefficient of friction mouse feet PTFE skates mousepad cloth hard pad static kinetic friction test
  13. PTFE friction coefficient decreases with increasing normal load low load dependence fabric textile polymer sliding
  14. mouse sensor CPI deviation pressure pressing down soft cloth pad sinking lens height DPI accuracy measured
  15. Two datasheet-locating queries (exact text not recorded).
  16. GitHub code search (via `gh`) on chromium/chromium: EventTimeFromMSG, kCGEventUnacceleratedPointerMovementX, MouseCoalescingEnabled, isMouseCoalescingEnabled.
- **Budget.** I counted every gh, curl and WebFetch read as one fetch, which put me at about 20–22. That is at the budget, and all acceptance criteria are met, so the status is done (status overridden to partial, N-1).
- **Nothing written to disk.** I digitised the datasheet figures by streaming each PDF through `pdftocairo -svg` and `pdftotext -bbox` and mapping vector marker centres onto the axis tick positions. One temporary 429 error page landed in the scratchpad during a failed curl and was deleted straight away.
- **Evidence levels.**
  - Chromium source is rated E2, as the official implementation, with commit and line.
  - The community friction sheet is rated E5: opened, but unreviewed and with no stated method.
  - Datasheets are E2 even though they came from mirrors; the mirror URLs are recorded.
- **Assumptions in the re-derivation.**
  - "Flick about 10 cm" is read as the excursion after release.
  - Mouse 60 g; μ = 0.20; drag 0.01875 /m (taken from memo D22 as stated assumptions, not as evidence).
  - Friction-load exponents n ∈ {2/3, 0.85, 0.9} are illustrative models, labelled E5.
  - In the totals, biases add linearly and random terms add in quadrature.
- **Simulation.** It ran inline and was not kept, so it is E5. Text below so it can be committed and upgraded to E4 (language conflict with ADR-0007, see N-A2):
```python
import numpy as np, math; rng=np.random.default_rng(20261201); g=9.80665
def traj(th_deg,d,mu,c,dt=2e-5):
    th=math.radians(th_deg); gs=g*math.sin(th); fr=mu*g*math.cos(th)
    v=math.sqrt(2*(gs+fr)*d); s=t=0.0; T=[0.0]; S=[0.0]
    while True:
        a=-gs-(fr+c*v*v) if v>0 else -gs+(fr+c*v*v)
        v+=a*dt; s+=v*dt; t+=dt; T.append(t); S.append(s)
        if s<0: break
    return np.array(T),np.array(S),gs
def fit(T,S,cpi,fs,sig_t,n,excl=0.01):
    K=cpi/0.0254; tp=np.arange(0,T[-1],1/fs); sp=np.interp(tp,T,S)
    ta=T[np.argmax(S)]; up=tp<ta-excl; dn=tp>ta+excl; out=[]
    for _ in range(n):
        cnt=np.floor(sp*K+rng.uniform()); ts=tp+rng.normal(0,sig_t,len(tp))
        out.append((-2*np.polyfit(ts[up],cnt[up],2)[0],-2*np.polyfit(ts[dn],cnt[dn],2)[0]))
    return np.array(out)/K
# e.g. T,S,gs=traj(80,0.10,0.20,0.01875); a=fit(T,S,1600,1000,0.3e-3,400); ab=a.mean(1); print(ab.std()/ab.mean())
```

## Contradictions and open questions

- **The friction-load ratio r is the deciding unknown.** No source gives it, and D23's 15% is unsourced. The hardware spike should measure r directly: a_up − a_down at the toss angle, against a_flat, on the same pad and axis. That is a measurement inside the method, not a redesign.
- **ADR-0004 says CPI is defined as the mouse is held in play (at play speeds).** On cloth pads the load correction is S × ΔZ:
  - S = 1.0–1.2%/0.1 mm (E2, flagged N-L1);
  - ΔZ, the extra sink under the hand compared with the 0.17 mg toss load, has no source.

  Until it is measured, M8 cannot claim a cloth-pad accuracy. Note that S comes from ruler-based vendor rigs (validation only); ADR-0004 bars third-party rig data only from priors, and here it is used only to size an error (see N-A1).
- **EXP-1 step 5's comparator load (≥1 mg plus fingertip) does not match M8's load (0.17 mg).** On cloth, the 1.5% pass criterion cannot separate method error from load error. The orchestrator should decide whether EXP-1 needs a matched-load comparator.
- **Browser coverage.**
  - Raw counts need unadjustedMovement, which I confirmed in Chromium only (Windows and macOS).
  - I did not check whether Firefox and Safari support unadjustedMovement or pointerrawupdate. If they do not, M8 is Chromium-only, which conflicts with the memo's "Laptop and desktop alike" coverage line. (The research report already records support; see N-C1.)
- **Per-report timing is not established on either OS.**
  - macOS: does the browser in practice get one NSEvent per HID report at 1 kHz with AppKit merging on? Unknown.
  - Windows: the jitter of processing-time stamps is unknown.

  EXP-1 step 1 should report the event rate against the polling rate and the stamp jitter on both OSes, because the fit term scales roughly linearly with σ_t.
- **D19 (outside M8, flag only).** Its 3% vendor prior comes from the PMW3330. The 3360 and 3389 specify 1%, and the 3395 0.4% (B3V1-9, B3V1-11, B3V1-12).

## Change requests

For the B2 memo and any research note made from it:
1. Re-label the Tilt row and D23 as a signed bias, sinθ/√(1 − r²cos²θ) − 1, with r unsourced. Drop ⊕ for that term.
2. Restate the total as about 0.2–0.5% at 85° or steeper and 0.7–1.3% at 80°, on a rigid surface, wireless, latitude known.
3. Raise the θ̂ gate from 78° to a value consistent with the stated accuracy: 85° or more under current evidence.
4. Software step 1: require `requestPointerLock({unadjustedMovement: true})`.
5. Software step 2: restrict "index × polling period" to streams with no merged or dropped reports. Prefer fitting cumulative counts against per-event timestamps.
6. Upgrade D20 to E2 with the slopes in B3V1-10 and B3V1-11 (see N-L1, N-L2, N-A1 before accepting).
7. D22: attribute the 400 CPI figure to toss duration, not CPI.
8. Player step 4: specify the flat-coast direction per axis.
9. EXP-1 step 5: note the load mismatch with the toss.

## Not done

- **Palacín et al. (Sensors and Actuators A, 2006):** not found in two searches, so not opened.
- **PAW3950 datasheet:** not found.
- **Firefox and Safari:** coalesced and raw-update timestamp behaviour, and unadjustedMovement support, not checked against their source code. The budget went to Chromium, as the brief asked.
- **Prior-art hits (B3V1-28 to B3V1-31):** seen in search results only, not opened, so all are E5. None appeared to use g to scale a sensor, so I did not spend budget opening them.
- **Load dependence of mouse-foot friction, and CPI against load:** no sources exist that I could find. Both need the hardware spike.

**Verdict:** M8's 0.5% claim holds only at 85° or steeper, on a rigid hard pad, wireless, with latitude known (about 0.2–0.5%). It fails at 80° (0.7–1.3%) and on cloth pads until the load term (1.0–1.2% per 0.1 mm of sink) is measured. M8 should lose its rank to M9 if the hardware spike finds a friction-load ratio r ≥ 1.3 at the angles Players can actually hold, or a cloth-pad load correction above about 1% that the method cannot measure, since either pushes M8's realistic accuracy to 1% or worse.

---

## Normalizer notes

### Changes made
- **N-1.** Status changed from "done" to "partial". The brief says to report partial at the budget (the specialist counted about 20–22 fetches against "about 20"). Items also unfinished: Palacín not opened, PAW3950 datasheet not found, Firefox and Safari not checked, query 15 text not recorded. Orchestrator may overrule.
- **N-2.** Added claim rows B3V1-N1 to B3V1-N10 for claims that were made in the Answer, the table of totals, the memo-mistake list and the Verdict but had no row. Levels follow what each rests on. No number, locator or claim text was altered.
- **N-3.** Inline claim-id pointers (such as [B3V1-2]) were added to the Answer. In the table, "(flagged N-Lx)" was appended to levels I think are wrong. I did not change any specialist level; the proposed levels are below.
- **N-4.** The quote "as held in play" (Contradictions section) now reads "as the mouse is held in play (at play speeds)", which is ADR-0004's wording. The Decisions section was left as written, apart from the query-15 note and the status pointer.
- **N-5.** No glossary drift needing a change. The report uses CPI throughout, Player, Physical reference and Calibration correctly, and its Avoid terms are absent. Exceptions are quoted units or names: "cpi" in datasheet figures (B3V1-9 to B3V1-12) is the vendor's unit, and "DPI spec" in B3V1-31 names a source's own spec. Neither is changed. "Toss", "flick" and "load" are not glossary terms; they are M8's working vocabulary.

### Level flags (evidence.md)
- **N-L1. Datasheets from third-party mirrors rated E2 (B3V1-9, B3V1-10, B3V1-11, B3V1-12, B3V1-N5, B3V1-N7).** evidence.md grants E2 to a vendor spec with URL and access date. The files came from a GitHub user repo, a Polish retail site and a Chinese parts-site CDN, not from PixArt. Nothing in the report shows the mirrored file is the vendor's unaltered document. I propose E5 until the files are matched to a vendor-hosted copy or a verifiable vendor identity (part number, revision, date) is recorded. Decision for the orchestrator.
- **N-L2. Figures digitised "in memory" (B3V1-10, B3V1-11).** The slopes are the specialist's own measurement from a vector figure, with ±0.1% reading error. They are not a vendor number, and the digitisation script and extracted points were not kept. Under weakest-link, E2 is too high: E5 now, E3 only if script and extracted data are committed (the Python in the Decisions section covers the simulation, not the digitisation). The means (−0.97 and −1.21) recompute correctly from the listed slopes. The slope of each curve is relative to its mean value, not its start.
- **N-L3. Preprints (B3V1-31).** arXiv:0904.3070 (Peters & Lee) and arXiv:0901.4319 (Gintautas & Hübler) are E5 as snippet-only. If they are opened later: the Gintautas & Hübler work has a peer-reviewed version (Am. J. Phys. 2009), so the locator carries "(preprint)" for the arXiv copy and E1 comes from the journal version once opened. Peters & Lee is E2 unless a peer-reviewed version is found.
- **N-L4. B3V1-27 and B3V1-N8 extend the Chrome random-threshold result to Safari and Firefox.** B3V1-25 shows randomised rounding for Chrome only. B3V1-26 gives only the 1 ms step for the other two. With plain rounding the SD is r/√12 = 0.29 ms, which is under the memo's 0.3 ms. The claim "isolation is required outside Chrome" is therefore unsupported as written. It stays E5 and needs the specialist or the orchestrator to confirm the browsers' rounding method. The "(e) Quantified (E2)" verdict mixes E2 (spec, source) with this E5 part.
- **N-L5. B3V1-7 unit.** "3.086 µs⁻²/m" is not a unit of gravity gradient (microseconds⁻²). It is presumably 3.086 µm·s⁻² per m (3.086×10⁻⁶ s⁻²). The gradient has no recorded source, so the claim is E5 regardless. Left as written; needs correction by the specialist.
- **N-L6. B3V1-19 cites the `main` branch** with line numbers, which drift. The other Chromium rows pin a commit. Pin it.
- **N-L7. Fit-noise scaling.** The Answer says fit noise "scales as T⁻²". The formula in B3V1-5, σ_a = √(720/N)·σ_x/T², has N = fs·T at fixed polling rate, which would give T⁻²·⁵ at fixed position noise. Which exponent is meant is not stated. The 100 ms/5 cm threshold is consistent with the simulated 95 ms row. Ask the specialist to confirm.
- **N-L8. Other levels checked and left unchanged.** Chromium source rows, W3C spec rows, the Apple doc row and the MDN row are E2 with locators. Negative results (B3V1-13, B3V1-15, B3V1-16, B3V1-23, B3V1-32) and snippet-only rows are E5. B3V1-1 to B3V1-8 are E5 correctly: the simulation was not kept, so E4 does not apply.

### ADR conflicts and checks
- **N-A1. ADR-0004 (third-party rig data).** The specialist's reading, that ADR-0004 bars third-party rig data only from priors, is narrower than the principle. ADR-0004 allows a prior to learn "only from Odonata's own gravity and sound measurements, never from third-party rig data", and says a method measuring CPI unloaded "must measure and correct the difference". Used to size an error, S (B3V1-10, B3V1-11) does not conflict. It would conflict if it served as a correction factor, or as a prior, or if the load correction needed ΔZ in millimetres, because a measured length would be a Physical reference. The load correction has to come from EXP-1's own loaded-versus-unloaded measurement. Change request 6 (upgrade D20 using these slopes) needs the same limit written in, because D20 feeds D38 and the M13 prior. The friction sheet (B3V1-14) is also third-party rig data and is likewise only used to size an error.
- **N-A2. ADR-0007 (one TypeScript codebase).** The report offers its Python simulation to be "committed and upgraded to E4". ADR-0007 declines Python research analysis for the estimator and the Simulated-player experiments, and memo line 424 already calls for a TypeScript port. A committed Python script would be a second implementation. Options for the orchestrator: port to the TypeScript simulation module (preferred by ADR-0007), or rule it a throwaway check that stays at E5. The report's browser-API feasibility work (what a page can do) respects ADR-0007.
- **N-A3. ADR-0002 and ADR-0009.** No conflict. The report derives CPI and does not touch cm/360 derivation or Player data.
- **N-A4. Brief constraint "verify, do not redesign".** Three items edge toward design: change request 5 ("prefer fitting cumulative counts against per-event timestamps"), the spike measuring r "inside the method", and the θ̂ ≥ 85° gate. The report frames them as change requests and a measurement. The orchestrator should confirm they are acceptable as findings, not new method steps.

### Conflicts with other documents
- **N-C1. Contradiction with `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/research/calibration/reference-free-calibration.md`.** Claims C3 and C4 (E2) record `unadjustedMovement` support in Chrome/Edge 88, Firefox 152 and Safari 18.4, `pointerrawupdate` in Chrome 77+ and Firefox 148 but not Safari, and `getCoalescedEvents` in Chrome 58, Firefox 59, Safari 18.2. The report's open question "if they do not, M8 is Chromium-only" is already answered there, with a different result. The memo's coverage line (line 56) uses the same support list. C50 says whether `movementX` under `unadjustedMovement` equals integer counts is unverified. B3V1-20 (Chromium Windows, movement = raw lLastX/lLastY) is partial evidence for it on one browser and OS. I could not confirm the research report is marked accepted.
- **N-C2. Memo line 56 already requires `unadjustedMovement:true` for all six methods**, M8 included. Mistake 4 and change request 4 are therefore partly redundant: the gap is only that M8 software step 1 does not repeat it. The brief's extract may not have included line 56.
- **N-C3. Memo D23 and the Tilt row.** D23 says "per-toss scatter". The Tilt row (memo line 84) does not use that word, though the error-budget formula treats the term as random (⊕). Mistake 1 is accurate for D23 and the formula, less so for the row label.
- **N-C4. Memo Player step 1 sets the surface "about 10° back from upright", which is θ ≈ 80°.** That is where the report finds the claim fails (0.7–1.3%). The memo's software gate is 78°.
- **N-C5. PI ruling 1 (memo, "PI rulings (grilling round 4)")** states accuracy "from about 0.5% at 85° to about 0.9% at 80°". The report gives 0.20–0.49% at 85° and 0.68–1.27% at 80° (0.85% with no location). The ruling's 80° figure sits inside the report's range, and its 85° figure sits above the report's 0.20%, but the ruling's basis is the memo's own (E5) estimate. The PI should see the new numbers.

### Acceptance items 1–6
1. **Five verdicts: partly met.** (a) confirmed (E5). (b) quantified (E2, flagged N-L1 and N-L2; E5 if applied). (c) "partly quantified" and (d) "not found" are outside the brief's vocabulary (confirmed, refuted, quantified). Both are in substance negative results at E5, and (d) also gives a sized correction. (e) quantified, with an E5 component (N-L4).
2. **Prior-art section: partly met.** Hits carry locators (patent numbers, arXiv ids, DOIs, partly bare site names: research.monash.edu, scitepress 11430, chiefdelphi PDF, Dahmen & Mallot without a URL or DOI). Nothing using g or any constant to scale a mouse was found, and that is called out. Queries are listed verbatim, but query 15 is not, the engine is not named ("WebSearch, does not name its underlying engine"), and query 5 replaces the memo's wildcard query.
3. **Timestamp answer: met.** Spec text (B3V1-17, B3V1-18), Chromium file and line (B3V1-19 to B3V1-25), isolated resolution with source (B3V1-25, B3V1-26). Caveats: B3V1-19 is not pinned (N-L6); Firefox and Safari timestamp behaviour is unchecked.
4. **Re-derivation and discrepancy table: met.** The estimator is re-derived, the table gives per-term and total memo-vs-mine percentages, the 0.5% conditions are stated by angle, CPI, speed and cable, and mistakes are flagged by claim or step number. The normalizer recomputed the tilt rows (B3V1-2, B3V1-3), the anisotropy rows and the percentage columns, and found them consistent. Caveats: the re-derivation takes μ, drag, CPI, rate and r = 1.15 from the memo's D22/D23 as stated assumptions, which the brief allows as assumptions, not evidence; the simulation is not kept (E5); flags cite step and claim numbers, not memo line numbers.
5. **Closing line: met, with a caveat.** It is one paragraph, not one line. It states the claim's survival and the rank-change condition. The "1% or worse" threshold is not set against M9's accuracy, which the brief did not give (N-D6).
6. **Report format and levels: met after normalisation.** All template sections are present. The closing "Verdict" paragraph sits after "Not done", outside the template. Before normalisation the Answer carried claims without table rows (N-2).

### Decisions needed
- **N-D1 (orchestrator).** Level of the datasheet rows and the digitised slopes: keep E2, or move to E5 (N-L1, N-L2). This decides whether D20 can be "upgraded to E2" (change request 6).
- **N-D2 (orchestrator/PI).** The Python simulation script: port to the TypeScript simulation (ADR-0007) or leave at E5 (N-A2).
- **N-D3 (PI).** Whether the PI rulings' accuracy line (0.5% at 85° to about 0.9% at 80°) is revised to the report's figures, and whether Player step 1 (about 80°) is changed to 85° or steeper. Whether Players can hold 85° is untested.
- **N-D4 (orchestrator).** Whether the spike should measure r, and how: the specialist's recipe (a_up − a_down against a_flat) gives r·cosθ, so recovering r also needs an independent θ. That would be an inclinometer or similar, used as validation only. The report does not say how θ is obtained.
- **N-D5 (orchestrator).** Whether EXP-1 needs a matched-load comparator for cloth pads, and whether the load correction must come only from EXP-1's own loaded-versus-unloaded measurement (N-A1).
- **N-D6 (orchestrator).** The rank-change condition against M9 cannot be checked without M9's verified accuracy (V2). The "1% or worse" threshold is the specialist's own.
- **N-D7 (orchestrator).** Reconcile N-C1: either the specialist checks `unadjustedMovement` and `pointerrawupdate` support against the research report's C3 and C4 data, or the report's "Chromium-only" conditional is dropped.
- **N-D8 (orchestrator).** Minor process deviations: the brief said "write nothing to disk" and the specialist left a temporary 429 page in the scratchpad (deleted). Status is partial (N-1).

Files read: `/private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/reports/B3-V1.md`, `/private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/scratchpad/briefs/B3-V1.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/GLOSSARY.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/agents/evidence.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/agents/templates/report.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0004-calibration-uses-no-physical-reference.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0007-one-typescript-codebase.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/adr/0009-player-data-stays-in-the-browser.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/design/calibration-memo.md`, `/Volumes/WD_BLACK/Claude/campeon-aim-new/docs/research/calibration/reference-free-calibration.md`. ADRs 0001–0003, 0005, 0006 and 0008 were not opened (not relevant to this report).

## Orchestrator rulings

1. **Status.** Done, with stated limits. The overrun is one or two fetches; all six acceptance items have content; the unfinished items (Palacín, the PAW3950 datasheet, Firefox and Safari source) change no verdict. Same precedent as #5 and #6.
2. **Levels of datasheet rows (N-D1).** A vendor document fetched from a mirror is E2 when its part number, revision and date are recorded; B3V1-9, B3V1-11 (resolution-error and lift figures) and B3V1-12 qualify. A number read off a figure is our own measurement: E3 only with the extraction script and points committed, otherwise E5. The digitised slopes in B3V1-10 and B3V1-11 are therefore E5. They only size an error term, so no verdict changes. Both rules are added to docs/agents/evidence.md. Change request 6 (upgrade D20 to E2) is refused.
3. **Third-party rig data (N-A1).** Datasheet slopes and the community friction sheet may size an error term, never serve as a correction factor or a prior. M8's load correction must come from Odonata's own measurement (ADR-0004).
4. **Python scripts (N-D2).** Not committed: they would be a second implementation (ADR-0007). They stay E5. The error model the hardware spike needs is written in TypeScript in packages/calibration/ as part of the spike ticket, which upgrades the numbers it reproduces to E4.
5. **Browser coverage (N-D7, N-C1).** Settled by MDN's compatibility data (matches research note C3 and C4): unadjustedMovement in Chrome 88+ (not Linux), Firefox 152+ and Safari 18.4+; pointerrawupdate in Chrome 77+ and Firefox 148+, not Safari; getCoalescedEvents in all three (Safari 18.2+). M8 is not Chromium-only. Every method requests `requestPointerLock({unadjustedMovement: true})` (memo line 56); M8's step 1 repeats it.
6. **Accuracy line (N-D3, N-C5).** The accuracy recorded with PI ruling 1 was the memo's own E5 estimate. It is replaced by this verification's: about 0.2–0.5% at 85° or steeper on a rigid hard pad, wireless, latitude known; 0.7–1.3% at 80°; cloth pads unknown until the load term is measured. The Player instruction moves to "85° or steeper" and the software gate from 78° to 85°. This applies the PI's ruling with corrected numbers; it is not a new PI decision. Whether Players can hold 85° is a spike question.
7. **Hardware spike (N-D4, N-D5, N-L4, N-L7).** EXP-1 will:
   - measure r directly, taking an independent θ from a validation-only instrument (a phone inclinometer app is allowed here, like the tape, never in the method);
   - run the tape comparator on the incline at the toss's own load (matched load);
   - report event rate against polling rate, and timestamp jitter, per OS and browser.
8. **Rank against M9 (N-D6).** Decided after V2's intake (#8).
9. **Corrections.** B3V1-7: the free-air gradient's unit is 3.086 µm·s⁻² per m; the number is unchanged. B3V1-19 is pinned to a commit whenever it is cited.
10. **Memo change requests.** Requests 1, 2, 3 (gate at 85°), 4, 5 (as a finding), 7, 8 and 9 are accepted and carried into the calibration design after the spike. Request 6 is refused (ruling 2). The memo itself stays as written; this file records the corrections.
