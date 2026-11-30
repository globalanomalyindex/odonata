# Ideal sensitivity is the Fitness peak

We define a player's Ideal sensitivity as the Counts per 360 at which their Fitness in the Niche peaks. The PI chose the peak because it is the single, actionable value a player can set and that competing methods can be compared on.

## Considered options

- **Centre of the near-peak plateau.** More stable if Fitness is flat near the top, but it answers "which value is safest" rather than "which value is best".
- **Model-matched gain** (the value at which a player's ballistic movements land without systematic over- or undershoot). Kept as a behavioural signal the analysis reports beside Selection's result, not as the definition and not as an input to Selection (ADR-0010).

## Consequences

If Fitness is flat within noise near its top, the peak is hard to pin down, so the estimator has to be shown to recover the known peak of Simulated players before any real result is trusted.

The peak is the peak of Fitness as the published Niche defines it. The Deck, the clock and the Miss rule are part of that definition (ADR-0011, ADR-0014), and changing any of them can move the peak, so the study says "Ideal sensitivity in the Niche". When the top is flat within noise, the result is the Ideal range with a flat-top status, not a peak (ADR-0012); for such a Player this narrows the rejection of the near-peak plateau above.
