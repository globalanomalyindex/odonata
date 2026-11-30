# Fitness is net capture rate

Fitness is Captures per minute in the Niche, with each Miss costing a fixed time penalty. It folds speed and accuracy into one rate without hand-tuned weights, and the miss penalty plays the role a failed strike's energy cost plays for a dragonfly. A rate was chosen deliberately: in the one controlled FPS sensitivity study, time-to-target was flat across a 4x band of sensitivities while throughput, a rate, still separated every adjacent level (motor-control research note, ticket #2), so a rate is what gives ADR-0001's peak a chance of being resolvable.

## Considered options

- **Capture ratio alone**: rewards slow, careful play; highest at the lowest sensitivities in prior work.
- **Time to capture alone**: flat across a wide band, so it cannot locate a peak.
- **Weighted speed-accuracy composite**: works, but the weights are arbitrary and invite tuning toward a desired answer.

## Consequences

In the Niche, the fixed time penalty is a Lockout fixed in the Player's own latencies, and the minutes are Fitness-clock minutes, which leave out the pause between Prey (ADR-0014).
