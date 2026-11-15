const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { phaseTwoIntakes, INTAKE_UNANSWERED } = require('../src/phaseTwoIntakeData.ts');
const { phaseTwoCaseMeta } = require('../src/phaseTwoData.generated.ts');
const root = path.resolve(__dirname, '../../..');
assert.equal(Object.keys(phaseTwoIntakes).length, 7);
assert.deepEqual(Object.keys(phaseTwoIntakes).sort(), Object.keys(phaseTwoCaseMeta).sort());
const required = ['givenName', 'familyName', 'age', 'marital', 'children', 'education', 'occupation', 'household', 'reason', 'goal', 'impact', 'onset', 'medical', 'medications', 'allergies', 'hospital', 'previousTherapy', 'psychiatry', 'familyHistory', 'substances', 'sleep', 'safety', 'phone', 'email', 'contactPreference', 'supportContact', 'accessNeeds'];
let unknown = 0;
for (const [id, intake] of Object.entries(phaseTwoIntakes)) {
  const fields = intake.groups.flatMap(g => g.fields);
  assert.deepEqual(fields.map(f => f.id).sort(), [...required].sort());
  assert.equal(fields.find(f => f.id === 'age').value, phaseTwoCaseMeta[id].age);
  assert.equal(intake.name, phaseTwoCaseMeta[id].name);
  assert.equal(intake.kind, 'authored-fictional-self-report');
  assert.equal(intake.recordedAt, 'before-first-contact');
  assert(intake.sourceRefs.every(ref => fs.existsSync(path.join(root, ref))));
  for (const field of fields) {
    assert(field.value.length > 0);
    if (!field.answered) { assert.equal(field.value, INTAKE_UNANSWERED); unknown++; }
  }
  // A blank health answer must never be presented as a negative finding.
  for (const field of intake.groups.find(g => g.id === 'health').fields) assert.equal(field.answered, false);
}
assert.equal(phaseTwoIntakes['CASE-P1-01-NILOUFAR'].groups[0].fields.find(f => f.id === 'familyName').answered, false);
assert.equal(phaseTwoIntakes['CASE-P2-05-MAHIN'].groups[0].fields.find(f => f.id === 'children').value, 'فرزندان بزرگسال دارم؛ تعداد در فرم ثبت نشده است.');
const report = { passed: true, clients: 7, fieldsPerClient: required.length, explicitUnknowns: unknown, scope: 'schema, authored provenance and missing-data integrity; not clinical validation' };
const out = path.join(__dirname, '../qa/round-221'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'intake-data-results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
