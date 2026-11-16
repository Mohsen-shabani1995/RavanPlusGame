const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const { stripTypeScriptTypes } = require('node:module');
const root = path.resolve(__dirname, '../../src'), cache = new Map();
const context = vm.createContext({ console, structuredClone, Date, Map, Set, JSON, Object, Array, Number, String, Boolean, Math, Error, RegExp });
function mod(file) {
  file = path.resolve(root, file); if (!file.endsWith('.ts')) file += '.ts';
  if (cache.has(file)) return cache.get(file);
  const m = new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file, 'utf8'), { mode: 'transform' }), { identifier: file, context });
  cache.set(file, m); return m;
}
async function load(file) {
  const m = mod(file); if (m.status === 'unlinked') await m.link((id, p) => mod(path.resolve(path.dirname(p.identifier), id)));
  if (m.status === 'linked') await m.evaluate(); return m.namespace;
}
(async () => {
  const { phaseTwoEncounters } = await load('phaseTwoData.generated');
  const { phaseTwoEncounterForAnswers } = await load('phaseTwoClinicalRuntime');
  const { hasCurrentFarhadDialogue, phaseTwoSupervisionPlanFor } = await load('phaseTwoSupervisionVersions');
  const { farhadSupervisionRound224 } = await load('phaseTwoFarhad.round224');
  const { supervisionPlans } = await load('phaseTwoSupervisionPlans');
  let checkedCurrentEncounters = 0, checkedLegacyRoutes = 0;
  for (const base of phaseTwoEncounters) {
    const current = phaseTwoEncounterForAnswers(base, [], undefined, { version: 223, previousPlan: 'agreed' });
    const ids = current.nodes.map(n => n.id);
    const isFarhad = base.dialogueKey.startsWith('FAR');
    assert.equal(hasCurrentFarhadDialogue(ids), isFarhad);
    // This is the fresh-week revision/plan selection actually used by the UI.
    const freshRevision = hasCurrentFarhadDialogue(ids) ? 'r224' : 'r223';
    assert.strictEqual(phaseTwoSupervisionPlanFor(base.dialogueKey, ids, freshRevision), isFarhad ? farhadSupervisionRound224[base.dialogueKey] : supervisionPlans[base.dialogueKey]);
    if (isFarhad) {
      checkedCurrentEncounters++;
      for (const prefix of ['R224-', 'R226-', 'R233-']) {
        const historicalIds = ids.map(id => id.replace(/^R233-/, prefix));
        assert.equal(hasCurrentFarhadDialogue(historicalIds), true);
        assert.strictEqual(phaseTwoSupervisionPlanFor(base.dialogueKey, historicalIds, 'r224'), farhadSupervisionRound224[base.dialogueKey]);
        // A saved/draft supervision with an older revision must not be reinterpreted.
        for (const revision of ['r218', 'r223', undefined]) {
          assert.strictEqual(phaseTwoSupervisionPlanFor(base.dialogueKey, historicalIds, revision), supervisionPlans[base.dialogueKey]);
          checkedLegacyRoutes++;
        }
      }
      for (const historicalIds of [undefined, [], ['R223-FAR1-K1'], ['R234-FAR1-K1']]) {
        assert.equal(hasCurrentFarhadDialogue(historicalIds), false);
        assert.strictEqual(phaseTwoSupervisionPlanFor(base.dialogueKey, historicalIds, 'r224'), supervisionPlans[base.dialogueKey]);
      }
    }
  }
  assert.equal(checkedCurrentEncounters, 3);
  // Prevent either UI call site reverting to its previous prefix-only check.
  const ui = fs.readFileSync(path.join(root, 'PhaseTwoSupervision.tsx'), 'utf8');
  assert(ui.includes('hasCurrentFarhadDialogue(a.nodeIds)'));
  assert(ui.includes('phaseTwoSupervisionPlanFor(e.dialogueKey!, attempt?.nodeIds, revision)'));
  assert(!ui.includes('/^R22[46]-FAR/'));
  const result = { passed: true, checkedAt: new Date().toISOString(), checkedCurrentEncounters, checkedLegacyRoutes, otherCurrentEncounters: phaseTwoEncounters.length - checkedCurrentEncounters, limits: 'Pure authored-plan/version selection and UI wiring checks; no browser execution or clinical validation.' };
  fs.writeFileSync(path.join(__dirname, 'phase-two-farhad-supervision-regression-results.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
})().catch(error => { console.error(error); process.exitCode = 1; });
