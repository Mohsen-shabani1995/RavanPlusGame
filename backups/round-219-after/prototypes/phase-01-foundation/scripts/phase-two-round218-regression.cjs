// Meaningful data/state regression; this does NOT stand for a browser or clinical review.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
require('node:module').registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith('.') && !/\.(ts|js|json|cjs|mjs)$/.test(specifier) ? `${specifier}.ts` : specifier, context);
} });
const { phaseTwoEncounters } = require('../src/phaseTwoData.generated.ts');
const { phaseTwoEncountersRound215 } = require('../src/phaseTwoData.round215.ts');
const { phaseTwoEncountersRound217 } = require('../src/phaseTwoData.round217.ts');
const { phaseTwoEncountersRound216 } = require('../src/phaseTwoData.round216.ts');
const { phaseTwoCarePaths, requiresCarePlanClarification } = require('../src/phaseTwoCarePaths.generated.ts');
const { phaseTwoChoices, phaseTwoEvidence, phaseTwoDraft, caseReviewReady, phaseTwoDisposition } = require('../src/phaseTwoClinicalRuntime.ts');
const { shuffledIndices } = require('../src/clinicalRuntime.ts');
const { freshDesk, reviseRecord, latestRecord } = require('../src/deskModel.ts');
const { readPhaseTwoSave } = require('../src/phaseTwoSave.ts');
const { readSave, SAVE_KEY } = require('../src/saveSupport.ts');
for (const version of [0, 2, 3]) {
  global.localStorage = { getItem: key => key === SAVE_KEY ? JSON.stringify({version,state:{step:'phase-two-workspace',probationAttempts:[]}}) : null };
  assert.equal(readSave().version, version, 'Continue must recognize supported stored versions');
}
delete global.localStorage;
assert.equal(phaseTwoEncounters.length, 20);
assert.equal(new Set(phaseTwoEncounters.map(e => e.client)).size, 7);
const allIds = new Set();
const records = [];
let choiceBindings = 0;
for (const e of phaseTwoEncounters) {
  const pathPlan = phaseTwoCarePaths[e.caseId];
  assert(pathPlan && pathPlan.sessions[e.dialogueKey], 'Every encounter must belong to one longitudinal plan');
  const sessionPlan = pathPlan.sessions[e.dialogueKey];
  for (const stage of sessionPlan.commitmentNodes) {
    const node = e.nodes.find(n=>n.id.endsWith(`-${stage}`));
    assert(node, 'Plan gate must bind to an actual dialogue point');
    assert(requiresCarePlanClarification(e.caseId, e.dialogueKey, node.id, e.revision));
    assert(!requiresCarePlanClarification(e.caseId, e.dialogueKey, node.id, 'p2-r216'), 'Do not retrospectively change old-version rules');
  }
  for (const text of [sessionPlan.review,sessionPlan.focus,sessionPlan.practice,sessionPlan.next]) assert(text.length>20);
  assert.equal(e.nodes.length, 13, e.id);
  assert.equal(e.nodes.filter(n => /-K\d$/.test(n.id)).length, 4);
  const archive = phaseTwoEncountersRound215.find(old => old.id === e.id);
  const kIds = archive.nodes.filter(n => /-K\d$/.test(n.id)).map(n => n.id);
  const oldAnswers = [1, 0, 2, 0];
  for (const ids of [undefined, kIds]) {
    const mapped = phaseTwoChoices(e, oldAnswers, ids);
    assert.equal(mapped.filter(x => x >= 0).length, 0, 'Rewritten dialogue must not inherit historical answers');
    const history = phaseTwoEvidence(e, { nodeChoices: oldAnswers, nodeIds: ids });
    assert.equal(history.length, 4);
    history.forEach((r,i) => assert.deepEqual(r.choice, archive.nodes.find(n => n.id === kIds[i]).choices[oldAnswers[i]], 'Historical question and patient reply preserved exactly'));
  }
  const answers = e.nodes.map(n => n.choices.findIndex(c => c.preferred));
  const previous = phaseTwoEncountersRound216.find(old => old.id === e.id);
  const old216 = {nodeChoices: previous.nodes.map(() => 1), nodeIds: previous.nodes.map(n => n.id)};
  const prev217=phaseTwoEncountersRound217.find(old=>old.id===e.id);
  assert.deepEqual(phaseTwoEvidence(e,{nodeChoices:prev217.nodes.map(()=>1),nodeIds:prev217.nodes.map(n=>n.id)}).map(r=>r.choice),prev217.nodes.map(n=>n.choices[1]),'Exact R217 historical content preserved');
  const retained = phaseTwoEvidence(e, old216);
  assert.deepEqual(retained.map(r => r.choice), previous.nodes.map(n => n.choices[1]), 'R216 retains exact spoken text and choice semantics');
  assert(phaseTwoChoices(e, old216.nodeChoices, old216.nodeIds).every(x => x === -1));
  for (const n of e.nodes) {
    assert(!allIds.has(n.id), 'unique stable IDs'); allIds.add(n.id);
    assert(n.domain && n.clientLine.length > 10);
    assert(n.objective.length > 15 && n.legacyId && n.id === `R218-${n.legacyId}`);
    assert(!['می‌توانیم درباره شرایط فعلی روشن صحبت کنیم.', 'پیش از تصمیم امروز، وضعیت فعلی را هم مرور کنیم.'].includes(n.clientLine), 'Therapist transition must not be patient speech');
    assert.equal(n.choices.filter(c => c.preferred).length, 1);
    n.choices.forEach((c, choiceIndex) => {
      assert(c.response.length > 15 && c.feedback.length > 15 && c.text.length > 10);
      const variant = [...answers]; variant[e.nodes.indexOf(n)] = choiceIndex;
      const bound = phaseTwoEvidence(e, {nodeChoices:variant, nodeIds:e.nodes.map(row=>row.id)});
      assert.deepEqual(bound[e.nodes.indexOf(n)].choice, c, 'Each option retains its own reply and feedback');
      const chosenNote = phaseTwoDraft(e, variant, []);
      assert(chosenNote.clientReport.includes(c.response), 'Chosen patient reply reaches the note');
      choiceBindings++;
    });
  }
  const note = phaseTwoDraft(e, answers, []); records.push(note.clientReport);
  assert(note.nextPlan.includes(e.nodes.at(-1).choices[0].response));
  const detail = e.nodes.findIndex(n => n.id.endsWith('-DETAIL'));
  const weakAnswers = [...answers]; weakAnswers[detail] = 1;
  const weak = phaseTwoDraft(e, weakAnswers, []);
  assert(!weak.clientReport.includes(e.nodes[detail].choices[0].response), 'Undisclosed fact must not appear in note');
  const repair = phaseTwoDraft(e, weakAnswers, [e.nodes[detail].id]);
  assert(repair.clientReport.includes(e.nodes[detail].choices[0].response));
  const evidence = phaseTwoEvidence(e, { nodeChoices: weakAnswers, nodeIds: e.nodes.map(n => n.id), repairs: [e.nodes[detail].id] });
  assert.equal(evidence[detail].choice.preferred, false, 'Repair cannot erase initial error');
  assert.equal(evidence[detail].repaired, true);
  const partial = phaseTwoChoices(e, answers.slice(0, 5), e.nodes.map(n => n.id));
  assert.equal(partial.findIndex(i => i < 0), 5, 'Resume first unanswered turn');
  const asset = path.resolve(__dirname, '../public', e.visual.image);
  assert(fs.existsSync(asset), e.visual.image);
  if (e.predecessor) assert(phaseTwoEncounters.some(p => p.id === e.predecessor && p.client === e.client && p.session < e.session));
  const updated = { ...note, nextPlan: 'اصلاح واقعی برنامه پس از مرور با مراجع و حفظ نسخه قبلی' };
  const desk = reviseRecord(freshDesk(), e.id, note, updated, 'روشن‌کردن برنامه پیگیری');
  assert.equal(desk.revisions[e.id].length, 2);
  assert.equal(latestRecord(desk, e.id, note).nextPlan, updated.nextPlan);
}
assert.equal(new Set(records).size, 20, 'Every session must produce distinct notes');
assert.equal(choiceBindings, phaseTwoEncounters.reduce((sum,e)=>sum+e.nodes.reduce((s,n)=>s+n.choices.length,0),0));
assert(phaseTwoEncounters.every(e=>e.openingTherapist?.length>25), 'Each encounter begins with a human clinician welcome/review');
for (const e of phaseTwoEncounters) assert(e.nodes.findIndex(n=>n.id.endsWith('-K4')) < e.nodes.findIndex(n=>n.id.endsWith('-CONSENT')), 'Explain the proposed plan before confirming agreement');
const blankP2 = readPhaseTwoSave({});
assert.deepEqual(blankP2.phaseTwoAttempts, [], 'Old saves must clear unrelated current chapter-two data');
const session = phaseTwoEncounters[0];
const answers = session.nodes.map(n => n.choices.findIndex(c => c.preferred));
const fullAttempt = { encounterId: session.id, nodeChoices: answers, nodeIds: session.nodes.map(n => n.id), preferredChoices: 13, totalChoices: 13, preferred: true, sessionGoal: 'هدف ثبت‌شده', preSessionPlan: { remember: 'پرونده قبلی', priorities: 'هدف', watchFor: 'ایمنی' }, record: phaseTwoDraft(session, answers, []), completedAt: '2026-11-09T10:00:00Z', repairs: [] };
const roundtrip = JSON.parse(JSON.stringify({ ...blankP2, phaseTwoAttempts: [fullAttempt], phaseTwoSupervisions: [{ week: 1, nodeIds: [`SUP-${session.id}`], choices: [0], growthGoal: 'مرور هدف مشخص', completedAt: '2026-11-09T10:00:00Z' }] }));
assert.deepEqual(readPhaseTwoSave(roundtrip).phaseTwoAttempts, [fullAttempt]);
assert.throws(() => readPhaseTwoSave({ ...roundtrip, phaseTwoAttempts: [fullAttempt, fullAttempt] }));
assert.throws(() => readPhaseTwoSave({ ...roundtrip, phaseTwoAttempts: [{ ...fullAttempt, nodeIds: ['invalid'] }] }));
assert.throws(() => readPhaseTwoSave({ ...roundtrip, phaseTwoAttempts: [{ ...fullAttempt, repairs: ['OTHER-CASE'] }] }));
const archivedAttempt = { ...fullAttempt, nodeIds: phaseTwoEncountersRound215[0].nodes.map(n => n.id) };
assert.deepEqual(readPhaseTwoSave({ ...roundtrip, phaseTwoAttempts: [archivedAttempt] }).phaseTwoAttempts, [archivedAttempt]);
assert.throws(() => readPhaseTwoSave({ ...roundtrip, phaseTwoAttempts: [{ ...fullAttempt, nodeIds: fullAttempt.nodeIds.map((id,i) => i === 0 ? archivedAttempt.nodeIds[0] : id) }] }), 'Mixed-version answer arrays must not be silently reinterpreted');
const actualOldSave = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../qa/round-215/completed-fictional-playthrough.json'), 'utf8'));
const oldState = actualOldSave.state ?? actualOldSave.data ?? actualOldSave;
assert.equal(readPhaseTwoSave(oldState).phaseTwoAttempts.length, 20, 'Actual old completed fictional save remains readable');
const prior216 = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../qa/round-216/completed-fictional-playthrough.json'), 'utf8'));
assert.equal(readPhaseTwoSave(prior216.state ?? prior216).phaseTwoAttempts.length, 20, 'Actual R216 save remains readable');
assert.equal(allIds.size, 260);
const complete = phaseTwoEncounters.map(e => ({ ...fullAttempt, encounterId: e.id, nodeIds: e.nodes.map(n => n.id), nodeChoices: e.nodes.map(n => n.choices.findIndex(c => c.preferred)) }));
assert.equal(caseReviewReady('unknown', complete), false);
assert.equal(caseReviewReady('نیلوفر', complete), true);
assert.equal(caseReviewReady('نیلوفر', []), false);
assert.match(phaseTwoDisposition('نیلوفر', complete, []).status, /نیازمند/);
const confirmedReviews = [{ nodeIds: ['SUP-P2-W3-NIL-03', 'SUP-P2-W4-KAM-02'], choices: [0,0] }];
assert.match(phaseTwoDisposition('نیلوفر', complete, confirmedReviews).status, /پایان توافقی/);
assert.match(phaseTwoDisposition('کامران', complete, confirmedReviews).status, /انتظار هماهنگی/);
const insufficient = complete.map(a => ({...a, nodeChoices: a.nodeChoices.slice(0,4), nodeIds:a.nodeIds.slice(0,4)}));
assert.match(phaseTwoDisposition('نیلوفر', insufficient, confirmedReviews).status, /نیازمند/);
assert.match(phaseTwoDisposition('نیلوفر', complete, [{...confirmedReviews[0],choices:[1,1]}]).status, /نیازمند/);
assert.throws(() => readPhaseTwoSave({...roundtrip,phaseTwoSupervisions:[{...roundtrip.phaseTwoSupervisions[0],choices:[3]}]}));
assert.deepEqual([1, 2, 3, 4].map(w => phaseTwoEncounters.filter(e => e.week === w).length), [4, 5, 6, 5]);
const permutations = Array.from({ length: 100 }, () => shuffledIndices(3));
assert(permutations.every(a => a.length === 3 && new Set(a).size === 3));
assert(new Set(permutations.map(a => a.indexOf(0))).size > 1);
console.log(JSON.stringify({ passed: true, revision: 'p2-r218', encounters: 20, nodes: 260, checks: ['historical text and answers preserved', 'mixed revisions rejected', 'actual old 20-encounter save', 'no clinician transition as patient cue', 'resume position', 'disclosure-only records', 'repair provenance', 'twenty distinct notes', 'record revisions', 'assets', 'predecessors', 'weekly schedule', 'choice shuffling', 'save roundtrip and malformed saves', 'browser save version compatibility', 'evidence and supervision required for ending', 'transfer appointment remains pending'], scope: 'data and logic; not clinical validation or complete UI testing' }, null, 2));
