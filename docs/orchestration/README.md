# Orchestration record

How the agent team behind this case study was run, kept as it happened so the case study can show it.

- `events.jsonl` is the record: one JSON object per line, appended at every dispatch, intake, review, decision, stop, and merge. Fields: `ts` (UTC), `seat` (from `docs/agents/org.md`), `model`, `action`, `ticket` (issue number or null), `summary` (one or two sentences on what happened and why it was the right move), `artifacts` (paths or URLs). Add `duration_s` and `tokens` when the harness reports them.
- `narrative.md` holds the story at each milestone: what the team structure made possible, the calls the orchestrator made (including stops and re-scopes), and what that bought. It cites events rather than repeating them.

Actions: `commission`, `setup`, `charter`, `publish`, `brief`, `dispatch`, `report`, `intake`, `review`, `decision`, `rescope`, `stop`, `merge`, `grill`, `adr`, `glossary`.
