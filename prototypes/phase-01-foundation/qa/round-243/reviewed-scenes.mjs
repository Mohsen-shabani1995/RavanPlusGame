import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

// Use an isolated browser profile and fictional prior appointments to reach the reported scenes.
const origin = process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const examples = [
  {track:"child", id:"CH-03", visit:3, question:9, current:"باران", reply:"صدام رفت بالا"},
  {track:"child", id:"CH-04", visit:2, question:4, current:"", reply:"اگه جوابش غلط بود، بابت همون تلاشش", option:"امشب می‌تونید"},
  {track:"adult", id:"AD-03", visit:6, question:6, current:"دارو", reply:"بیشتر از وابستگی", option:"می‌گید هم"},
  {track:"couples", id:"CP-15", visit:5, question:7, current:"پارسا", reply:"هستی:", option:"پارسا، گفتی"}
];
const client = await browser(new URL("./",import.meta.url));
try {
  for (const example of examples) {
    const {track,id,visit,question} = example;
    await client.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track+"&preview=1&panel=calendar"});
    await client.waitFor("!!document.querySelector('.therapist-office')");
    await client.evaluate(`(async(config)=>{
      const {calendar,emptyFile,makeVisit,prepareCase,playableTurn}=await import('/campaign/model.mjs');
      const {applySceneCopy}=await import('/campaign/session-clock.mjs');
      const [catalog,admissions,raw]=await Promise.all(['/campaign-data/index.json','/campaign/admissions.json',
        '/campaign-data/'+config.track+'/'+config.id+'.json'].map(async url=>(await fetch(url)).json()));
      const cases=catalog.cases.filter(c=>c.trackId===config.track).map(c=>({...c,...admissions[c.id]}));
      const schedule=calendar(cases);
      const target=schedule.find(s=>s.caseId===config.id && s.v===config.visit);
      const prefix='ravanplus-campaign-review-v1:standalone-preview:'+config.track+':';
      const files=Object.fromEntries(cases.map(c=>[c.id,emptyFile()]));
      for(const slot of schedule.filter(s=>s.week<target.week)){
        const previous=makeVisit(null,4);
        Object.assign(previous,{started:true,complete:true,supervisionReviewed:true,note:'یادداشت تمرینی'});
        files[slot.caseId].visits[slot.v]=previous;
      }
      const scene=prepareCase(applySceneCopy(raw)).sessions[config.visit];
      const current=makeVisit(null,4);
      Object.assign(current,{started:true,intervalSeen:true,cursor:config.question,priorities:['یک','دو']});
      for(const source of scene.turns.slice(0,config.question)){
        const turn=playableTurn(source,current);
        current.picks[turn.id]=turn.options[0].id;
        if(source.preEdit243 || source.closingHomework)(current.copy243??={})[turn.id]=true;
      }
      const turn=playableTurn(scene.turns[config.question],current);
      window.sessionStorage.setItem('test-option',turn.options.find(o=>config.option?o.text.startsWith(config.option):true).text);
      files[config.id].visits[config.visit]=current;
      for(const [key,file] of Object.entries(files))localStorage.setItem(prefix+key,JSON.stringify(file));
      localStorage.setItem(prefix+'view',JSON.stringify({screen:'room',id:config.id,v:config.visit}));
    })(${JSON.stringify(example)})`);
    await client.call("Page.reload");
    await client.waitFor("!!document.querySelector('.choice-list button')");
    const speech = await client.evaluate("document.querySelector('.scene-speech').textContent");
    if(example.current)assert.ok(speech.includes(example.current),speech);
    assert.ok(!speech.includes("از موضوعی شروع"),speech);
    const clicked = await client.evaluate("sessionStorage.getItem('test-option')");
    assert.ok(!clicked.includes("NICE"),clicked);
    await client.click(clicked);
    const visible = () => client.evaluate("document.querySelector('.scene-speech')?.textContent");
    const response=await visible();
    assert.ok(response.includes(example.reply),id+" · "+response);
    await client.call("Page.reload");
    await client.waitFor("!!document.querySelector('.scene-speech')");
    assert.ok((await visible()).includes(example.reply),"Response changed on reload: "+id);
    if(id==="CH-03"){
      const btn=await client.evaluate("[...document.querySelectorAll('.dialogue button')].find(b=>b.textContent.includes('جمع‌بندی') && !b.disabled)?.textContent");
      assert.ok(btn,"Baran session should proceed directly to closing");
      await client.click(btn);
      await client.waitFor("!!document.querySelector('.book')");
    }
  }
  assert.deepEqual(client.errors,[]);
  console.log("Baran closing, Kian, Raha and both partners: live choice, matching response and reload verified.");
} finally { await client.close(); }
