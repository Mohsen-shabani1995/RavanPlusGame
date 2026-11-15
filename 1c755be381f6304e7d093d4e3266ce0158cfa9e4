import { useState } from 'react';
import { supportContentFor } from './phaseThreeSafetyContent';
import { routineSupportFor } from './phaseThreeRoutineSupport';
import { briefAssessmentFor } from './phaseThreeBriefAssessment';
import { blankSupportWork, type P3SupportWork } from './phaseThreeSafety';

// Only finish the unanswered present-state questions in the conversation.
// Old consultation choices remain saved; no consultation screen is opened.
export function PhaseThreeSafetySupport({turnId,work:stored,onWork}:{
 turnId:string;work?:P3SupportWork;onWork:(work:P3SupportWork)=>void;
}) {
 const work=stored??blankSupportWork();
 const content=work.mode==='assessment-r229'?briefAssessmentFor(turnId):work.mode==='routine-r228'?routineSupportFor(turnId):supportContentFor(turnId);
 const count=turnId.startsWith('SAM1')?2:1;
 const [response,setResponse]=useState('');
 const waiting=work.assessmentReviewed===false;
 const previous=content.turns.flatMap(t=>t.options).find(o=>o.id===work.choices.at(-1));
 const turn=content.turns[work.step];
 return <div className="p3-brief-assessment" aria-label="ادامه گفت‌وگو">
  {(response||waiting)?<><p><b>سامان:</b> {response||previous?.response}</p><button className="primary-button" data-assessment-read onClick={()=>{setResponse('');if(waiting)onWork({...work,assessmentReviewed:true});}}>پاسخ را خواندم</button></>:turn&&work.step<count?<>
   <p>{turn.prompt}</p><div className="p3-options">{[...turn.options].sort((a,b)=>work.step%2?a.id.localeCompare(b.id):b.id.localeCompare(a.id)).map(o=><button data-assessment-choice={o.id} key={o.id} onClick={()=>{const step=work.step+(o.acceptable?1:0);onWork({...work,step,choices:[...work.choices,o.id],...(step>=count?{assessmentReviewed:false}:{})});setResponse(o.response);}}>{o.text}</button>)}</div>
  </>:null}
 </div>;
}
