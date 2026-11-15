import type { LedgerEntry } from '../deskModel';
import { probationEncounters } from '../phaseOneData';
import { phaseTwoEncounters } from '../phaseTwoData.generated';
import { phaseThreeEncounters } from './phaseThreeData';
import type { P3FinanceEntry, P3PriorFinance, P3Save } from './phaseThreeTypes';

const CREDIT_PER_VISIT=100;
const SHARE_PER_VISIT=50;
const p1=new Map(probationEncounters.map(e=>[e.id,e]));
const p2=new Map(phaseTwoEncounters.map(e=>[e.id,e]));
const number=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const string=(s:unknown):s is string=>typeof s==='string';

// P1's persisted ledger is the financial record. P2 already calculates credits
// from its completed encounters; preserve that existing rule without booking it
// into P1 or paying twice if a future save includes the same P2 ledger entry.
export function buildP3PriorFinance(input:{ledger:LedgerEntry[];completedP1Ids:string[];completedP2Ids:string[];reviewSource:boolean;standaloneReview:boolean}):P3PriorFinance {
 const out:P3PriorFinance={version:1,entries:[],missingSessionIds:[],reviewSource:input.reviewSource,standaloneReview:input.standaloneReview};
 if(input.standaloneReview)return out;
 const done1=new Set(input.completedP1Ids.filter(id=>p1.has(id)));
 const done2=new Set(input.completedP2Ids.filter(id=>p2.has(id)));
 const seen=new Set<string>();
 for(const row of input.ledger){
  if(!row||seen.has(row.id)||!string(row.id)||!string(row.label)||row.unit!=='game-credit'||![row.gross,row.center,row.net].every(number))continue;
  let chapter:1|2=1;
  if(row.kind==='session'){
   if(done2.has(row.id))chapter=2;else if(!done1.has(row.id))continue;
   if(row.gross<0||row.center<0||row.net<0||row.gross!==row.center+row.net||row.center!==row.net)continue;
  }else if(row.kind==='expense'){
   if(row.net>=0||row.gross!==0||row.center!==0)continue;
  }else if(row.kind==='webinar'){
   if(row.net<0||row.center<0||row.gross!==row.center+row.net)continue;
  }else continue;
  // Expenses/webinar entries in the existing schema are authored by the P1
  // desk. No guessed expense or workshop income is added for later chapters.
  seen.add(row.id);out.entries.push({id:row.id,chapter,label:row.label,kind:row.kind,gross:row.gross,center:row.center,net:row.net,unit:'game-credit',origin:'recorded-ledger'});
 }
 for(const id of done1)if(!seen.has(id))out.missingSessionIds.push(id);
 for(const id of done2){
  if(seen.has(id))continue;const e=p2.get(id)!;
  out.entries.push({id,chapter:2,label:`ماه دوم · جلسه ${e.session} ${e.client}`,kind:'session',gross:CREDIT_PER_VISIT,center:SHARE_PER_VISIT,net:SHARE_PER_VISIT,unit:'game-credit',origin:'completed-visit'});seen.add(id);
 }
 return out;
}

export function isP3PriorFinance(value:unknown):value is P3PriorFinance {
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const v=value as P3PriorFinance;
 if(v.version!==1||typeof v.reviewSource!=='boolean'||typeof v.standaloneReview!=='boolean'||!Array.isArray(v.entries)||!Array.isArray(v.missingSessionIds)||!v.missingSessionIds.every(string)||new Set(v.missingSessionIds).size!==v.missingSessionIds.length)return false;
 const ids=new Set<string>();
 for(const e of v.entries){
  if(!e||!string(e.id)||!string(e.label)||ids.has(e.id)||![1,2].includes(e.chapter)||!['session','expense','webinar'].includes(e.kind)||!['recorded-ledger','completed-visit'].includes(e.origin)||e.unit!=='game-credit'||![e.gross,e.center,e.net].every(number))return false;
  if(e.kind==='expense'?(e.gross!==0||e.center!==0||e.net>=0):(e.gross<0||e.center<0||e.net<0||e.gross!==e.center+e.net))return false;
  if(e.kind==='session'&&(e.center!==e.net||(e.chapter===1?!p1.has(e.id):!p2.has(e.id))))return false;
  if(e.origin==='completed-visit'&&(e.kind!=='session'||e.chapter!==2||e.gross!==CREDIT_PER_VISIT||e.center!==SHARE_PER_VISIT||e.net!==SHARE_PER_VISIT))return false;
  ids.add(e.id);
 }
 return v.missingSessionIds.every(id=>p1.has(id)&&!ids.has(id))&&(!v.standaloneReview||(v.reviewSource&&v.entries.length===0&&v.missingSessionIds.length===0));
}

export function getPhaseThreeFinance(save:P3Save) {
 const prior=isP3PriorFinance(save.source.priorFinance)?save.source.priorFinance:undefined;
 const entries:P3FinanceEntry[]=(prior?.entries??[]).map(e=>({...e}));
 const seen=new Set<string>();
 for(const a of save.attempts){
  const e=phaseThreeEncounters.find(e=>e.key===a.encounter);
  if(!e||seen.has(e.key)||!Number.isFinite(Date.parse(a.completedAt)))continue;
  seen.add(e.key);entries.push({id:`P3-${e.key}`,chapter:3,label:`ماه سوم · جلسه ${e.session} ${e.client}`,kind:'session',gross:CREDIT_PER_VISIT,center:SHARE_PER_VISIT,net:SHARE_PER_VISIT,unit:'game-credit',origin:'completed-visit'});
 }
 const chapters=([1,2,3] as const).map(chapter=>{
  const rows=entries.filter(e=>e.chapter===chapter),sessions=rows.filter(e=>e.kind==='session');
  return {chapter,sessionCount:sessions.length,gross:rows.reduce((n,e)=>n+e.gross,0),center:rows.reduce((n,e)=>n+e.center,0),earned:sessions.reduce((n,e)=>n+e.net,0),expenses:rows.filter(e=>e.kind==='expense').reduce((n,e)=>n-e.net,0),otherNet:rows.filter(e=>e.kind==='webinar').reduce((n,e)=>n+e.net,0),balance:rows.reduce((n,e)=>n+e.net,0)};
 });
 return {entries,chapters,openingBalance:chapters[0].balance+chapters[1].balance,currentNet:chapters[2].balance,totalBalance:chapters.reduce((n,c)=>n+c.balance,0),missingSessionIds:[...(prior?.missingSessionIds??[])],hasPriorFinance:!!prior,reviewSource:save.fixture,standaloneReview:prior?.standaloneReview??save.source.id==='review-fictional-r223'};
}
export const p3FinancialFrame=getPhaseThreeFinance;
