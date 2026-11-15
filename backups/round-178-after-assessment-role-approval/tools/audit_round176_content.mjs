/** Read-only authored-content diagnostic. --write writes ROUND176 evidence only.
 * No KB access, content generation, runtime execution, or clinical validation.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const target = 'docs/quality/campaign-audit/ROUND176-AUTOMATED-EVIDENCE.json';
const cache = new Map();
const checks = [];
const findings = [];
const clean = value => value.replaceAll('`', '').trim();
const esc = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isPersian = value => /[\u0600-\u06ff]/u.test(value);
const quote = value => [...value.matchAll(/«([^»]+)»/g)].some(m => m[1].length > 5 && isPersian(m[1]));
function read(relative) {
  const full = path.resolve(root, relative);
  if (!full.startsWith(root + path.sep)) throw new Error(`Outside project: ${relative}`);
  if (!cache.has(relative)) cache.set(relative, fs.readFileSync(full, 'utf8').replace(/^\uFEFF/u, ''));
  return cache.get(relative);
}
const json = relative => JSON.parse(read(relative));
const rows = relative => read(relative).split(/\r?\n/).flatMap((line, i) => {
  if (!line.trim().startsWith('|')) return [];
  const cells = line.trim().split('|').slice(1, -1).map(c => c.trim());
  return [{ line: i + 1, cells }];
});
const containsId = (cell, id) => new RegExp(`(^|[^A-Za-z0-9-])${esc(id)}($|[^A-Za-z0-9-])`).test(cell);
function check(name, expected, observed, errors = [], detail = {}) {
  const ok = JSON.stringify(expected) === JSON.stringify(observed) && errors.length === 0;
  checks.push({ name, ok, expected, observed, ...detail, errors });
  for (const error of errors) findings.push({ check: name, ...error });
  if (JSON.stringify(expected) !== JSON.stringify(observed)) findings.push({ check: name, issue: 'count_or_value_mismatch', expected, observed });
}
function inspectNodes(name, entries, expected, mode = 'inline', options = {}) {
  let validRows = 0, validCells = 0;
  const evidence = [], errors = [], ids = entries.map(e => e.id);
  if (new Set(ids).size !== ids.length) errors.push({ issue: 'duplicate_registry_ids' });
  for (const { id, file } of entries) {
    let candidates;
    try { candidates = rows(file).filter(r => containsId(r.cells[0] ?? '', id)); }
    catch (error) { errors.push({ id, file, issue: error.message }); continue; }
    if (options.skipSummary) candidates = candidates.filter(r => r.cells.slice(-3).every(c => c.includes('←')));
    if (candidates.length !== 1) { errors.push({ id, file, issue: 'expected_one_concrete_row', rows: candidates.map(r => r.line) }); continue; }
    const row = candidates[0];
    const choices = row.cells.slice(-3);
    const valid = choices.map(cell => {
      if (row.cells.length < 4 || cell.length < 10 || !isPersian(cell)) return false;
      if (mode === 'reply') return quote(cell);
      if (mode === 'choice') return cell.length > 10;
      const parts = cell.split('←');
      return parts.length === 2 && quote(parts[0]) && quote(parts[1]);
    });
    const count = valid.filter(Boolean).length;
    validCells += count;
    if (count === 3) validRows++;
    else errors.push({ id, file, line: row.line, issue: 'missing_literal_choice_or_reply', invalid_choice_indices: valid.flatMap((ok, i) => ok ? [] : [i + 1]) });
    evidence.push({ id, file, line: row.line, cells: choices.length, valid_cells: count });
  }
  check(name, { nodes: expected, cells: expected * 3 }, { nodes: validRows, cells: validCells }, errors, { type: mode, registry_nodes: entries.length, evidence });
}
const phase = n => `docs/game-design/phase-${n}-adult-individual`;
const entriesFor = (base, events) => events.flatMap(event => event.nodes.map(id => ({ id, file: `${base}/${event.document}` })));

const p6base = phase(6);
const p6 = json(`${p6base}/PHASE6-LEGACY-CONTINUATION-REGISTRY-V2.json`);
const p6entries = p6.encounters.flatMap(event => event.nodes.map(id => ({ id, file: `${p6base}/${p6.documents[event.document]}` })));
inspectNodes('p6_remaining_ABC_literal_patient_replies', p6entries, 84);
check('p6_registered_encounter_distribution', [14, 10, 4], ['A', 'B', 'C'].map(part => p6.encounters.filter(e => e.document === part).length));

const p11base = phase(11);
const p11 = json(`${p11base}/PHASE11-AUTHORING-REGISTRY-V1.json`);
const clinical11 = entriesFor(p11base, p11.clinical_encounters);
inspectNodes('p11_clinical_authored_choices', clinical11, 48, 'choice');
const layers = p11.post_round175_content_audit.clinical_reply_layers.map(file => `${p11base}/${file}`);
const clinicalReplies = clinical11.map(({ id }) => ({ id, file: layers.find(file => rows(file).some(row => containsId(row.cells[0], id))) ?? layers[0] }));
inspectNodes('p11_clinical_literal_patient_reply_layer', clinicalReplies, 48, 'reply');
const elhamMain = `${p11base}/sessions/ELHAM-CONTACTS-01-04-AND-DISENGAGEMENT-V1.md`;
const elhamLayer = `${p11base}/sessions/ELHAM-REPLY-AND-OUTREACH-FEEDBACK-V1.md`;
const outreach = p11.continuity_events.flatMap(event => event.nodes.map(id => ({ id, file: elhamMain })));
inspectNodes('p11_nonclinical_outreach_choices', outreach, 9, 'choice');
inspectNodes('p11_nonclinical_outreach_feedback_not_patient_speech', outreach.map(e => ({ ...e, file: elhamLayer })), 9, 'reply');
inspectNodes('p11_legacy_conditional_templates', p11.legacy_template_nodes.map(id => ({ id, file: `${p11base}/${p11.post_round175_content_audit.legacy_template_dialogue}` })), 18);
inspectNodes('p11_supervision', p11.supervision_nodes.map(id => ({ id, file: `${p11base}/supervision/WEEKLY-SUPERVISION-AND-MONTHLY-REVIEWS-V1.md` })), 12);
inspectNodes('p11_lessons', p11.learning_nodes.map(id => ({ id, file: `${p11base}/learning/FREE-LEARNING-SCRIPTS-V1.md` })), 6, 'inline', { skipSummary: true });
const career11 = `${p11base}/career/PROFESSIONAL-READINESS-AND-EQUAL-PATHS-V1.md`;
inspectNodes('p11_career', p11.career_nodes.map(id => ({ id, file: career11 })), 9);
{
  const errors = [], evidence = [];
  let nodes = 0, cells = 0;
  for (const event of p11.workshop_scenes) {
    const file = `${p11base}/${event.document}`;
    const lines = read(file).split(/\r?\n/);
    const start = lines.findIndex(line => containsId(line, event.id) && containsId(line, event.node));
    const row = rows(file).find(r => r.line > start + 1 && r.cells.length === 3 && r.cells.every(cell => cell.includes('←')));
    const valid = row?.cells.filter(cell => { const p = cell.split('←'); return p.length === 2 && quote(p[0]) && quote(p[1]); }).length ?? 0;
    if (start < 0 || !row || valid !== 3) errors.push({ id: event.id, file, issue: 'missing_workshop_concrete_choices' });
    else { nodes++; cells += valid; }
    evidence.push({ id: event.id, node: event.node, file, line: row?.line ?? null, valid_cells: valid });
  }
  if (p11.workshop_nodes.some(id => !p11.workshop_scenes.some(s => s.node === id))) errors.push({ issue: 'workshop_registry_mismatch' });
  check('p11_workshops', { nodes: 2, cells: 6 }, { nodes, cells }, errors, { type: 'nonclinical_authored', evidence });
}

const p12base = phase(12);
const p12 = json(`${p12base}/PHASE12-AUTHORING-REGISTRY-V1.json`);
inspectNodes('p12_clinical_literal_patient_replies', entriesFor(p12base, p12.clinical_encounters), 18);
inspectNodes('p12_nonclinical_continuity_supervisor_replies', entriesFor(p12base, p12.continuity_events), 2);
inspectNodes('p12_weekly_supervision_1_to_3', entriesFor(p12base, p12.weekly_supervision.filter(e => e.week <= 3)), 9);
{
  const file = `${p12base}/ending/PHASE12-FINAL-SUPERVISION-AND-LETTERS-V1.md`;
  const content = read(file), lines = content.split(/\r?\n/), allRows = rows(file), errors = [], evidence = [];
  let actualCells = 0;
  const ids = p12.weekly_supervision.find(e => e.week === 4).nodes;
  for (const [i, id] of ids.entries()) {
    const start = lines.findIndex(line => line.startsWith('### ') && containsId(line, id));
    let end = lines.findIndex((line, index) => index > start && /^#{2,3} /.test(line));
    if (end < 0) end = lines.length;
    const options = allRows.filter(row => row.line > start + 1 && row.line <= end && /^[ABC]$/.test(clean(row.cells[0])));
    const expected = i === 1 ? 6 : 3;
    const good = options.filter(row => row.cells.length === 4 && quote(row.cells[1]) && quote(row.cells[2]) && row.cells[3].length > 4);
    actualCells += good.length;
    if (start < 0 || good.length !== expected) errors.push({ id, file, expected, observed: good.length, issue: 'incomplete_final_supervision_branch' });
    evidence.push({ id, file, lines: good.map(row => row.line), valid_choices: good.length });
  }
  const noError = content.includes('اگر خطای ثبت‌شده وجود ندارد') && content.includes('not_observed') && content.includes('پیشگیری') && content.includes('بدون');
  if (!noError) errors.push({ file, issue: 'missing_no_personal_error_branch' });
  check('p12_final_supervision_error_or_prevention_branches', { nodes: 3, choices_with_reply: 12, no_error_branch: true }, { nodes: ids.length, choices_with_reply: actualCells, no_error_branch: noError }, errors, { evidence });
  const required = ['P12-EVIDENCE-SELECTION', 'P12-SUP-FINAL-N1', 'P12-SUP-FINAL-N2', 'P12-SUP-FINAL-N3', 'P12-ENDING-CHOICE', 'P12-REPORT-AND-LETTER', 'P12-RECAP-12', 'P12-GROUP-STILL', 'P12-CREDITS', 'P12-POSTGAME-MAP'];
  const observed = p12.story_scenes.filter(id => required.includes(id));
  const start = content.indexOf('## ترتیب پایان‌بندی');
  const ordering = content.slice(start, content.indexOf('\n## ', start + 4) === -1 ? undefined : content.indexOf('\n## ', start + 4));
  const ordered = ['P12-ENDING-CHOICE', 'P12-REPORT-AND-LETTER', 'P12-RECAP-12'].map(id => ordering.indexOf(id));
  check('p12_ending_registry_and_text_order', required, observed, start >= 0 && ordered.every((pos, i) => pos >= 0 && (!i || pos > ordered[i - 1])) ? [] : [{ file, issue: 'ending_text_order_mismatch' }]);
}

{
  const file = 'docs/game-design/systems/DAILY-PROFESSIONAL-CONTENT-BINDINGS-V1.md';
  const bankFile = 'docs/game-design/systems/DAILY-PROFESSIONAL-CONTENT-BANK-V1.md';
  const body = read(file), sourceRows = rows(file).filter(r => /^SRC-[A-Z0-9-]+$/.test(clean(r.cells[0])));
  const sources = new Map(), errors = [], evidence = [];
  for (const row of sourceRows) {
    const match = row.cells[1].match(/\]\(([^)]+)\)/);
    if (!match) { errors.push({ file, line: row.line, issue: 'missing_internal_source_link' }); continue; }
    const sourcePath = path.posix.normalize(path.posix.join(path.posix.dirname(file), match[1]));
    try { read(sourcePath); sources.set(clean(row.cells[0]), sourcePath); }
    catch (error) { errors.push({ file, line: row.line, sourcePath, issue: error.message }); }
  }
  const idPattern = /^P\d+-DAILY-(?:DRAFT-)?\d+$/;
  const bindingRows = rows(file).filter(r => idPattern.test(clean(r.cells[0])));
  const bankRows = rows(bankFile).filter(r => idPattern.test(clean(r.cells[0])));
  const modeCounts = { PRIVATE: 0, PUBLIC: 0, SPECIAL: 0 };
  const bindingIds = bindingRows.map(r => clean(r.cells[0]));
  const bankIds = bankRows.map(r => clean(r.cells[0]));
  for (const row of bindingRows) {
    const [id, mode, topic, sourceId, unit, event] = row.cells.map(clean);
    const p = Number(id.match(/^P(\d+)/)[1]);
    const bank = bankRows.filter(r => clean(r.cells[0]) === id);
    const sourcePath = sources.get(sourceId);
    modeCounts[mode] = (modeCounts[mode] ?? 0) + 1;
    if (row.cells.length !== 6 || !topic || !unit || !sourcePath) errors.push({ id, file, line: row.line, issue: 'incomplete_binding' });
    if (sourcePath && !read(sourcePath).includes(unit)) errors.push({ id, sourcePath, unit, issue: 'source_unit_not_found' });
    if (bank.length !== 1 || bank[0].cells.length !== 5 || !quote(bank[0].cells[2]) || bank[0].cells[3].length < 5 || !bank[0].cells[4].includes(`DAILY-READ-${id}`)) errors.push({ id, issue: 'missing_body_boundary_or_reading_gate' });
    if ((p <= 3 && mode !== 'PRIVATE') || (p >= 4 && mode === 'PRIVATE')) errors.push({ id, issue: 'publication_phase_mismatch', mode });
    if (mode === 'SPECIAL' && (!sourcePath || event === 'none' || !read(sourcePath).includes(event))) errors.push({ id, issue: 'special_event_not_resolved', event });
    if (mode !== 'SPECIAL' && event !== 'none') errors.push({ id, issue: 'unexpected_canonical_event', event });
    evidence.push({ id, mode, file, line: row.line, sourcePath, source_unit: unit, reading_gate: `DAILY-READ-${id}`, title_node: `${id}-TITLE`, cta_node: `${id}-CTA`, special_event: event === 'none' ? null : event });
  }
  if (new Set(bindingIds).size !== bindingIds.length || new Set(bankIds).size !== bankIds.length) errors.push({ issue: 'duplicate_daily_id' });
  if (bindingIds.some(id => !bankIds.includes(id)) || bankIds.some(id => !bindingIds.includes(id))) errors.push({ issue: 'daily_id_set_mismatch' });
  const titleRows = rows(file).filter(r => /^TITLE-/.test(clean(r.cells[0])));
  const ctaRows = rows(file).filter(r => /^(PRIVATE|PUBLIC)$/.test(clean(r.cells[0])) && /^CTA-/.test(clean(r.cells[1])));
  if (titleRows.length !== 2 || titleRows.some(r => !quote(r.cells[1]) || !quote(r.cells[2]) || !r.cells[1].includes('{topic}'))) errors.push({ file, issue: 'missing_title_choices_or_feedback' });
  if (ctaRows.length !== 4 || ctaRows.some(r => !quote(r.cells[2]) || !quote(r.cells[3])) || ['PRIVATE', 'PUBLIC'].some(mode => ctaRows.filter(r => clean(r.cells[0]) === mode).length !== 2)) errors.push({ file, issue: 'missing_private_public_cta_choices_or_feedback' });
  const rules = ['مراحل1–2: PRIVATE', 'PUBLIC فقط از4', 'publication_receipt همیشه null', 'reading_gate_id=DAILY-READ-{item_id}', 'متن آزاد اختیاری در draft', 'افزونه احتمالی تجربه آینده'];
  for (const rule of rules) if (!body.includes(rule)) errors.push({ file, issue: 'missing_explicit_daily_rule', rule });
  check('daily_bank_bindings_and_actual_choice_templates', { bank: 72, bindings: 72, sources: 22, modes: { PRIVATE: 9, PUBLIC: 60, SPECIAL: 3 }, title_options: 2, cta_options: 4 }, { bank: bankRows.length, bindings: bindingRows.length, sources: sources.size, modes: modeCounts, title_options: titleRows.length, cta_options: ctaRows.length }, errors, { evidence, source_semantics: 'internal authoring references and sections only; not primary-source or clinical validation' });
}

{
  const file = 'docs/00-project/CONTENT-REVIEW-PROGRESS-V1.json';
  const progress = json(file), errors = [], evidence = [];
  function walk(value) {
    if (!value || typeof value !== 'object') return;
    for (const [key, item] of Object.entries(value)) {
      if (['canonical_document_and_section', 'acceptance_refs'].includes(key)) {
        for (const ref of (Array.isArray(item) ? item : [item])) {
          if (typeof ref !== 'string') continue;
          const matches = [...ref.matchAll(/(?:docs|tests|tools)\/[A-Za-z0-9_\-./]+\.(?:md|json|mjs)(?:#[A-Za-z0-9_\-]+)?/g)];
          for (const match of matches) {
            const sourcePath = match[0].split('#')[0];
            const exists = fs.existsSync(path.join(root, sourcePath));
            evidence.push({ key, sourcePath, exists });
            if (!exists) errors.push({ file, issue: 'missing_progress_reference', key, sourcePath });
          }
        }
      }
      if (typeof item === 'object') walk(item);
    }
  }
  walk(progress);
  check('progress_canonical_and_acceptance_path_refs', true, evidence.length > 0 && errors.length === 0, errors, { reference_count: evidence.length, evidence, note: 'Path targets checked; section semantics and Mohsen signoff are not inferred.' });
}

let fullCampaign = { status: 'not_run_explicit_skip', command: 'node tools/audit_full_campaign.mjs (without --write)' };
if (!process.argv.includes('--skip-full')) {
  const result = spawnSync(process.execPath, [path.join(root, 'tools/audit_full_campaign.mjs')], { cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 16 * 1024 * 1024 });
  let summary;
  try { summary = JSON.parse(result.stdout); } catch { summary = { stdout: result.stdout?.slice(-6000) ?? '' }; }
  fullCampaign = { ...fullCampaign, status: result.status === 0 ? 'passed' : 'failed', exit_code: result.status, summary, stderr: result.stderr?.trim() || null, error: result.error?.message ?? null };
  if (result.status !== 0) findings.push({ check: 'full_campaign_read_only', issue: 'nonzero_exit', exit_code: result.status });
}
const report = {
  audit_id: 'ROUND176-TARGETED-AUTHORED-CONTENT', generated_at: new Date().toISOString(),
  status: findings.length ? 'failed' : 'passed_structural_checks_only',
  scope: 'Existing P6/P11/P12 authored rows, literal responses, registries, daily bindings and selected progress path references.',
  limits: ['No game runtime or player-flow execution.', 'No clinical, psychometric, legal, or primary-source validation.', 'No new Mohsen approval inferred.', 'No knowledge-base file read or write.', 'Conditional template rows do not create encounters or clinical dose.'],
  expected_scope_counts_not_observations: { p6_conditional_clinical_nodes: 84, p6_patient_response_cells: 252, p11_clinical_nodes: 48, p11_patient_response_cells: 144, p11_nonclinical_outreach_nodes: 9, p11_conditional_legacy_template_nodes: 18, p11_supervision_nodes: 12, p11_learning_nodes: 6, p11_career_nodes: 9, p11_workshop_nodes: 2, p12_clinical_nodes: 18, p12_patient_response_cells: 54, p12_nonclinical_continuity_nodes: 2, p12_nonclinical_continuity_choice_cells: 6, p12_weekly_1_to_3_supervision_nodes: 9, daily_content_items: 72 },
  checks, findings, full_campaign: fullCampaign,
  inspected_sources: [...cache.entries()].map(([file, text]) => ({ file, sha256: crypto.createHash('sha256').update(text).digest('hex'), bytes: Buffer.byteLength(text) }))
};
if (process.argv.includes('--write')) {
  const destination = path.join(root, target);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, JSON.stringify(report, null, 2) + '\n', 'utf8');
}
console.log(JSON.stringify({ audit_id: report.audit_id, status: report.status, checks: checks.map(({ name, ok, observed, errors }) => ({ name, ok, observed, errors })), findings: report.findings, full_campaign: { status: fullCampaign.status, exit_code: fullCampaign.exit_code, summary: fullCampaign.summary }, evidence: process.argv.includes('--write') ? target : null, limitations: 'Structural authoring checks only; not runtime execution, clinical validation or new director approval.' }, null, 2));
if (findings.length) process.exitCode = 1;
