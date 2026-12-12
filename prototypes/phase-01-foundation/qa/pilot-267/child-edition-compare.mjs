import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const qa=new URL('./',import.meta.url);
const original=new URL('../../public/',qa), newer=pathToFileURL(resolve(process.argv[2],'public')+'/');
const groups=['02:04-01,05-10','03:05-01','06:09-01,09-10','07:02-01','08:05-01,05-10','09:07-01','11:02-01,07-01','12:09-01','13:05-01','14:06-01','16:04-01','17:03-01,09-01','20:08-01,08-10','21:04-01','22:01-02,01-03,01-10,07-01,07-02,07-10','23:01-10','24:06-10','26:03-10,04-01,04-04,04-06,04-08','27:04-01,05-01,06-01','28:05-02,05-03,06-10'];
const hash=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex');
async function load(root,edition){
  const model=await import(new URL('campaign/model.mjs',root)),{prepareCampaignCase}=await import(new URL('campaign/case-loader.mjs',root));
  const json=async p=>JSON.parse(await readFile(new URL(p,root),'utf8')),cache=new Map();
  return async(caseId,number,target,override)=>{
    if(!cache.has(caseId))cache.set(caseId,await prepareCampaignCase(await json('campaign-data/child/'+caseId+'.json'),name=>json('campaign/'+name)));
    const v={...model.makeVisit(null,11),reviewVersion:edition,picks:{},repairs:{}},src=cache.get(caseId).sessions[Number(number)-1];
    for(let i=0;i<50;i++){
      const t=model.sessionForVisit(src,v).turns[i];if(!t)break;
      const a=model.playableTurn(t,v);
      if(t.id===target)return {cue:a.client,choices:a.options.map(o=>({id:o.id,text:o.text,reply:o.reply,feedback:o.feedback||a.feedback||null,chartEntry:o.chartEntry??null,repairLine:o.repairLine??null,repairChart:o.repairChart??null}))};
      const chosen=a.options.find(o=>override?.[t.id]===o.id)||a.options.find(o=>o.quality==='optimal')||a.options[0];
      v.picks[t.id]=chosen.id;if(chosen.repairLine)v.repairs[t.id]=chosen.id;
    }
    return null;
  };
}
const before=await load(original,265),on266=await load(newer,266),rows=[];
for(const g of groups){
  const [id,parts]=g.split(':'),caseId='CH-'+id;
  for(const part of parts.split(',')){
    const [session,n]=part.split('-'),target=caseId+'-S'+session+'-T'+n;
    const paths=target==='CH-28-S05-T03'?['A','B','C','D'].map(o=>({'CH-28-S05-T02':o})):[{}];
    for(const given of paths){
      const a=await before(caseId,session,target,given),b=await on266(caseId,session,target,given);
      for(const id of new Set([...(a?.choices||[]),...(b?.choices||[])].map(o=>o.id))){
        const select=x=>x&&{cue:x.cue,option:x.choices.find(o=>o.id===id)||null};
        const x=select(a),y=select(b),equal=hash(x)===hash(y);
        rows.push({turn:target,option:id,previous:given,baseline:hash(x),local266:hash(y),equal,...(!equal?{text265:x,text266:y}:{})});
      }
    }
  }
}
await writeFile(new URL('child-edition-match.json',qa),JSON.stringify({base:'8775970148165399b62a66ffaed429a6078c3da3',comparison:'local edition 266 at equal predecessor choices',rows},null,2)+'\n');
console.log(rows.length+' child branch comparisons, '+rows.filter(r=>!r.equal).length+' differences.');
