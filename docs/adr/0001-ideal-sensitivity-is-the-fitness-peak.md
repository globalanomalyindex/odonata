# Ideal sensitivity is the Fitness peak

We define a player's Ideal sensitivity as the Counts per 360 at which their Fitness in the Niche peaks. The PI chose the peak because it is the single, actionable value a player can set and that competing methods can be compared on.

## Considered options

- **Centre of the near-peak plateau.** More stable if Fitness is flat near the top, but it answers "which value is safest" rather than "which value is best".
- **Model-matched gain** (the value at which a player's ballistic movements land without systematic over- or undershoot). Kept as a behavioural signal Selection may read, not as the definition.

## Consequences

If Fitness is flat within noise near its top, the peak is hard to pin down, so the estimator has to be shown to recover the known peak of Simulated players before any real result is trusted.
