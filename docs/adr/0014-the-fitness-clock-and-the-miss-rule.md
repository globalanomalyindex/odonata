# The Fitness clock counts Prey-available time; a Miss locks the Strike

Fitness is Captures per minute of Fitness clock. The Fitness clock runs while a Prey is available and while a Miss's Lockout is being served; the pause between Prey is not on it. After a Miss the Prey stays and the Strike is locked for a fixed number of Loop latencies. The Lockout is always served in full, so every Miss costs a Player the same time at every Candidate. A Player may Decline a Prey: it leaves when its time runs out, and that time is on the clock (PI, grilling round 5). This is what ADR-0005's "fixed time penalty" means in the Niche.

The Miss rule is part of the definition of Fitness and therefore of the Ideal sensitivity (ADR-0001): a different rule gives a different peak. It was chosen on the literal reading of ADR-0005 (a Miss costs time and nothing else), supported by how well it separated Candidates in a proxy model, not by where the peak lands. It is frozen and published with the Niche before any Player data are read.

## Considered options

- **The Prey leaves after a Miss, with a time penalty.** Closer to a failed dragonfly pursuit, where the prey is lost. But a Miss then costs the Prey as well as time, which ADR-0005 does not describe, and in a proxy model it separated Candidates less well per minute.
- **A penalty fixed in seconds for every Player.** Rejected: every other time in the Niche is in the Player's own latencies (ADR-0011).

## Consequences

The Lockout differs in seconds between Players, as every Niche time does. The peak's sensitivity to the rule is measured on the mechanistic Simulated player and reported. The Benchmark judges whether the chosen rule's peak carries over.
