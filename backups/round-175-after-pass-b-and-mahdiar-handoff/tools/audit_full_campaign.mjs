// Documentation audit, not gameplay execution or independent clinical validation.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const root=path.resolve(import.meta.dirname,'..');
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.isFile()?[path.join(d,e.name)]:[]);
const files=walk(path.join(root,'docs')), markdown=files.filter(f=>f.endsWith('.md'));
const jsonFiles=files.filter(f=>f.endsWith('.json')), invalidJson=[];
for(const f of jsonFiles)try{JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){invalidJson.push({file:rel(f),error:e.message});}
const checks=[];
function checkScript(name,script,args=[]){
  const result=spawnSync(process.execPath,[path.join(root,script),...args],{cwd:root,encoding:'utf8',timeout:45000,maxBuffer:12*1024*1024});
  let report;try{report=JSON.parse(result.stdout);}catch{report={stdout:result.stdout,stderr:result.stderr,error:result.error?.message};}
  const record={name,exit_code:result.status,report};checks.push(record);return report;
}
const links=checkScript('all_document_links','tools/audit_document_links.mjs');
checkScript('phase5_rows','tools/validate_phase5_authoring.mjs');
for(const p of [6,7,8,9,10])checkScript(`phase${p}_rows`,'tools/validate_later_phase_authoring.mjs',[String(p)]);
const inventory=checkScript('phase5_to_10_inventory','tools/audit_phase5_10_coverage.mjs');
const phaseFolders=[['phase1','docs/game-design/stages'],['phase1_cases','docs/game-design/cases'],...Array.from({length:11},(_,i)=>[`phase${i+2}`,`docs/game-design/phase-${i+2}-adult-individual`])];
const coverage=phaseFolders.map(([phase,folder])=>{
  const fsIn=files.filter(f=>rel(f).startsWith(folder+'/'));
  return {phase,folder,file_count:fsIn.length,markdown_count:fsIn.filter(f=>f.endsWith('.md')).length,documents:fsIn.map(rel)};
});
const exactDialogue=[];
for(const p of [11,12]){
  const base=path.join(root,`docs/game-design/phase-${p}-adult-individual`);
  const r=JSON.parse(fs.readFileSync(path.join(base,`PHASE${p}-AUTHORING-REGISTRY-V1.json`),'utf8'));
  const findings=[];let rows=0,nodes=0;
  for(const e of r.clinical_encounters){
    const doc=e.document??(p===12?'clinical/PHASE12-FINAL-CLINICAL-ENCOUNTERS-V1.md':null);
    const text=doc?fs.readFileSync(path.resolve(base,doc),'utf8'):'';
    for(const n of e.nodes){const id=typeof n==='string'?n:n.id;nodes++;
      const line=text.split(/\r?\n/).find(l=>l.replace(/\s/g,'').startsWith(`|${id}|`));
      const cells=line?.split('|').slice(1,-1).map(c=>c.trim());
      const exists=cells?.length===4&&cells.slice(1).every(c=>c.length>8);
      if(exists)rows++;else findings.push({encounter:e.id,node:id,document:doc,issue:'three_explicit_nonempty_choice_cells_not_found'});
    }
  }
  exactDialogue.push({phase:p,encounters:r.clinical_encounters.length,declared_nodes:nodes,explicit_three_choice_rows:rows,explicit_choice_cells:rows*3,findings,meaning:'text_cells_only_not_branch_execution_or_full_patient_dialogue'});
}
const phase12Registry=JSON.parse(fs.readFileSync(path.join(root,'docs/game-design/phase-12-adult-individual/PHASE12-AUTHORING-REGISTRY-V1.json'),'utf8'));
const caseAliasProblems=phase12Registry.clinical_encounters.filter(e=>!(e.case_id??e.case_ref??'').match(/^(CASE-P\d+-|P\d+-(NEW|REF)-)/)).map(e=>({id:e.id,case_ref:e.case_ref,issue:'display_alias_not_stable_case_id'}));
const allMd=markdown.map(f=>({file:rel(f),text:fs.readFileSync(f,'utf8')}));
const candidates=allMd.filter(x=>/game-design\/(phase-|cases\/)/.test(x.file)&&/assessment|TOOL|METHOD-DOSE/i.test(x.file));
const instrumentTerms=['GAD-7','PHQ-9','SPIN','LSAS','OCI-R','Y-BOCS','PCL-5','PSQI','ISI','GHQ','SCID','PID-5'];
const instruments=instrumentTerms.map(term=>({term,documents:candidates.filter(x=>x.text.includes(term)).map(x=>x.file),status:'text_mentions_not_verified_version_manifest'}));
const marketing=JSON.parse(fs.readFileSync(path.join(root,'docs/game-design/roadmap/adult-career/content-marketing/PLAYABLE-CONTENT-REGISTRY-V1.json'),'utf8'));
const caseRegistry=path.join(root,'docs/00-project/CAMPAIGN-CASE-CONTINUITY-INDEX-V1.json');
const caseContinuity={present:fs.existsSync(caseRegistry),count:0,errors:[]};
if(caseContinuity.present){
 const ci=JSON.parse(fs.readFileSync(caseRegistry,'utf8'));caseContinuity.count=ci.cases.length;
 const seen=new Set();
 for(const c of ci.cases){if(seen.has(c.case_id))caseContinuity.errors.push(`duplicate:${c.case_id}`);seen.add(c.case_id);if(!fs.existsSync(path.join(root,c.source)))caseContinuity.errors.push(`source_missing:${c.case_id}:${c.source}`);}
 if(ci.count!==ci.cases.length)caseContinuity.errors.push('declared_case_count_mismatch');
 for(const e of phase12Registry.clinical_encounters)if(!seen.has(e.case_id??e.case_ref))caseContinuity.errors.push(`phase12_unknown_case:${e.id}`);
}else caseContinuity.errors.push('case_index_missing');
const result={audit_id:'ROUND145-CAMPAIGN-DOCUMENTATION',date:'2026-09-21',started_date:'2026-09-20',scope:'all_docs_structural_scan_plus_12_phase_targeted_manual_review_in_companion_report',
  exclusions:['not_every_line_clinically_revalidated','external_knowledge_books_not_re_read_in_this_audit','no_runtime_save_game_or_asset_test','external_urls_and_markdown_anchors_not_tested'],
  inventory:{files:files.length,markdown:markdown.length,json:jsonFiles.length,invalidJson,sha256_manifest:files.map(f=>({file:rel(f),bytes:fs.statSync(f).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}))},
  coverage,checks,exactDialogue,caseAliasProblems,caseContinuity,instruments,
  marketing:{registered_items:marketing.items.length,items:marketing.items.map(i=>({id:i.content_item_id,type:i.type,phase:i.phase,document:i.authoritative_text}))},
  case_continuity_index_present:fs.existsSync(caseRegistry),
  conclusion:'audit_findings_require_companion_review; zero_parser_errors_is_not_completion'};
if(process.argv.includes('--write')){
 const dest=path.join(root,'docs/quality/campaign-audit/ROUND145-AUTOMATED-EVIDENCE.json');
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 // The output must not include its own prior hash.
 result.inventory.sha256_manifest=result.inventory.sha256_manifest.filter(x=>x.file!==rel(dest));
 fs.writeFileSync(dest,JSON.stringify(result,null,2)+'\n','utf8');
}
console.log(JSON.stringify({files:files.length,markdown:markdown.length,json:jsonFiles.length,json_errors:invalidJson.length,
 link_errors:links.missing?.length,checks:checks.map(c=>({name:c.name,exit_code:c.exit_code})),
 phases5to10:inventory.phases?.map(p=>({phase:p.phase,encounters:p.encounters})),totals5to10:inventory.totals,
 exactDialogue:exactDialogue.map(({findings,...rest})=>({...rest,missing_choice_rows:findings.length})),caseAliasProblems,caseContinuity,marketing_items:marketing.items.length},null,2));
process.exitCode=invalidJson.length||caseContinuity.errors.length||caseAliasProblems.length||checks.some(c=>c.exit_code!==0)?1:0;
