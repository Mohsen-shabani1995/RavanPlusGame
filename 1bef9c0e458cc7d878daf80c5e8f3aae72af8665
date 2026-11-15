# R229 focused regression

2026-11-15. Fictional isolated browser contexts; the real player's browser/save was not modified by these tests.

## Browser paths

`node prototypes/phase-01-foundation/qa/round-229/saman-session-continuation.mjs`

Two paths passed with zero browser runtime errors:

1. Existing R226 work at SAM1 main turn7, support step3, route=supervisor and received=true. The old work and10 earlier encounters remain byte-equivalent as structured data. The conversation displays the ordinary Continue button without a consultation panel. Weak choices at main turns8 and12 do not reopen the removed workflow. SAM1 saves as encounter11 and weekly supervision becomes available.
2. New unanswered SAM1 assessment. Two short questions remain in the ordinary conversation. Reload after each question preserves choices; the final response must be acknowledged before continuing. The same remainder of SAM1, record submission and supervision transition succeed.

Both paths have no new supervisor-report-SAM1 notice, no consultation receipt controls, no fabricated10:00 follow-up in the generated note, and no new safetyActions claiming full support. Completion survives reload. The existing receipt is retained as prior history, not newly created by the test or the new UI.

Results: `saman-session-continuation-results.json`. Images: `legacy-continue-without-consultation.png`, `fresh-continue-without-consultation.png`, and corresponding completed/ready-for-supervision views. The legacy continuation image was visually inspected: ordinary dialogue layout, visible Continue, portrait unobscured, no notification workflow.

## State validation

`node --experimental-vm-modules prototypes/phase-01-foundation/qa/round-229/brief-assessment-replay.cjs`

12 replay states and39 rejection checks passed for SAM1/2/3. Missing final acknowledgement on the new mode was initially accepted; the parent fixed this by requiring assessmentReviewed=true for assessment-r229. The test then passed. Unknown mode, incomplete/mismatched choices, fake receipt/coordination, invalid step and fabricated full-support action are rejected. Legacy partial assessment and R228 assessment prefixes remain readable. Unrelated newly flagged findings are not suppressed by the SAM1 turn8/12 exception.

This is technical regression evidence for the listed paths. It is not independent clinical validation, all possible branch coverage, or a claim that suicidal ideation never needs urgent assessment.
