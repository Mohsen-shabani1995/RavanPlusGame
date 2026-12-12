import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {browser} from '../round-234/cdp.mjs';
const origin=process.env.REVIEW_ORIGIN||'http://127.0.0.1:5187';
process.env.REVIEW_ORIGIN=origin;
const b=await browser(new URL('./',import.meta.url));
const results=[],ready="document.querySelector('#app')?.getAttribute('aria-busy')==='false'";
const evaluate=(fn,...args)=>b.evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')');
try {
  for(const [id,previous,name] of [['CH-20',8,'مهتاب'],['CH-22',1,'امیررضا'],['CH-22',7,'امیررضا'],['CH-23',1,'سینا']]){
    const number=previous+1,session=id+'-S'+String(previous).padStart(2,'0');
    const file={letterRead:true,visits:{}};
    for(let i=0;i<previous;i++)file.visits[i]={reviewVersion:267,complete:true,simulated:i!==previous-1,supervisionReviewed:true,note:'یادداشتِ آزمون',homework:{},picks:i===previous-1?{[session+'-T10']:'A'}:{},repairs:{}};
    const prefix='ravanplus-campaign-review-v1:case-preview:'+id+':'+number+':267:child:';
    await evaluate((prefix,id,file)=>sessionStorage.setItem(prefix+id,JSON.stringify(file)),prefix,id,file);
    const route=origin+'/campaign/index.html?track=child&preview=1&edition=267&case='+id+'&session='+number;
    await b.call('Page.navigate',{url:route});
    for(let k=0;k<2;k++){
      await b.waitFor(ready);
      assert.match(await b.evaluate("document.querySelector('#app').innerText"),id==='CH-23'?/مددکار/u:/نگرانی ایمنی باز است/u);
      assert.equal(await b.evaluate("document.querySelectorAll('.choice-list,.checks,.confirm-choice').length"),0);
      if(k===0)await b.call('Page.reload');
    }
    const scope='child-hold-check-'+id+'-'+number;
    const actual=await evaluate(async(id,idx,scope,file)=>{
      const read=async p=>(await fetch(p)).json();
      const {calendar,emptyFile}=await import('/campaign/model.mjs');
      const data=await read('/campaign-data/index.json'),adm=await read('/campaign/admissions.json');
      const cases=data.cases.filter(c=>c.trackId==='child').map(c=>({...c,arrivalWeekInChapter:adm[c.id].arrivalWeekInChapter}));
      const slots=calendar(cases,267),week=slots.find(s=>s.caseId===id&&s.v===idx).week;
      localStorage.setItem('ravanplus-phase-01-prototype',JSON.stringify({state:{campaignProfileId:scope,readinessCompleted:true}}));
      const prefix='ravanplus-campaign-review-v1:'+scope+':child:',put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v));
      for(const c of cases){
        if(c.id===id){put(c.id,file);continue}
        const f=emptyFile();f.letterRead=true;
        for(const s of slots.filter(s=>s.caseId===c.id&&s.week<week))f.visits[s.v]={complete:true,simulated:true,supervisionReviewed:true,reviewVersion:267,note:'یادداشتِ آزمون',picks:{},homework:{}};
        put(c.id,f);
      }
      put('scheduleEdition',267);put('office',{expenses:[],monthlyStart:1,monthlyReviews:Object.fromEntries(Array.from({length:Math.floor((week-1)/4)},(_,i)=>[i+1,{completed:true}]))});
      put('view',{screen:'desk',tab:'calendar',calendarWeek:week});
      return {week,prefix};
    },id,number-1,scope,file);
    await b.call('Page.navigate',{url:origin+'/campaign/index.html?track=child&panel=calendar'});
    for(let k=0;k<2;k++){
      await b.waitFor(ready);
      const ui=await evaluate((prefix,id)=>({
        rows:[...document.querySelectorAll('.calendar-day .case-row,.calendar-day .booking-row')].map(x=>x.textContent),
        stored:JSON.parse(localStorage.getItem(prefix+id))}),actual.prefix,id);
      assert.ok(ui.rows.length,'Expected visible appointments for other cases');
      assert.ok(ui.rows.every(r=>!r.includes(name)),'Held child was offered a slot');
      assert.equal(ui.stored.visits[number-1],undefined);
      assert.ok(!ui.stored.appointments?.[number-1]);
      if(k===0)await b.call('Page.reload');
    }
    results.push({caseId:id,completedVisit:previous,attemptedVisit:number,week:actual.week,directBlockedBeforeAndAfterReload:true,calendarHiddenBeforeAndAfterReload:true,newVisitCreated:false});
  }
  assert.deepEqual(b.errors,[]);
}finally{
  await b.close();
  await writeFile(new URL('./child-held-next-results.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
}
console.log('Child hold live checks: '+results.length);
