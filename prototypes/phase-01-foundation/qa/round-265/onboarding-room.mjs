import assert from 'node:assert/strict';

// The caller has just played through the actual welcome screen and contract.
// Do not replace this journey with seeded visits, a preview link or a deep link.
export async function checkFirstAppointment(b, track, click) {
  assert.equal(await b.evaluate("import('/campaign/model.mjs').then(model=>model.currentReviewVersion)"), 265);
  const expected = {adult:'AD-01', couples:'CP-01', child:'CH-01'}[track];
  await b.waitFor("!!document.querySelector('.calendar-day .case-row .actions .primary')");
  const name=await b.evaluate("document.querySelector('.calendar-day .case-row .actions .primary').closest('.case-row').querySelector('h3').textContent");
  await click('.calendar-day .case-row .actions .primary');
  await b.waitFor("document.querySelectorAll('.checks input').length >= 2");
  const admission=await b.evaluate("document.querySelector('.admission-summary').innerText");
  assert.ok(admission.includes(name),admission);
  await click('.checks input',0);
  await click('.checks input',1);
  await b.click('ورود به اتاق جلسه');
  await b.waitFor("!!document.querySelector('.dialogue')");
  for(let i=0;i<3;i++){
    if(await b.evaluate("!!document.querySelector('.choice-list [data-choice-id]')")) break;
    const action=await b.evaluate("[...document.querySelectorAll('.dialogue button')].find(e=>!e.disabled && ['پاسخ به گزارش مراجع','ادامه گفت‌وگو'].includes(e.textContent.trim()))?.textContent");
    assert.ok(action,'No dialogue before first choices: '+expected);await b.click(action);
  }
  await b.waitFor("document.querySelectorAll('.choice-list [data-choice-id]').length>=2");
  const count=await b.evaluate("document.querySelectorAll('.choice-list [data-choice-id]').length");
  const choice=await b.evaluate("document.querySelector('.choice-list [data-choice-id]').dataset.choiceId");
  await click('.choice-list [data-choice-id]');
  if(await b.evaluate("!!document.querySelector('.confirm-choice')")) await click('.confirm-choice');
  await b.waitFor("!document.querySelector('.choice-list') && !!document.querySelector('.scene-speech')?.innerText.trim()");
  const hasSaved=await b.evaluate(`Object.keys(localStorage).filter(k=>k.startsWith('ravanplus-campaign-review-v1:') && k.endsWith(${JSON.stringify(':'+track+':'+expected)})).some(k=>{const v=JSON.parse(localStorage.getItem(k)).visits[0]; return v?.reviewVersion===265 && v.started && v.picks[${JSON.stringify(expected+'-S01-T01')}]===${JSON.stringify(choice)}})`);
  assert.ok(hasSaved,'First response was not stored in '+expected);
  console.log(JSON.stringify({track,caseId:expected,name,edition:265,choices:count,firstResponseSaved:hasSaved}));
}
