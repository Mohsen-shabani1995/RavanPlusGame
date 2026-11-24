import {bahramChoices} from "./025-bahram.mjs";
import {coupleChoices} from "./025-hossein-mona.mjs";
import {taranomChoices,taranomContinuity} from "./025-taranom.mjs";

const scenes={...bahramChoices,...coupleChoices,...taranomChoices};

export function applyCaseResponses(turn,source,rows){
  if(rows && turn.client===source.client && turn.source===source.source){
    const options=turn.options.map(option=>{
      const row=rows[option.id];
      if(!row || (option.reply && !/^[-–—\s]+$/.test(option.reply)))return option;
      const original=source.options.find(entry=>entry.id===option.id);
      if(original?.text!==option.text)return option;
      return {...option,reply:row.reply,replyKind:row.replyKind || "speech",
        feedback:row.feedback,reviewAlternative:row.alternative,chartEntry:row.chartEntry};
    });
    turn={...turn,options};
  }
  return turn;
}

export function applyChoices025(turn,source,visit){
  const revised=applyCaseResponses(turn,source,scenes[turn.id]);
  return revised.id.startsWith("CH-16-") ? taranomContinuity(revised,visit) : revised;
}
