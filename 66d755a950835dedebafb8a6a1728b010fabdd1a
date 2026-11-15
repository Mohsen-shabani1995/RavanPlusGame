// Index and prose checks only: not runtime, clinical validation or playtesting.
import fs from 'node:fs';
import path from 'node:path';
const phase=Number(process.argv[2]);
if(!Number.isInteger(phase)||phase<6||phase>10)throw Error('Specify phase 6..10');
const root=path.resolve(import.meta.dirname,'..');
const base=path.join(root,`docs/game-design/phase-${phase}-adult-individual`);
const reg=JSON.parse(fs.readFileSync(path.join(base,`PHASE${phase}-AUTHORING-REGISTRY.json`),'utf8'));
let encounters=[...reg.encounters];
if(reg.continuation_expansion_registry){
  const expansionPath=path.join(base,reg.continuation_expansion_registry);
  const expansion=JSON.parse(fs.readFileSync(expansionPath,'utf8'));
  const expanded=expansion.encounters.map(e=>({
    id:e.id,
    case_id:e.case_id,
    contact:e.contact,
    week:e.week,
    predecessor:e.predecessor,
    planned_contact_minutes:e.minutes,
    planned_method_minutes:e.method_minutes_max,
    received_minutes:null,
    document:expansion.documents[e.document],
    nodes:e.nodes.map(id=>({id,choice_ids:[`${id}-A`,`${id}-B`,`${id}-C`]}))
  }));
  const expansionNodes=expanded.reduce((sum,e)=>sum+e.nodes.length,0);
  const expansionMinutes=expanded.reduce((sum,e)=>sum+e.planned_contact_minutes,0);
  const expansionMethodMinutes=expanded.reduce((sum,e)=>sum+e.planned_method_minutes,0);
  if(expansion.counts.encounters!==expanded.length||
     expansion.counts.nodes!==expansionNodes||
     expansion.counts.choices!==expansionNodes*3||
     expansion.counts.planned_contact_minutes!==expansionMinutes||
     expansion.counts.planned_method_minutes_max!==expansionMethodMinutes)throw Error('Expansion declared counts mismatch');
  encounters.push(...expanded);
}
// Integrated counts in P8/P9 include the separate continuation register.
// P7/P10 retain base counts, whose larger integrated ceiling is audited separately.
if([8,9].includes(phase)){
  const file=reg.continuity_authoring_registry??reg.continuity_registry;
  const extra=JSON.parse(fs.readFileSync(path.join(base,file),'utf8'));
  encounters.push(...extra.encounters.map(e=>({...e,received_minutes:null,document:e.document??extra.dialogue_document??extra.document})));
}
const errors=[], ids=new Set(), choices=new Set(); let n=0,l=0,links=0;
const exists=rel=>fs.existsSync(path.resolve(base,rel));
for(const p of [...reg.case_bibles,reg.source_audit,...(reg.source_audits??[]),...(reg.inherited_case_documents??[])])if(!exists(p))errors.push(`missing ${p}`);
for(const e of encounters){
  if(ids.has(e.id))errors.push(`duplicate ${e.id}`);ids.add(e.id);
  const txt=fs.readFileSync(path.resolve(base,e.document),'utf8');
  if(!txt.includes(e.id))errors.push(`missing heading ${e.id}`);
  if(e.received_minutes!==null)errors.push(`design received dose ${e.id}`);
  if(e.planned_method_minutes>e.planned_contact_minutes)errors.push(`dose ${e.id}`);
  if(e.predecessor&&!encounters.some(x=>x.id===e.predecessor))errors.push(`predecessor ${e.predecessor}`);
  if(e.external_predecessor){
    const priorPath=path.resolve(base,e.external_predecessor.registry);
    if(!fs.existsSync(priorPath))errors.push(`missing external registry ${e.id}`);
    else{
      const priorReg=JSON.parse(fs.readFileSync(priorPath,'utf8'));
      const prior=(priorReg.encounters??[]).find(x=>(x.id??x.encounter_id)===e.external_predecessor.encounter_id);
      if(!prior)errors.push(`missing external predecessor ${e.id}`);
      else if(prior.case_id!==e.case_id)errors.push(`external case mismatch ${e.id}`);
    }
  }
  for(const node of e.nodes){n++;if(ids.has(node.id))errors.push(`duplicate ${node.id}`);ids.add(node.id);
    const row=txt.split(/\r?\n/).find(r=>r.replace(/\s/g,'').startsWith(`|${node.id}|`));
    if(!row||row.split('|').length!==6)errors.push(`3 choice cells absent ${node.id}`);
    if(node.choice_ids.length!==3)errors.push(`choices ${node.id}`);
    for(const c of node.choice_ids){if(choices.has(c))errors.push(`duplicate choice ${c}`);choices.add(c);}
  }
}
const clinicalChoices=choices.size;
for(const lesson of reg.lessons){
  const txt=fs.readFileSync(path.resolve(base,lesson.document),'utf8');
  if(!txt.includes(lesson.id)||!txt.includes(lesson.node_id))errors.push(`lesson heading ${lesson.id}`);
  if(ids.has(lesson.node_id))errors.push(`duplicate lesson ${lesson.node_id}`);ids.add(lesson.node_id);l++;
  if(lesson.choice_ids.length!==3)errors.push(`lesson choices ${lesson.id}`);
  for(const c of lesson.choice_ids){if(choices.has(c))errors.push(`duplicate choice ${c}`);choices.add(c);}
}
const learningChoices=choices.size-clinicalChoices;
let careerNodes=0,careerChoices=0;
for(const scene of reg.career_scenes??[]){
  if(ids.has(scene.id))errors.push(`duplicate career scene ${scene.id}`);ids.add(scene.id);
  const txt=fs.readFileSync(path.resolve(base,scene.document),'utf8');
  if(!txt.includes(scene.id))errors.push(`missing career scene ${scene.id}`);
  if(scene.received_minutes!==null)errors.push(`design career received ${scene.id}`);
  for(const node of scene.nodes){
    careerNodes++;
    if(ids.has(node.id))errors.push(`duplicate career node ${node.id}`);ids.add(node.id);
    const row=txt.split(/\r?\n/).find(r=>r.startsWith(`| ${node.id} |`));
    if(!row||row.split('|').length!==6)errors.push(`3 career cells absent ${node.id}`);
    if(node.choice_ids.length!==3)errors.push(`career choices ${node.id}`);
    for(const c of node.choice_ids){if(choices.has(c))errors.push(`duplicate choice ${c}`);choices.add(c);careerChoices++;}
  }
}
let workshopNodes=0,workshopChoices=0;
for(const scene of reg.workshop_scenes??[]){
  if(ids.has(scene.id))errors.push(`duplicate scene ${scene.id}`);ids.add(scene.id);
  const txt=fs.readFileSync(path.resolve(base,scene.document),'utf8');
  if(!txt.includes(scene.id))errors.push(`missing scene ${scene.id}`);
  for(const node of scene.nodes){
    workshopNodes++;
    if(ids.has(node.id))errors.push(`duplicate node ${node.id}`);ids.add(node.id);
    const row=txt.split(/\r?\n/).find(r=>r.startsWith(`| ${node.id} |`));
    if(!row||row.split('|').length!==6)errors.push(`3 workshop cells absent ${node.id}`);
    if(node.choice_ids.length!==3)errors.push(`workshop choices ${node.id}`);
    for(const c of node.choice_ids){if(choices.has(c))errors.push(`duplicate choice ${c}`);choices.add(c);workshopChoices++;}
  }
}
let supervisionNodes=0,supervisionChoices=0,monthlyReviews=0;
const supervisionWeeks=new Set();
for(const session of reg.supervision_sessions??[]){
  if(ids.has(session.id))errors.push(`duplicate supervision ${session.id}`);ids.add(session.id);
  if(supervisionWeeks.has(session.week))errors.push(`duplicate supervision week ${session.week}`);supervisionWeeks.add(session.week);
  if(session.received_minutes!==null)errors.push(`design supervision received ${session.id}`);
  if(session.monthly_review_month!==null){monthlyReviews++;if(![4,8,12].includes(session.week))errors.push(`monthly week ${session.id}`);}
  const txt=fs.readFileSync(path.resolve(base,session.document),'utf8');
  if(!txt.includes(session.id))errors.push(`missing supervision ${session.id}`);
  for(const node of session.nodes){
    supervisionNodes++;
    if(ids.has(node.id))errors.push(`duplicate node ${node.id}`);ids.add(node.id);
    const row=txt.split(/\r?\n/).find(r=>r.startsWith(`| ${node.id} |`));
    if(!row||row.split('|').length!==6)errors.push(`3 supervision cells absent ${node.id}`);
    if(node.choice_ids.length!==3)errors.push(`supervision choices ${node.id}`);
    for(const c of node.choice_ids){if(choices.has(c))errors.push(`duplicate choice ${c}`);choices.add(c);supervisionChoices++;}
  }
}
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
for(const file of walk(base).filter(p=>p.endsWith('.md'))){
  for(const m of fs.readFileSync(file,'utf8').matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){
    let t=m[1].replace(/^<|>$/g,'');if(/^(https?:|#|mailto:)/i.test(t))continue;t=t.split('#')[0];if(!t)continue;
    links++;if(!fs.existsSync(path.resolve(path.dirname(file),t)))errors.push(`broken ${file} -> ${t}`);
  }
}
const actual={authored_encounters:encounters.length,clinical_nodes:n,clinical_choices:clinicalChoices,full_lessons:reg.lessons.length,learning_nodes:l,learning_choices:learningChoices};
if(reg.career_scenes)Object.assign(actual,{career_scenes:reg.career_scenes.length,career_nodes:careerNodes,career_choices:careerChoices});
if(reg.workshop_scenes)Object.assign(actual,{workshop_scenes:reg.workshop_scenes.length,workshop_nodes:workshopNodes,workshop_choices:workshopChoices});
if(reg.supervision_sessions)Object.assign(actual,{supervision_sessions:reg.supervision_sessions.length,supervision_nodes:supervisionNodes,supervision_choices:supervisionChoices,monthly_review_sections:monthlyReviews});
for(const [k,v] of Object.entries(actual)){
  const expected=reg.counts[k]??reg.counts[`${k}_max`];
  if(expected!==v)errors.push(`declared count ${k}: expected ${expected}, measured ${v}`);
}
console.log(JSON.stringify({scope:'documentation_structure_only',phase,...actual,local_links_checked:links,errors},null,2));
process.exitCode=errors.length?1:0;
