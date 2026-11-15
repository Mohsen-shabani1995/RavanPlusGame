# R230 — Continuing-case dialogue and continuity audit

Date: 2026-11-15. Scope: the current local review prototype, not a clinical certification or production release.

## Scope and evidence

The audit read the **resolved current dialogue**, including the patient cue, all therapist choices and their patient responses, for every P3 encounter of ARA, ROZ, FAR and SHI. This avoids mistaking historical Markdown or the pre-patch arrays for the running content. The extractor is `prototypes/phase-01-foundation/qa/r230-export-continuing.cjs`; its output is `CONTINUING-CURRENT-RUNTIME.json` in this folder.

| Case | Contacts read | Turns | Choices | Fictional duration |
|---|---|---:|---:|---|
| آرش / ARA | 6, 7, 8 | 39 | 117 | 45 minutes each |
| روژان / ROZ | 4, 5, 6, 7 | 52 | 156 | 45 minutes each |
| فرهاد / FAR | 4, 5, 6, 7 | 52 | 156 | 45 minutes each |
| شیوا / SHI | 3, 4, 5, 6 | 52 | 156 | 45 minutes each |
| Total | 15 | 195 | 585 | — |

All 195 main-path cues and all 585 main-path choice/response pairs were read. Four agreement profiles were exported per encounter (prior agreement yes/no × preferred/nonpreferred selected during the current encounter), and their changed cues/choices/responses were compared. These are 60 selected traversal profiles, **not exhaustive mixed-branch coverage**. Clinical rationales were examined selectively, especially changed branch feedback; not every rationale was independently revalidated against a full textbook passage.

The final P2 encounters ARA5, ROZ3, FAR3 and SHI2 were read from the R226 rendered audit input, including their preferred path, plan and closing. The current continuation metadata and case/protocol documents were compared with those plans. P3 `p3PriorAgreement`, `p3SupervisionSummary`, `p3ReviewEvidence`, `PhaseThreeSupervision.tsx` and `PhaseThreeEnding.tsx` were inspected for the actual follow-up and report behavior. No source was edited by this audit worker.

## Main-path assessment

These sessions are not four-question placeholders. Each currently has 13 turns with a current-state opening, prior-experience review, a focus connected to that case, explanation or intervention, a specific choice about the next step and a closing. The four continuing cases remain distinct:

- **ARA:** P2's early-day function, sleep, grief and self-criticism continue into ARA6. ARA6 examines the meaning of guilt after a moment of enjoyment, withdrawal and a small evening preparation step. ARA7 reviews that step and works on hindsight guilt and asking for support. ARA8 reviews function, remaining sleep/concentration difficulties, the client's experience of therapy and whether to continue. It does not erase grief or claim complete recovery.
- **ROZ:** P2's short contribution in a familiar work group is reviewed in ROZ4, with a consensual one-minute in-session experiment and debrief. ROZ5 distinguishes necessary work preparation from overreliance on a word-for-word script and post-event rumination. ROZ6 moves to a manager/unfamiliar authority figure, including saying that an answer needs checking and distinguishing work follow-up from reassurance. ROZ7 reviews participation and remaining impairment, then selects a further graded situation. Anxiety remaining is not treated as total failure.
- **FAR:** FAR3's monitoring and planning are not mislabeled as an already-completed bodily exposure. FAR4 develops a selected short journey; FAR5 reviews checking and proximity to an exit; FAR6 incorporates a new bank-queue episode and an unresolved health follow-up; FAR7 preserves both travel limitations and the unknown result. Current source history supports panic/avoidance following frightening bodily symptoms, not an invented qualifying traumatic event. A PTSD diagnosis should not be added merely because an older discussion used that label.
- **SHI:** P2's work/bed boundary and approximate diary continue into SHI3. Sleep opportunity is separated from wakefulness despite opportunity; fatigue is separated from unintentional sleep. SHI4 adds adapted stimulus control, clock-checking and environmental safety. SHI5 addresses catastrophic predictions about the next day and realistic workload adjustments. SHI6 reviews partial change and remaining needs, rather than treating six contacts as automatic completion of CBT-I.

The no-agreement branches generally preserve refusal and nonexecution rather than inventing homework success. ROZ4 specifically distinguishes agreeing to an in-session experiment from agreeing to an activity between sessions. The month ending preserves active cases and notes that chapter four is not playable in this prototype.

## Specific remaining findings

### C01 — Feedback uses the wrong branch rationale (P2, confirmed content defect)

In `ARA6-02`, choice `ARA6-2-c`, when `priorAgreement=false`, the rendered therapist text is **«فعلاً فقط بگویید این هفته خوب بود یا بد.»** The inherited rationale still says **«شمارش بدون زمینه برای فهم مانع کافی نیست؛ عدد جعل نمی‌شود.»** No count is requested in this branch. Because supervision displays the stored rationale, the mismatch is visible in corrective feedback.

Action: supply a branch-specific reason about reducing a varied week to a good/bad label and failing to examine the barrier. Keep the original counting rationale for the original counting choice.

### C02 — Patient response retains an absent antecedent (P2, confirmed branch defect)

In `SHI5-01` with `priorAgreement=false`, the cue says no proposed routine was carried out and describes varying nights. The nonpreferred choice `SHI5-1-c` still elicits **«آن دو شب برایم فرق داشت.»** The two better nights were removed from the no-agreement cue. This creates the exact question/answer mismatch the user asked to eliminate.

Action: replace that response in the no-prior branch with a statement that nights differ naturally and there is no outcome of an untried routine to judge.

### C03 — Closing promises a calendar appointment not demonstrated in this prototype (P2, confirmed text/UI inconsistency)

`ARA8-13` says **«وقت بعد و هدف‌ها در تقویم شما مشخص است»**; `SHI6-13` says **«وقت بعد در تقویم ... مشخص است»**. The current P3 calendar contains P3 encounters and the ending explicitly states that P4 is not yet playable. This audit found no P4 appointment creation attached to either closing.

Action: state that the agreed next goal and need to coordinate the next appointment are retained, unless a real future appointment is actually represented. Do not claim a date was scheduled merely because a next-step narrative exists. Parent should verify the integrated UI/calendar before closing this item.

### C04 — Newly disclosed balance difficulty is not explicitly followed up (P2, clinical continuity gap; expert review still needed)

`SHI4-08` introduces uncertain night-time balance difficulty, asks about onset/daytime symptoms and leaves the cause and health review unresolved. `SHI5-03` then reports moving to **«همان صندلی امن»**, while the preferred therapist answer immediately evaluates the sleep experience. SHI5's health question discusses medication/respiration but does not explicitly return to the newly disclosed balance issue. This does not prove that a fall occurred or that movement was necessarily unsafe; the preceding plan is conditional on safety. It does mean a clinically relevant open issue has no clear follow-up before the example assumes use of the chair.

Action: first establish what happened with the balance concern and whether the transfer was actually safe. If unknown or unsafe, retain the issue and use a safe adjusted plan; do not silently infer that the review was completed. Keep this as a proportionate follow-up, not an automatic emergency interruption.

### C05 — Two local language/clarity defects (P3, confirmed)

- `FAR6-02`, preferred response: **«وارسی کمترشدن کامل نبود»** is malformed. A natural patient phrase should describe what actually changed, for example reducing checking only some of the time, without inventing a success amount.
- `FAR7-07`, preferred therapist text: **«این سه مورد»** does not name its measures in that sentence; several nearby lists contain different numbers of items. Name the intended aspects (e.g. journeys/avoidance/checking) explicitly.

### C06 — Historical protocol document still claims a 90-minute appointment (P2, documentation drift, not current runtime bug)

`docs/game-design/phase-3-adult-individual/continuations/CONTINUATION-CLINICAL-PLAN-V1.md:23` calls ROZ4 the sole 90-minute contact, and line 27 lists `ROZ4 / 90m`. All current runtime contacts are 45 minutes following the later direction. This round-109 document remains labeled with the earlier content approval and must not be mistaken for the active dose schedule.

Action: preserve historical approval and add a clear supersession note/current schedule pointer. A 45-minute game appointment does not, by itself, establish fidelity to a complete named CBT protocol; the adapted contact plan still needs independent clinical review.

### C07 — Corrective feedback exists, but month-level synthesis remains limited (P3, educational design limitation)

Weekly supervision includes all selected nonpreferred decisions, their actual patient response, the stored rationale, a branch-resolved preferred response, a case note and a learning action. It is therefore more than a generic positive comment. However, `p3SupervisionSummary` extracts only the first review and first formulation from the **last encounter** being summarized. `ARA8` has no turn tagged `formulation`, so its summary says that a shared formulation cannot be extracted from that part rather than making use of ARA6/7's prior formulation. The history and prior plan remain accessible, which mitigates this; it is not total loss of the chart.

The month report shows counts by educational domain, one good/weak example, the last agreement and the learner's notes. It does not yet independently synthesize the entire longitudinal clinical trajectory for each continuing case. A compact case-specific comparison of baseline → documented changes → remaining needs would better meet the requested professional final synthesis. Avoid assigning invented improvement percentages or declaring competence from counts.

## Additional quality observation, not a blocker

Many distractors are extremely obvious (forced practice, guaranteed cure, inventing normal medical findings). Several patient responses sound like a reviewer correcting the writer rather than a distressed person in treatment: e.g. `FAR7-05-c` **«باید محدودیتش هم در گزارش بیاید»**, `SHI6-07` about making a form appear complete, or `ROZ7-13` about avoiding repeated questions next month. These are understandable teaching devices, but the requested realism would benefit from moving such explanations into Shabani's supervision and letting the patient express the underlying concern naturally. This is an editorial/educational improvement, not evidence that every interaction is clinically invalid.

## Sources and limits

Local reference documents inspected include the continuation clinical plan, source mappings and P2 case bibles for ROZHAN, FARHAD and SHIVA, plus the actual P2 rendered final-contact material. The sources cited by the current authored package include Martell BA, Hope social-anxiety material, the panic manual, the sleep handbook, NICE depression/social-anxiety/panic guidance and NHLBI. **Source IDs alone do not validate every option.** This focused pass did not reread every book in the read-only knowledge base or validate DSM-5-TR/ICD-11 criteria item by item.

The official [NHLBI insomnia treatment page](https://www.nhlbi.nih.gov/health/insomnia/treatment) was successfully checked on 2026-11-15. Its description supports treating CBT-I as a multicomponent course rather than a single sleep-hygiene tip; this does not certify the simulated dose. Fresh attempts to fetch NICE CG159 and CG113 returned HTTP403, so no newly retrieved NICE text is claimed in this audit. Existing local source trace remains available for the later clinical review.

Outstanding independent review covers diagnostic/differential mappings, adequacy of actual protocol dose and adaptation, physical-health open questions, realistic variability of patient responses, and the educational grading of incomplete versus harmful choices. No automated traversal, number of turns or source reference constitutes independent clinical approval.

The reported stop after supervision1 is handled by the parent task and is outside this worker's runtime-fix scope. This report records findings before the parent's final fixes; it must not be read as a post-fix acceptance certificate.
