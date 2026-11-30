# The estimand is the current Fitness peak after Warm-up, in the published Niche

Selection estimates the Counts per 360 at which the Player's Fitness peaks now, after Warm-up, in the published Niche. A lasting edge from Familiarity with the Current sensitivity is part of that Fitness: it is measured and reported, not corrected away (PI, grilling round 5). This is not the short-term adaptation ADR-0006 guards against, which the Warm-up absorbs; it is the lasting edge of long use. When a Player adopts a Provisional result between Generations, the value in use is recorded; the estimand is still the peak now.

## Considered options

- **Extrapolating each Candidate's learning curve to its asymptote.** Rejected: that predicts Fitness instead of measuring it (ADR-0008).

## Consequences

The result may sit closer to the Current sensitivity than a long-run best value would. The report says so, and the Benchmark's three arms show what the difference is worth.
