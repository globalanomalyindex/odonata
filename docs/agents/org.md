# Organisation

How this study is run: who decides, who builds, who checks, and how text moves between them. Modelled on a small research-engineering team.

## Roles

| Seat | Who | Model tier | Owns | Produces |
| --- | --- | --- | --- | --- |
| Principal Investigator | the human | — | scope, what the case study claims publicly, publishing | decisions |
| Orchestrator (study lead) | the main Claude Code session | session model | the plan, the ticket graph, `GLOSSARY.md`, `docs/adr/`, `docs/agents/`, `CLAUDE.md`, `main` | briefs (intent), accept/reject, stop calls |
| Chief Architect | subagent | `fable`, effort `xhigh` | nothing on disk | design memos for hard calls; the orchestrator turns them into ADRs |
| Normalizer | subagent | `sonnet` | nothing on disk | canonical briefs and canonical reports |
| Specialists | subagents, one per ticket | per role, below | their owned paths only | reports, and work in their worktree branch |
| Reviewers | subagents, fresh context | per role, below | nothing on disk | review findings |
| Integrator | subagent | `sonnet` | merge mechanics | merged branch with green checks, or an escalation |

The Chief Architect is called only for hard design and engineering calls: the sensitivity estimator, the test protocol, the calibration method, and any engineering problem two specialists failed at. Everything else stays below that tier.

### Design cells

The study's two novel problems (the algorithm that turns dragonfly research into the Niche and Selection, and reference-free Calibration) each run as a design cell. In phase one, two `opus` helpers each propose candidate solutions in isolated contexts, blind to each other, so their ideas are independent rather than anchored on one another. In phase two, the Chief Architect (`fable`, `xhigh`) reads both proposals and the research notes and writes the design memo: the chosen design, its evidence, its risks, and draft ADRs. The memo goes through normalizer intake, then to the PI as a grilling round before anything is built.

| Cell | Helper 1 | Helper 2 |
| --- | --- | --- |
| A: algorithm | Bio-inspired systems researcher: Niche designs scaled from dragonfly conditions | Adaptive-experimentation researcher: Selection under noise and adaptation |
| B: Calibration | Sensing & HID inventor: new Self-reference methods | Metrology statistician: fusing weak references into one estimate with honest uncertainty |

**Fable-led variant.** When the problem is open invention rather than choosing between known approaches, the order flips at the PI's direction: the Chief Architect leads phase one as researcher, the two `opus` helpers verify its top candidates in phase two (prior art; physics and API feasibility), a hardware spike on the PI's setup follows, and the Chief Architect finalises only if verification changes the ranking. Cell B runs this way.

### Specialists

| Role | Model | Owned paths | Expertise |
| --- | --- | --- | --- |
| Neuroethologist | `opus` | `docs/research/neuro/` | dragonfly interception: sensing, neural circuits, steering control, ecology and development |
| Motor-control scientist | `opus` | `docs/research/motor/` | human aiming: control-display gain, submovements, Fitts' law, motor noise, prior sensitivity studies |
| Input & calibration engineer | `opus` | `docs/research/calibration/`, `packages/calibration/` | HID, raw input, sensor DPI, display geometry, cm/360 |
| Engine engineer | `sonnet` | `packages/niche/` | the Niche: Prey simulation, rendering, frame timing, input capture |
| Netcode & latency engineer | `sonnet` | `packages/telemetry/` | end-to-end latency, timing jitter, prediction models, data capture and transport |
| Statistician | `opus` | `packages/analysis/` | the estimator, simulated players, analysis, power |

Research specialists return their report as text and write nothing; the orchestrator commits the normalized research note into their owned path. Code-writing specialists work in an isolated worktree on branch `agent/<role>/<issue#>`.

Visual UI and UX decisions go through the design council before any brief is written: the orchestrator consults `/frontend-design:frontend-design`, `/emil-design-eng`, and `/mattpocock-skills:ask-matt`, and the brief carries the resulting spec.

### Reviewers

| Role | Model | Checks |
| --- | --- | --- |
| Science reviewer | `opus` | method soundness, every claim against its evidence level, every E1/E2 citation opened and matched |
| Code reviewer | `sonnet` | `/mattpocock-skills:code-review` axes: repo standards and the brief's spec |

Reviewers receive the artifact and the brief, never the specialist's reasoning or the orchestrator's opinion of it.

## Protocol

Text moves along one path. Specialists never address each other; shared knowledge reaches them only as accepted artifacts on `main` (glossary, ADRs, research notes).

1. **Intent.** The orchestrator states the goal and why it matters to the central question.
2. **Brief.** The normalizer compiles the intent into `templates/brief.md`: glossary terms, binding ADRs, owned paths, checkable acceptance, budget, stop-when. Skip this pass while `GLOSSARY.md` and `docs/adr/` are both empty; the orchestrator fills the template directly.
3. **File.** The orchestrator files the brief as a GitHub issue and dispatches the specialist with the brief as its whole context.
4. **Report.** The specialist returns `templates/report.md`.
5. **Intake.** The normalizer canonicalises the report: glossary terms, evidence levels on every claim, ADR conflicts, contradictions with other accepted reports, decisions needed.
6. **Gate.** Reviewers run when the brief names them.
7. **Decision.** The orchestrator accepts (commit or merge), or re-scopes once.

The orchestrator appends one line to `docs/orchestration/events.jsonl` at every step above, and every stop, merge, ADR, and glossary change, and writes a `narrative.md` entry at each milestone. Format in `docs/orchestration/README.md`. The record is part of the case study: it shows how the team was run.

## Model tiers

`opus` and `sonnet` resolve to the newest available release of each. Set `effort` only for the Chief Architect (`xhigh`); every other agent runs at its default.

## Stop rules

- Every brief carries a budget and a stop-when. At either, the agent stops and reports with `Status: partial`.
- Research budgets count fetches (any retrieval of a page or file: WebFetch, curl, API reads) and searches separately; the brief states both.
- Research briefs ask closed questions: an answer, a confidence, sources. A survey without a question is not a brief.
- One re-scope per ticket. A second miss means split it or drop it.
- A ticket that no longer serves the central question closes as `wontfix`.
- The orchestrator does the work itself when a handful of tool calls settles it.
