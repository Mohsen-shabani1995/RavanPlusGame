# Independent bounded review of root authored patches

Scope: read six `dialogue/root/CASE-*.json` patch sets against their exact `consultation-inputs` cue and selected response. This is a sentence-neighborhood check, not all-branch clinical validation or runtime testing. No root file was edited. Findings were sent to root for adjudication; later root changes may supersede them.

1. `CASE-P1-05-MAHTAB.json`, patch 0, `/current_early_dialogue/0/base/nodes/1/choices/0/text`: revised question asks **how each stressor affects her**, while retained response repeats seven weeks and the two stressors. Pair the response with that question, or make the question an accurate reflection instead of asking for details the response does not provide. Do not invent a past event to fill it.
2. Same file, patch 1, `/current_early_dialogue/0/base/nodes/2/choices/0/text`: revised question asks **how ordinary tasks feel**, retained response repeats slow design/no walking/no friend. The existing opening already supplies numbness and simply getting through the day; a suitable response can draw on that disclosed experience without changing diagnosis or severity.
3. `CASE-P2-05-MAHIN.json`, patch 11, `/current_early_dialogue/3/base/nodes/9/choices/0/text`: asks a specific suitable time and contact channel, but response only gives wish to continue and private phone message. Keep exact time explicitly pending or split the time question into the scheduling step; do not mark it answered.
4. Same file, patch 3, `/current_early_dialogue/1/base/nodes/4/choices/0/text`: response still begins «نه، کارها تمام نمی‌شوند» although revised question is no longer yes/no. Minor fluency issue: remove «نه» or align the wording.

Not defects on available evidence:

- Niloufar's coffee/sleep wording is supported by the current cue in `R226-N3-02`; it is not fabricated previous homework.
- The two-business-day coordination phrase has an authored history in `PHASE1-ROUND207-CONVERSATION-AND-CLOSURE.md`; it must remain a scheduled coordination duty, not an assertion that contact occurred. It must never delay the distinct immediate safety route.
- Paired text/response patches must be reviewed together; reading only the new question against the obsolete response produces false positives.
- Weak choices deliberately retain the wrong assumption so that supervisor feedback can explain it. They must not be silently rewritten into appropriate choices without revising effects and scoring.

Integration check: old feedback strings can quote the previous question/response. A new attempt must freeze the actual revised cue, selected text, rendered reply and reason. Old attempts preserve their old revision; never replace their history with the new script.
