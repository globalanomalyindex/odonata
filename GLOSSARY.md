# Odonata

Finding a player's ideal aim sensitivity by placing them in an engineered environment that recreates the conditions under which dragonfly prey interception evolved, and expressing the result in physical units without a reference object.

## Language

### Sensitivity

**Ideal sensitivity**:
The Counts per 360 at which a player's Fitness in the Niche peaks.
_Avoid_: optimal sens, best sens, perfect sensitivity

**Ideal range**:
The interval of Counts per 360 within which a player's Ideal sensitivity likely lies, given the evidence so far; it narrows with each Generation.
_Avoid_: plateau, flat region, confidence band (in player-facing text)

**Counts per 360**:
The number of mouse counts that turn the player's view one full revolution; the study's core unit, independent of DPI.
_Avoid_: sens (unqualified), eDPI

**Yaw per count**:
The degrees a specific game turns the view per mouse count at an In-game sensitivity of 1; the constant that converts Counts per 360 into that game's In-game sensitivity.
_Avoid_: m_yaw (except in Source-engine text), yaw factor

**cm/360**:
The mouse travel, in centimetres, that turns the view one full revolution; Counts per 360 expressed in physical units through Calibration.
_Avoid_: cm/rev, inches per 360

**In-game sensitivity**:
The value a specific game's settings menu takes, derived from Counts per 360 and that game's yaw per count.
_Avoid_: sens (unqualified)

### Niche and Selection

**Niche**:
The engineered environment that recreates the conditions that shaped dragonfly interception: Prey, their motion, and the surrounding pressures on the hunter.
_Avoid_: arena, aim trainer, map, level

**Prey**:
A moving thing in the Niche that the player hunts.
_Avoid_: target, bot, enemy

**Strike**:
A click made to capture Prey; it is a Capture if the crosshair is on the Prey, otherwise a Miss.
_Avoid_: shot, fire, click (in study text)

**Capture**:
A Strike that takes its Prey.
_Avoid_: kill, hit, frag

**Miss**:
A Strike that takes nothing; it costs the player time, as a failed strike costs a dragonfly energy.
_Avoid_: whiff

**Link**:
The path Prey state travels from the Niche's simulation to the player's screen, which can add latency and jitter the way an online game's network does.
_Avoid_: lag, netcode, ping

**Selection**:
The search in which Candidates compete across Generations, scored by the player's Fitness in the Niche, until the Ideal sensitivity remains.
_Avoid_: sens finder, binary search, calibration (that is a different concept)

**Generation**:
One Selection session: Candidates are scored after their Warm-up, and the survivors seed the next Generation.
_Avoid_: round, iteration, run

**Warm-up**:
The unscored stretch at the start of each Candidate's exposure that lets the player adapt to it.
_Avoid_: practice, burn-in

**Candidate**:
One Counts per 360 value under evaluation during Selection, hidden from the player.
_Avoid_: test sens, option

**Fitness**:
The net capture rate a Candidate earns in the Niche: Captures per minute, with each Miss costing a fixed time penalty; the quantity whose peak defines Ideal sensitivity.
_Avoid_: score (unqualified), accuracy, throughput

### Comparison

**Standard procedure**:
The most common existing way players find a sensitivity, run inside the app as the comparison to Selection.
_Avoid_: control, baseline method

**Current sensitivity**:
The Counts per 360 a Participant already plays at before the study; the third arm of the head-to-head, beside Selection and the Standard procedure.
_Avoid_: old sens, default sens

**Benchmark**:
A fixed set of conventional aim tasks, outside the Niche, that neither Selection nor the Standard procedure was tuned on; it judges the sensitivities they produce.
_Avoid_: test, eval, validation task

### Calibration

**Calibration**:
Determining the CPI a player's mouse actually produces, so Counts per 360 can be expressed as cm/360.
_Avoid_: DPI test, sensitivity calibration

**CPI**:
Counts per inch: the counts a mouse actually reports per inch of travel on the player's surface, held as in play and moved at play speeds; it can differ from its nominal DPI setting.
_Avoid_: DPI (except when naming the vendor or firmware setting)

**Physical reference**:
Any physical thing whose size would supply Calibration's length scale, including a card or ruler, the keyboard, the mousepad, the mouse's own shell, the monitor's frame, and the player's body; never used.
_Avoid_: reference object, calibration object

**Self-reference**:
A length scale Calibration may use: data a device reports about itself, a physical law measured through time, or a device in the Player's setup used as an instrument, never for its size (the mouse's sensor, a microphone, earbuds, a surface the mouse slides on).
_Avoid_: built-in reference

### People

**Player**:
Anyone using the Odonata web app.
_Avoid_: user (in study text), gamer

**Participant**:
A Player whose sessions enter the study's data with consent.
_Avoid_: subject, tester

**Simulated player**:
A synthetic model of human aiming used to check that Selection recovers a known Ideal sensitivity.
_Avoid_: bot, synthetic user
