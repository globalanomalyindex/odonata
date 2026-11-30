# Odonata

Finding a player's ideal aim sensitivity by placing them in an engineered environment that recreates the conditions under which dragonfly prey interception evolved, and expressing the result in physical units without a reference object.

## Language

### Sensitivity

**Ideal sensitivity**:
The Counts per 360 at which a player's Fitness in the Niche peaks.
_Avoid_: optimal sens, best sens, perfect sensitivity

**Counts per 360**:
The number of mouse counts that turn the player's view one full revolution; the study's core unit, independent of DPI.
_Avoid_: sens (unqualified), eDPI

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

**Selection**:
The search in which Candidates compete across rounds, scored by the player's Fitness in the Niche, until the Ideal sensitivity remains.
_Avoid_: sens finder, binary search, calibration (that is a different concept)

**Candidate**:
One Counts per 360 value under evaluation during Selection.
_Avoid_: test sens, option

**Fitness**:
The performance score a Candidate earns in the Niche; the quantity whose peak defines Ideal sensitivity.
_Avoid_: score (unqualified), accuracy

### Calibration

**Calibration**:
Determining the counts per inch a player's mouse actually produces, so Counts per 360 can be expressed as cm/360.
_Avoid_: DPI test, sensitivity calibration

**Reference object**:
Any object introduced solely to provide a known size for measurement, such as a card, ruler, or coin; excluded from Calibration.
_Avoid_: calibration object

**Self-reference**:
A measurement reference drawn from the setup itself (mouse, mousepad, monitor, the player's body) or from data a device reports about itself.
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
