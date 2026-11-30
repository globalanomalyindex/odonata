<!-- Accepted research note for ticket #1. Specialist: Neuroethologist (opus). Normalized by the Normalizer (sonnet). Accepted by the Orchestrator 2026-11-30; rulings on the normalizer's open items are in 'Orchestrator rulings' at the end. -->

# Report: Dragonfly interception: measured properties and the conditions that produce them (#1)

Status: done. The specialist states that acceptance items 1–4 are met (the normalizer's verdicts are in the Normalizer notes). Several key full texts were paywalled or blocked, so some claims rest on abstracts (see Not done). The specialist used about 28 fetches.

## Answer

**What the Niche can recreate for a human Player** [all E5: inference from the rows in Claims]:
- **The task geometry.** The angular size and angular speed of Prey can be set in degrees.
- **The structure of the control problem.**
  - Predictive tracking that stabilises the Prey image, plus reactive correction of unexpected Prey motion.
  - Selecting one Prey among distractors.
  - Following Prey through occlusion.
  - Background clutter.
- **The outcome measures.** Capture rate per engagement, tracking lag, and correction latency.

**What it cannot recreate:**
- **The timescale.** Dragonfly visuomotor latency is about 25–30 ms (E1, row 3). A whole interception lasts 400 ms or less (E2, row 6).
- **The neural substrate.** Identified single neurons (CSTMD1) and a 16-neuron descending population code (E1, rows 12, 13, 15).
- **True 3D distance estimation.** Dragonflies estimate distance to prey out to about 1 m (E1, row 10).
- **The fact that the dragonfly's "sensitivity" is fixed.** Its body dynamics set the motor gain, and its internal models are tuned to those dynamics. A mouse sensitivity is an arbitrary gain the Player has to learn. [E5: inference from rows 5, 6, 17]

**What is still open:** whether dragonfly interception is learned or matures after emergence. The specialist found no study that measured capture performance against adult age or experience. [E5: negative search result, see row 17]

**The most useful mapping (specialist's inference, E5):**
- **Hitscan aiming** matches the dragonfly's head-foveation task: keep the prey image on the dorsal-fovea "crosshairs".
- **Projectile or lead aiming** matches the body-interception task: fly to where the prey will be.

These are separable subsystems in the dragonfly (E5, rows 5, 6, 16), so the Niche should keep them separate.

**Caveat on taxa:** all kinematic and behavioural numbers come from perching Libellulidae. The CSTMD1 neural numbers come from *Hemicordulia tau* (Corduliidae, a hovering species). The specialist found no interception data for hawking Aeshnidae.

## Claims

The "Human aiming analog" column is the specialist's one-line judgement. It is E5 throughout and rests on the dragonfly claim in its own row. "Abstract" as a locator means only the abstract was opened.

| # | Property: measured value or finding | Species (family) | Level | Source (DOI + locator) | Human aiming analog |
| - | ---------- | ---------- | ----- | ---------- | ---------- |
| 1 | **Capture success depends on prey.** On fruit flies: 91.9% (n=135), 97.1% (n=104), 89.5% (n=19), 93.1% (n=29). On mosquitoes 66.7–78.7%, houseflies 56.3–66.7%, deerflies 20.0–42.9%. Success falls with prey size. The often-quoted "up to 97%" is Olberg et al. 2000 as cited by Combes. | *Sympetrum rubicundulum*, *Pachydiplax longipennis*, *Libellula cyanea*, *L. semifasciata* (Libellulidae) | E1 (97% citation: E2) | 10.1093/icb/ict072, p.791 Results "Capture success", Fig. 2A; 97% cited on p.788 | **Plausible.** Captures per engagement can be measured, but dragonfly rates are for self-selected prey (rows 7–8). The Niche must decide whether Players may decline Prey. |
| 2 | **Failures come from erratic prey, not evasion.** Over 2500 trials with 9 dragonflies: prey density explains most of the variation in success. Routine random turns by the prey cause more failures than evasive manoeuvres. Flies chased when prey are scarce fly more erratically and are caught less often. | *Libellula cyanea* (Libellulidae) | E1 | 10.1242/jeb.059394, Abstract; p.908 (43 of 50 captured; 0.44 ± 0.18 s; Table 1 success 0.83–0.95); p.909 text with Fig. 5B (median turning rates, n = 36); pp.911–912 (evasion in 8 of 50; failures 2 by evasion, 4 by routine turns, 1 undetermined) | **Plausible.** Prey paths with random, unpredictable turns can be set as a parameter; this is the main difficulty knob. |
| 3 | **Visuomotor latency.** About 25 ms from prey-image drift to head response, about 30 ms to wing response. | *Erythemis simplicicollis*, females (Libellulidae) | E1 | 10.1007/s00359-007-0223-0, Abstract | **No analog** in absolute time; human latency is far longer (unsourced here, E5). Only ratios such as latency ÷ engagement duration can be matched (strained). |
| 4 | **Interception strategy (reactive description).** In 36 capture flights, dragonflies flew straight toward the interception point by steering to minimise movement of the prey's image on the retina. Parallax from head movements was not needed. The specialist reads this as constant bearing (parallel navigation); that reading is theirs. | *E. simplicicollis*, *Leucorrhinia intacta*, males (Libellulidae) | E1 (PN label: E5) | 10.1007/s003590050015, Abstract | **Plausible for lead/projectile aiming** (fly to the collision point). **Strained for hitscan**, where the Player does not travel to the Prey. |
| 5 | **Interception strategy (internal models).** Predictive head rotations continuously track the prey's angular position. The head–body angle then guides body rotations that align the body with the prey's flight path. Forward and inverse models of body dynamics, plus a model of prey motion, do "the bulk" of steering. Vision handles unexpected prey movement. | *Plathemis lydia* (Libellulidae) | E1 | 10.1038/nature14045, Abstract | **Plausible.** Predictable Prey motion probes the predictive component; unexpected jumps or jinks probe the reactive one. Mouse tracking can be decomposed the same way. |
| 6 | **Head foveation lag is about 4 ms during pursuit.** That is far below the 25–30 ms visual latency (row 3), which implies prediction (E5). Interceptions last 400 ms or less. Prey are kept in a cone of about 50° overhead. | *P. lydia* (Libellulidae) | E2 | Bomphrey et al. 2016, Phil Trans B, 10.1098/rstb.2015.0389, §8 (accessed 2026-11-30) | **Plausible.** Human tracking lag against predictable vs unpredictable Prey motion is directly measurable. |
| 7 | **The prey is held on a fixed retinal "crosshair".** It sits where the visual midline crosses the dorsal fovea, a high-acuity streak about 60° above the horizon. Control must therefore take head position into account. | *E. simplicicollis* (Libellulidae) | E1 | 10.1007/s00359-007-0223-0, Abstract | **Strained.** In a PC game the screen crosshair plays the fovea's role, but humans also move their eyes independently of the camera. The dragonfly has no separate eye–camera split. |
| 8 | **Prey selection rules before takeoff.** First a head saccade, then smooth pursuit to fixate the prey. Prey must have angular size and speed that co-vary within a "privileged range". Takeoff is timed to a predicted zenith crossing. Losing fixation or the overhead position in flight correlates with aborted flights. | *P. lydia* (Libellulidae; the species comes from the same lab's papers, not confirmed in the abstract: E5) | E1 (numbers not obtained) | 10.1016/j.cub.2017.03.010, Abstract | **Plausible.** Prey angular size and speed on screen are fully controllable, and "engage or decline" decisions can be logged. |
| 9 | **Preferred prey angular size.** Before takeoff prey subtended about 1° (mean 1.0–1.1° for fruit flies and mosquitoes). Dragonflies rarely pursued prey larger than 3°. Mean prey angular velocity before takeoff was 324 ± 203°/s for fruit flies and 205 ± 157°/s for mosquitoes. Mean initial distance was 0.20 m vs 0.37 m. Prey linear speed was 0.95 vs 1.21 m/s. | Four Libellulidae species pooled (as row 1) | E1 | 10.1093/icb/ict072, p.793 Results; p.795 Fig. 5A–D; Fig. 2B | **Plausible.** Present Prey at about 0.2–3° and about 100–500°/s in true visual degrees (screen distance and FOV must be calibrated). |
| 10 | **Prey size, not only visual angle, is judged.** Dragonflies were highly selective for bead size and rejected beads as large as their heads even at the same visual angle as accepted beads. That implies distance estimation over about 1 m (*Libellula*) and 70 cm (*Sympetrum*). | *Libellula luctuosa*, *Sympetrum vicinum* (Libellulidae) | E1 | 10.1007/s00359-005-0002-8, Abstract | **Strained.** A monitor gives no stereo cue; size and distance can only be cued by perspective. |
| 11 | **STMD (small-target motion detector) size tuning.** STMDs respond best to targets of 1–2°, dropping off above 3–4° (O'Carroll 1993). | Dragonfly; species not given in the citing source | E2 | 10.1093/icb/ict072, p.795 (citing O'Carroll 1993, 10.1038/362541a0, not opened) | **Plausible.** Use Prey sizes in degrees; human acuity is finer, so the size window is a design choice, not a constraint. |
| 12 | **CSTMD1 selective attention.** When two targets are present, the neuron's response exactly tracks its response to one target alone, regardless of size, contrast or separation. The "winner" need not be the stronger stimulus. A competitive-selection model fits with r² = 0.83. | *Hemicordulia tau* (Corduliidae) | E1 | 10.1016/j.cub.2012.11.048, Abstract | **Plausible.** Use multi-Prey scenes and measure lock-on and switching. |
| 13 | **CSTMD1 predictive gain focus.** Spike rate rises more than 50% at the focus (n=9); the surround is suppressed by up to 50%. Contrast threshold falls from 0.071 to 0.013. The focus sits about 4° ahead of the target: probes 4° ahead are facilitated, 12° ahead are not, and 20° ahead are suppressed. Facilitation builds over hundreds of ms, lasts more than 500 ms after the target disappears, and transfers across hemispheres. | *H. tau* (Corduliidae) | E1 | 10.7554/eLife.26478, Figs 1C, 3A–C, 3E, 4A, 4C, 4E, 5C | **Plausible.** Use occlusion and Prey-jump probes with forward vs backward jumps; measure re-acquisition time. |
| 14 | **Clutter.** Against natural-scene backgrounds, CSTMD1 discriminates the target robustly only when the target moves as fast as or faster than the background. It sometimes selects background features instead; a "switch" model fit best. | *H. tau* (Corduliidae) | E1 | 10.3389/fncel.2022.857071, Abstract, Fig. 5C–D, Fig. 6 | **Plausible.** Background texture and its motion relative to the Prey are Niche parameters. |
| 15 | **TSDN population code.** There are 8 TSDN types, i.e. 8 pairs (MDT1–5, DIT1–3). Direction tuning is broad (32–60°). The population vector from 6 or more types has a mean error of about 1.2°; with 2 types the error rises to about 30–40°. Onset latency is 29.94 ± 5.75 ms. TSDNs do not respond to wide-field gratings and project to wing motor centres. Test stimulus: a 1.48° target at 134°/s. | *Libellula luctuosa* (Libellulidae) | E1 | 10.1073/pnas.1210489109 (PMC3545807), Results: latency and population-vector sections (figure numbers not captured) | **No analog** at the neural level. Its behavioural consequence, the direction error of corrective movements, can be measured (strained). |
| 16 | **TSDNs in free flight.** In flight they are only weakly active, so the preprint argues they are unlikely to be the main steering signal. They synapse onto neck and wing motoneurons, appear to drive head foveation, and implement the reactive part of steering. Not peer-reviewed. | *P. lydia* (Libellulidae) | E2 (preprint) | Lin, Siwanowicz & Leonardo, bioRxiv 10.1101/2024.11.12.622977, Abstract | Supports the split between a reactive "head" (aim) loop and a predictive "body" loop; no direct analog. (No plausible/strained/no-analog marker given; see Normalizer notes.) |
| 17 | **Learned, maturing or innate?** The specialist found no study that measured capture success against adult age or experience. Lab studies use "freshly emerged wild dragonflies" kept in an arena for up to 2 weeks. Free-living new adults lost mass over their first 1–2 days (−29 mg mean) and gained after 3 days or more (+18 mg/day mean, up to 57 mg/day). They faced "severe energy stress", with survival depending on size at emergence. | *P. lydia* (arena); *Libellula pulchella*, n=444 marked (Libellulidae) | E2 (arena); E1 (mass); conclusion E5 | Bomphrey 2016 §7; Marden & Rowan 2000, Ann Entomol Soc Am 93:452, 10.1603/0013-8746(2000)093[0452:GDSASS]2.0.CO;2, Abstract | **No analog.** Players must learn an arbitrary mouse gain. Whether the dragonfly calibrates its internal models after emergence is unknown. |
| 18 | **Borrowed taxa (flies, not dragonflies).** Proportional navigation (PN) explains steering in two predatory flies, with different gains and delays: N ≈ 3 with ≈28 ms delay (robber fly, open sky, long range) and N ≈ 1.5 with ≈18 ms delay (killer fly, clutter, close range). | *Holcocephala fusca* (Asilidae); *Coenosia attenuata* (Muscidae) | E1 | 10.1098/rsif.2018.0466, Abstract | **Plausible as a model to fit** to human lead/tracking (PN gain and delay per Player). Not dragonfly data. |

## Conditions

These are the constraints under which the system evolved and operates.

**Prey angular size window**
- Engaged prey subtend about 1°, rarely more than 3° (E1, row 9).
- *P. lydia* typically pursues prey of 0.18–0.82° (E2, Bomphrey §9).
- STMDs are tuned to 1–2°, falling off above 3–4° (E2, row 11).
- Prey as large as the dragonfly's head are rejected regardless of visual angle (E1, row 10).
- The window is set by both angular size and absolute size, the latter via distance estimation. (E5: inference from rows 9 and 10)

**Prey angular speed window**
- Mean before takeoff: about 200–320°/s, with SD around 150–200°/s (E1, row 9).
- Size and speed must co-vary within a "privileged range"; the numerical bounds were not obtained (E1 abstract, row 8).
- Linear prey speed is about 1–1.2 m/s at 0.2–0.4 m initial range (E1, row 9).

**Background and clutter**
- Perching libellulids hunt upward. The dorsal fovea sits about 60° above the horizon (E1, row 7), and prey are kept in an overhead cone of about 50° (E2, row 6), i.e. mostly against open sky. (The "mostly against open sky" step is E5.)
- *Hemicordulia* often hovers where the background is clear sky (E1, Evans 2022 Discussion, 10.3389/fncel.2022.857071).
- Dragonflies also take prey from swarms that include both prey and conspecifics (E1, 10.1016/j.cub.2012.11.048 Abstract).
- In clutter, target encoding fails unless the target moves at least as fast as the background (E1, row 14).
- The ecologically valid default is therefore low clutter with occasional distractors. (E5)

**Latency budget**
- About 25–30 ms from image drift to head or wing response (E1, row 3), and about 30 ms TSDN onset latency (E1, row 15).
- An interception takes 400 ms or less (E2, row 6). HHMI's news piece gives about 0.5 s from spotting to catching (E2, hhmi.org/node/1425 "Dragonflies on the Hunt Display Complex Choreography", accessed 2026-11-30).
- That allows at most about 13 sequential visual feedback cycles per interception (E5, arithmetic on these numbers). This is why prediction is needed: the head lags the prey by about 4 ms, well under the visual delay (E2/E5, row 6).

**Neural budget**
- Target direction reaches the thoracic motor centres through about 16 neurons (8 pairs) using a broadly tuned population code (E1, row 15).
- Selection and prediction are visible in a single identified neuron, CSTMD1 (E1, rows 12–13). (Dragonfly-neuron "selection" here is biological, not the glossary Selection.)
- The system works with a tiny neuron count. Whether that limits what it can compute, beyond the latency budget, is E5.

**Cost of a miss**
- Failed pursuits cost energy and time away from the perch. Territorial species risk losing their perch to competitors, and pursuits carry a risk of death (E1, 10.1093/icb/ict072 p.788 Introduction).
- New adults are under severe energy stress, and survival depends on size at emergence (E1, row 17).
- Success drops sharply for larger prey, yet dragonflies start pursuits of larger prey from farther away. The authors offer two explanations: a reward-maximising choice, or a detection limit set by angular size (E1, 10.1093/icb/ict072 p.795–796; the interpretation is the authors' hypothesis).

**Developmental**
- No measurement exists of capture performance against age or experience (E5, row 17).
- A search snippet stated that flight muscle mass roughly triples during maturation (Marden et al. 1996, J Exp Biol 199:529; the PDF returned 403). That is E5 until opened. If true, the body dynamics the forward and inverse models must represent change after emergence, which argues for some post-emergence calibration (E5). ("Calibration" here is the biological sense, not glossary Calibration.)

**Evolutionary**
- Odonata date to the Late Carboniferous palaeopterans, with "relatively minor changes in anatomy in more than 300 million years". Meganisoptera had a wingspan of about 70 cm and predatory features (E2, Bomphrey 2016 §1, §4).
- The interception system is therefore an old, conserved specialisation for aerial predation against sky backgrounds (E5).

### The three most load-bearing properties for designing a Niche for human Players

**1. The predictive / reactive split (rows 5, 6, 3; Mischiati 2015, Olberg 2007).**
- In the dragonfly, internal models do most of the steering and vision corrects surprises; head lag (about 4 ms) is far below visual latency (25–30 ms).
- The specialist's recommendation (E5): a human sensitivity evaluation should not read Ideal sensitivity off raw Capture rate. It should separate tracking of predictable motion (lag, which reflects how well the Player's internal model fits the mouse gain) from correction of unexpected jumps (latency, gain, overshoot).
- The specialist's proposed criterion (E5): the best sensitivity is the one where predictive tracking is best and reactive corrections are smallest. (This conflicts with ADR-0001, ADR-0005 and ADR-0008; see Normalizer notes.)
- This is also the clearest point where the analogy breaks: the dragonfly's gain is fixed by anatomy, while a human's is arbitrary and learned.

**2. The prey-selection window and its timing (rows 8–10, 1).**
- The 90–97% success figures apply to prey the dragonfly *chose*: about 1°, inside a size–speed range, taken at a predicted overhead crossing. Success falls to 20–43% on large prey.
- The Niche must fix Prey angular size and speed in calibrated visual degrees, and decide whether the Player may decline Prey. Otherwise its Capture rates are not comparable to the dragonfly's.

**3. Single-target selection, predictive gain through occlusion, and clutter (rows 12–14).**
- CSTMD1 locks onto one target, raises gain at a spot about 4° ahead of it, holds that facilitation for more than 500 ms through disappearance, and fails in clutter unless the target outpaces the background.
- These define the scene conditions under which the dragonfly numbers hold: sky-like low clutter, few distractors, brief occlusions.
- They also supply ready-made probes (forward vs backward jumps, occlusion gaps) that can be transplanted directly into the Niche.

## Decisions I made

- **Table layout.** The specialist merged the acceptance-1 property table into the report's Claims table, adding species and analog columns. There are 18 rows: 16 dragonfly properties (within the 8–15 range once rows 5/6 and 12/13 are counted as one property each), one development row and one borrowed-taxa row, both flagged.
- **Analog column.** Each analog is the specialist's one-line judgement (E5) resting on the E1/E2 claim in its row. No human performance numbers were sourced; that is outside this seat and brief.
- **Preprint and review levels.** The bioRxiv preprint (row 16) is tagged E2: it is primary but not peer-reviewed, so it is weaker than E1. Numbers from the Bomphrey 2016 review, or numbers Combes 2013 cites from other papers (Olberg 2000's 97%, O'Carroll 1993's STMD tuning), are E2 because the original papers were not opened.
- **Abstract-only sources.** Where only the abstract was reachable (Mischiati 2015, Lin & Leonardo 2017, Olberg 2000/2005/2007, Wiederman & O'Carroll 2013, Combes 2012, Marden & Rowan 2000, Fabian 2018), the specialist kept E1 with "Abstract" as the locator, because the abstract was opened and read here. No numbers are quoted from these papers beyond what their abstracts state.
- **Parallel navigation label.** Calling Olberg 2000's rule ("steer to minimise prey image movement") constant bearing / parallel navigation is the specialist's mapping (E5); the paper's own wording is in row 4.
- **Family names.** *Hemicordulia tau* was assigned to Corduliidae from standard taxonomy (E5); the eLife paper does not name the family.
- **Hitscan vs projectile mapping.** Mapping hitscan aiming to head foveation and projectile aiming to body interception is the specialist's framing (E5), chosen because it is the decision that most changes Niche design.

## Contradictions and open questions

1. **Reactive vs predictive.** Olberg 2000 describes interception as steering to null retinal slip, which is reactive. Mischiati 2015 attributes the bulk of steering to internal models. These reconcile if the models produce the image stabilisation and vision only handles errors; the 4 ms head lag against the 25–30 ms latency supports prediction (E5).
2. **What TSDNs do.** Gonzalez-Bellido 2013 proposes the TSDN population vector as a wing-steering "autopilot". The 2024 preprint (Lin et al.) finds TSDNs weakly active in flight and mainly driving the head. This is unresolved, and the preprint is not peer-reviewed.
3. **Preferred prey angular size.** Combes 2013 reports about 1° preferred, rarely above 3°. Bomphrey 2016 gives 0.18–0.82° for *P. lydia*. The species and setups differ.
   - Combes 2013 is also internally inconsistent: the p.793 text gives fruit fly 1.0° and mosquito 1.1° (p = 0.503), but the Fig. 5C caption swaps them (p = 0.582).
4. **The headline success rate.** "97%" (Olberg 2000 via Combes), "83–97%" (Bomphrey) and 20–97% depending on prey (Combes 2013) are not in conflict, but the headline figure is a small-prey, self-selected number and should not be used as a fixed target for human Capture rates.
5. **Families are mixed.** The neural data come from Corduliidae (*Hemicordulia*, a hoverer) and Libellulidae (*Libellula luctuosa*). The behaviour comes from Libellulidae perchers. Gonzalez-Bellido reports checking TSDN homology in Aeshnidae, but no interception kinematics or capture rates for hawking Aeshnidae were found.
6. **Date.** Mischiati et al. appeared online in the 11 Dec 2014 issue (per HHMI) but is cited as Nature 517 (2015).
7. **Needs a decision above this seat.** The case study's central move assumes a dragonfly-like Ideal sensitivity exists. In the dragonfly the plant gain is fixed and the controller is fitted to it; in humans the gain is a free parameter and the controller adapts through practice. Someone needs to decide whether the Niche measures (a) the best gain after a fixed adaptation period, or (b) the gain at which the predictive / reactive split looks most dragonfly-like. Each requires a different protocol. (Bearing on ADR-0001, ADR-0006 and ADR-0008: see Normalizer notes.)

## Change requests

- None are required outside the specialist's owned paths.
- **Suggestion:** if the project has a glossary, add "pure pursuit", "parallel navigation / constant bearing", "proportional navigation (N, delay)", "internal model (forward / inverse)" and "foveation", so later tickets use the terms consistently.
- **Suggestion:** if someone has institutional access, open the full texts of Mischiati 2015 and Lin & Leonardo 2017 to upgrade rows 5 and 8 to figure-level E1 numbers.

## Not done

- **Full texts that could not be opened.** Nature (Mischiati 2015), Springer (Olberg 2000/2005/2007), Elsevier/Cell (Lin & Leonardo 2017; Wiederman & O'Carroll 2013) and Combes 2012 all redirected to sign-in or returned 403. bioRxiv returned 429. Claims from these rest on abstracts.
- **Lin & Leonardo's numbers.** The numerical size–speed window and the takeoff lead time relative to the zenith crossing were not obtained.
- **Figure numbers for Gonzalez-Bellido 2013.** Those numbers are located by Results section only.
- **Flight-muscle maturation.** The flight-muscle tripling claim (Marden et al. 1996) was seen only in a search snippet (PDF returned 403), so it remains E5.
- **Hawking Aeshnidae.** No interception or capture-success data were found; every behavioural number is from Libellulidae.
- **Learning and maturation.** No direct study was found, so "learned / matures / innate" stays an open question (row 17).
- **Human-side numbers.** No human latency or tracking figures were sourced; that is outside this brief, and the analog judgements are E5.

---

## Normalizer notes

Scope read: `docs/agents/org.md`, `docs/agents/evidence.md`, `GLOSSARY.md`, ADR-0001, 0002, 0003, 0005, 0006 and 0008 in full, the brief (`01-neuro.md`), and the accepted report `docs/research/motor/sensitivity-literature.md`. ADR-0004 (Calibration) and ADR-0007 (one codebase) were not read; their subjects are not touched by this report.

### A. Glossary drift

Changed to canonical terms (wording only; every claim, number, locator and level is kept):
- "target" in the Human-analog column, Answer and the closing section, where it describes the Niche, became "Prey" (rows 1, 4, 5, 8, 9, 11, 12, 13, 14; Answer; the three load-bearing properties). Dragonfly "prey" stays lowercase.
- "hit rate" / "hits" became "Capture rate" / "Captures" (Answer; row 1; closing section 1, 2). Glossary avoids "hit".
- "bot paths" became "Prey paths" (row 2). Glossary avoids "bot".
- "game-scene parameters" became "Niche parameters" (row 14).
- "ideal sensitivity" became "Ideal sensitivity" where the term is meant (closing section 1; Open question 7). See B1: the specialist's usage conflicts with its definition.
- "human PC aiming test" / "human test" became "Niche" / "Niche for human Players". Glossary avoids "test" (Benchmark) and "aim trainer". The brief's own question wording is "human PC aiming test"; the brief itself uses the same term, so the orchestrator may want to align it.
- "player" became "Player".

Kept on purpose:
- "target" for the neural-stimulus rows (11 STMD name, 12–15, 16 and Conditions "target encoding", "target direction"). These are experimental stimuli in neurophysiology, not Prey, and "small-target motion detector" is a proper name. This follows the same convention as the accepted motor note (ruling 1). A reviewer may prefer "stimulus".
- "Selection" is not used for the biological sense ("Selection ... visible in a single neuron", row 12 "selective attention", row 8 "prey selection"). These are lowercase and biological. Flag: the capitalised glossary Selection now has a different meaning, so readers can confuse them.
- "calibrated visual degrees" (rows 9, closing 2) and "calibrates its internal models" (row 17, Developmental) are not glossary Calibration (counts per inch). Left unchanged.
- "hitscan" and "projectile/lead" aiming are game-mechanics terms, not in the glossary. "Strike" and "Capture" apply to Prey, and the report uses "hitscan" for a kind of aiming, not an event. Left unchanged. "engagement" and "task mix" are likewise unglossed.
- "Miss" in "Cost of a miss" is lowercase and biological (dragonfly pursuit), so it was not capitalised.
- "success" / "capture success" for dragonflies is biological, so it was left as is.
- "decline Prey" and "self-selected" imply the Player may choose which Prey to Strike. The glossary has no term for engage/decline.
- "Candidate" is not used by the specialist. In closing section 1 "the best sensitivity" was left in its original form (not "Candidate"), because it describes a proposed criterion, not a Selection result.

### B. ADR conflicts and bearings

1. **ADR-0001 (Ideal sensitivity is the Fitness peak), ADR-0005 (Fitness is net capture rate), ADR-0008 (Selection is driven by measured Fitness).** The closing section 1 states two things that conflict with these:
   - "should not read Ideal sensitivity off raw hit rate" (now "raw Capture rate"). ADR-0005 defines Fitness as Captures per minute with a Miss time penalty. This is a rate, not raw Capture rate, so the two are not strictly in conflict. But the specialist is proposing a different readout from Fitness.
   - "The candidate ideal sensitivity is the one where predictive tracking is best and reactive corrections are smallest." That defines the best sensitivity by controller-model quantities. ADR-0001 defines it as the Fitness peak and keeps "model-matched gain" only as a signal Selection may read. ADR-0008 allows movement and controller models "for analysis and for the case study's figures, never as the mechanism that picks the Ideal sensitivity". ADR-0003 allows the dragonfly's steering-controller models "only as analysis instruments". The specialist's criterion would use them as the selector.
   - There is also a tension inside the proposal. The accepted motor note (#16, E1) finds corrective submovement count rises steadily with sensitivity, and (#14, E1) that hit rate is highest at the lowest sensitivities with no clear peak. A criterion of "reactive corrections smallest" would therefore favour low sensitivities. ADR-0005 rejects "capture ratio alone" for the same reason. This is for the orchestrator; no resolution was made here.
2. **Open question 7 ((a) best gain after fixed adaptation vs (b) most dragonfly-like predictive/reactive split)**, and how it bears on the ADRs:
   - **ADR-0001.** Option (a) fits: "best" means the Fitness peak, measured. Option (b) defines the target value by a model-derived match, which is the "model-matched gain" family that ADR-0001 kept only as a behavioural signal Selection may read, not as the definition. Under ADR-0001 as written, (b) cannot define Ideal sensitivity.
   - **ADR-0006.** Option (a) is the closest to what the ADR already does: each Candidate gets a Warm-up before it is scored, and a Selection session is one Generation, with Generations narrowing the Ideal range. Two differences: ADR-0006 does not fix one adaptation period but leaves Warm-up length and the Generation count to the Statistician from Simulated-player experiments, and it treats within-session adaptation as bias to control, not as the quantity. Option (b) would need its own protocol (the report says so), and the predictive/reactive split is also affected by the within-session adaptation that ADR-0006 exists to handle. The accepted motor note records strong learning in the first blocks of each session (#19, E1).
   - **ADR-0008.** Option (b) is a movement-and-controller-model signal. ADR-0008 allows it only as an analysis fit, never as the mechanism that picks the Ideal sensitivity. Option (a), with Fitness as the measure, is what ADR-0008 prescribes. The report's own premise that the dragonfly gain is fixed while the human gain is free (E5) is the reason the dragonfly-likeness of a split has no sourced link to the best human gain.
   - **ADR-0003 (related).** Recreating the split as an analysis instrument fitted to Player movement is allowed. Building it into the Niche or an aim aid is not. Option (b) as selector goes beyond "analysis instrument".
   - **Net.** The ADRs as written already decide question 7 in favour of (a) for the Selection mechanism, with (b) allowed only as an analysis readout. The report predates the ADRs, so the orchestrator may close question 7 by citation, or confirm that "fixed adaptation period" is replaced by ADR-0006's Warm-up plus Generations. That is the orchestrator's call.
3. **ADR-0008 vs row 2.** ADR-0008 describes the Niche as having "moving, evasive Prey". Row 2 (E1) finds routine random turns by prey cause more failures than evasive manoeuvres. The ADR wording and the evidence differ: the Prey parameter that matters may be erratic motion, not evasion. Flag for the orchestrator; no change made.
4. **ADR-0003 vs "cannot recreate the timescale".** Answer and row 3 say the 25–30 ms timescale cannot be recreated. ADR-0003 lists "delays" among the conditions the Niche recreates, and the glossary Link adds latency and jitter. These are compatible only if "delays" means the Niche's own Link and prediction pressure, not dragonfly-scale latency. The report's Conditions "Latency budget" says what is being matched (a ratio, row 3: "strained").
5. **ADR-0002 (Counts per 360).** No conflict. The report gives no sensitivity values; all units are degrees, seconds and metres. Any human-side translation will need Counts per 360 (or cm/360 via Calibration).
6. **ADR-0006 and Developmental condition.** The report's remark that the dragonfly may calibrate its internal models after emergence (E5) and that humans must learn an arbitrary gain (row 17) is consistent with ADR-0006's reason for Warm-up and Generations. ADR-0003 says adaptation may appear "as a measured effect".

### C. Contradictions with the accepted report (`docs/research/motor/sensitivity-literature.md`)

No direct contradiction of a claim. Interactions to surface:
1. **Closing section 1 criterion vs motor #14, #16.** See B1: "reactive corrections smallest" points to low sensitivities, where the motor note finds the highest hit rate (#14, E1) and fewest corrective submovements (#16, E1) but also slower first submovements and longer MT (#16, #4, #13).
2. **Static vs moving Prey.** The motor note covers static targets only (#20, E1, "Not done"). Rows 5, 8, 9, 13 of this report propose moving Prey, probes and jumps with no E1 human evidence. This matches ADR-0008's novelty statement and the motor note's "Not done", so it is a consistency note, not a contradiction.
3. **Prey size vs hand-resolution bound.** Row 9 suggests presenting Prey at about 0.2–3°. The motor note's smallest target was 0.57° (#12), and its S_max from hand precision is ω_min / 0.2 mm (#38, E5), which is about 2.9 °/mm for 0.57°. By the same formula (normalizer arithmetic, E5), a 0.2° Prey gives about 1.0 °/mm, which lies inside NVIDIA's MT-flat band (0.45–1.8 °/mm, #13). So the smallest Prey sizes suggested here would narrow the usable sensitivity range relative to the motor note's study. Not a contradiction; both are E5 on this point.
4. **Capture rate by sensitivity.** The motor note finds hit rate highest at the lowest sensitivities with no clear peak (#14). Row 1 here says capture rate depends on prey and is a self-selected figure. If Players may decline Prey, the Capture rate changes meaning; ADR-0005's Miss penalty is the Niche's way to price this. No conflict.
5. **Self-adaptation.** The motor gap statement says no current method controls for within-session adaptation. Report row 17 says humans must learn an arbitrary gain. Consistent.
6. **Terminology.** The motor note's rulings keep "target" for literature stimuli and reserve Prey for the Niche; this report was normalized the same way. The motor ruling 4 says a rule about preprints "added to docs/agents/evidence.md", but the `evidence.md` I read contains no such rule. This matters here only for row 16 (preprint, E2): no peer-reviewed version of the Lin et al. preprint is known, so the motor ruling would not upgrade it. Flag for the orchestrator.

### D. Evidence-level observations

- Untagged statements in the original that were tagged here: the Answer's "what the Niche can recreate" (E5), "cannot recreate" (E1/E2 by row; the fixed-gain point E5), "still open" (E5), the hitscan/projectile mapping (E5, already so in Decisions), the Conditions statements "window is set by both..." (E5), "mostly against open sky" (E5), "ecologically valid default" (E5), and the closing criteria in section 1 (E5). "Selection and prediction are visible in a single neuron" kept at E1 (rows 12–13).
- Species is "not given" for row 11 and "not confirmed" for row 8. The brief asks for species and family on every number; row 11 and the Conditions' HHMI "0.5 s" figure and the Bomphrey 0.18–0.82° figure (given as *P. lydia*, fine) do not all name them. HHMI's 0.5 s has no species named. Flag.
- Many E1 rows use "Abstract" as the only locator (rows 2, 3, 4, 5, 7, 8, 10, 12, 14 in part, 16, 17 in part, 18). `evidence.md` requires E1 to record the figure, table or page and "opened and read here". The specialist states the abstract was opened. A reviewer may prefer E2 for rows whose numbers appear only in an abstract. Levels were not changed.
- Row 15 has no figure numbers (Results section only), Row 1 level "E1 (97% citation: E2)" kept, row 17 level "E2 (arena); E1 (mass); conclusion E5" kept.
- Row 6 cross-reference in row 1 analog ("self-selected targets (rows 7–8)") points to row 7 (retinal crosshair) and row 8 (selection). The self-selection evidence is in rows 8–10; row 7 may be a mis-reference. Kept as written.
- Arithmetic checked: 400 ms ÷ 30 ms ≈ 13.3, so "about 13 cycles" holds (about 16 with 25 ms). Conditions angular-speed summary (about 200–320°/s, SD 150–200) matches row 9 (324 ± 203, 205 ± 157). The row 9 distance and speed pairs ("0.20 m vs 0.37 m", "0.95 vs 1.21 m/s") do not say which prey is which; presumably fruit flies vs mosquitoes, in that order. Not stated in the source row, so left.
- "400 ms or less" (E2, Bomphrey) and "about 0.5 s from spotting to catching" (E2, HHMI) measure different spans; the report presents both. Not a contradiction.
- Decisions: "16 dragonfly properties (within 8–15 once rows 5/6 and 12/13 are counted as one)". The count 16 − 2 = 14 is correct.

### E. Acceptance criteria (brief `01-neuro.md`)

1. **Table of 8–15 properties, each with value, species, source (DOI + locator), level and a plausible / strained / no-analog marker: not met as written; met in substance.**
   - The table has 18 rows. The specialist counts 14 distinct dragonfly properties after merging rows 5/6 and 12/13, plus two flagged extra rows. As written the count is outside 8–15.
   - Row 16 has no plausible/strained/no-analog marker. Rows 3 and 15 carry both "no analog" and "(strained)". Row 4 carries two markers (plausible for lead aiming; strained for hitscan). Row 18 is "plausible" for a model fit, not for an aiming analog.
   - Row 11 gives no species; row 8's species is unconfirmed. Rows 11 and 15 have weak locators (citation page; section only).
2. **Covers capture success, reaction latency, interception strategy (PN vs internal-model, head and body), STMD, CSTMD1 predictive gain and selective attention, TSDN code, prey selection by angular size and speed, learned/matures/innate: met.** Rows 1, 3, 4–6, 11, 12–13, 15–16, 8–10, 17. Row 17's answer is "no study found" (E5).
3. **"Conditions" section with size/speed window, clutter, latency budget, neural budget, cost of a miss, each sourced or labelled E5: met.** Additional Developmental and Evolutionary sections are present. Some statements needed an E5 tag (see D).
4. **Closing paragraph naming the three most load-bearing properties and why: met in content, not in form.** It is three sub-sections of bullets, placed inside Conditions, not a single closing paragraph.

Brief constraints:
- Species and family for every number, with borrowed taxa flagged: met except rows 8 and 11, and the HHMI 0.5 s figure (see D). Row 18 is flagged as borrowed. Met for the rest.
- Every cited source opened with a locator; snippet-only numbers E5: met for the Marden 1996 claim (E5). Abstract-only sources are listed in Not done.
- Budget (about 30 fetches): about 28 used, within budget.
- Output sections (Answer, Claims, Decisions I made, Contradictions and open questions, Change requests, Not done): met; an extra "Conditions" section is part of the brief's acceptance 3.

### F. Decisions needed above this seat

1. Whether to close Open question 7 by citing ADR-0001, ADR-0006 and ADR-0008 (see B2), and whether closing section 1's proposed criterion is kept as an analysis idea only.
2. The ADR-0008 phrase "moving, evasive Prey" against row 2 (erratic turns, not evasion, drive failures).
3. Whether row-level counts (18 rows, one row without an analog marker) are accepted for acceptance 1.
4. Whether abstract-only E1 rows stay E1, and whether the bioRxiv preprint (row 16) stays E2.
5. Whether the "Change requests" glossary suggestions (pure pursuit, parallel navigation, proportional navigation, internal model, foveation) are wanted, given ADR-0003's rule that such models are analysis instruments only.
6. The missing preprint rule in `docs/agents/evidence.md` (see C6).

## Orchestrator rulings

1. Open question 7 is closed by citation. ADR-0001, ADR-0006 and ADR-0008 already choose (a): Selection picks the Candidate with the best measured Fitness after Warm-up, across Generations. Option (b), the gain at which the predictive/reactive split looks most dragonfly-like, is kept as an analysis instrument for figures and diagnostics. The closing section's proposed criterion is recorded as an analysis idea, not a selector. The motor note (#14, #16) shows why: "fewest reactive corrections" would drift toward the lowest sensitivities.
2. ADR-0008's "moving, evasive Prey" is corrected to "moving, erratic Prey" per row 2: routine random turns, not evasion, drive failures.
3. Acceptance 1 is accepted in substance: 14 distinct dragonfly properties plus two flagged rows.
4. Abstract-only E1 rows stay E1 for statements the abstract itself makes, with "Abstract" as the locator. No number is taken from these papers beyond their abstracts. The bioRxiv preprint (row 16) stays E2 under the preprint rule in docs/agents/evidence.md, because no peer-reviewed version is known.
5. The suggested glossary terms (pure pursuit, parallel navigation, proportional navigation, internal model, foveation) are declined. They are general science vocabulary, not Odonata concepts. Cell A's design memo defines the instruments built on them.
