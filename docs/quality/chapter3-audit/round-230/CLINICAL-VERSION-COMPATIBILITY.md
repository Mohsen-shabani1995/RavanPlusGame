# Clinical dialogue compatibility — R230

Scope: the existing local review prototype. This is state/continuity verification, not clinical validation or approval of production architecture.

## Representation

- Save container revision and storage key remain `p3-r226`; chapter exports remain compatible with the current loader.
- Each new `P3Draft` receives `clinicalRevision: 'r230'` when it is created. Completion copies it into `P3Attempt`.
- Missing `clinicalRevision` and explicit `r226` mean the historical R226 script. This includes an existing draft with zero answers. Loading never relabels or clears historical attempts/drafts.
- `phaseThreeClinicalR226.ts` is the immutable 26-encounter snapshot captured from the original generated scripts before adding R230 overlays. The original authoring modules remain in the repository. Production imports use the snapshot once, rather than importing a second generated copy.
- `phaseThreeClinicalVersions.ts` resolves the script. Calendar metadata/order stays identical. Current text is chosen only for encounters not started yet.
- Validation reconstructs each answer from its actual preceding answers, using the session's own script. All original cue/text/response/reason/preferred/plan/scope/intervention/safety values must match. Unknown revisions, mixed answer IDs, changed scoring or changed clinical meaning are rejected.
- Supervision evidence, the corrective preferred option, learning links, summary, draft notes and the end-of-month report must use that same resolver. Saved original answers are never reinterpreted against newer text.
- Goal hints also follow the encounter's revision through `phaseThreePlayerGoalVersions.ts`. A historical draft/attempt gets the historical orientation, while an unstarted encounter gets current goals. Player-written goals remain unchanged. This applies to the calendar, chart and conversation reminder.
- A raw backup of an existing legacy save is retained at `:before-clinical-r230` before it can gain new-session content. Existing raw backups are not overwritten. Current duplicate-review recovery retains its separate raw backup and never merges different notes.

## Prior-session bridge

A new session following a historical predecessor reviews the plan that was actually authored before. `p3EncounterForSave` derives the predecessor revision from its immutable saved attempt. R230 SHI6 after historical SHI5 uses `adaptR230Shiva6ToLegacyPrior`; R230 SAM3 after historical SAM2 uses `adaptR230Saman3ToLegacyPrior`. These adapters never modify past answers, notes or agreements. The same deterministic variant is used in session rendering, validation, supervision and ending. A future release must preserve the R230 variants too.

## Evidence available

- `qa/round-230/clinical-version-compatibility-results.json`: complete historical save retained byte-equivalent; all 26 historical scripts equal the original generators; zero-answer and partial drafts preserved; new encounter receives R230; mixed old/new completion; forged/mixed content rejected; historical supervision correction preserved.
- `qa/round-230/clinical-version-browser-results.json`: isolated browser verifies raw backup, old zero-answer/partial draft, new revision tagging, exact pause/reload, version carried into completed attempt, next appointment and exact mixed import.
- `qa/round-230/clinical-version-cutover-matrix-results.json`: all 27 historical stopping points (0 through 26 completed encounters) validate and preserve their original attempt prefix, then complete the remaining sessions with contextual R230 scripts and all four supervision records. All 26 next-slot historical zero-answer drafts remain historical. This is deterministic synthetic progression, not 27 full UI playthroughs.
- `qa/round-230/case-supervision-persistence-results.json`: four distinct case-specific notes written through supervision UI, saved, reloaded and visible under the correct case/week; no contamination from another case or the global therapist growth note. Next-session chart also shows the right case note.
- `qa/round-230/session-supervision-note-browser-results.json`: selected SHI5 shows the matching week-three note inline; SHI4 shows week two; the next presession chart retains the right note after reload and in the explicit supervision-note tab.
- `qa/round-230/goal-version-browser-results.json`: historical versus new SHI6 goal hints on calendar, chart and conversation, with the player-written goal preserved.
- `qa/round-230/supervision-afterfix-results.json`: all four weekly submissions, duplicate click protection, reopening, reload, direct missing-field links and safe duplicate-review recovery.

These tests use independent browser contexts and fictional fixtures. They do not import or mutate the real in-app-browser save, and do not constitute an end-to-end clinical validation of all dialogue branches.

Pre-edit source copies: `prototypes/phase-01-foundation/qa/round-230/before-clinical-version/`.

Historical snapshot SHA-256: `ADF2C24D2E84AF4E4FC0E61D2AEEF773B0DAB84FA66CCE02D7DFB7B26D586C0F`.
