import {phaseThreeEncounters as encounters,p3CaseMeta as cases} from './phaseThreeData';
import {p3ReviewEvidence,p3LearningEvidence} from './phaseThreeRuntime';
import type {P3Review,P3Save} from './phaseThreeTypes';

export function p3ReviewPages(save:P3Save,week:number) {
 const attempts=save.attempts.filter(a=>week===4||encounters.find(e=>e.key===a.encounter)?.week===week);
 const ids=[...new Set(attempts.map(a=>a.encounter.slice(0,3)))];
 const evidence=p3ReviewEvidence(save,week);
 return [{kind:'intro',id:''},...ids.flatMap(id=>[{kind:'case',id},...evidence.filter(e=>e.encounter.caseId===id).map(e=>({kind:'decision',id:e.id}))]),{kind:'reflection',id:''}];
}

export function p3ReviewMissing(save:P3Save,review:Omit<P3Review,'completedAt'>) {
 const pages=p3ReviewPages(save,review.week),evidence=p3ReviewEvidence(save,review.week);
 return pages.flatMap((page,index)=>{
  const missing:string[]=[];
  let title='';
  if(page.kind==='case'){
   title=`پرونده ${cases[page.id].name}`;
   if((review.caseNotes[page.id]??'').trim().length<10)missing.push('یادداشت کوتاهی از نتیجه مرور این پرونده بنویس.');
  }
  if(page.kind==='decision'){
   const row=evidence.find(e=>e.id===page.id)!;
   title=`${row.encounter.client}، جلسه ${row.encounter.session} · مرور انتخاب`;
   if(!review.reviewedIds.includes(row.id))missing.push('پس از خواندن بازخورد، تیک مرور این انتخاب را بزن.');
   if((review.learningActions?.[row.id]?.action??review.casePlans?.[row.encounter.caseId]??'').trim().length<8)missing.push('بنویس در فرصت بعد چه کاری را متفاوت انجام می‌دهی.');
   if(review.learningActions?.[row.id]?.status==='evidence-linked'&&!p3LearningEvidence(save,row.id,review.week).some(x=>x.id===review.learningActions?.[row.id]?.evidenceId))missing.push('برای وضعیت یادگیری انتخاب‌شده، یک پاسخ ثبت‌شده انتخاب کن یا وضعیت را به «برنامه‌ریزی‌شده» برگردان.');
  }
  if(page.kind==='reflection'){
   title='یادداشت رشد خودم';
   if(review.therapistNote.trim().length<10)missing.push('یک نقطه قوت و یک تغییر مشخص در کارت بنویس.');
  }
  return missing.length?[{page:index,kind:page.kind,id:page.id,title,missing}]:[];
 });
}
