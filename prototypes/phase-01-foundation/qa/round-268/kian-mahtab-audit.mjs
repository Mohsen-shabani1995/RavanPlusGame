import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit, sessionForVisit, playableTurn, clinicalEntries} from "../../public/campaign/model.mjs";
import {adultOpeningContext259} from "../../public/campaign/adult-dialogue-259.mjs";
import {clinicalContext268, clinicalAgreement268} from "../../public/campaign/kian-mahtab-clinical-268.mjs";

const root = new URL("../../public/",import.meta.url);
const get = async path => JSON.parse(await readFile(new URL(path,root),"utf8"));
const cases = {};
for (const id of ["AD-04","AD-05"]) {
  cases[id] = await prepareCampaignCase(await get("campaign-data/adult/"+id+".json"),name=>get("campaign/"+name));
}
function visitAt(id,n,version,previous) {
  const v = {...makeVisit(previous,11), reviewVersion:version, picks:{}, repairs:{}, copy243:{}};
  return {...v,...adultOpeningContext259(id,n,previous,v),
    ...(version===268 ? clinicalContext268(id,n,{visits:{[n-1]:previous}},v) : {})};
}
const intake = (id, edition) => {
  const visit = visitAt(id,0,edition);
  return playableTurn(sessionForVisit(cases[id].sessions[0],visit).turns[0],visit);
};
for (const id of Object.keys(cases)) assert.deepEqual(intake(id,268),intake(id,267),id+" intake drift");
const symptomCharts = intake("AD-04",268).options.map(o=>o.chartEntry);
assert.match(symptomCharts[0],/هنگام این پاسخ فشار را حس نمی‌کند/);
for(const chart of symptomCharts.slice(1)) assert.doesNotMatch(chart,/هنگام این پاسخ فشار را حس نمی‌کند/);
assert.match(symptomCharts[1],/پاسخی نداده/);
assert.match(symptomCharts[2],/پایان نیافته/);
assert.match(symptomCharts[3],/تأیید نشد/);
for(const opt of intake("AD-05",268).options.slice(1)) assert.ok(opt.repairLine && opt.repairReply);
const mahtab = cases["AD-05"].sessions[0];
const kian = cases["AD-04"].sessions[0];
for (const [id,session] of Object.entries({"AD-04":kian,"AD-05":mahtab})) {
  const visit = visitAt(id,0,268);
  const script = sessionForVisit(session,visit);
  for (const source of script.turns) {
    const historical = playableTurn(source,{...visit,reviewVersion:267});
    const effective = playableTurn(source,visit);
    assert.deepEqual(effective.options.map(o=>o.id),historical.options.map(o=>o.id));
    for (const [index,o] of effective.options.entries()) {
      assert.ok(o.feedback);
      assert.deepEqual([o.quality,o.repairLine,o.repairReply,o.repairChart],[historical.options[index].quality,historical.options[index].repairLine,historical.options[index].repairReply,historical.options[index].repairChart]);
      assert.doesNotMatch(o.reply,/کاهش عمق|تحلیل گزینه|پنهان‌سازی خطر|تداوم ریسک|\((?:ترس|تدافعی|احساس|افزایش|افت |انحراف|پنهان)/);
      const pickedVisit={...visit,picks:{[source.id]:o.id},copy243:{[source.id]:true},repairs:{}};
      const entries=clinicalEntries(script,pickedVisit);
      if(o.chartEntry) assert.ok(entries.includes(o.chartEntry));
      if(o.repairChart) {
        assert.ok(!entries.includes(o.repairChart));
        assert.ok(clinicalEntries(script,{...pickedVisit,repairs:{[source.id]:o.id}}).includes(o.repairChart));
      }
    }
  }
  for(const pick of ["A","B","C","D"]) {
    const close=id+"-S01-T15";
    const agreement=clinicalAgreement268(session,{picks:{[close]:pick}});
    assert.equal(agreement.status,id==="AD-04" && pick==="A" ? "agreed" : "none");
  }
}
const previousFor = (id,pick) => {
  const session = cases[id].sessions[0], visit=visitAt(id,0,268);
  for(const source of sessionForVisit(session,visit).turns) {
    const turn=playableTurn(source,visit), option=source.id.endsWith("-T15")?turn.options.find(o=>o.id===pick):turn.options.find(o=>o.quality==="optimal") || turn.options[0];
    visit.picks[source.id]=option.id;
    visit.copy243[source.id]=true;
    if(option.repairLine) visit.repairs[source.id]=option.id;
  }
  return {...visit,complete:true,supervisionReviewed:true,started:true,cursor:sessionForVisit(session,visit).turns.length,
    homework:clinicalAgreement268(session,visit),clinicalEntries:clinicalEntries(session,visit)};
};
const shapes = [];
for(const id of Object.keys(cases)) {
  shapes.push({id,n:0,name:""});
  shapes.push({id,n:1,name:"بدون سابقه"});
}
const kianPrev=previousFor("AD-04","A");
shapes.push({id:"AD-04",n:1,name:"پیگیری پزشکی مطرح شد",previous:kianPrev});
for(const pick of ["A","B","C","D"]) shapes.push({id:"AD-05",n:1,name:"پایان دیدار "+pick,previous:previousFor("AD-05",pick)});
const specs=[];
for(const {id,n,name,previous} of shapes) {
  const v=visitAt(id,n,268,previous);
  const seq=sessionForVisit(cases[id].sessions[n],v);
  for(const [i,source] of seq.turns.entries()){
    if(n && i>0) break;
    const turn=playableTurn(source,v);
    for(const o of turn.options){
      const spec={turn:turn.id,option:o.id,...(name?{name}:{}),
        reply:o.reply.replace(/^«|»$/gu,"").slice(0,56), feedback:o.feedback.slice(0,55), chart:o.chartEntry?[o.chartEntry]:[],
        next:seq.turns[i+1]?.id || "note", expected:o.chartEntry || o.feedback};
      if(o.repairLine)Object.assign(spec,{repair:o.repairLine,repairReply:o.repairReply,repairChart:o.repairChart});
      if(previous){
        spec.history={0:previous};
        spec.context={...adultOpeningContext259(id,n,previous,v),...clinicalContext268(id,n,{visits:{0:previous}},v)};
      }
      if(n) {spec.openingOnly=true;spec.prompt=turn.client;}
      if(id==="AD-04" && !n && i===0 && o.id!=="A")spec.absent=[symptomCharts[0]];
      if(id==="AD-05" && source.id.endsWith("S01-T15")){
        spec.absent=["نوبت پیگیری قطعی ثبت شد","تیم با مینا تماس گرفت","پیگیری با مهتاب انجام شد"];
        if(o.id==="A") {
          assert.match(o.chartEntry,/هماهنگی با مرکز/);
          assert.match(o.chartEntry,/زمان قطعی و فرد انجام‌دهندهٔ پیگیری تعیین نشد/);
          assert.match(o.closingLine265,/با مرکز هماهنگ می‌کنم/);
        }
      }
      specs.push(spec);
    }
  }
}
for(const data of [null,{...previousFor("AD-05","A"),simulated:true},{...previousFor("AD-05","A"),complete:false},{...previousFor("AD-05","A"),reviewVersion:267}]) {
  assert.deepEqual(clinicalContext268("AD-05",1,{visits:{0:data}}),{});
}
assert.ok(specs.some(s=>s.option==="kian-ask-about-followup"));
assert.ok(!specs.some(s=>s.option==="kian-ask-about-followup" && s.name==="بدون سابقه"));
const file=new URL("./kian-mahtab-spec.json",import.meta.url);
if(process.argv.includes("--write")) await writeFile(file,JSON.stringify(specs,null,2)+"\n");
else assert.deepEqual(JSON.parse(await readFile(file,"utf8")),specs);
console.log(specs.length+" verified option/context fixtures; intake parity and safety repairs checked.");
