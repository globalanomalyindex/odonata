# The Niche is the dragonfly's hunt at the Player's clock

Every time in the Niche is a fixed multiple of the Player's Loop latency, measured once by the Latency probe, clamped, with a fixed fallback when the probe is unreliable. Every angle is in camera degrees at the horizontal field of view of the Player's main game, fixed for all of Selection, and is not scaled. The multiples are dimensionless numbers taken from measured dragonfly hunts: the Slip number, the Turn number and the Cycle number. Raw dragonfly speeds are never used. The Niche is fixed per Player for the whole of Selection, and its definition (Deck, numbers, clock, field of view, Miss rule) is published with every result. Values live in the algorithm specification.

Two of the numbers are weaker than the third. The Turn number is an upper anchor: it comes from three-dimensional turning of prey in flight, and its two-dimensional equivalent is at most that. The time between a Prey's turn reversals has no dragonfly measurement behind it and is a design parameter. The idea behind the Slip number is not ours: Martin et al. 2021 (Oikos, DOI 10.1111/oik.08143) showed in a pursuit model that miss distance in prey body lengths scales with prey speed times the predator's delay. What is ours is anchoring the ratios on dragonfly data and playing them at a human Player's own latency.

## Considered options

- **Raw dragonfly numbers.** At human latency the Prey crosses many of its own diameters per latency and cannot be tracked.
- **One population latency for everyone.** Kept as the fallback only.
- **Scaling angles by the Player's precision.** Rejected: precision depends on the Candidate under evaluation, so the Niche would differ between Candidates.

## Consequences

Fitness is not comparable between Players. Ideal sensitivity is defined relative to this published Niche, and the study says "Ideal sensitivity in the Niche"; the Benchmark is the evidence that it carries over to ordinary aiming. The Niche needs unadjusted mouse counts; where the operating system alters them, Counts per 360 is undefined and the session is refused or flagged.
