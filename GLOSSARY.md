# Odonata

Finding a player's ideal aim sensitivity by placing them in an engineered environment that recreates the conditions under which dragonfly prey interception evolved, and expressing the result in physical units without a reference object.

## Language

### Sensitivity

**Ideal sensitivity**:
The Counts per 360 at which a player's Fitness in the Niche peaks.
_Avoid_: optimal sens, best sens, perfect sensitivity

**Ideal range**:
The interval of Counts per 360 within which a Player's Ideal sensitivity likely lies, given the evidence so far; it is revised after each Generation and reported with a status.
_Avoid_: flat region, confidence band (in player-facing text)

**Peakedness**:
The fraction of Fitness a Player loses one Octave away from their Ideal sensitivity.
_Avoid_: steepness

**Octave**:
A factor of two in Counts per 360.

**Familiarity**:
The lasting edge a Player has at their Current sensitivity from long use; part of measured Fitness, reported, not corrected.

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

### Niche

**Niche**:
The engineered environment that recreates the conditions that shaped dragonfly interception: Prey, their motion, and the surrounding pressures on the hunter.
_Avoid_: arena, aim trainer, map, level

**Prey**:
A moving thing in the Niche that the player hunts.
_Avoid_: target, bot, enemy

**Deck**:
The fixed set of Prey kinds every Candidate is scored on.
_Avoid_: playlist, set

**Strike**:
A click made to capture Prey; it is a Capture if the crosshair is on the Prey, otherwise a Miss.
_Avoid_: shot, fire, click (in study text)

**Capture**:
A Strike that takes its Prey.
_Avoid_: kill, hit, frag

**Miss**:
A Strike that takes nothing; it costs the player time, as a failed strike costs a dragonfly energy.
_Avoid_: whiff

**Lockout**:
The fixed time after a Miss during which the Player cannot Strike; the time penalty a Miss costs.
_Avoid_: cooldown

**Decline**:
To let a Prey go without a Strike; it leaves when its time runs out.
_Avoid_: skip, pass, ignore

**Loop latency**:
The time a Player takes to begin correcting when Prey changes course unexpectedly; the Niche's unit of time.
_Avoid_: reaction time, ping, lag

**Latency probe**:
The short unscored stretch before a Player's first Generation that measures their Loop latency, display and input delay included.

**Slip number**:
How many of its own diameters a Prey travels during one Loop latency.

**Turn number**:
How far a Prey's heading turns during one Loop latency.

**Cycle number**:
How many Loop latencies a Prey stays available.

**Link**:
The path Prey state travels from the Niche's simulation to the player's screen, which can add latency and jitter the way an online game's network does.
_Avoid_: lag, netcode, ping

### Selection

**Selection**:
The search in which Candidates compete across Generations, scored by the Player's Fitness in the Niche, until a result is reached: a Confirmed Ideal sensitivity, an Ideal range with a Flat top, or neither.
_Avoid_: sens finder, binary search, calibration (that is a different concept)

**Generation**:
One Selection session: Candidates are scored after their Warm-up, and the Survivors centre and scale the next Generation's Window.
_Avoid_: round, iteration, run

**Candidate**:
One Counts per 360 value under evaluation during Selection, hidden from the player.
_Avoid_: test sens, option

**Window**:
The span of Counts per 360 across which a Generation's Candidates are placed.

**Visit**:
One exposure to one Candidate: a Warm-up followed by one scored Deck.
_Avoid_: block, trial

**Sweep**:
A Generation's order of Visits: through the Candidates in order of Counts per 360, then back.

**Warm-up**:
The unscored stretch at the start of each Visit that lets the Player adapt to the Candidate.
_Avoid_: practice, burn-in, lead-in

**Survivor**:
A Candidate inside the Ideal range after a Generation.

**Fitness**:
The net capture rate a Candidate earns in the Niche: Captures per minute of Fitness clock, with each Miss costing a Lockout; the quantity whose peak defines Ideal sensitivity.
_Avoid_: score (unqualified), accuracy, throughput

**Fitness clock**:
The time Fitness counts: while a Prey is available or a Lockout is being served; the pause between Prey is not counted.

**Instrument**:
A measurement computed from the Player's movements for analysis and reporting; never an input to Selection. The Latency probe is not one.

### Results

**Provisional**:
A result reported before Selection has ended.

**Confirmed**:
A result whose Ideal range is narrow and stable enough to name the Ideal sensitivity.

**Flat top**:
A result in which no value across the Ideal range is credibly better than another; reported as the Ideal range with a bound on what a value one Octave from the best gives up.
_Avoid_: plateau

**Unresolved**:
A result at the end of Selection that is neither Confirmed nor a Flat top.

### Comparison

**Standard procedure**:
The most common existing way players find a sensitivity, run inside the app as the comparison to Selection.
_Avoid_: control, baseline method

**Current sensitivity**:
The Counts per 360 a Participant already plays at before the study; the third arm of the head-to-head, beside Selection and the Standard procedure.
_Avoid_: old sens, default sens, habitual value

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
