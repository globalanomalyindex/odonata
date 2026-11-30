# Selection locates the peak with a Sweep and ends one of three ways

Each Generation places a small set of blind Candidates across a Window of Counts per 360 around the current estimate and visits them in a Sweep, there and back. Each Visit is a Warm-up and one scored Deck. The Ideal sensitivity is the peak of a curve fitted to all measured Fitness so far. The Ideal range is a 90% confidence set for that peak (PI, grilling round 5), widened toward the label's coverage, checked against Simulated players at the Generation where the result is reported; until that check passes for confirmed results, a confirmed range is not described to Players as 90%. A Candidate survives while it lies inside the Ideal range. The Survivors centre and scale the next Generation's Window, which never shrinks below a floor, so its edge Candidates keep the lever arm that locates the peak. Data from Candidates that did not survive stay in the fit.

A result is reported after every Generation, Provisional at first, and the Player may use it between Generations (PI, grilling round 5). Selection ends in one of three ways. Confirmed: the Ideal range is narrow and the Ideal sensitivity is stable. Flat top: the peak is not located and the Fitness curve is credibly too shallow to locate one; the result is the Ideal range and a bound on what a value one Octave from the best gives up. Unresolved: the last Generation is reached with neither. A false peak is a defect; an honest wide range is a result.

## Considered options

- **A tournament on a fixed grid, and optimisation with a Gaussian-process model.** In Simulated-player experiments the Sweep beat our baseline implementations of both. A better-tuned optimiser might narrow the gap, so the study claims no more than that.
- **Random Visit order.** Rejected: higher error at every adaptation time constant tested.
- **Calling the top flat when Fitness is equivalent across the Ideal range.** Rejected: it never fired at a useful margin, and at loose margins it fired on narrow ranges, not flat tops.

## Consequences

The fitted curve cannot see two peaks placed symmetrically in the Window, so the claim is local to the explored span, which is reported. Constants live in the algorithm specification and change only with new Simulated-player evidence (ADR-0006, ADR-0007).
