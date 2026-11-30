<!-- Accepted research note for ticket #2. Specialist: Motor-control scientist (opus). Normalized by the Normalizer (sonnet). Accepted by the Orchestrator 2026-11-30; rulings on the normalizer's open items are in the 'Orchestrator rulings' section at the end. -->

# Report: Aim sensitivity in the literature: what is known, and how individuals are fitted today (#2)

Status: done

Budget used: about 28 fetches and 14 searches. Five sources could not be fully opened (paywall, 403 or file over 10 MB). Each is listed in "Not done", and claims resting on them are downgraded.

Unit convention (normalizer addition): all sensitivity figures are in the source's own physical units (°/mm, cm/360, eDPI, CD gain). None is a Counts per 360 value. Converting to Counts per 360 needs Calibration, so no conversion is made here. See Normalizer notes B2.

Term convention (normalizer addition): "MT-flat band" means the range of sensitivities over which movement time (MT) shows no significant difference between adjacent levels. It is an observed plateau on one named metric. It is not Ideal sensitivity, which is the Fitness peak (ADR-0001). "Target" is used only for the stimuli in the cited studies (static or pointing targets), not for Prey.

## Answer

**1. Control-display (CD) gain.** [#1–#10; E1 unless noted] In the strongest pointer study (Casiez et al. 2008), movement time (MT) against constant gain is not U-shaped. It is roughly L-shaped:
- **Low gain** costs time. The causes are a limb-speed ceiling of about 1.5 m/s and clutching (lifting the mouse to reposition it). Clutching added up to 124% to MT on a wall-sized display. [#4, E1]
- **High gain** costs little until a precision limit is reached. That limit is about 0.2 mm of hand resolution, or the device's quantization (one sensor count moving the view more than one pixel). Overshooting rises with gain, mostly on hard targets. [#1, #5, #6, E1]
- The paper turns this into a usable band: `CDmin = Dmax/ORmax`, where ORmax ≤ 30 cm is the usable mouse range, and `CDmax = min(mouse DPI / screen DPI, Wmin / 0.2 mm)`. [#6, E1]
- The earlier U-shape reported by Jellinek and Card (1990) was confounded by quantization and clutching. [#8, E2]

**2. FPS-specific evidence.** [#11–#21, E1, all from the arXiv v1 preprint] There is essentially one controlled study: NVIDIA's (Boudaoud, Spjut and Kim).
- **Design:** 13 analysed experienced players. Six fixed sensitivities from 0.225 to 7.2 °/mm, plus each player's preferred setting. Static targets of 0.57–9.15° at 7–25° from centre, 4,000 trials per player. [#12]
- **Result:** MT was flat, with no significant difference between adjacent levels, across 0.45–1.8 °/mm (20–80 cm/360). The spread of MT was also lowest there. [#13, #15]
- **Caution:** throughput still differed significantly between every adjacent pair. "Flat" is true for MT, not for every metric. [#13]
- **Mechanism:** at low sensitivity the first submovement is slower. At high sensitivity the number of corrective submovements rises steadily. [#16]
- **Task dependence:** the best-performing sensitivity (on MT) moves higher for easy (low-ID) targets and lower for hard ones. [#17]
- **Player preferences:** most players' preferred sensitivity already sat inside the MT-flat band, and it was not better than the best fixed level. [#18]
- **Limitations:** static targets only, rotations of 25° or less, no mouse lifting (at most 112 mm of travel), no scoped sensitivity, small N. [#20]

**3. Movement models that could serve as measuring instruments.**
- **Fitts' law with angular distance and width** holds for FPS rotation: MT = 0.19·ID + 0.46, R² = 0.93. [#23, E1] Sensitivity scales distance and width equally in mouse space, so it leaves ID unchanged. [#21, E1] Each gain can be treated as a separate device with its own intercept and slope. [#10, E1] So sensitivity shows up only in the fitted intercept, slope and throughput.
- **The optimized-submovement model** (Meyer 1988) splits each aim into a primary submovement plus optional corrections. It predicts the primary endpoint's error and spread, and how often a correction is needed. [#26, E2]
- **Signal-dependent noise** (Harris and Wolpert 1998) says motor noise grows with the size of the command. [#25, E1]
- **My inference (E5):** if all hand noise grew with movement size, angular error would not depend on sensitivity at all. Sensitivity would then matter only through (a) a fixed hand-noise floor (in mm) that sensitivity magnifies, which sets the upper bound, and (b) speed and range ceilings, which set the lower bound. These are per-player parameters that could be measured. [#39, E5]

**4. Current methods for fitting one player.** None of them estimates those per-player parameters. [E5, within #44]
- **PSA ("perfect sensitivity approximation"):** a 7-round choice by feel, starting with 0.5× against 1.5× and narrowing to ±5%. Its own tool says it does not measure aim. [#33, E2]
- **Pro convention:** copy the median pro setting. CS2's median is 800 eDPI, about 52 cm/360 (0.69 °/mm), with an interquartile range of 704–960 eDPI. [#36, E2; conversion #37, E5] This sits inside NVIDIA's MT-flat band, so it is a safe default that says nothing about the individual. [E5, within #37]
- **Aim Lab Sensitivity Finder:** measures short and long flicks and tracking speed, and re-estimates its recommendation every 7 minutes of play ("recalibrates" in the vendor's wording). [#35, E2] The algorithm is unpublished and I found no validation. [E5, negative search result]
- **Closest prior art:**
  - **AutoGain (CHI 2020)** adapts a gain function from the overshoot and undershoot of each submovement. It was built for trackpads. [#29, E1]
  - **NVIDIA patent US11801443B2 (granted 2023)** splits one Player's movements into submovements and fits two curves: distance against speed, and speed against error. It uses them to predict time and error at candidate sensitivities (Candidates) and recommends one. [#30, E2]

**5. Gap statement (E5, see #44).** Every current method either asks for preference (PSA), copies a population (pro median), or nudges sensitivity toward zero average submovement error (AutoGain, Aim Lab, the NVIDIA patent). None reports a confidence band. None separates the player's sensitivity-invariant, size-dependent noise from the fixed hand-noise floor that sensitivity magnifies. None measures the player's own limb-speed and mouse-range ceilings, which is what bounds a player's MT-flat band. None controls for the within-session adaptation that NVIDIA showed dominates the first ~250 trials at a new setting, so short A/B comparisons are biased toward the familiar setting. A behaviour-based method could fit these few parameters from trials at two or more sensitivities and several amplitudes. It would return the player's MT-flat interval and its uncertainty for a stated task mix, not a single number. The claim must be framed as narrower than "first behaviour-based method": the NVIDIA patent and AutoGain already fit gain from individual submovement data.

## Claims

| # | Claim | Level | Source (DOI/URL + locator, or data/script path) |
| - | ----- | ----- | ----------------------------------------------- |
| 1 | Constant-gain MT against CD gain is roughly L-shaped: low gain degrades performance markedly; high gain has little effect apart from a slight slowdown with very small targets. | E1 | Casiez, Vogel, Balakrishnan, Cockburn 2008, HCI 23(3):215–250, DOI 10.1080/07370020802278163; p.217 (abstract), p.218, p.245 §6.1 |
| 2 | Exp. 1 design: N=8; constant-gain levels 1, 2, 4, 6, 8, 12; D = 90/180/360 mm; W = 2/4/8 mm; ID 3.6–7.5; 46,080 trials; 1600 DPI mouse. | E1 | Casiez 2008, p.230–231, Fig. 5; p.246 |
| 3 | Gain 1 was significantly slower than gains up to 8; 11% improvement from gain 1 to 2; no significant differences among the other levels. | E1 | Casiez 2008, p.232, Fig. 6 |
| 4 | The low-gain penalty is explained by a limb-speed ceiling (97th percentile 1,536 mm/s, maximum 2,441 mm/s; +10–14% MT at very low gain) and by clutching (up to +124% MT with 24% clutching on a 4.7 m display). Trials with clutching do not follow Fitts' law. | E1 | Casiez 2008, p.236; p.245 §6.1 |
| 5 | Overshooting increases with gain level, with a Level × difficulty interaction (more on hard targets). | E1 | Casiez 2008, p.235, Fig. 10 |
| 6 | Usable range: CDmin = Dmax/ORmax with ORmax ≤ 30 cm; CDmax = min(mouse DPI / screen DPI, Wmin/Hand_res) with Hand_res ≈ 0.2 mm. Worked example: CDmin = 1.4, CDmax = 4. | E1 | Casiez 2008, Eq. 12–13, p.246, Fig. 18; p.247 |
| 7 | Pilot (N=3) at gains 8–50: MT roughly constant above gain 16. (n=3 pilot) | E1 | Casiez 2008, p.245 |
| 8 | Jellinek and Card's U-shape (best near gain 2) was confounded: quantization above gain 2.7 (200 DPI mouse, 73 DPI display) and clutching at gain 1. | E2 | Casiez 2008's account of Jellinek & Card 1990 (DOI 10.1145/97243.97276, not opened), p.221 |
| 9 | Pointer acceleration was 3.3% faster than constant gain (p = .065) and up to 5.6% faster for small targets, with more overshoot (2.2% vs 1.6%). | E1 | Casiez 2008, p.232, p.235, p.247 |
| 10 | Fitts' law has no gain term; each gain can be treated as a separate device with its own intercept a and slope b. | E1 | Casiez 2008, p.220 |
| 11 | Pro sensitivities (prosettings.com, Sept 2020) span up to 8× within one title and 12× across titles. N: Valorant 115, Fortnite 125, CS:GO 397, Overwatch 54, Apex 22. | E1 | Boudaoud, Spjut, Kim, arXiv 2203.12050v1, p.1–2, Fig. 1 (journal version: IEEE Trans. Games 15(4):493–506, 2023, DOI 10.1109/TG.2023.3293692; DOI seen in search/dblp, journal text not opened) |
| 12 | NVIDIA design: 15 recruited, 13 analysed, ages 11–34, 10–20 h/week. Fixed levels 0.225–7.2 °/mm (160–5 cm/360) plus preferred setting in the first and last sessions. 8 sessions × 500 trials; static targets 0.57–9.15°; 7–25° azimuth; ID 0.83–5.50. 103° field of view; 240 Hz 1080p 25-inch display; G203 at 3200 DPI. First 50% of each session discarded. | E1 | arXiv 2203.12050v1, §3.2–3.5, §4, p.6–9, Tables 2–3 |
| 13 | MT: significant effect of sensitivity; adjacent pairs differ (p < .001) except within the MT-flat band 0.45–1.8 °/mm (20–80 cm/360). Every Player's best mean fell in that band. Throughput: all adjacent pairs differ significantly. | E1 | arXiv 2203.12050v1, p.10, Fig. 6 |
| 14 | Hit rate was mostly above 85%. Only 7.2 °/mm was significantly lower; hit rate was highest at the lowest sensitivities, with no clear peak. | E1 | arXiv 2203.12050v1, p.9, Fig. 5 |
| 15 | The spread (SD) of MT is smallest across 0.45–1.8 °/mm (Levene W = 44.12, p < .0001). | E1 | arXiv 2203.12050v1, p.11, Fig. 7 |
| 16 | Submovement count rises steadily with sensitivity. First-submovement speed is lower at low (and sometimes the highest) sensitivity. Count correlates with MT. Segmentation used Vstart 8°/s, Vend 4°/s, Tmin 80 ms and a 7 Hz low-pass filter. | E1 | arXiv 2203.12050v1, p.12–13, Alg. 1, Figs. 8–9 |
| 17 | The best-performing sensitivity (on MT) shifts higher for low-ID tasks and lower for high-ID tasks. | E1 | arXiv 2203.12050v1, p.15, Fig. 11 |
| 18 | Many players preferred 1.2 °/mm (30 cm/360). All but two preferred settings were inside the MT-flat band. Preferred settings were not better than the best fixed level, and many players did better at a fixed level. | E1 | arXiv 2203.12050v1, p.10, p.13–14 |
| 19 | No significant first-vs-last-session degradation (<15% of mean MT). Strong learning within each session over the first blocks. | E1 | arXiv 2203.12050v1, p.14, Fig. 10 |
| 20 | Stated limitations: static targets; ≤25° rotations; ≤111.8 mm travel, so no clutching; no scoped sensitivity. | E1 | arXiv 2203.12050v1, §5.3, p.15–16 |
| 21 | Sensitivity scales D and W equally in mouse space, so ID is unchanged; sensitivity effects appear in throughput. | E1 | arXiv 2203.12050v1, p.2–3, Fig. 2 |
| 22 | Pointer studies report best CD gains of 2–8 (up to 16). CD gain cannot be converted to °/mm. Competitive FPS players avoid mouse acceleration. | E2 | NVIDIA's literature review in arXiv 2203.12050v1, p.1, p.3, p.5 |
| 23 | FPS rotation targeting follows Fitts' law: MT = 0.19·ID + 0.46, R² = 0.93, 5.3 bit/s (cursor pointing: 5.5 bit/s). N=11, one low sensitivity, 90° field of view, yaw only, angular A and W. | E1 | Looser & Cockburn 2005, People and Computers XIX vol. 2, 33–36; author PDF https://csse.canterbury.ac.nz/andrew.cockburn/papers/fitts-game.pdf p.3, Fig. 3 (DOI not verified) |
| 24 | Distal ray pointing: ID = [log2(α/ω³ + 1)]², MT = 1.091 + 0.028·ID, R² = 0.961 on means (0.864 per subject). Absolute pointing, so it applies poorly to mouse-driven rotation. | E2 | Kopper, Bowman, Silva, VT tech report TR-08-26, http://eprints.cs.vt.edu/archive/00001086/01/DirectPointing.pdf p.27–29, Eq. 7–9 (journal version IJHCS 68(10) 2010, DOI 10.1016/j.ijhcs.2010.05.001, not opened) |
| 25 | Signal-dependent noise: the SD of command noise grows linearly with command size (motoneuron CV 10–25%). Minimum-variance trajectories reproduce Fitts' law. | E1 | Harris & Wolpert 1998, Nature 394:780–784, DOI 10.1038/29528; abstract p.780, text p.781, Fig. 4 |
| 26 | Optimized-submovement model: a primary submovement plus an optional correction. Primary endpoint spread grows with primary speed; speed is chosen to trade time against the risk of needing a correction. | E2 | Secondary accounts: AutoGain arXiv 1611.08154v2 p.3; Roberts, Elliott & Burkitt, J. Motor Behavior accepted MS, researchonline.ljmu.ac.uk/15895 (lines ~252–265). Original Meyer et al. 1988, DOI 10.1037/0033-295X.95.3.340, not opened (403) |
| 27 | Meyer's two-submovement form predicts MT ≈ a + b·√(D/W). | E5 | Recalled, not opened; rests on #26 |
| 28 | Impulse variability (Schmidt et al. 1979): endpoint spread scales with average velocity A/MT. | E2 | Roberts et al. accepted MS (lines ~1310–1314) |
| 29 | AutoGain adapts a gain function per speed bin from submovement overshoot and undershoot relative to an implied aim point p·D (p tracked with a Kalman filter). Trackpad, N=11 (10 analysed), 800 trials per condition. Starting from constant gain, it was no longer significantly different from users' own OS function from block 7 (+26.9 ms, n.s.). Error rate 9.3% in both conditions. | E1 | Lee, Nancel, Kim, Oulasvirta, CHI 2020, DOI 10.1145/3313831.3376244 (as printed on arXiv 1611.08154v2 p.1); p.2–3, p.5–7, Figs. 2, 6 |
| 30 | NVIDIA patent: splits a Player's mouse movements into submovements, fits distance-vs-speed and speed-vs-error, predicts time and error at each Candidate sensitivity (°/mm), recommends a level, then refines it in a loop (FIG. 9). Priority 2020-12-24; granted 2023-10-31; inventors Kim, Boudaoud, Spjut. | E2 | US11801443B2, https://patents.google.com/patent/US11801443B2/en (first ~100k characters read; claim 1 wording not verified), accessed 2026-11-30 |
| 31 | A computational-rationality aim-and-shoot model was fitted to 20 FPS players (10 professionals) by amortized inference; professionals' fitted parameters differ. The abstract does not address sensitivity. | E2 | Yoon, Moon, Boudaoud, Spjut, Frosio, Lee, Kim, IJHCS 2025, DOI 10.1016/j.ijhcs.2025.103503; abstract page research.nvidia.com/publication/2025-04_modeling-visually-guided-aim-and-shoot-behavior-first-person-shoters (full text not opened) |
| 32 | Wrist-vs-arm "W-index" (N=17): professionals about 20% higher; the index rises with mouse sensitivity. | E5 | DOI 10.1145/3613904.3642797 (CHI 2024), search snippet only |
| 33 | PSA mechanics: 7 rounds; first round 0.5× vs 1.5× of the base; offsets shrink to ±5%; next base = mean(base, chosen value); choose "whichever feels better"; the tool "does not measure your aim". No author or origin given. | E2 | https://psamethod-com.pages.dev/ , accessed 2026-11-30 |
| 34 | ProSettings advice: be able to make a 180° turn without lifting the mouse; start from the pro median eDPI and adjust; PSA assumes a standard-size pad; avoid frequent changes. No numbers given. | E2 | https://prosettings.net/blog/how-to-find-the-best-sensitivity (2022-08-21, modified 2025-01-19), accessed 2026-11-30 |
| 35 | Aim Lab Sensitivity Finder (Mouselabs): measures short and long flicks and tracking speed match; re-estimates its recommendation ("recalibrates" in the vendor's wording) every 7 minutes of task play; uses up to the last 100 sessions; algorithm not disclosed. | E2 | https://aimlabs.com/articles/aimlabs/aimlabs-mouselabs-explained-smarter-sensitivity-finder-better-results/ (2025-07-25, updated 2025-08-20), accessed 2026-11-30 |
| 36 | CS2 pros: n=817; median eDPI 800, mean 856, IQR 704–960, range 276–4,500. AWPer median 840 vs rifler 800. Taken from public configs. | E2 | https://csdb.gg/data/pro-sensitivity/ , accessed 2026-11-30 |
| 37 | CS2 eDPI 800 ≈ 52 cm/360 ≈ 0.69 °/mm; IQR ≈ 59–43 cm/360 = 0.61–0.83 °/mm, inside NVIDIA's MT-flat band. | E5 | Arithmetic with yaw 0.022°/count, which matches NVIDIA Table 1 (#11) applied to #36 |
| 38 | Angular version of Casiez's bounds: S_min ≈ θ_max/OR_max, e.g. 180° within 300 mm gives 0.6 °/mm, so the floor depends on the task. S_max from quantization ≈ θ_px·DPI/25.4: about 2.2 °/mm at 800 DPI and 9.0 °/mm at 3200 DPI, with about 0.071°/px from NVIDIA's 0.57° ≈ 8 px. S_max from hand precision ≈ ω_min/0.2 mm ≈ 2.9 °/mm for a 0.57° target. | E5 | Derived from #6, #12 |
| 39 | If hand noise were purely signal-dependent (σ_hand = k·A_hand), angular error σ_ang = S·k·(A/S) = k·A would not depend on sensitivity. So sensitivity can affect precision only through a fixed floor σ0, giving σ_ang² ≈ (k·A)² + (S·σ0)² plus quantization. The ceilings v_max and OR_max set the low-sensitivity cost. k may itself shift with sensitivity through wrist-vs-arm use. | E5 | Rests on #4, #5, #6, #16, #25, #32 |
| 40 | Casiez's "little high-gain penalty" and NVIDIA's high-sensitivity penalty are consistent. At 7.2 °/mm a 0.57° target is ≈0.08 mm of hand travel, below the ≈0.2 mm hand resolution. Casiez's targets stayed at or above that resolution except at gain 12 with 2 mm targets, where accuracy problems were observed. | E5 | #6, #12, #16 |
| 41 | PSA weaknesses: (a) comparisons by feel over short exposures are confounded by within-session adaptation, which favours the familiar value; (b) its ±5% final resolution is far finer than any difference resolvable inside a 4× MT-flat band; (c) the search is anchored to the starting value; (d) no task mix is specified, though the best-performing sensitivity depends on ID. | E5 | #13, #17, #19, #33 |
| 42 | Driving average flick error to zero (Aim Lab, AutoGain logic) may conflict with an optimized-submovement strategy in which the primary submovement tends to land short. | E5 | #26, #29, #35; undershoot tendency per Roberts et al. MS (E2) |
| 43 | KovaaK's has no documented built-in sensitivity finder; its workflow is matching cm/360 to another game. | E5 | Search snippets only (earlyguides.com, Steam discussions) |
| 44 | Gap statement in Answer §5. | E5 | Rests on #6, #13, #16, #17, #19, #25, #29, #30, #33–#36, #39 |

Levels per `docs/agents/evidence.md`. Levels are as the specialist recorded them. Levels the normalizer added to previously untagged statements are marked in the Decisions and Contradictions sections below.

## Decisions I made

- I used the arXiv v1 of the NVIDIA study for all locators, because the IEEE Transactions on Games version is paywalled. The journal abstract adds analyses of mouse DPI and of the distribution of task difficulty, so its numbers may differ. [E5: the journal abstract was seen only in search/dblp, untagged in the original]
- I counted the NVIDIA patent and AutoGain as "current methods" even though the brief did not name them. They are the closest prior art to a behaviour-based method and directly affect the "novel" claim.
- Patents, aim-trainer articles, community calculators and pro-settings databases are rated E2 at best, as the brief requires. A peer-reviewed paper I opened only as its abstract page (Yoon 2025) is E2, not E1. The Meyer 1988 content is E2 through two secondary accounts, because the original returned 403.
- I used °/mm as the common unit, following NVIDIA (cm/360 = 36 / (°/mm)). Pointer CD gains are compared only as ratios, never converted, as NVIDIA argues on p.5 (#22). (See Normalizer notes B2: this unit choice is not the study's core unit.)
- I included Kopper's angular model but flagged it as poorly applicable: it covers absolute ray pointing, not relative mouse rotation.
- I wrote the gap statement as a measurable parameter set: σ0, k, v_max, OR, and adaptation. "Behaviour-based" alone is already claimed by prior art. [E5, from #29, #30]
- I deleted a temporary text extraction made in the scratchpad. Nothing else was written.

## Contradictions and open questions

- **The MT-flat band depends on the metric.** NVIDIA's band (0.45–1.8 °/mm) holds for MT and its spread. Throughput still differs between every adjacent pair (p.10; #13). The case study should name the metric whenever it describes a peak or plateau.
- **L-shape vs penalty at high sensitivity.** Casiez finds little cost at high gain; NVIDIA finds a cost above 1.8 °/mm. Claim #40 reconciles them through the hand-resolution limit, but that is E5 and untested.
- **Novelty risk (needs a decision above this seat).** US11801443B2 (NVIDIA, granted 2023) already claims individual sensitivity recommendation from submovement speed and error data (#30, E2; claim 1 wording not verified). AutoGain (CHI 2020) already adapts gain from individual submovement error (#29, E1). "A novel way to find Ideal sensitivity" needs narrowing, for example to:
  - separating noise components and reporting an MT-flat interval with uncertainty;
  - a protocol that accounts for adaptation;
  - extending to tracking or moving targets.
  An IP or prior-art review of the patent claims should happen before any public "novel" claim. [E5]
- **"Better" risk.** NVIDIA found players' preferred settings already inside the MT-flat band, and no better than the best fixed level (#18, E1). For most players, fitting may gain little in mean MT [E5, inferred from #18]. Value may lie instead in consistency, task-specific tuning, or outliers [E5]. The two players above the band were among the weakest performers [E5: no locator recorded for this].
- **Pointer-gain ranges ("CD gain 2–8") cannot be converted to FPS units** (#22, E2). Only ratio comparisons such as "4×" are defensible.
- **Undershoot bias:** whether a zero-average-error target (Aim Lab, AutoGain) is the right goal is open; see #42.

## Change requests

- **Glossary (orchestrator):**
  - Define sensitivity canonically in °/mm, with cm/360 = 36 / (°/mm) and eDPI as a game-specific quantity (CS2 yaw 0.022°/count). (Conflicts with `GLOSSARY.md` and ADR-0002; see Normalizer notes B2. Left for the orchestrator to decide.)
  - Define "MT-flat band / plateau" as tied to a named metric (MT, MT spread, throughput) and a task mix (ID distribution, static vs tracking). (Original wording: "flat optimum / plateau". See Normalizer notes B1.)
- **Prior art / ADR (orchestrator):** record US11801443B2 and AutoGain as prior art, and decide how the case study's novelty claim is worded.
- **Follow-up ticket (optional):** obtain through library access the full texts of:
  - Meyer et al. 1988;
  - the IEEE ToG 2023 version of the NVIDIA study;
  - the CHI 2024 W-index paper;
  - Yoon et al. 2025;
  - "Secrets of Gosu" (CHI 2021).
  This would upgrade #26, #27, #31 and #32 to E1 and check whether the journal version of the NVIDIA study changes its numbers.

## Not done

- **Meyer et al. 1988:** the original was not opened (core.ac.uk returned 403). Its content is E2 from secondary sources, and the square-root law is E5.
- **IEEE ToG version of the NVIDIA study:** not opened (paywall); arXiv v1 was used throughout.
- **Yoon et al. 2025 and "Secrets of Gosu":** PDFs over 10 MB, not read. Yoon is covered from its abstract page only; Gosu is not covered.
- **W-index paper (CHI 2024):** ACM DL returned 403; covered by search snippet only (E5).
- **Kopper 2010 journal version:** not opened; the 2008 tech report was used.
- **Jellinek and Card 1990 and Schmidt et al. 1979:** not opened; covered through Casiez and Roberts et al. (E2).
- **Tracking and moving-target models** (for example temporal-pointing error models) and the effect of sensitivity on tracking: not covered. NVIDIA's study is static-target only, so this is an evidence gap in the literature as well as in this report.
- **Converter tools** (mouse-sensitivity.com and similar) were not reviewed. They transfer a setting between games rather than find one.
- **KovaaK's:** no official documentation of a sensitivity finder was found (E5).

---

## Normalizer notes

Scope checked: `GLOSSARY.md`, `docs/agents/evidence.md`, `docs/agents/org.md`, ADR-0001 to ADR-0004. The brief was not at the path given, so I read it at `/private/tmp/claude-501/-Volumes-WD-BLACK-Claude-campeon-aim-new/f88d45a4-2000-4337-8b4c-d774b975f7d6/scratchpad/briefs/02-motor.md`. `docs/research/` is empty, so there are no accepted reports to contradict.

### A. Glossary drift (what I changed and what I kept)

Changed:
- "flat optimum", "optimum", "flat region/band/interval" became "MT-flat band/interval" or "peak", with the metric named. Glossary "Ideal sensitivity" is the Fitness peak, and a plateau is not that.
- "best sensitivity/setting" became "best-performing sensitivity (on MT)", because no Fitness exists in the literature.
- "user" became "Player" in the NVIDIA and patent claims (#13, #30).
- "candidate sensitivities" became "Candidates" (#30, Answer §4).
- "recalibrates" (Aim Lab) became "re-estimates its recommendation" with the vendor's word quoted. "Calibration" in the glossary means counts per inch.
- "scores flicks" became "measures" (Aim Lab, from #35). "Score" is a Fitness-adjacent avoided term.

Kept on purpose:
- "target" for the stimuli in cited studies (Fitts targets, static NVIDIA targets). Glossary Prey is a moving thing in the Niche, so these stimuli are not Prey. The glossary has no term for them. A decision is needed on whether the research note keeps "target" for literature stimuli.
- "users" in the AutoGain claim (#29), meaning trackpad study participants. "Participant" is reserved for consented Odonata Players.
- "eDPI" (#34, #36, #37, Answer §4). The glossary says avoid it as a synonym of Counts per 360. Here it is the source's own quantity, retained so the numbers stay checkable.
- "Sensitivity" as a general word, and the proper names "Aim Lab Sensitivity Finder" and "perfect sensitivity approximation (PSA)". The glossary avoids "sens finder" and "perfect sensitivity" as Odonata terms. Here they are the names of other people's methods.
- "task mix" is not a glossary term. It probably maps to Niche conditions (Prey set and motion). Left unchanged.

### B. ADR conflicts

1. **ADR-0001 (Ideal sensitivity is the Fitness peak).**
   - The report's change request and gap statement lean on a "flat optimum/plateau". ADR-0001 rejected the "centre of the near-peak plateau" as the definition. The gap statement's output ("the player's flat interval and its uncertainty") is therefore not Ideal sensitivity under the ADR. It could still serve as an uncertainty report.
   - NVIDIA's MT-flat band across 4× (#13, #15, E1) is direct evidence for ADR-0001's stated consequence: if the measure is flat near its top, the peak is hard to pin down. It is evidence on MT and throughput, not on Fitness, which is not yet defined.
   - AutoGain, Aim Lab and the patent (#29, #30, #35) correspond to the "model-matched gain" signal that ADR-0001 keeps as a possible input to Selection. Claim #42 (E5) bears on that.
2. **ADR-0002 (Counts per 360 is the core unit).**
   - The report's Decision ("°/mm as the common unit") and Change request ("define sensitivity canonically in °/mm", "eDPI as a game-specific quantity") conflict with ADR-0002 and the glossary. These make Counts per 360 core, cm/360 derived through Calibration, and eDPI avoided.
   - All report numbers (°/mm, cm/360, eDPI, CD gain) are physical or game-specific units that depend on DPI or Calibration. None can be restated in Counts per 360 without that conversion. I kept them unchanged.
   - The S_min/S_max bounds in #38 are in °/mm and rest on DPI (800 and 3200). That is a dependency on the least certain measurement ADR-0002 avoids.
3. **ADR-0003 (Recreate the conditions, not the mechanism).**
   - No conflict. The report's instruments (submovement model, signal-dependent noise, Fitts' law) match the ADR's "analysis instruments" role.
   - The literature evidence is static targets only (#20). The Niche uses moving Prey, so there is no E1 evidence for the Niche's own conditions. This matches "Not done".
   - Adaptation appears as a measured effect (#19, #41). The ADR allows that.
4. **ADR-0004 (Calibration uses Self-reference only).** No conflict. The report does not cover Calibration. The report's novelty-risk discussion concerns the estimator and Selection. It does not undermine the ADR's calibration-novelty claim.

### C. Evidence-level observations (levels kept as recorded)

- The NVIDIA claims #11–#21 are E1 but rest on the arXiv v1 preprint. The journal version was not opened, and the report says its numbers may differ. `evidence.md` defines E1 as peer-reviewed and opened. Whether a preprint of a peer-reviewed paper qualifies is a reviewer decision. I did not downgrade it.
- #7 was tagged "E1 (n=3 pilot)". I normalized the tag to E1 and moved "n=3 pilot" into the claim text.
- Statements with no claims-table row, which I tagged E5: the journal-abstract remark (Decisions), "two players above the band were among the weakest performers", "fitting may gain little in mean MT", "value may lie in consistency...", "Aim Lab ... no validation found", and "a safe default" for the pro median.
- The gap statement says adaptation "dominates the first ~250 trials". #12 and #19 support only that the first 50% of 500-trial sessions was discarded and that learning was strong "over the first blocks". "~250" is not itself a recorded finding.
- The gap statement's universal negatives ("None reports...", "None separates...") rest on an unpublished Aim Lab algorithm, a patent read only to ~100k characters with claim 1 unverified, and no coverage of KovaaK's or converters. This is E5 as tagged. A reviewer should treat "None" as "none found".
- #9: p = .065 is reported alongside "3.3% faster". It is not significant at .05.
- Arithmetic in #37, #38 and #40 is internally consistent (checked: 360/0.022 counts, 52 cm/360, 0.69 °/mm, 0.071°/px, 2.2 and 9.0 °/mm, 2.9 °/mm, ≈0.08 mm).

### D. Acceptance criteria (brief `02-motor.md`)

1. **CD gain, flat region and its bounds, sourced: met.** #1–#10 (E1) give the L-shape and the bounds from clutching, the limb-speed ceiling, quantization and hand resolution. Casiez finds an L-shape rather than an optimum. The angular restatement is E5 (#38, #40).
2. **FPS-specific studies (design, N, result, limitations): met.** #11–#21 (E1, preprint). It is one study (N=13 analysed). #31 (E2) and #32 (E5) are abstract-only or snippet-only.
3. **Models usable as instruments, with the observable and its shift with sensitivity: met, with caveats.**
   - Fitts' law: met (#21, #23, E1).
   - Submovement model: the observable is stated (#26, E2). Its shift with sensitivity is empirical (#16, E1) and inferential (#39, E5). The √(D/W) form is E5 (#27).
   - Signal-dependent noise: the observable is stated (#25, E1). Its shift with sensitivity is E5 (#39).
4. **Current methods (PSA, aim-trainer finders, pro convention; what each measures and its weaknesses): met, with a caveat.** #33, #35, #36, #37 and #34 describe the methods (E2). The brief asked for "known weaknesses", but the weaknesses listed are the specialist's own inference (E5, #41, #42). The only sourced weakness is that the Aim Lab algorithm is undisclosed (#35). KovaaK's is E5 (#43).
5. **Gap statement of 3–6 sentences, labelled with its level: not met on length.** Answer §5 has 8 sentences (6 before the final framing sentences are counted: preference/population/nudge; four "None..." sentences; the "could fit" sentence; the "would return" sentence; the "must be framed" sentence). The E5 label is present (#44). I kept the text intact, so the orchestrator must decide whether to trim it or accept 8.

Constraints from the brief:
- E1 separated from community methods (E2): met.
- Every cited source opened with a locator, snippet-only items marked E5: met (#32, #43 are E5). #8, #26 and #28 are E2 through secondary accounts.
- Budget: about 28 fetches against about 30: within budget. Status "done" is consistent with the five unopened sources, which are all listed in "Not done".
- Output format: the report has the required sections plus one extra "Budget used" line that the report template lacks. I kept it.

### E. Decisions needed above this seat

1. Whether the research note keeps "target" for literature stimuli, and whether a glossary term is needed for them.
2. Whether the change requests to define °/mm and "flat optimum" stand. B1 and B2 say they conflict with ADR-0001 and ADR-0002 as written. An ADR amendment or a rejection is the orchestrator's call.
3. Whether the arXiv preprint counts as E1 for #11–#21.
4. Whether to trim the gap statement to 6 sentences.
5. The novelty wording and a prior-art review of US11801443B2 (already a Change request).

## Orchestrator rulings

1. "Target" stays in this note for the stimuli of cited studies; Prey is reserved for the Niche. No glossary term is added for literature stimuli.
2. The change request to make °/mm canonical is declined: ADR-0002 keeps Counts per 360 as the core unit and cm/360 as the physical unit. °/mm stays in this note as the sources' own unit (cm/360 = 36 / (°/mm)).
3. "MT-flat band" is accepted as the term for the literature's plateau on movement time. It is evidence about ADR-0001's stated risk, not a redefinition of Ideal sensitivity.
4. The arXiv v1 of the NVIDIA study counts as E1 because a peer-reviewed version exists; locators carry "(preprint)". Rule added to docs/agents/evidence.md.
5. The 8-sentence gap statement is accepted as written. The gap it describes informed ADR-0005, ADR-0006 and ADR-0008.
6. Novelty wording and prior art are settled by ADR-0008.
