# Chapter-four verification evidence

All browser tests use a disposable Chrome browser context on a separately launched headless profile. No real player/browser save was exported or modified by QA. `completed-fictional.json` is generated from authored test choices and clearly fictional earlier history.

- `browser-review-results.json`: three-page opening, inherited chart/SUP, first complete treatment encounter, pause/reload, blank notes, personal entry, completion and responsive widths.
- `browser-checkpoints-results.json`: three ending pages and navigation, post-ending note revision with refreshed continuation, first weekly supervision with a real weak-choice snapshot, per-case/growth notes, next appointment, privacy breach stop/lead action/no invented patient notice, final supervision and responsive layouts.
- `storage-inheritance-results.json`: all 68 maximum active-continuation slots, 8 reviews, publication/receipt/privacy/continuation replay, inherited revisions, partial resume, invalid imports, isolated restart and finance. This is pure logic, not 68 manual browser sessions.
- `STORAGE-AND-CONTINUITY.md`: detailed source, save and validation boundaries.
- `reports/round-234/CONTENT-ADAPTER-COVERAGE.json` at repository root: 1,177 resolver paths / 18,802 frozen answers, exact source-byte mapping and bounded unsupported conditions.
- `scripts/check-phase-four-supervision.mjs`: 20 behavioral groups, including ungraded consent/appointment/care-preference controls and disabled deferred features.

Earlier `*-failure.png` captures are retained as debugging history. The initial browser assertions used “فصل سوم” where the actual historical label was “ماه سوم”; initial checkpoint fixture was regenerated after context-field changes; a test prefix omitted same-day visits before the reception event. The substantive post-ending edit/continuation mismatch was fixed by refreshing the continuation snapshot while preserving the original note revision. Final JSON results distinguish the passing run.

Screenshots show fictional review data. Current runtime Vite logs and browser-profile databases are excluded from Git and checkpoints; they are disposable, not clinical evidence. Build reports retain the warning that several chunks are large; no production bandwidth/performance certification is claimed.

Run from `prototypes/phase-01-foundation` with the existing local dependencies. Browser scripts expect dev server `127.0.0.1:5174` and the dedicated test Chrome endpoint `127.0.0.1:9234`; never point them at a user's browser profile.

This evidence does not replace Mohsen's content walkthrough or independent clinical validation.
