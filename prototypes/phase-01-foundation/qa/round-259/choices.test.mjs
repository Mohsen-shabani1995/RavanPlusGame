import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {playableTurn, sessionForVisit, clinicalEntries, needsReview} from "../../public/campaign/model.mjs";
import {arash258Agreement, arash258Ending} from "../../public/campaign/arash-258.mjs";
import {niloufarAgreement258, niloufarOpeningContext258, niloufarOutcome258} from "../../public/campaign/niloufar-258.mjs";
import {restoreChoices259} from "../../public/campaign/choices-259.mjs";

const [nil,arash]=await Promise.all(["AD-01","AD-02"].map(async id=>
  prepareCampaignCase(JSON.parse(await readFile(new URL("../../public/campaign-data/adult/"+id+".json",import.meta.url),"utf8")))
));
const make=(reviewVersion,more={})=>({reviewVersion,picks:{},interval:"none",...more});
function find(data,s,n,visit){
  const session=sessionForVisit(data.sessions[s-1],visit);
  const src=session.turns.find(t=>t.id===session.id+"-T"+n);
  return playableTurn(src,visit);
}
test("every encounter preserves edition 258 and has at least as many real choices as 255",()=>{
  for(const data of [nil,arash]){
    let exact=0,authored=0,dates=0;
    for(const [i,session] of data.sessions.entries()){
      const v=make(259);
      const oldTurns=sessionForVisit(session,make(255)).turns;
      const oldIds=oldTurns.map(t=>t.id);
      const all=sessionForVisit(session,v).turns;
      for(const id of oldIds)assert.ok(all.some(t=>t.id===id));
      for(const t of all){
        const now=playableTurn(t,v);
        const before=playableTurn(t,make(258));
        const original=oldIds.includes(t.id)?playableTurn(oldTurns.find(x=>x.id===t.id),make(255)):null;
        assert.equal(restoreChoices259(t,before,make(258),session),before);
        if(t.id!=="AD-02-S01-T12")assert.equal(now.client,before.client);
        const label=t.id+" "+i;
        dates++;
        assert.deepEqual(now.options.slice(0,before.options.length),before.options,label);
        assert.ok(now.options.length>=Math.max(3,original?.options.length || 0),label);
        assert.equal(new Set(now.options.map(o=>o.id)).size,now.options.length,label);
        assert.equal(new Set(now.options.map(o=>o.text.trim())).size,now.options.length,label);
        for(const option of now.options.slice(before.options.length)){
          assert.equal(option.replyKind,"speech",label);
          assert.ok(option.text?.trim() && option.reply?.trim() && option.feedback?.trim(),label);
          if(option.choiceOrigin259==="archive255"){
            const source=original.options.find(o=>o.id===option.id.slice("archive255-".length));
            assert.equal(option.text,source.text,label);
            assert.equal(option.reply,source.reply,label);
            assert.equal(option.quality,source.quality,label);
            exact++;
          }else{
            assert.equal(option.choiceOrigin259,"adapted259",label);
            assert.equal(option.quality,undefined,label);
            authored++;
          }
          if(option.needsReview){
            assert.ok(needsReview({picked:option}),label);
            assert.ok(now.options.some(o=>o.text===option.reviewAlternative && o.quality==="optimal"),label);
          }
        }
      }
    }
    assert.equal(dates,data===nil?82:99);
    assert.ok(exact>=25 && authored>100);
  }
});
test("the sister and safety alternatives are actually played, corrected and charted if heard",()=>{
  assert.match(find(arash,1,"12",make(259)).client,/گوشی رو جواب نمی‌دم/);
  assert.match(find(arash,1,"12",make(258)).client,/بیشتر وقت‌ها نمی‌گیرم/);
  for(const [data,s,n] of [[nil,1,"08"],[arash,1,"13"],[arash,2,"11"],[arash,4,"10"],[arash,7,"11"],[arash,8,"09"]]){
    const v=make(259);
    const turn=find(data,s,n,v);
    const alternatives=turn.options.filter(o=>o.choiceOrigin259 && o.needsReview);
    assert.ok(alternatives.length,turn.id);
    for(const o of alternatives){
      assert.ok(o.repairLine && o.repairReply,turn.id);
      assert.ok(needsReview({picked:o}));
      if(o.repairChart){
        v.picks={[turn.id]:o.id};v.repairs={};
        const session=sessionForVisit(data.sessions[s-1],v);
        assert.ok(!clinicalEntries(session,v).includes(o.repairChart));
        v.repairs[turn.id]=o.id;
        assert.ok(clinicalEntries(session,v).includes(o.repairChart));
      }
    }
  }
});
test("the patient's own continued-care disclosure controls the next Niloufar visit",()=>{
  const ref="AD-01-S06-T05";
  const before=make(259,{complete:true,picks:{[ref]:"added259-0"}});
  const now=make(259);
  const line=find(nil,6,"05",before).options.find(o=>o.id==="added259-0");
  assert.match(line.reply,/هنوز کمک می‌خوام/);
  assert.match(line.chartEntry,/ادامه/);
  assert.equal(niloufarOpeningContext258(nil.id,6,before,now).niloufarCourse258,"continued");
  const allCourses=[];
  for(const course of ["closing","continued","health"]){
    const visit=make(259,{niloufarCourse258:course,complete:true,supervisionReviewed:true});
    const session=sessionForVisit(nil.sessions[6],visit);
    const additions=session.turns.map(t=>playableTurn(t,visit).options.filter(o=>o.choiceOrigin259));
    assert.ok(additions.every(list=>list.length>0),course);
    allCourses.push(additions.flat().map(o=>o.text));
    for(const t of session.turns)visit.picks[t.id]="A";
    const outcome=()=>niloufarOutcome258(nil,{visits:{6:visit}});
    assert.equal(outcome().key,{closing:"reviewed",continued:"followup",health:"supervision"}[course]);
    if(course==="closing"){
      for(const n of ["02b","04b","08"])visit.picks[session.id+"-T"+n]="added259-0";
      assert.equal(outcome().key,"reviewed");
      visit.picks[session.id+"-T07"]="added259-0";
      assert.equal(outcome().title,"تصمیم پایان هنوز نیاز به مرور دارد");
    }
    if(course==="continued"){
      visit.picks[session.id+"-T07"]="added259-0";
      assert.doesNotMatch(outcome().title,/درخواست ادامهٔ مراقبت ثبت شد/);
    }
  }
  assert.equal(new Set(allCourses.flat()).size,allCourses.flat().length);
});
test("optional clarifications do not silently agree to a practice or decide an Arash ending",()=>{
  for(const data of [nil,arash]){
    const fn=data===nil?niloufarAgreement258:arash258Agreement;
    for(const session of data.sessions){
      const v=make(259);
      for(const src of sessionForVisit(session,v).turns){
        const turn=playableTurn(src,v);
        for(const o of turn.options.filter(o=>o.choiceOrigin259)){
          v.picks={[turn.id]:o.id};
          assert.notEqual(fn(session,v)?.status,"agreed",turn.id);
        }
      }
    }
  }
  const v=make(259);const decision=find(arash,8,"08",v);
  assert.deepEqual(new Set(decision.options.map(o=>o.id)),new Set(["A","B","C","D","E"]));
  for(const o of decision.options){
    v.picks={[decision.id]:o.id,"AD-02-S08-T12":"added259-0"};
    assert.ok(arash258Ending(arash.sessions[7],v).includes(o.chartEntry),o.id);
  }
});

test("all five interval reports keep the saved cue and existing selectable branches for both cases",()=>{
  const played=[];
  for(const data of [nil,arash]){
    for(let i=1;i<data.sessions.length;i++){
      const previous=data.sessions[i-1];
      const prior=make(259);
      const fn=data===nil?niloufarAgreement258:arash258Agreement;
      for(const turn of sessionForVisit(previous,prior).turns)prior.picks[turn.id]=data===nil?"A":"agree-258";
      const plan=fn(previous,prior);
      assert.equal(plan.status,"agreed");
      for(const interval of ["done","partial","barrier","unknown","declined"]){
        const previousSelection=data===nil?"A":"agree-258";
        const v=make(259,{priorEvidence:{turn:plan.ref,pick:previousSelection},interval});
        const before={...v,reviewVersion:258};
        const session=data.sessions[i];
        const source=sessionForVisit(session,v).turns;
        for(const turn of source){
          const live=playableTurn(turn,v),old=playableTurn(turn,before);
          assert.equal(live.client,old.client,turn.id+" "+interval);
          assert.deepEqual(live.options.slice(0,old.options.length),old.options,turn.id+" "+interval);
          assert.ok(live.options.every(option=>option.replyKind==="speech" && option.reply),turn.id);
        }
        played.push(interval);
      }
    }
  }
  assert.equal(played.length,65);
});
