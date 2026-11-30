# Orchestration narrative

## Milestone 0: standing up the team (2026-11-30)

The study opened with structure before any research or code. In one round of four questions the PI and orchestrator fixed the tracker (GitHub Issues), the triage vocabulary, the domain-doc layout, and the constitution file. The orchestrator then wrote a charter that treats the agent team like a small research-engineering org: one study lead who owns `main`, a Chief Architect seat on the strongest model held back for genuinely hard calls, a normalizer that every brief and report passes through, specialists who each own a path and a question, reviewers who see artifacts but never the reasoning behind them, and an integrator for merges.

Two choices are worth calling out. First, every claim in the case study carries an evidence level from E1 (peer-reviewed source opened and read) to E5 (hypothesis), so the final text can be honest about which statements rest on biology, which on our own data, and which on inference. Second, the stop rules are written into the charter rather than left to judgement: budgets and stop-when on every brief, one re-scope per ticket, closed questions only for research.

The first three tickets went out in parallel (events for tickets 1-3): neuroethology, motor control, and calibration. Each is a closed question with checkable acceptance, run text-only so no worktree overhead was spent on work that writes no code. While they ran, the orchestrator began grilling the PI on the design questions that did not depend on their answers, so neither track waited on the other.

## Milestone 1: from research to verified designs and the first code (2026-11-30)

Within one working day the team went from three open research questions to two invented methods, each independently verified, and a merged, tested estimator. Seven seats did the work; the orchestrator wrote none of the research and none of the analysis code.

**Research in parallel, grilling in parallel.** The three research tickets ran in the background while the PI was grilled on decisions that did not depend on them, so neither waited for the other. Each report went through normalizer intake before it touched `main`. The normalizer kept paying for itself in ways a single long-running agent would not: it caught a proposed unit that would have broken ADR-0002, an "evasive" in an ADR where the evidence said "erratic", an error figure that mixed a half-range with 1-sigma values, and a dragonfly-derived criterion that would quietly have favoured the lowest sensitivities.

**The PI moved the goalposts, and the structure absorbed it.** Mid-stream the PI ruled first the keyboard, then every physical object, out of Calibration. Because the constraint lived in one ADR and one glossary entry, the change was a two-file edit plus a re-brief; the verifiers already compiled for the old rule were held, not wasted. When the PI asked for Fable to lead the novel research rather than synthesise helpers' work, the design-cell pattern gained a "Fable-led variant" in the charter within minutes and has been reused for both cells.

**Two Chief Architect memos, two kinds of honesty.** The Calibration memo answered the PI's own question ("could tracking mouse against cursor movement work?") with a dimensional-analysis proof that it cannot, then invented a gravity-based method in which the mouse becomes its own accelerometer. The algorithm memo scaled the dragonfly's hunt to each player's own latency and, unprompted, stated the one condition under which its targets fail. Both returned explicit rulings for the PI instead of assuming answers.

**Verification that changes things.** The scaling-law verifier refused to trust a summarising fetch tool and read raw PDF text, found independent support (Martin et al. 2021) that is also prior art, and sized four weaker parameters. The Statistician turned the Chief Architect's unsaved scratch numbers into a deterministic TypeScript package: 9 of 14 headline numbers reproduced, the chosen design beat both alternatives, and five findings were new, including that the session targets need peakedness of at least 0.15 rather than 0.12 and that one proposed first experiment would take 46 sessions. An independent code reviewer, given the code and the brief but not the author's conclusions, verified the statistics line by line and caught one unfair baseline; the fix was one re-scope, and when the fair baseline turned out no better, the orchestrator stopped and recorded the caveat rather than looping.

**Knowing when to stop.** Three times the orchestrator held work rather than spend it: the Calibration verifiers wait for the PI's admissibility rulings; the parameter fixes from two verifications wait for one consolidation pass instead of two; the Chief Architect's final pass waits for the PI's answers so it revises once, not twice.

Events: see `events.jsonl` from 14:26 to 18:28.
