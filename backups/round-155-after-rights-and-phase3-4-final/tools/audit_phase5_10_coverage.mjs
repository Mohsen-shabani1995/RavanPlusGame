// Read-only authoring inventory. Counts do not prove clinical validity, branch execution or play time.
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const files=[
  [5,'docs/game-design/phase-5-adult-individual/sessions/NEW-CONTACTS-REGISTRY.json'],
  [5,'docs/game-design/phase-5-adult-individual/continuations/NIMA-PARISA-REGISTRY.json'],
  [5,'docs/game-design/phase-5-adult-individual/continuations/REMAINING-CONTINUATIONS-REGISTRY.json'],
  ...[6,7,8,9,10].map(p=>[p,`docs/game-design/phase-${p}-adult-individual/PHASE${p}-AUTHORING-REGISTRY.json`]),
  [6,'docs/game-design/phase-6-adult-individual/PHASE6-LEGACY-CONTINUATION-REGISTRY-V2.json'],
  [7,'docs/game-design/phase-7-adult-individual/PHASE7-CONTINUITY-REGISTRY-V1.json'],
  [8,'docs/game-design/phase-8-adult-individual/PHASE8-CONTINUITY-AUTHORING-REGISTRY-V1.json'],
  [9,'docs/game-design/phase-9-adult-individual/PHASE9-CONTINUITY-AUTHORING-REGISTRY-V1.json'],
  [10,'docs/game-design/phase-10-adult-individual/PHASE10-CONTINUITY-AUTHORING-REGISTRY-V1.json']
];
const phases=new Map(),cases=new Map(),encounterIds=new Set(),nodeIds=new Set(),choiceIds=new Set(),errors=[];
for(const [phase,file] of files){
  const reg=JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
  const p=phases.get(phase)??{phase,encounters:0,nodes:0,choices:0,planned_contact_minutes:0,known_planned_component_minutes:0,encounters_with_unspecified_component_budget:0,registries:[],case_ids:[]};
  p.registries.push(file);
  for(const e of reg.encounters){
    if(e.care_coordination)continue;
    const id=e.id??e.encounter_id;
    if(!id||encounterIds.has(id))errors.push(`missing/duplicate encounter ${id}`);encounterIds.add(id);
    if(Object.hasOwn(e,'received_minutes')&&e.received_minutes!==null)errors.push(`design receipt not null ${id}`);
    const rawDocument=reg.documents?.[e.document]??e.document??reg.dialogue_document??reg.document;
    const document=path.relative(root,path.resolve(path.dirname(path.join(root,file)),rawDocument)).split(path.sep).join('/');
    if(!fs.existsSync(path.join(root,document)))errors.push(`missing document ${document}`);
    const text=fs.readFileSync(path.join(root,document),'utf8');
    if(!text.includes(id))errors.push(`missing text id ${id}`);
    const explicit=Object.hasOwn(e,'planned_method_minutes')?e.planned_method_minutes:(Object.hasOwn(e,'planned_active_method_minutes')?e.planned_active_method_minutes:e.method_minutes_max);
    const budget=Number.isFinite(explicit)?explicit:null;
    const contact=Object.hasOwn(e,'planned_contact_minutes')?e.planned_contact_minutes:e.minutes;
    if(!Number.isFinite(contact)||contact<0)errors.push(`invalid contact budget ${id}`);
    if(budget!==null&&(budget<0||budget>contact))errors.push(`invalid component budget ${id}`);
    p.encounters++;p.planned_contact_minutes+=contact;
    if(budget===null)p.encounters_with_unspecified_component_budget++;else p.known_planned_component_minutes+=budget;
    if(!p.case_ids.includes(e.case_id))p.case_ids.push(e.case_id);
    const c=cases.get(e.case_id)??{case_id:e.case_id,authored_contacts_in_audited_scope:[],latest_authored_phase:phase,actual_received_count:null,complete_treatment_claim:false};
    c.latest_authored_phase=Math.max(c.latest_authored_phase,phase);
    c.authored_contacts_in_audited_scope.push({phase,id,document,contact_number_hint:e.contact??e.contact_number_if_all_predecessors_attended??e.contact_if_predecessors_attended??null,planned_contact_minutes:contact,planned_component_minutes:budget});
    cases.set(e.case_id,c);
    for(const n of e.nodes){
      const nid=typeof n==='string'?n:(n.id??n.node_id);
      if(!nid||nodeIds.has(nid))errors.push(`missing/duplicate clinical node ${nid}`);nodeIds.add(nid);
      if(!text.includes(nid))errors.push(`missing clinical node text ${nid}`);
      p.nodes++;
      const nodeChoices=typeof n==='string'?[`${nid}-A`,`${nid}-B`,`${nid}-C`]:n.choice_ids;
      if(nodeChoices.length!==3)errors.push(`choice count ${nid}`);
      for(const choice of nodeChoices){if(choiceIds.has(choice))errors.push(`duplicate clinical choice ${choice}`);choiceIds.add(choice);p.choices++;}
    }
  }
  phases.set(phase,p);
}
const result={
  scope:'phase5_to_10_clinical_authoring_inventory_not_runtime_or_clinical_validation',
  receipts:'all_design_received_values_null',
  counts_include_conditional_and_optional_encounters:true,
  whole_game_cast_claim:false,
  totals:{encounters:encounterIds.size,clinical_nodes:nodeIds.size,clinical_choices:choiceIds.size,distinct_cases_in_scope:cases.size,planned_contact_minutes:[...phases.values()].reduce((s,p)=>s+p.planned_contact_minutes,0),known_planned_component_minutes:[...phases.values()].reduce((s,p)=>s+p.known_planned_component_minutes,0)},
  phases:[...phases.values()],cases:[...cases.values()],errors
};
console.log(JSON.stringify(result,null,2));
process.exitCode=errors.length?1:0;
