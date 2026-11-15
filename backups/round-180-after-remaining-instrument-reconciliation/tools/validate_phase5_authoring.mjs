// Documentation-only structural audit. Does not execute gameplay or validate care.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const base = path.join(root, 'docs/game-design/phase-5-adult-individual');
const specs = ['sessions/NEW-CONTACTS-REGISTRY.json','continuations/NIMA-PARISA-REGISTRY.json','continuations/REMAINING-CONTINUATIONS-REGISTRY.json'];
const errors = [], ids = new Set(), nodes = new Set(), choices = new Set(), days = new Map();
let count=0, newRows=0, links=0, predecessors=0;
const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
const prior = walk(path.join(root,'docs/game-design/phase-4-adult-individual')).filter(p=>/\.(md|json)$/.test(p)).map(p=>fs.readFileSync(p,'utf8')).join('\n');
const parsed = specs.map(s=>({file:path.join(base,s), data:JSON.parse(fs.readFileSync(path.join(base,s),'utf8'))}));
for (const p of parsed) for (const e of p.data.encounters) ids.add(e.encounter_id??e.id);
const seen = new Set();
for (const {file,data} of parsed) for (const e of data.encounters) {
  count++; const id=e.encounter_id??e.id;
  if(seen.has(id)) errors.push(`duplicate encounter ${id}`); seen.add(id);
  const doc=path.resolve(path.dirname(file),e.document), txt=fs.readFileSync(doc,'utf8');
  if(!txt.includes(id)) errors.push(`missing encounter heading ${id}`);
  if(e.received_minutes!==null) errors.push(`design claims received dose ${id}`);
  const method=e.planned_method_minutes??e.planned_active_method_minutes;
  if(method<0||method>e.planned_contact_minutes) errors.push(`invalid planned minutes ${id}`);
  if(e.nodes.length!==3) errors.push(`node count ${id}`);
  if(e.predecessor) {predecessors++; if(!ids.has(e.predecessor)&&!prior.includes(e.predecessor)) errors.push(`unknown predecessor ${e.predecessor}`);}
  if(e.day) days.set(e.day,(days.get(e.day)??0)+1);
  for(const n of e.nodes){
    const nid=n.node_id??n.id;
    if(nodes.has(nid)) errors.push(`duplicate node ${nid}`); nodes.add(nid);
    if(!txt.includes(nid)) errors.push(`node absent in text ${nid}`);
    if(n.choice_ids.length!==3) errors.push(`choice count ${nid}`);
    for(const cid of n.choice_ids){if(choices.has(cid))errors.push(`duplicate choice ${cid}`); choices.add(cid);}
    if(file.endsWith('REMAINING-CONTINUATIONS-REGISTRY.json')) {
      const row=txt.split(/\r?\n/).find(l=>l.startsWith(`| ${nid} |`));
      if(!row||row.split('|').length!==6)errors.push(`expected 3 choice cells ${nid}`); else newRows++;
    }
  }
}
for(const [d,n] of days)if(n>2)errors.push(`overbooked indexed day ${d}: ${n}`);
for(const file of walk(base).filter(p=>p.endsWith('.md'))){
  const text=fs.readFileSync(file,'utf8');
  for(const m of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){
    let target=m[1].replace(/^<|>$/g,''); if(/^(https?:|#|mailto:)/i.test(target))continue;
    target=target.split('#')[0]; if(!target)continue; links++;
    if(!fs.existsSync(path.resolve(path.dirname(file),target)))errors.push(`broken link ${path.relative(root,file)} -> ${target}`);
  }
}
if(count!==32||nodes.size!==96||choices.size!==288||newRows!==48)errors.push('expected totals 32/96/288 and 48 new table rows');
console.log(JSON.stringify({scope:'structural_documentation_only',encounters:count,nodes:nodes.size,choices:choices.size,new_table_rows:newRows,predecessor_refs_checked:predecessors,local_links_checked:links,errors},null,2));
process.exitCode=errors.length?1:0;
