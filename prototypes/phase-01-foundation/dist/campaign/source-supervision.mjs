// Some source documents put option-specific explanations in the supervisor's
// three-line review. Only reuse a whole line that explicitly names one choice.
const prefix=/^(?:(?:لایه\s+[۱-۳1-3](?:\s*\([^)]*\))?|تشخیص اقدام)\s*[:：]\s*)?گزینه(?:‌ی|ٔ)?\s+([A-D])\b\s*[:：،]?\s*/u;

export function useSourceSupervision(turn,source){
  if(!source.feedback || turn.feedback!==source.feedback || turn.client!==source.client || turn.options.every(o=>o.feedback))return turn;
  const byChoice=new Map();
  for(const line of source.feedback.split(/\r?\n/)){
    const trimmed=line.trim(),match=prefix.exec(trimmed);
    if(!match)continue;
    const detail=trimmed.slice(match[0].length).trim();
    // Do not detach qualifications, comparisons or instructions to the author.
    if(detail.length<24 || detail.length>350 || /گزینه|\b[A-D]\b|[A-Za-z]+_[A-Za-z]+|NICE|DSM|ICD|clinical_release/.test(detail))continue;
    byChoice.set(match[1],(byChoice.get(match[1]) || []).concat("این انتخاب "+detail));
  }
  if(!byChoice.size)return turn;
  let changed=false;
  const options=turn.options.map(option=>{
    const explanation=byChoice.get(option.id);
    if(option.feedback || !explanation || !source.options.some(o=>o.id===option.id && o.text===option.text && o.reply===option.reply))return option;
    changed=true;
    return {...option,feedback:explanation.join(" "),feedbackFromReviewLine:true};
  });
  return changed ? {...turn,options} : turn;
}
