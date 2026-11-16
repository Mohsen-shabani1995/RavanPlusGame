# Chapter-four source, history and save verification

Scope: lightweight review prototype, round 234. This is not production storage, clinical validation, or a browser playtest.

## Implemented

- A fresh chapter-four review creates an isolated run and key under `ravanplus-p4-r234:`. Explicit `saved` resumes that run. Nothing writes to chapter-one, two or three keys.
- Real continuation requires a valid, completed current chapter-three save. Multiple eligible saves require explicit selection; the loader does not choose the most recently written or first key. Older unsupported source versions remain intact.
- The fictional review source contains 58 prior clinical summaries (12 + 20 + 26), 144 case supervision/learning entries, 12 weekly growth entries and the corresponding 58 completed-visit financial rows. All are labelled fictional. Creating this source does not read an existing player's browser state.
- Actual source transfer copies every available inherited note, supervision and growth entry, and the latest chapter-three clinical revision with its original/revision chain. Earlier revisions absent from the chapter-three source are not invented. Chapter-three resume experience transfers only when its prior flag was earned.
- Niloufar and Kamran remain in history with their source narrative and state. Mahin's chapter-three absence remains unknown-outcome history; her new meeting is a separate return. Mahtab's old case ID maps to `MHT`, so her notes are not merged with Mahin (`MAH`).
- Cumulative numbering distinguishes actual player meetings from the referrer's three Nima and two Parisa contacts. Coordination contacts do not earn a treatment fee or increment the following treatment number.
- Chart readers show clinical summaries and latest edits, not entire dialogue transcripts. Edits to inherited notes append chapter-four revision records; the transferred source text remains intact. Supervision, per-case learning/personal notes and therapist growth remain separate records.
- Income is calculated from unique completed therapy encounters only, at 100 game credits gross, 50 center and 50 player. A scheduled visit, supervision, privacy event, pending appointment or coordination contact earns no fee. Existing prior expenses are retained; no new expense is guessed.
- Import validates bounded structure, dates, duplicate IDs, histories, financial sums, prior agreements, chronological encounters, supervised progression, exact authored cue/choice/reply/feedback/branch/effects, privacy sequence and acknowledgement, publications, actual receipt consent, and ending continuation. Free-text clinical accuracy and file authenticity are not established by these checks.
- A draft freezes the encounter context. A medical receipt first reviewed on story day 31 cannot retroactively change a day-22 encounter. Acceptance of a task, actual performance and outcome remain separate.
- Import forks a new storage key while retaining the original run ID and deterministic dialogue. Restart first stores and verifies a snapshot, then creates a fresh fictional run. Invalid files or failed writes do not overwrite earlier runs.

## Evidence

Run from this prototype folder:

```text
node --experimental-vm-modules qa/round-234/storage-inheritance.cjs
node --experimental-vm-modules qa/round-234/validate-completed-file.cjs
```

The synthetic walkthrough exercises 68 eligible meetings in the continue-active branch, eight supervision reviews, confidentiality preservation, later patient notification, two authored professional posts, a consent-based medical receipt, and the ending bridge. The no-receipt-until-day-31 path separately verifies that previously spoken answers remain unchanged. Other assertions cover partial-session resume, inherited-note edits, no-fee coordination, duplicate/forged records, early ending, multiple chapter-three sources, quota failure and source-preserving restart/import.

Machine-readable evidence: [storage-inheritance-results.json](storage-inheritance-results.json). The clearly fictional [completed-fictional.json](completed-fictional.json) is generated for the parent's ending visual review. The separate file validator rereads it from disk against current imports, rather than trusting the in-memory state used to create it.

No real browser storage or private player records were read by these checks. Browser layout, exhaustive combinations of every clinical branch, independent clinical review, production authentication and server persistence are outside this evidence.
