import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import {calendar, currentVisit, emptyFile, fa, makeVisit, sessionForVisit, selections, trackLengths, weekNow} from '../../prototypes/phase-01-foundation/public/campaign/model.mjs';
import {prepareCampaignCase} from '../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs';

const root = new URL('../../prototypes/phase-01-foundation/public/', import.meta.url);
const json = async path => JSON.parse((await readFile(new URL(path, root), 'utf8')).replace(/^\uFEFF/, ''));
const [index, admissions, curriculum, code] = await Promise.all([
  json('campaign-data/index.json'), json('campaign/admissions.json'), json('campaign/curriculum.json'),
  readFile(new URL('campaign/campaign.js', root), 'utf8'),
]);
const reportCode = code.slice(code.indexOf('async function chapterReport('), code.indexOf('function dashboard()'));
assert.ok(reportCode.startsWith('async function chapterReport('));

// Keep the real reporting code and state readers, replacing DOM presentation only.
class Element {
  children = [];
  constructor(...children) { this.append(...children); }
  append(...children) { this.children.push(...children); }
  leaves() { return this.children.flatMap(child => child instanceof Element ? child.leaves() : typeof child === 'string' ? [child] : []); }
}
const node = (...children) => new Element(...children);
const result = {edition:248, tracks:{}};
for (const [track, mainChapters] of Object.entries(trackLengths)) {
  const cases = index.cases.filter(row => row.trackId === track).map(row => ({...row, arrivalWeekInChapter:admissions[row.id].arrivalWeekInChapter}));
  const slots = calendar(cases);
  const data = new Map(await Promise.all(cases.map(async c => [c.id, await prepareCampaignCase(await json('campaign-data/' + c.path), name => json('campaign/' + name))])));
  const files = Object.fromEntries(cases.map(c => [c.id,emptyFile()]));
  const report = vm.runInNewContext(reportCode + '\nchapterReport', {
    slots, files, curriculum, track, mainChapters, currentVisit, sessionForVisit, selections, fa,
    load:async c => data.get(c.id), caseSummary:id => cases.find(c => c.id === id),
    labels:{[track]:track}, countVisits:() => cases.reduce((n,c) => n + currentVisit(files[c.id]),0), read:() => ({expenses:[]}),
    p:node, box:node, button:node, details:node, editor:node, badge:node, heading:node, meta:node,
  });
  const progressLine = async chapter => {
    const panel = await report(chapter);
    const lines = panel.leaves().filter(text => text.startsWith('پرونده‌هایی که دیدار دیگری دارند:') || text.startsWith('برای پرونده‌های این فصل نوبت دیگری'));
    assert.equal(lines.length,1);
    return lines[0];
  };
  const chapters = [];
  for (let chapter=1; chapter<=mainChapters; chapter++) {
    const past = slots.filter(s => s.chapter === chapter), pastIds = new Set(past.map(s => s.caseId));
    assert.ok(past.length);
    for (const {caseId,v} of past) files[caseId].visits[v] = {...makeVisit(null, v), complete:true, supervisionReviewed:true};
    const expectedContinuing = cases.filter(c => pastIds.has(c.id) && currentVisit(files[c.id]) < c.sessionCount);
    const line = await progressLine(chapter);
    for (const c of expectedContinuing) assert.ok(line.includes(c.title));
    assert.equal(line.startsWith('پرونده‌هایی که دیدار دیگری دارند:'),expectedContinuing.length>0);
    chapters.push({chapter, weekStart:past[0].week, weekEnd:past.at(-1).week, continuingAtClose:expectedContinuing.map(c=>c.id), lineAtClose:line});
  }
  assert.equal(weekNow(slots,files),null);
  for(const row of chapters) {
    row.lineOnFinalReopen = await progressLine(row.chapter);
    row.lineChanged = row.lineOnFinalReopen !== row.lineAtClose;
    assert.equal(row.lineChanged,row.continuingAtClose.length>0);
  }
  result.tracks[track] = {changedReports:chapters.filter(row=>row.lineChanged).length, chapterCount:mainChapters, chapters};
}
const output = JSON.stringify(result,null,2) + '\n';
const dest = new URL('../../docs/content-revision/round-253/CONTINUITY-CHECK.json',import.meta.url);
if (process.argv.includes('--check')) assert.equal(await readFile(dest,'utf8'),output);
else await writeFile(dest,output);
console.log(Object.entries(result.tracks).map(([track,r])=>`${track} ${r.changedReports}/${r.chapterCount}`).join(', '));
