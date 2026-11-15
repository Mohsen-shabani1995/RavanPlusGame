// Regression for the specific reported adjacency/continuity defects, not clinical certification.
const assert = require('node:assert/strict');
const { phaseTwoEncounters: es } = require('../src/phaseTwoData.generated.ts');
const node = (key, suffix) => es.find(e=>e.dialogueKey===key).nodes.find(n=>n.legacyId===`${key}-${suffix}`);
const preferred = n => n.choices.find(c=>c.preferred);
const text = n => `${n.clientLine} ${preferred(n).text} ${preferred(n).response}`;
for(const e of es) {
 for(const n of e.nodes) {
  assert(n.objective && n.domain && n.title);
  assert(!n.clientLine.includes('می‌توانیم درباره شرایط فعلی روشن صحبت کنیم'));
  assert(!n.clientLine.includes('پیش از تصمیم امروز، وضعیت فعلی را هم مرور کنیم'));
  assert(n.choices.every(c=>!c.response.includes('با این سؤال نمی‌توانم تجربه‌ام را کامل توضیح بدهم')));
 }
}
assert(!es.find(e=>e.dialogueKey==='NIL5').nodes.map(text).join(' ').match(/دو گزارش|دو نمونه/));
for(const stage of ['CONSENT','TEACH']) {
 assert.match(text(node('ARA3',stage)),/شام|غذا/);
 assert(!text(node('ARA3',stage)).includes('پیام'));
}
assert(!text(node('MAH3','OPENING')).includes('گلدان'));
assert.match(node('ROZ1','K2').clientLine,/نه ماه/);
assert.match(node('FAR3','K4').clientLine,/مدت/);
assert(!node('FAR3','K4').clientLine.includes('تپش'));
assert.equal(node('FAR1','K3').domain,'ایمنی و اخلاق');
assert.equal(node('KAM2','K3').domain,'ایمنی و اخلاق');
assert.equal(node('ARA3','K2').domain,'صورت‌بندی');
console.log(JSON.stringify({passed:true,scope:'known adjacency, plan continuity and classification regressions only',cases:20,clinicalValidation:false},null,2));
