import {applyTrackDialogue} from "./room-dialogue.mjs";

// These phrases describe this clinic's appointment clock. Durations of source
// protocols, deliberate distractors and the number of visits stay in the authored record.
const clockPhrases = new Map([
  ["CP-01-S01-T02", [["A","text","۳ جلسه ۵۰ دقیقه‌ای"]]],
  ["AD-22-S06-T12", [[null,"client","زمان ۵۰ دقیقه‌مان"]]],
  ["AD-22-S07-T12", [[null,"client","۵۰ دقیقه جلسه‌مان"]]],
  ["AD-23-S02-T02", [["A","text","۵۰ دقیقه امروزمون"]]],
  ["AD-23-S03-T02", [["A","text","۵۰ دقیقه امروزمون"]]],
  ["AD-23-S04-T02", [["A","text","۵۰ دقیقه امروزمون"]]],
  ["AD-24-S04-T02", [[null,"client","۵۰ دقیقه امروز"]]],
  ["AD-25-S01-T06", [["A","text","زمان جلسات ما دقیقاً ۵۰ دقیقه"]]],
  ["AD-25-S01-T07", [[null,"client","۵۰ دقیقه جلسه براتون"],["A","text","در طول ۵۰ دقیقه"]]],
  ["CH-09-S03-T10", [[null,"client","ماهان ۵۰ دقیقه در این اتاق"]]],
  ["CH-25-S02-T01", [["A","text","این ۵۰ دقیقه مال توست"]]]
]);
export function applySceneCopy(data){
  for(const session of data.sessions){
    for(const turn of session.turns){
      if(turn.id==="CP-01-S01-T01"){
        const opening=turn.options.find(option=>option.id==="A");
        if(opening)opening.text=opening.text.replace("خوشحالم که هر دوی شما دقیقاً نگاهتون را به این جلسه مطرح کردید","خوشحالم که هر دو گفتید از این جلسه چه انتظاری دارید").replace("کاملاً متفاوتم که نگران باشید","درک می‌کنم که نگرانید");
      }
      for(const [optionId,field,phrase] of clockPhrases.get(turn.id) || []){
        const record=optionId?turn.options.find(o=>o.id===optionId):turn;
        if(record?.[field]?.includes(phrase))record[field]=record[field].replace(phrase,phrase.replace("۵۰","۴۵"));
      }
    }
  }
  return applyTrackDialogue(data);
}
