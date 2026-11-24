// These suffixes were appended by the source document after the closing quote.
// Keep the quotation and clinical quantities, including scores a client reports.
const internalSuffix=/(»)[ \t]*\((?:(?:session_\d+_(?:status|contract|note)|phase2_exit|in_session_exposure_\d+)\s*:|احتمال not_done\s*\))[^«»\n]*$/;
const attachedGrade=/\s*\((?:optimal|partial|harmful|pitfall)\)\s*[.]?\s*$/;
const placeholder=/^\s*[-–—]+\s*$/;

export function cleanSpokenCopy(turn){
  let changed=false;
  const options=turn.options.map(option=>{
    const text=typeof option.text==="string"?option.text.replace(attachedGrade,""):option.text;
    const reply=placeholder.test(option.reply || "")?"":typeof option.reply==="string"?option.reply.replace(internalSuffix,"$1"):option.reply;
    if(text===option.text && reply===option.reply)return option;
    changed=true;
    return {...option,text,reply};
  });
  return changed ? {...turn,options} : turn;
}
