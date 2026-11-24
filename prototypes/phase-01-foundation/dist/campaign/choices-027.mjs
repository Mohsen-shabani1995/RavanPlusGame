import {applyCaseResponses} from "./choices-025.mjs";
import {bahramChoices027,bahramContinuity027,bahramDiaryAgreement} from "./027-bahram.mjs";
import {coupleChoices027,coupleContinuity027,coupleVisitContext027} from "./027-hossein-mona.mjs";
import {taranomChoices027,taranomContinuity027} from "./027-taranom.mjs";
import {diaryVisitContext,diaryTurn} from "./bahram-diary.mjs";

const cases={
  "AD-20":{choices:bahramChoices027,continuity:bahramContinuity027},
  "CP-14":{choices:coupleChoices027,continuity:coupleContinuity027},
  "CH-16":{choices:taranomChoices027,continuity:taranomContinuity027}
};
export function applyChoices027(turn,source,visit){
  if(turn.id.startsWith("AD-20-S02-"))return diaryTurn(turn,visit);
  const dossier=cases[turn.id.slice(0,5)];
  if(!dossier)return turn;
  return dossier.continuity(applyCaseResponses(turn,source,dossier.choices[turn.id]),visit);
}

export function chartAgreement027(session,visit){
  if(!(visit.reviewVersion>=248))return null;
  if(session.id==="AD-20-S01")return bahramDiaryAgreement(visit.picks);
  if(session.id==="AD-20-S02"){
    const ref="AD-20-S02-T07";
    return visit.picks?.[ref]==="A"
      ? {status:"agreed",ref,text:"بهرام پذیرفت صبح‌ها آنچه از خواب شب قبل به یاد دارد ثبت کند."}
      : {status:"none",ref:"",text:""};
  }
  if(session.id==="CP-14-S07" || session.id==="CH-16-S01")return {status:"none",ref:"",text:""};
  return null;
}

export function openingContext027(id,index,previous,visit){
  if(id==="CP-14" && index===7)return coupleVisitContext027(previous);
  if(id==="AD-20" && index===1){
    let agreement=bahramDiaryAgreement(previous?.picks || {});
    if(previous && !(previous.reviewVersion>=248)){
      // Only these two choices had a spoken agreement in the archived edition.
      const refs=[];
      if(previous.picks?.["AD-20-S01-T08"]==="B")refs.push("AD-20-S01-T08");
      if(previous.picks?.["AD-20-S01-T12"]==="C")refs.push("AD-20-S01-T12");
      if(!refs.length)return {diaryReport248:"unrecorded"};
      const ref=refs.includes(previous.homework?.ref)?previous.homework.ref:refs[0];
      agreement={status:"agreed",ref};
    }
    return {diaryReport248:diaryVisitContext(previous,visit,agreement)};
  }
  return {};
}
