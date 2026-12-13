import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {calendar,makeVisit,sessionForVisit,playableTurn} from "../../public/campaign/model.mjs";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {adultClinicalContext268} from "../../public/campaign/adult-clinical-268.mjs";

const here=new URL("./",import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,here),"utf8"));
const pub="../../public/";
const specs=new Map(), runs=new Map(), sessions=new Map();
const total={};
const key=(turn,option)=>turn+"/"+option;
const groups={niloufar:"niloufar-spec.json","arash-raha":"../../../../qa/round-268/arash-raha-spec.json","kian-mahtab":"kian-mahtab-spec.json",intake:"intake-controls.json"};
for(const [group,name] of Object.entries(groups)){
  const fixtures=await read(name);
  const receipts=await read(group+"-live.json");
  total[group]={fixtures:fixtures.length,passed:0};
  for(const s of fixtures){
    const id=key(s.turn,s.option);
    if(!specs.has(id))specs.set(id,[]);
    specs.get(id).push(s);
    const r=receipts.find(x=>x.turn===s.turn&&x.option===s.option&&x.fixture===(s.name||""));
    if(!r?.sameStartExceptSeed||!r.twoOrders||!r.first?.reloaded||!r.second?.reloaded||r.error)continue;
    assert.equal(r.first.inputHash,r.second.inputHash);
    assert.notDeepEqual(r.first.order,r.second.order);
    if(!runs.has(id))runs.set(id,[]);
    runs.get(id).push({s,r});total[group].passed++;
  }
}
const index=await read(pub+"campaign-data/index.json");
const scope=calendar(index.cases.filter(c=>c.trackId==="adult"),268).filter(s=>s.week<=4);
assert.equal(scope.length,11);
const outside={};
for(const slot of scope)outside[slot.caseId]=Math.max(outside[slot.caseId]||0,slot.v+1);
const month=await read("browser-month-one-adult.json");
assert.deepEqual(scope.map(s=>s.caseId+"#"+(s.v+1)),month.appointments.map(a=>a.label));
assert.ok(month.week5Reached&&month.monthlyReviewSealed&&month.appointments.every(s=>s.supervision)&&month.openings.length===5);
const records=[];
for(const [id,limit] of Object.entries(outside)){
  const data=await prepareCampaignCase(await read(pub+"campaign-data/adult/"+id+".json"),n=>read(pub+"campaign/"+n));
  for(let i=0;i<=limit;i++){
    const session=data.sessions[i],nextOpening=i===limit,variants=new Map();
    const checks=[{},...[...specs].filter(([k])=>k.startsWith(session.id+"-")).flatMap(([,arr])=>arr)];
    for(const s of checks){
      const history=s.history||{};
      function visit(ed){
        const v={...makeVisit(history[i-1],s.seed??11),reviewVersion:ed,...s.context};
        if(ed===268)Object.assign(v,adultClinicalContext268(id,i,{visits:history},v),s.context);
        return v;
      }
      const curr=visit(268),prev=visit(267);
      for(let j=0;;j++){
        const curSeq=sessionForVisit(session,curr).turns,src=curSeq[j];
        if(!src||(nextOpening&&j>0))break;
        const prevSrc=sessionForVisit(session,prev).turns.find(t=>t.id===src.id);
        const t=playableTurn(src,curr), old=prevSrc?playableTurn(prevSrc,prev):null;
        for(const o of t.options){
          const b=old?.options.find(x=>x.id===o.id);
          const id=key(t.id,o.id),after={prompt:t.client,choice:o.text,reaction:o.reply,chart:o.chartEntry||"",feedback:o.feedback||"",
            repair:o.repairLine||"",repairReply:o.repairReply||"",repairChart:o.repairChart||"",closing:o.closingLine265||"",alternative:o.reviewAlternative||"",next:nextOpening?"فقط آغاز":curSeq[j+1]?.id||"ثبت جلسه"};
          const before={prompt:old?.client,choice:b?.text,reaction:b?.reply,chart:b?.chartEntry||"",feedback:b?.feedback||"",repair:b?.repairLine||"",repairReply:b?.repairReply||"",repairChart:b?.repairChart||"",closing:b?.closingLine265||"",alternative:b?.reviewAlternative||""};
          const changed=Object.keys(before).filter(k=>before[k]!==after[k]);
          const k=JSON.stringify([id,after,before]);
          if(!variants.has(k))variants.set(k,{id,session:session.id,nextOpening,after,before:Object.fromEntries(changed.map(k=>[k,before[k]])),changed});
        }
        const pick=t.options.find(o=>o.id===s.previousPicks?.[t.id])||t.options.find(o=>o.quality==="optimal")||t.options[0];
        curr.picks[t.id]=prev.picks[t.id]=pick.id;
        if(s.turn===t.id)break;
      }
    }
    records.push(...variants.values());
    sessions.set(session.id,variants.size);
  }
}
// Independent case audits enumerate interval reports and disclosure conditions that
// need not appear in the default playthrough or the changed-option fixtures.
const signature=r=>JSON.stringify([r.id,...["prompt","choice","reaction","chart","feedback","alternative"].map(k=>r.after[k]||"")]);
const seen=new Set(records.map(signature));
const fields={client:"prompt",say:"choice",text:"choice",reply:"reaction",patient:"reaction",chartEntry:"chart",supervision:"feedback",repairLine:"repair",reviewAlternative:"alternative",closingLine265:"closing"};
const nil=await read("niloufar-options.json");
const ar=(await readFile(new URL("../../../../qa/round-268/arash-raha-inventory.jsonl",here),"utf8")).trim().split(/\r?\n/).map(JSON.parse);
for(const x of [...nil.rows,...ar]){
  const id=x.option?key(x.id,x.option):x.id;
  const session=id.slice(0,9),nextOpening=Number(session.slice(7))===outside[id.slice(0,5)]+1;
  const after={prompt:x.prompt??x.cue,choice:x.say??x.choice,reaction:x.reaction??x.patient,chart:x.chart||"",feedback:x.supervision??x.feedback??"",
    repair:x.repair||"",repairReply:x.repairReply||"",repairChart:x.repairChart||"",closing:x.closing||"",alternative:x.alternative||"",next:nextOpening?"فقط آغاز":x.next};
  const changed=(x.changedFields||x.changed||[]).map(k=>fields[k]||k);
  const before=Object.fromEntries(Object.entries(x.before||{}).map(([k,v])=>[fields[k]||k,v]));
  const row={id,session,nextOpening,after,changed,before};
  const sign=signature(row);
  if(!seen.has(sign)){records.push(row);seen.add(sign);}
}
const titles={prompt:"گفتهٔ آغازین",choice:"انتخاب",reaction:"واکنش",chart:"ثبت",feedback:"سوپرویژن",repair:"ترمیم",repairReply:"پاسخ به ترمیم",repairChart:"ثبت ترمیم",closing:"بستن دیدار",alternative:"پیشنهاد",nextGoal:"هدف دیدار آینده",agreement:"توافق"};
const escape=s=>String(s??"").replace(/\|/g,"／").replace(/\s+/g," ").trim();
const clip=s=>{const t=escape(s);return t.length>92?t.slice(0,92)+"…":t};
const table=["# جدول تحویل بازبینی فردی ۲۶۸","","هر سطر یک انتخاب در زمینهٔ گفت‌وگوی خودش است. «تست نشد» یعنی برای این صورتِ دقیق، شاهد مستقلِ دو ترتیب و بازگشایی ثبت نشده است. برای متن کامل و شروط تاریخچه به دفتر پرونده و رسیدهای مرورگر در گزارش تحویل مراجعه کنید.","","| شناسه | ایراد و شاهد | متن و تغییر | تست و نتیجه | وضعیت |","|---|---|---|---|---|"];
for(const item of records){
  const matches=(runs.get(item.id)||[]).filter(({r})=>r.first.text===item.after.choice &&
    r.first.prompt?.includes(item.after.prompt) && r.first.reaction?.includes(item.after.reaction) &&
    (!r.first.reviewAlternative||r.first.reviewAlternative===item.after.alternative) &&
    (!item.after.chart||item.nextOpening||r.first.chartEntries?.includes(item.after.chart)) &&
    (!item.after.feedback||item.nextOpening||r.first.supervision?.includes(item.after.feedback)));
  item.live=matches.map(({s})=>s.name||"کنترل آغاز");
  const k=item.changed[0],what=item.changed.map(x=>titles[x]||x).join("، ");
  const issue=k?what+" در ۲۶۷ · "+(Object.hasOwn(item.before,k)?clip(item.before[k])||"خالی بود":"شرح در دفتر پرونده"):"حفظ شاخه · "+clip(item.after.prompt);
  const update=k?clip(item.after[k])||"شرح تغییر در دفتر پرونده":"«"+clip(item.after.choice)+"»";
  const test=matches.length?(item.nextOpening?"دو ترتیب و بازگشاییِ آغاز دیدار":"دو ترتیب، بازگشایی پرونده و سوپرویژن"):"تست نشد";
  table.push("| "+[item.id,issue,update,test,k?"اصلاح شد":"حفظ شد"].map(escape).join(" | ")+" |");
}
const root=new URL("../../../../docs/content-revision/round-268/",here);
await writeFile(new URL("DELIVERY-FA.md",root),table.join("\n")+"\n");
const summary={fixtures:total,calendar:scope,uniqueTurnOptions:new Set(records.map(r=>r.id)).size,
  fullMonthOptions:new Set(records.filter(r=>!r.nextOpening).map(r=>r.id)).size,
  contextualRows:records.length,pairedMatchingRows:records.filter(r=>r.live.length).length,
  edits:new Set(records.filter(r=>r.changed.length).map(r=>r.id)).size,
  changesWithoutPairedReceipt:records.filter(r=>r.changed.length&&!r.live.length).map(r=>r.id),
  ordinaryTurns:month.turns,week5Reached:month.week5Reached};
await writeFile(new URL("delivery-index.json",here),JSON.stringify({summary,records},null,2)+"\n");
console.log(JSON.stringify(summary));
if(process.argv.includes("--final")){
  assert.ok(Object.values(total).every(r=>r.fixtures===r.passed),"Missing paired browser receipts");
  assert.deepEqual(summary.changesWithoutPairedReceipt,[],"An edited dialogue context still needs exact live evidence");
}
