import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prepareCampaignCase} from '../../public/campaign/case-loader.mjs';
import {makeVisit,sessionForVisit,playableTurn,clinicalEntries} from '../../public/campaign/model.mjs';
import {childPilotHold,childPilotRecord} from '../../public/campaign/pilot-child-267.mjs';

const json=async href=>JSON.parse(await readFile(new URL(href,import.meta.url),'utf8'));
const suites=await Promise.all(['child-spec.json','child-extra-spec.json','child-stop-spec.json','child-preserve-spec.json','child-sepehr-spec.json'].map(f=>json('./'+f)));
const cases=new Map();
for(const spec of suites.flat()){
  const [track,num,s]=spec.turn.split('-'),id=track+'-'+num,index=Number(s.slice(1))-1;
  if(!cases.has(id))cases.set(id,await prepareCampaignCase(await json('../../public/campaign-data/child/'+id+'.json'),name=>json('../../public/campaign/'+name)));
  const source=cases.get(id).sessions[index];
  const visit={...makeVisit(null,spec.seed??11),reviewVersion:267,picks:{},repairs:{}};
  let targetSeen=false;
  for(let i=0;i<100;i++){
    const turn=sessionForVisit(source,visit).turns[i];
    if(!turn)break;
    const opts=playableTurn(turn,visit).options;
    const selected=turn.id===spec.turn?opts.find(o=>o.id===spec.option):opts.find(o=>o.id===spec.previousPicks?.[turn.id])||opts.find(o=>o.quality==='optimal')||opts[0];
    visit.picks[turn.id]=selected.id;
    if(selected.repairLine)visit.repairs[turn.id]=selected.id;
    if(turn.id!==spec.turn)continue;
    targetSeen=true;
    assert.ok(selected.reply.includes(spec.reply),spec.turn+'/'+spec.option+' reaction');
    assert.ok(selected.feedback.includes(spec.feedback),spec.turn+'/'+spec.option+' feedback');
    assert.equal(sessionForVisit(source,visit).turns[i+1]?.id??'note',spec.next,spec.turn+'/'+spec.option+' next');
  }
  assert.ok(targetSeen,spec.turn+' unreachable');
  const chart=clinicalEntries(sessionForVisit(source,visit),visit).join('\n');
  for(const expected of spec.chart)assert.ok(chart.includes(expected),spec.turn+'/'+spec.option+' chart '+expected);
  visit.complete=true;
  const record=childPilotRecord(source.id,visit),file={visits:{[index]:visit}};
  if(record){
    assert.equal(record.acceptance,null);
    assert.equal(record.handoff,null);
    assert.equal(record.safety,null);
    assert.equal(record.hourEnded,true);
    assert.equal(record.requestStatus,id==='CH-23'?'not_confirmed':'requested');
    assert.ok(childPilotHold(id,index+1,file));
    assert.equal(childPilotHold(id,index,file),'');
    assert.equal(childPilotHold(id,index+1,{visits:{[index]:{...visit,simulated:true}}}),'');
    assert.equal(childPilotHold(id,index+1,{visits:{[index]:{...visit,reviewVersion:265}}}),'');
  }
}
console.log('Source only: '+suites.flat().length+' option edges, '+cases.size+' child cases. Separate browser receipts required.');
