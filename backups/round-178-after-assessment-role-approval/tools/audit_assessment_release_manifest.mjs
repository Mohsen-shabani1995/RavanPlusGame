// Documentation/package audit only. Does not read or modify the external knowledge base.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=path.resolve(import.meta.dirname,'..');
const rel=p=>p.split('/').join(path.sep);
const read=p=>fs.readFileSync(path.join(root,rel(p)),'utf8').replace(/^\uFEFF/u,'');
const manifestPath='docs/content/scientific/assessments/ASSESSMENT-RELEASE-MANIFEST-V1.json';
const auditPath='docs/content/scientific/assessments/PHASE1-10-EXACT-INSTRUMENT-AUDIT-ROUND153-V1.json';
const outputPath='docs/content/scientific/assessments/ROUND177-ASSESSMENT-PACKAGE-QA.json';
const manifest=JSON.parse(read(manifestPath));
const prior=JSON.parse(read(auditPath));
const errors=[];
const ids=manifest.instruments.map(x=>x.instrument_version_id);
const duplicates=ids.filter((id,i)=>ids.indexOf(id)!==i);
if(duplicates.length)errors.push({type:'duplicate_instrument_version_id',ids:[...new Set(duplicates)]});
const knownPrior=new Map(prior.instruments.flatMap(i=>i.files.map(f=>[`${f.name}|${f.sha256.toUpperCase()}`,i.id])));
for(const item of manifest.instruments){
  if(typeof item.release_enabled!=='boolean')errors.push({type:'release_flag_not_boolean',id:item.instrument_version_id});
  if(item.release_enabled)errors.push({type:'unexpected_release_enabled_without_completed_signoff',id:item.instrument_version_id});
  const terminal=['rejected_as_bdi_ii','rejected_incomplete_exact_file','no_exact_instrument_selected'].includes(item.status);
  if(!terminal&&!item.fallback_id)errors.push({type:'fallback_missing',id:item.instrument_version_id});
  for(const f of item.source_files??[]){
    if(!/^[A-F0-9]{64}$/.test(f.sha256))errors.push({type:'invalid_sha256',id:item.instrument_version_id,name:f.name});
    if(!knownPrior.has(`${f.name}|${f.sha256}`))errors.push({type:'source_fingerprint_not_in_round153_audit',id:item.instrument_version_id,name:f.name});
    if(path.isAbsolute(f.kb_relative_locator??''))errors.push({type:'nonportable_absolute_kb_locator',id:item.instrument_version_id,name:f.name});
  }
}
for(const p of manifest.priorities){if(!ids.includes(p.instrument_version_id))errors.push({type:'priority_unknown_id',id:p.instrument_version_id});}
const priorityOrders=manifest.priorities.map(p=>p.order);
if(new Set(priorityOrders).size!==priorityOrders.length)errors.push({type:'duplicate_priority_order'});
for(const p of manifest.authority_refs??[]){if(!fs.existsSync(path.join(root,rel(p))))errors.push({type:'authority_ref_missing',path:p});}
if(!fs.existsSync(path.join(root,rel(manifest.fixture_contract_ref))))errors.push({type:'fixture_contract_missing',path:manifest.fixture_contract_ref});
const packageFiles=[manifestPath,'docs/content/scientific/assessments/ASSESSMENT-EXECUTABLE-PACKAGE-V1.md','docs/content/scientific/assessments/ASSESSMENT-SCORING-AND-FIXTURE-CONTRACT-V1.md','docs/content/scientific/assessments/MOHSEN-INSTRUMENT-REVIEW-SHEET-V1.md'];
const evidence=packageFiles.map(file=>{const b=fs.readFileSync(path.join(root,rel(file)));return{file,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex').toUpperCase()};});
const result={audit_id:'ROUND177-ASSESSMENT-EXECUTABLE-PACKAGE',generated_at:new Date().toISOString(),scope:'workspace_manifest_contract_and_round153_fingerprint_consistency_only',status:errors.length?'failed':'passed_structural_package_checks_only',counts:{instruments:manifest.instruments.length,priority_rows:manifest.priorities.length,release_enabled:manifest.instruments.filter(x=>x.release_enabled).length,source_fingerprints:manifest.instruments.reduce((n,x)=>n+(x.source_files?.length??0),0),rejected_or_unselected:manifest.instruments.filter(x=>['rejected_as_bdi_ii','rejected_incomplete_exact_file','no_exact_instrument_selected'].includes(x.status)).length},checks:{unique_ids:duplicates.length===0,no_instrument_release_enabled:manifest.instruments.every(x=>!x.release_enabled),fallbacks_present:!errors.some(e=>e.type==='fallback_missing'),source_hashes_match_round153_inventory:!errors.some(e=>e.type==='source_fingerprint_not_in_round153_audit'),portable_kb_locators:!errors.some(e=>e.type==='nonportable_absolute_kb_locator'),authority_and_fixture_refs_exist:!errors.some(e=>e.type?.endsWith('_missing'))},errors,evidence,limitations:['No source item text copied or clinically validated.','No external knowledge-base file read or changed by this script.','Hash inventory consistency does not prove translation validity, matched scoring, rights scope or clinical appropriateness.','No game runtime, scoring engine or patient fixture executed.']};
if(process.argv.includes('--write'))fs.writeFileSync(path.join(root,rel(outputPath)),JSON.stringify(result,null,2)+'\n','utf8');
console.log(JSON.stringify(result,null,2));
process.exitCode=errors.length?1:0;
