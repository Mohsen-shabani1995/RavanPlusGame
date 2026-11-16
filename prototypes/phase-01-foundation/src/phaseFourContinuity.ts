import {p4EncounterById} from './phaseFourContent';
import {p4CaseSupervisionHistory,p4GrowthHistory as growthHistory,p4LatestNote} from './phaseFourSupervision';
import type {P4Save,P4History,P4FinanceEntry,P4InheritedReview,P4Encounter,P4Draft,P4CaseState} from './phaseFourTypes';

export function p4ContactKind(_e:P4Encounter,_d:P4Draft,care:P4CaseState):'therapy'|'coordination'{
 return ['paused_medical','paused_safety'].includes(care.status)||care.continuationPaused||care.transferRequested?'coordination':'therapy';
}

/** Referrer's contacts count in cumulative numbering, never in this player's income. */
export function p4SessionNumber(e:P4Encounter,save:P4Save):number{
 const prior=save.source.history.filter(h=>h.caseId===e.caseId&&(h.kind==='session'||h.kind===undefined&&!/ADDENDUM|CLOSURE|SUPPORT-REVIEW/.test(h.id))).length;
 const completed=new Set(save.attempts.filter(a=>p4EncounterById[a.encounterId]?.caseId===e.caseId&&a.contactKind!=='coordination').map(a=>a.encounterId)).size;
 return prior+(save.source.externalContactCounts?.[e.caseId]??0)+completed+1;
}

/** Clinical summaries only. The decision transcript stays in the encounter, not the chart. */
export function p4History(save:P4Save,caseId?:string):P4History[]{
 const inherited=save.source.history.filter(h=>!caseId||h.caseId===caseId).map(h=>{const revisions=save.recordRevisions.filter(r=>r.encounterId===h.id);return revisions.length?{...h,note:revisions.at(-1)!.note,revisions:[...(h.revisions??[]),...revisions.map(r=>({note:r.note,at:r.at,reason:r.reason}))]}:h;});
 const current=save.attempts.flatMap(a=>{const e=p4EncounterById[a.encounterId];if(!e||(caseId&&e.caseId!==caseId))return [];
  return [{id:e.id,caseId:e.caseId,client:e.client,chapter:4,label:a.contactKind==='coordination'?`فصل چهارم · هماهنگی مراقبت · روز ${e.day}`:`فصل چهارم · جلسه ${a.sessionNumber} · روز ${e.day}`,note:p4LatestNote(save,a),fixture:save.fixture,at:a.completedAt,kind:a.contactKind==='coordination'?'addendum' as const:'session' as const,provenance:save.fixture?'مسیر بررسی با داده ساختگی':'یادداشت ثبت‌شده همین مسیر',revisions:[{note:a.note,at:a.completedAt},...save.recordRevisions.filter(r=>r.encounterId===e.id).map(r=>({note:r.note,at:r.at,reason:r.reason}))]}];
 });
 return structuredClone([...inherited,...current]);
}
export function p4SupervisionHistory(save:P4Save,caseId:string):P4InheritedReview[]{
 const notes=p4CaseSupervisionHistory(save,caseId);
 const personal=save.attempts.filter(a=>p4EncounterById[a.encounterId]?.caseId===caseId&&a.personalNote.trim()).map(a=>({id:`P4-PERSONAL-${a.encounterId}`,caseId,client:p4EncounterById[a.encounterId].client,chapter:4,label:`جلسه ${a.sessionNumber} · یادداشت یادگیری من`,text:a.personalNote,kind:'case-learning' as const,at:a.completedAt}));
 return structuredClone([...notes,...personal]);
}
export const p4GrowthHistory=(save:P4Save)=>structuredClone(growthHistory(save));

/** Only completed recorded meetings earn income; scheduling and supervision do not. */
export function p4Finance(save:P4Save){
 const entries:P4FinanceEntry[]=structuredClone(save.source.finance),seen=new Set(entries.map(e=>e.id));
 for(const a of save.attempts){const e=p4EncounterById[a.encounterId];if(!e||a.contactKind==='coordination'||seen.has(e.id)||!Number.isFinite(Date.parse(a.completedAt)))continue;seen.add(e.id);
  entries.push({id:e.id,chapter:4,label:`فصل چهارم · جلسه ${a.sessionNumber} ${e.client}`,kind:'session',gross:100,center:50,net:50,unit:'game-credit',origin:'completed-visit'});
 }
 const sum=(rows:P4FinanceEntry[])=>({gross:rows.reduce((n,e)=>n+e.gross,0),center:rows.reduce((n,e)=>n+e.center,0),net:rows.reduce((n,e)=>n+e.net,0),sessions:rows.filter(e=>e.kind==='session').length});
 return {entries,unit:'game-credit' as const,share:'۵۰٪ بازیکن · ۵۰٪ مرکز',opening:sum(entries.filter(e=>e.chapter<4)),current:sum(entries.filter(e=>e.chapter===4)),total:sum(entries),chapters:[1,2,3,4].map(chapter=>({chapter,...sum(entries.filter(e=>e.chapter===chapter))}))};
}

/** Deliberately disabled; presence in the data model is not activation or readiness. */
export const p4DeferredFeatures=Object.freeze({learningPlatform:false,exactAssessments:false,capacityAndWorkload:false,courseSales:false,fivePercentDiscount:false,storyGift:false});
