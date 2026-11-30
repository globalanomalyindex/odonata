# Counts per 360 is the core unit

Every Candidate, Fitness record, and result is stored in Counts per 360. It is exact, needs no knowledge of the mouse's DPI, and converts directly to any game's In-game sensitivity through that game's yaw per count, so a result is usable even when Calibration fails. cm/360 is derived at the edge, only when Calibration succeeds. Most community tools lead with cm/360; we deliberately do not, because it would make every result depend on the least certain measurement in the system.
