// Documentation structure only. Does not validate clinical care or execute gameplay.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = process.cwd();
const registryPath = path.join(root, 'docs/game-design/roadmap/adult-career/PHASE7-10-CASE-FOUNDATION-REGISTRY.json');
const base = path.dirname(registryPath);
const reg = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const ids = new Set();
let contacts = 0, minutes = 0, links = 0;
const docs = new Set([path.resolve(base, reg.source_audit)]);
for (const c of reg.cases) {
  check(!ids.has(c.case_id), `duplicate case ${c.case_id}`); ids.add(c.case_id);
  const file = path.resolve(base, c.case_bible); docs.add(file);
  check(fs.existsSync(file), `missing bible ${c.case_id}`);
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const weeks = new Set();
  for (const x of c.contacts) {
    contacts++; minutes += x.planned_contact_minutes;
    check(!ids.has(x.contact_id), `duplicate contact ${x.contact_id}`); ids.add(x.contact_id);
    check(Number.isInteger(x.week) && x.week >= 1 && x.week <= (c.phase === 8 ? 8 : 12), `week ${x.contact_id}`);
    check(!weeks.has(x.week), `duplicate week ${x.contact_id}`); weeks.add(x.week);
    check(x.received_minutes === null && x.method_specific_minutes === null, `invented dose ${x.contact_id}`);
    check(x.dialogue_status === 'not_authored_in_125G' && x.nodes.length === 0, `foundation coverage inflated ${x.contact_id}`);
    const row = text.split(/\r?\n/).find(line => line.startsWith(`|${x.contact_id}|`));
    check(Boolean(row), `missing plan row ${x.contact_id}`);
    if (row) {
      const cols = row.split('|').map(s => s.trim());
      check(Number(cols[2]) === x.week && Number(cols[3]) === x.planned_contact_minutes, `row mismatch ${x.contact_id}`);
    }
  }
  const phaseDir = path.resolve(base, `../../phase-${c.phase}-adult-individual`);
  docs.add(path.join(phaseDir, 'README.md'));
  docs.add(path.join(phaseDir, `PHASE${c.phase}-MACRO-STRUCTURE-V1.md`));
  docs.add(path.join(phaseDir, 'cases/README.md'));
}
check(reg.cases.length === reg.counts.case_bibles, 'case count');
check(contacts === reg.counts.planned_contacts, 'contact count');
check(minutes === reg.counts.planned_contact_minutes, 'minute count');
check(reg.counts.authored_encounters === 0 && reg.counts.authored_nodes === 0 && reg.counts.authored_choices === 0, 'not authored counts');
for (const f of [
  'docs/00-project/AUTONOMOUS-PHASE5-10-PROGRESS.md', 'docs/00-project/STATUS.md',
  'docs/00-project/OPEN-QUESTIONS.md', 'docs/00-project/ROUND125-CONSOLIDATED-REVIEW.md',
  'docs/README.md', 'docs/product/PRD.md', 'docs/content/ai/CONTENT-ROUTING-REGISTER.md',
  'docs/handoff/ROUND-125G-PHASE7-10-FOUNDATION-HANDOFF-QA.md',
  'docs/content/scientific/case-library/tracks/adult/PHASE5-PLUS-CANDIDATE-BANK-V1.md'
]) docs.add(path.join(root, f));
for (const file of docs) {
  check(fs.existsSync(file), `missing doc ${file}`);
  if (!fs.existsSync(file)) continue;
  const txt = fs.readFileSync(file, 'utf8');
  for (const m of txt.matchAll(/\]\(([^)]+)\)/g)) {
    const url = m[1].split('#')[0];
    if (!url || /^(https?:|mailto:|codex:)/.test(url)) continue;
    links++;
    check(fs.existsSync(path.resolve(path.dirname(file), decodeURI(url))), `broken link ${file}: ${url}`);
  }
}
console.log(JSON.stringify({scope:'foundation documentation only', case_bibles:reg.cases.length, planned_contacts:contacts, planned_contact_minutes:minutes, authored_encounters:0, documents_checked:docs.size, local_links_checked:links, errors}, null, 2));
assert.equal(errors.length, 0, 'foundation validation failed');
