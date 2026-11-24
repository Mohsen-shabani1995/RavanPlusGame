import {applySceneCopy} from "./session-clock.mjs";
import {prepareCase} from "./model.mjs";
import {applySepehrContent} from "./sepehr.mjs";
import {applyCoupleCompletion} from "./cp17-ending.mjs";

// The browser and the editorial inventory use the same source and overlays.
export async function prepareCampaignCase(data,readSupplement){
  const prepare=source=>prepareCase(applySceneCopy(source));
  if(!["CH-28","CP-17","CP-18"].includes(data.id))return prepare(data);
  const original=prepare(structuredClone(data));
  const expanded=data.id==="CH-28"
    ? prepare(applySepehrContent(data,await readSupplement("sepehr-content.json")))
    : prepare(applyCoupleCompletion(data));
  for(const session of expanded.sessions){
    const old=original.sessions.find(row=>row.id===session.id);
    if(data.id==="CH-28" || (old && session.turns.length!==old.turns.length))session.previousScript=old;
  }
  return expanded;
}
