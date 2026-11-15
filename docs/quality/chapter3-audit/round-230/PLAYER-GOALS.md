# R230 — Clear session purpose for the player

2026-11-15. Mohsen reported that the short labels below a client's name did not explain whether the visit was for assessment, treatment follow-up, or another purpose. This change is presentation copy in the local review prototype. It does not change clinical dialogue, selected answers, saved notes, supervision rules or storage.

`prototypes/phase-01-foundation/src/phaseThreePlayerGoals.ts` now provides a typed goal/action pair for all 26 P3 encounters. Each calendar card and the next-appointment panel displays **«هدف امروز»** and **«کار تو»**. The same pair is shown above the pre-session chart's tabs, including on smaller screens where the portrait sidebar is hidden. During the session it remains available in a collapsible reminder inside the conversation panel; it is not overlaid on a face.

Examples:

- ROZ4 explains reviewing a work conversation and, only with consent, trying a short conversation in the room and reviewing what happened.
- NIM1 explains continuing from the previous therapist's notes and distinguishing required work checking from repeated reassurance-seeking. It does not imply a new intake from zero.
- SAM1 explains hearing the reason for attending, the course of mood/work difficulties and present support needs.
- ARA8 explains comparing this month's change and remaining sleep, concentration and relationship needs before a shared decision about continuation.

These are an orientation to the authored encounter, not a substitute for the client's agenda or the player's own pre-session note. Follow-up copy asks about execution **or the barrier**, and does not assume homework was accepted or carried out. No copy promises recovery or a definitive diagnosis.

Backup of the three existing files before editing:

`backups/round-230-player-goals-before-20261115-055739/`

Verification:

- `npm run typecheck` passed.
- `node --experimental-vm-modules prototypes/phase-01-foundation/qa/r230-player-goals.cjs` passed: all 26 live encounters map to 26 distinct goals and actions, no stale/missing key, concise copy and nine content-boundary checks (transfer, first visit, experiment consent, medical change, home safety, ending and unexecuted-plan wording).
- Results: `PLAYER-GOALS-CHECK.json`.

These checks establish mapping and compilation, not clinical validation or a visual/end-to-end acceptance. Integrated browser review belongs to the parent R230 task.

## Saved encounter consistency — 2026-11-15 follow-up

The current goal/action map remains unchanged. `phaseThreePlayerGoalVersions.ts` now supplies a frozen 26-encounter historical map and selects copy using the same saved attempt/draft revision as the clinical resolver. An existing unversioned attempt or draft, including an empty draft, keeps its historical purpose; a fresh encounter uses the current purpose. A completed attempt takes precedence over a draft. Calendar cards resolve their encounter from the save before rendering; the next-session panel, chart header and in-session reminder all use the same helper. Player-written goals, notes and answers are untouched, and no revision terminology is shown to the player.

Example: a saved earlier SHI6 remains about work/sleep routine and its previous plan. Fresh SHI6 describes the new optional relaxation/work-boundary discussion. Fresh SHI6 following the historical SHI5 still uses its adapted previous-plan review and the new session's own purpose.

Backup: `backups/round-230-version-aware-goals-before-20261115/`.

Verification: `qa/r230-player-goal-versions.cjs` passed 26 encounters × eight revision states (208 profiles), a mixed-predecessor case, byte-preservation of the current goal map and unchanged personal saved data. `qa/r230-player-goals.cjs` passed 26 distinct current goals/actions and ten content-boundary checks. Typecheck passed. Results are in `PLAYER-GOAL-VERSIONS-CHECK.json` and `PLAYER-GOALS-CHECK.json`. Browser verification remains separately recorded by the integrated QA worker.
