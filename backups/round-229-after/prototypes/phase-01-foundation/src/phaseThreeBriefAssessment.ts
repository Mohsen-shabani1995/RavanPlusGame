import { routineSupportFor } from './phaseThreeRoutineSupport';

// R229 removes the added consultation workflow, not the unanswered assessment.
// Reuse the already-authored present-state replies; no new patient facts.
export function briefAssessmentFor(turnId:string) {
 const base=routineSupportFor(turnId);
 const count=turnId.startsWith('SAM1')?2:1;
 return {turns:base.turns.slice(0,count).map(turn=>({...turn,
  id:turn.id.replace('CHECK-R228','ASSESS-R229'),
  options:turn.options.map(o=>({...o,id:o.id.replace('CHECK-R228','ASSESS-R229')})),
 }))};
}
