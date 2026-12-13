// Browser exercise of the shipped room, chart and supervision, with isolated synthetic saves.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {browser} from '../round-234/cdp.mjs';
import {ordered} from '../../public/campaign/model.mjs';
const out=new URL('./',import.meta.url);
const origin=process.env.REVIEW_ORIGIN||'http://127.0.0.1:5187';
const edition=Number(process.env.PILOT_EDITION||267);
process.env.REVIEW_ORIGIN=origin;
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function installControls(prefix,id,n){
 const read=k=>JSON.parse(sessionStorage.getItem(prefix+k));
 const visit=()=>read(id)?.visits[n];
 const q=s=>document.querySelector(s);
 const visible=b=>b&&!b.disabled&&b.getClientRects().length;
 const buttons=s=>[...document.querySelectorAll(s||'button')].filter(visible);
 const tap=(str)=>{const b=buttons().find(b=>b.textContent.trim()===str);if(!b)throw Error('Button missing: '+str);b.click()};
 const wait=async fn=>{for(let i=0;i<200;i++){if(q('#app')?.getAttribute('aria-busy')==='false'&&fn())return;await new Promise(r=>setTimeout(r,15))}throw Error('Screen did not settle: '+q('#app')?.innerText.slice(-450));};
 const change=async fn=>{const old=q('#app').lastElementChild;fn();await wait(()=>q('#app').lastElementChild!==old)};
 const event=async(select,turnId)=>{
   await wait(()=>q('.choice-list'));const opts=buttons('.choice-list button.choice');
   const btn=opts.find(b=>b.dataset.choiceId===select);if(!btn)throw Error(turnId+' missing '+select+' in '+opts.map(b=>b.dataset.choiceId));
   const row={turnId,option:select,order:opts.map(b=>b.dataset.choiceId),prompt:q('.scene-speech')?.innerText,text:btn.getAttribute('aria-label')||btn.textContent};
   await change(()=>{btn.click();q('.confirm-choice')?.click()});
   if(visit().picks[turnId]!==select)throw Error('Unexpected persisted choice: '+turnId);
   row.reaction=q('.scene-speech')?.innerText;
   const repair=q('.dialogue > button.choice');
   if(repair){row.repair=repair.textContent;await change(()=>repair.click());row.repairReply=q('.scene-speech')?.innerText}
   const next=buttons('.dialogue button').find(b=>b.classList.contains('primary')&&!b.classList.contains('confirm-choice'));if(!next)throw Error('No forward control after '+turnId);
   row.next=next.textContent;await change(()=>next.click());return row;
 };
 window.pilotQA={read,visit,q,buttons,tap,wait,change,event};
}
async function runVariant(b,spec,seed,learned){
 const {turn,option}=spec;const [p,num,s]=turn.split('-'),id=p+'-'+num,n=Number(s.slice(1))-1,track={AD:'adult',CH:'child',CP:'couples'}[p];
 const prefix='ravanplus-campaign-review-v1:case-preview:'+id+':'+(n+1)+':'+edition+':'+track+':';
 const url=origin+'/campaign/index.html?'+new URLSearchParams({track,preview:'1',case:id,session:String(n+1),edition:String(edition),resume:'0'});
 const ev=(fn,...args)=>b.evaluate('('+fn.toString()+')('+args.map(JSON.stringify).join(',')+')');
 // Obtain a clean, versioned pre-choice save. No original player storage is used.
 await ev(()=>sessionStorage.clear());
 await b.call('Page.navigate',{url});await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')==='false'");
 const fixture=await ev(async(prefix,id,n,turn,seed,over,history,context,rest,edition)=>{
   const model=await import('/campaign/model.mjs'),{prepareCampaignCase}=await import('/campaign/case-loader.mjs');const track={AD:'adult',CP:'couples',CH:'child'}[id.slice(0,2)];
   const get=async path=>(await fetch(path)).json();
   const data=await prepareCampaignCase(await get('/campaign-data/'+track+'/'+id+'.json'),name=>get('/campaign/'+name));
   const file=JSON.parse(sessionStorage.getItem(prefix+id))||{letterRead:true,visits:{}};
   for(const [i,record] of Object.entries(history)){
     file.visits[i]={supervisionReviewed:file.visits[i]?.supervisionReviewed,...record};
   }
   Object.assign(file,rest);
   const v=Object.assign(model.makeVisit(file.visits[n-1],seed),file.visits[n]||{},{reviewVersion:edition,seed,started:true,complete:false,priorities:['مرور پرونده','گفت‌وگو'],cursor:0,picks:{},repairs:{},copy243:{},intervalSeen:true},context);
   for(let i=0;i<100;i++){
     const seq=model.sessionForVisit(data.sessions[n],v),src=seq.turns[i];if(!src)throw Error('Turn not reachable '+turn);
     if(src.id===turn){v.cursor=i;break}
     const opts=model.playableTurn(src,v).options,chosen=opts.find(x=>x.id===over[src.id])||opts.find(x=>x.quality==='optimal')||opts[0];v.picks[src.id]=chosen.id;
     if(chosen.repairLine)v.repairs[src.id]=chosen.id;if(src.preEdit243||src.closingHomework)v.copy243[src.id]=true;
   }
   file.visits[n]=v;sessionStorage.setItem(prefix+id,JSON.stringify(file));sessionStorage.setItem(prefix+'view',JSON.stringify({screen:'room',id,v:n}));
   return {...file,visits:{...file.visits,[n]:{...v,seed:0}}};
 },prefix,id,n,turn,seed,spec.previousPicks||{},spec.history||{},spec.context||{},spec.file||{},edition);
 await b.call('Page.reload');await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')==='false'&&!!document.querySelector('.choice-list')");
 await ev(installControls,prefix,id,n);const row=await ev((o,t)=>pilotQA.event(o,t),option,turn);
 if(spec.prompt)assert.ok(row.prompt?.includes(spec.prompt),turn+' opening: '+row.prompt);
 if(spec.repair)assert.ok(row.repair?.includes(spec.repair),turn+' repair: '+row.repair);
 if(spec.repairReply)assert.ok(row.repairReply?.includes(spec.repairReply),turn+' response to repair: '+row.repairReply);
 // Only the opening of the following appointment is in the month-one review.
 if(spec.openingOnly){
   if(spec.reply)assert.ok(row.reaction?.includes(spec.reply),turn+' reaction '+row.reaction);
   const saved=await ev(()=>pilotQA.visit());
   await b.call('Page.navigate',{url:origin+'/campaign/index.html'});
   await b.waitFor("!!document.querySelector('.campaign-arrival')");
   await b.call('Page.navigate',{url});await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')==='false'");
   const reopened=await ev((prefix,id,n)=>JSON.parse(sessionStorage.getItem(prefix+id)).visits[n],prefix,id,n);
   assert.deepEqual(reopened,saved);assert.equal(reopened.complete,false);
   return {inputHash:digest(fixture),seed,...row,nextId:'opening-only',reloaded:true,required:spec.expected||null};
 }
 // Finish via ordinary controls, including any mandatory in-room repair.
 const finish=await ev(async(id,n,over)=>{
   const {q,buttons,wait,change,event,visit}=pilotQA;
   const {prepareCampaignCase}=await import('/campaign/case-loader.mjs'),model=await import('/campaign/model.mjs');
   const track={AD:'adult',CP:'couples',CH:'child'}[id.slice(0,2)],get=async p=>(await fetch(p)).json();
   const data=await prepareCampaignCase(await get('/campaign-data/'+track+'/'+id+'.json'),k=>get('/campaign/'+k));
   let after=null;
   for(let i=0;i<100&&!q('.dialogue > label.block textarea');i++){
    const v=visit(),seq=model.sessionForVisit(data.sessions[n],v),src=seq.turns[v.cursor];if(!src)throw Error('Missing wrap control');
    const opts=model.playableTurn(src,v).options,o=opts.find(o=>o.id===over[src.id])||opts.find(o=>o.quality==='optimal')||opts[0];
    after??=src.id;await event(o.id,src.id);
   }
   const note=q('.dialogue > label.block textarea');note.value='یادداشت آزمایشیِ بازبین';note.dispatchEvent(new Event('input',{bubbles:true}));
   const btn=buttons().find(x=>x.textContent.startsWith('ثبت جلسه و'));if(!btn)throw Error('finish missing');
   await change(()=>btn.click());await wait(()=>visit().complete);
   return {next:after||'note',visit:visit()};
 },id,n,spec.followingPicks||{});
 // Re-enter the case after leaving the clinical page. The stored chart and review are separate live screens.
 await b.call('Page.navigate',{url:origin+'/campaign/index.html'});await b.waitFor("!!document.querySelector('.campaign-arrival')");
 await b.call('Page.navigate',{url});await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')==='false'");
 const afterReload=await ev((prefix,id,n)=>JSON.parse(sessionStorage.getItem(prefix+id)).visits[n],prefix,id,n);assert.deepEqual(afterReload,finish.visit);
 async function page(screen){await ev((prefix,screen,id,n)=>sessionStorage.setItem(prefix+'view',JSON.stringify({screen,id,v:n})),prefix,screen,id,n);await b.call('Page.reload');await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')==='false'");}
 await page('file');const chart=await b.evaluate("document.querySelector('.session-notes')?.textContent||''");assert.ok(chart.includes('یادداشت بالینی'),'chart not visible');
 await page('learn');await b.waitFor("!!document.querySelector('.supervisor-review select')");await ev(installControls,prefix,id,n);
 const supervision=await ev(async(text)=>{
   const {q,change}=pilotQA,sel=q('.supervisor-review select'),opt=[...sel.options].find(x=>x.textContent.endsWith(text.slice(0,52)));if(!opt)throw Error('supervision item missing: '+text);
   await change(()=>{sel.value=opt.value;sel.dispatchEvent(new Event('change'))});return {panel:q('.feedback-row')?.textContent||q('.supervisor-review .event')?.textContent||q('.supervisor-review')?.textContent,speech:q('.scene-speech')?.innerText};
 },row.text);
 if(spec.reply)assert.ok(row.reaction?.includes(spec.reply),turn+' reaction '+row.reaction);
 if(spec.feedback)assert.ok(supervision.speech?.includes(spec.feedback)||supervision.panel?.includes(spec.feedback),turn+' supervision');
 const alternative=spec.reviewAlternative ? await b.evaluate("document.querySelector('.supervisor-review').innerText") : null;
 if(spec.reviewAlternative)assert.ok(alternative.includes(spec.reviewAlternative),turn+' alternative missing from visible supervision');
 for(const v of (spec.chart||[]))assert.ok(chart.includes(v),turn+' missing chart evidence: '+v);
 if(spec.repairChart)assert.ok(chart.includes(spec.repairChart),turn+' repair missing from chart');
 for(const v of (spec.absent||[]))assert.ok(!chart.includes(v),turn+' false chart evidence: '+v);
 if(spec.next)assert.equal(finish.next,spec.next);
 return {inputHash:digest(fixture),seed,...row,nextId:finish.next,chartEntries:afterReload.clinicalEntries||[],chartVisible:true,
   homework:afterReload.homework,caseRecord:afterReload.pilotDisposition267||null,reloaded:true,supervision:supervision.speech,
   ...(spec.reviewAlternative?{reviewAlternative:spec.reviewAlternative}:{}),required:spec.expected||null};
}
async function testBrowser(){
 const b=await browser(out,{startPath:'/campaign/index.html',readySelector:'.campaign-arrival',timeoutMs:90000,skipMedia:true});
  b.waitFor=async expr=>{
    const start=Date.now();
    while(Date.now()-start<100000){
      if(await b.evaluate(expr))return;
      await new Promise(done=>setTimeout(done,200));
    }
    const screen=await b.evaluate("document.body.innerText.slice(0,360)");
    throw Error('Wait failed '+expr+' '+screen+' '+b.errors.join(' / '));
  };
  await b.call('Page.addScriptToEvaluateOnNewDocument',{source:"const draw=Crypto.prototype.getRandomValues;Crypto.prototype.getRandomValues=function(a){if(a instanceof Uint32Array && a.length===1){a[0]=217;return a}return draw.call(this,a)}"});
  return b;
}
export async function branchTest(spec,shared){
 const b=shared||await testBrowser();
 const previousErrors=b.errors.length;
 try{
  const seed=spec.seed??11,first=await runVariant(b,spec,seed);let next=seed;
  if(first.order.length>1){
    const opts=first.order.map(id=>({id}));let found=false;
    for(let delta=1;delta<=150;delta++){const test=seed+(spec.seedStep||1)*delta;if(ordered(opts,test,spec.turn).map(x=>x.id).join()!==ordered(opts,seed,spec.turn).map(x=>x.id).join()){next=test;found=true;break}}assert.ok(found,'distinct order unavailable');
  }else next++;
  const second=await runVariant(b,spec,next);
  assert.equal(first.inputHash,second.inputHash,'fixture changed beyond order seed');
  if(first.order.length>1)assert.notDeepEqual(first.order,second.order);assert.equal(first.reaction,second.reaction);assert.equal(first.supervision,second.supervision);
  assert.deepEqual(first.chartEntries,second.chartEntries);assert.equal(first.nextId,second.nextId);assert.deepEqual(b.errors.slice(previousErrors),[]);
  return {turn:spec.turn,option:spec.option,fixture:spec.name||'',sameStartExceptSeed:true,twoOrders:first.order.length>1,first,second};
 }finally{if(!shared)await b.close()}
}
export async function runBranches(specs,output){
 const rows=[];let idx=0;
 let writing=Promise.resolve();
 const checkpoint=()=>{
   const content=JSON.stringify(rows,null,2)+'\n';
   writing=writing.then(()=>writeFile(output,content));
   return writing;
 };
 async function worker(){
  let b;
  try{
   while(idx<specs.length){
    const s=specs[idx++];
    try{b??=await testBrowser();rows.push(await branchTest(s,b))}
    catch(e){rows.push({turn:s.turn,option:s.option,fixture:s.name||'',expected:s.expected||'',error:e.message});console.error(s.turn,s.option,e.message)}
    await checkpoint();
   }
  }finally{if(b)await b.close()}
 }
 await Promise.all(Array.from({length:Math.min(Number(process.env.PILOT_WORKERS||2),specs.length)},worker));rows.sort((a,b)=>(a.turn+a.option+a.fixture).localeCompare(b.turn+b.option+b.fixture));
 await writeFile(output,JSON.stringify(rows,null,2)+'\n');assert.ok(rows.every(r=>!r.error),'See '+output);
}
if(process.argv[1]&&import.meta.url===(await import('node:url')).pathToFileURL(process.argv[1]).href){
 const [specs,output]=process.argv.slice(2);await runBranches(JSON.parse(await readFile(specs,'utf8')),output);
}
