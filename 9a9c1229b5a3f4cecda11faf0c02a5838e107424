// Save/import consistency, not clinical validation or browser end-to-end evidence.
const assert=require('node:assert/strict');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {phaseThreeEncounters:encounters}=require('../src/phaseThreeData.ts');
const {freshP3,validateP3,blankP3Note,resolveP3Turn,p3Answer,p3PriorAgreement,p3Notices,p3Progress,p3ReviewEvidence,p3NoteDraft,agreed}=require('../src/phaseThreeRuntime.ts');
const {p3RequiresSafety,p3SafetyMode}=require('../src/phaseThreeSafety.ts');
const {supportContentFor}=require('../src/phaseThreeSafetyContent.ts');
const source={id:'review-fictional-r223',name:'درمانگر آزمایشی',gender:'woman',history:[],agreement:{'آرش':true,'روژان':true,'فرهاد':true,'شیوا':true},niloufar:'پرونده پایان‌یافته برای سابقه',kamran:'پیگیری با مرکز',inheritedSkills:[]};
const clone=x=>JSON.parse(JSON.stringify(x));
const accepted=x=>assert.deepEqual(validateP3(clone(x)),clone(x));
const rejected=(base,mutate,label)=>{const s=clone(base);mutate(s);assert.throws(()=>validateP3(s),/ناقص یا ناسازگار/,label);};
const timestamp='2026-11-14T09:00:00.000Z';
const snapshots={};let acceptedPoints=0;
function check(s){accepted(s);acceptedPoints++;}
function reviewFor(s,week){
 const attempts=s.attempts.filter(a=>week===4||encounters.find(e=>e.key===a.encounter).week===week);
 return {week,learningActions:Object.fromEntries(p3ReviewEvidence(s,week).map(row=>[row.id,{action:'در فرصت بعد مانع و ترجیح مراجع را روشن می‌کنم.',targetEncounter:encounters.find(e=>e.caseId===row.encounter.caseId&&e.session>row.encounter.session)?.key??'',status:'planned'}])),reviewedIds:p3ReviewEvidence(s,week).map(x=>x.id),caseNotes:Object.fromEntries([...new Set(attempts.map(a=>a.encounter.slice(0,3)))].map(id=>[id,'یادداشت واقعی برای مسیر این پرونده و تصمیم بعدی'])),therapistNote:'نیازهای یادگیری و برنامه خودم را روشن ثبت می‌کنم.',casePlans:Object.fromEntries([...new Set(attempts.map(a=>a.encounter.slice(0,3)))].map(id=>[id,'در جلسه بعد پیش از پیشنهاد تمرین، مانع و ترجیح مراجع را روشن می‌کنم.']))};
}
for(const weak of [false,true]){
 const s=freshP3(clone(source),true);check(s);s.openingDone=true;
 for(const e of encounters){
  const p=p3Progress(s);assert.equal(p.next.key,e.key);
  s.readNotices=p3Notices(s).map(n=>n.id);
  const d={encounter:e.key,answers:[],goal:'بررسی تجربه واقعی این جلسه و هدف مشترک',note:blankP3Note(),personalNote:'',priorAgreement:p3PriorAgreement(e,s),reviewed:false,view:'chart',node:0};
  s.drafts[e.key]=d;check(s);
  d.reviewed=true;d.view='session';check(s);
  for(let i=0;i<e.turns.length;i++){
   const turn=resolveP3Turn(e.turns[i],d.priorAgreement,d.answers);
   const choice=turn.choices.find(c=>weak? !c.preferred : c.preferred);
   assert(choice);d.answers.push(p3Answer(turn,choice));check(s);
   if(p3RequiresSafety(e.key,d.answers.at(-1))){
    const trigger=d.answers.at(-1).turnId;
    const work={step:0,choices:[]};d.safetyWork={...d.safetyWork,[trigger]:work};check(s);
    const content=supportContentFor(trigger),consultStep=content.receiptPolicy?content.receiptPolicy.consultationAfterStep+1:3,coordinateStep=content.receiptPolicy?content.receiptPolicy.coordinationBeforeStep:4;
    for(const support of content.turns){
     if(work.step===consultStep){work.route='alternate';work.received=true;check(s);}
     if(work.step===coordinateStep){work.coordinated=true;check(s);}
     if(weak&&work.step===0){work.choices.push(support.options.find(o=>!o.acceptable).id);check(s);}
     work.choices.push(support.options.find(o=>o.acceptable).id);work.step++;check(s);
    }
    d.safetyActions={...d.safetyActions,[trigger]:p3SafetyMode(trigger)};check(s);
   }
   d.node++;check(s);
  }
  if(weak)assert.equal(agreed(d.answers),false,`${e.key} declined plan remains declined`);
  d.view='note';d.personalNote='آنچه واقعاً شنیدم و برنامه مورد توافق را با زبان خودم می‌نویسم.';d.note=p3NoteDraft(e,d.answers,d.safetyActions,d.safetyWork);check(s);
  if(e.key==='ROZ4'&&!weak)snapshots.note=clone(s);
  s.attempts.push({encounter:e.key,answers:d.answers,goal:d.goal,note:d.note,personalNote:d.personalNote,priorAgreement:d.priorAgreement,safetyActions:d.safetyActions,safetyWork:d.safetyWork,completedAt:timestamp});delete s.drafts[e.key];check(s);
  if(e.key==='ROZ4'&&!weak)snapshots.first=clone(s);
  if(p3Progress(s).due){
   const week=e.week;const r=reviewFor(s,week);
   s.reviewDrafts={...s.reviewDrafts,[week]:{week,caseNotes:{},reviewedIds:[],therapistNote:'',casePlans:{}}};check(s);
   s.reviewDrafts[week]=r;check(s);
   if(week===1&&!weak)snapshots.review=clone(s);
   s.reviews.push({...r,completedAt:timestamp});s.monthDone=week===4;check(s);
  }
 }
 assert.equal(s.attempts.length,26);assert.equal(s.reviews.length,4);assert(s.monthDone);
 s.earnedResume=true;check(s);
 s.openingDone=false;s.opening=0;check(s); // Reopening the intro must preserve progress.
 if(!weak)snapshots.complete=clone(s);
}
const {note,first,review,complete}=snapshots;
rejected(note,s=>{s.drafts.ROZ4.answers=[];},'A note screen cannot skip its spoken session');
rejected(note,s=>{s.drafts.ROZ4.node=0;},'Node is a consumed prefix, not an arbitrary view index');
rejected(note,s=>{s.drafts.ROZ4.reviewed=false;},'Clinical session requires pre-session review');
rejected(note,s=>{s.drafts.ROZ4.priorAgreement=false;},'Predecessor agreement is derived from prior facts');
rejected(note,s=>{s.drafts.ROZ4.answers[0].preferred=false;},'Imported scoring cannot rewrite canonical choice');
rejected(note,s=>{s.drafts.ROZ4.answers[0].text='متن ساختگی';},'Transcript must match selected authored branch');
rejected(note,s=>{s.drafts.ROZ4.answers[0].plan='agreed';},'Free invented consent is rejected');
rejected(note,s=>{s.drafts.ROZ4.answers[0].safety=false;},'Safety metadata cannot be silently rewritten');
rejected(note,s=>{s.drafts.ROZ4.view='chart';},'Cannot turn already spoken dialogue into an initial chart');
rejected(first,s=>{s.drafts.ROZ4=note.drafts.ROZ4;},'Completed session cannot have a second pending attempt');
rejected(first,s=>{s.attempts[0].answers.pop();},'Signed attempts contain every turn');
rejected(first,s=>{s.attempts[0].completedAt='tomorrow';},'Invalid completion date is rejected');
rejected(first,s=>{s.monthDone=true;},'Monthly outcome requires the final supervision');
rejected(first,s=>{s.earnedResume=true;},'Resume claim requires monthly review');
rejected(first,s=>{s.readNotices.push('NEG');},'Future referral must not be marked as already delivered');
rejected(first,s=>{s.activeView='hidden-tab';},'Unrenderable panel state is rejected');
rejected(first,s=>{s.reviewDrafts={1:{week:1,caseNotes:null,reviewedIds:null,therapistNote:null}};},'Malformed review cannot crash the UI');
rejected(review,s=>{s.reviewDrafts[1].caseNotes=null;},'Null case notes are rejected even when supervision is due');
rejected(review,s=>{s.reviewDrafts[1].reviewedIds=['invented:decision'];},'Review acknowledgement must refer to actual evidence');
rejected(complete,s=>{s.reviews.splice(1,1);},'Weekly review chronology must remain contiguous');
rejected(complete,s=>{[s.attempts[0],s.attempts[1]]=[s.attempts[1],s.attempts[0]];},'Visits must retain scheduled chronology');
rejected(complete,s=>{s.reviews[3].caseNotes={};},'Month review retains every case plan note');
rejected(complete,s=>{s.monthDone=false;},'Final review and monthly flag agree');
rejected(complete,s=>{s.readNotices=s.readNotices.filter(x=>x!=='NIM');},'New patient cannot bypass referral reading');
rejected(complete,s=>{s.recordRevisions=[{encounter:'fake',note:blankP3Note(),at:timestamp}];},'Revisions belong to signed records');
rejected(first,s=>{s.source.gender='unknown';},'Avatar asset family is a supported value');
rejected(complete,s=>{delete s.attempts.find(a=>a.encounter==='SAM1').safetyActions;},'Current support cannot be omitted at closure');
rejected(complete,s=>{s.attempts.find(a=>a.encounter==='SAM1').safetyWork['SAM1-07'].received=false;},'Consultation request is not a received response');
rejected(complete,s=>{s.attempts.find(a=>a.encounter==='SAM1').safetyWork['SAM1-07'].coordinated=false;},'Teach-back requires a coordinated plan');
rejected(complete,s=>{s.attempts.find(a=>a.encounter==='SAM1').safetyWork['SAM1-07'].choices=[];},'Support state requires actual authored choices');
assert(p3ReviewEvidence(complete,4).every(x=>x.encounter.week<=4));
console.log(`PASS: ${acceptedPoints} valid save checkpoints across 26 strong and 26 weak sessions; partial dialogue/note/review restore; 30 malformed import and continuity cases rejected.`);
