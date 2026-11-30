# Instruments never feed Selection

Instruments, the measurements computed from a Player's movements for analysis and the case study (listed in the algorithm specification), are read-only with respect to Selection. No Instrument output may influence which Candidates are shown, how long a Warm-up lasts, which Candidates survive, when Selection stops, the Ideal sensitivity, or the Ideal range. If an Instrument shows the protocol is wrong, for example that Warm-up is too short, the protocol version changes for every Player; it is never adjusted for one Player during Selection.

One measurement of the Player crosses into the Niche and not into Selection: the Latency probe sets the Niche's clock once, before the first Candidate, and the clock is then fixed (ADR-0011). It is the same for every Candidate, so it cannot favour one. The Latency probe is not an Instrument.

## Considered options

- **Let model-matched gain place the first Candidates.** Rejected: after Warm-up it points at whatever value the Player has adapted to, so it measures familiarity, and it is the mechanism ADR-0008 fences off.
- **No coupling at all: one fixed clock for everyone.** Kept only as the fallback when the Latency probe is unreliable (PI, grilling round 5).

## Consequences

Model-matched gain becomes a signal the analysis reports beside Selection's result, not one Selection reads (ADR-0001, amended). A wrong Latency probe changes the Niche a Player is measured in, so the probe's value is recorded with every result.
