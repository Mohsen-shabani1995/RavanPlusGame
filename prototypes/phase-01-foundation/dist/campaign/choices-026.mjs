import {applyCaseResponses} from "./choices-025.mjs";
import {bahramChoices026,bahramContinuity026} from "./026-bahram.mjs";
import {coupleChoices026,coupleContinuity026} from "./026-hossein-mona.mjs";
import {taranomChoices026,taranomContinuity026} from "./026-taranom.mjs";

const cases={
  "AD-20":{choices:bahramChoices026,continuity:bahramContinuity026},
  "CP-14":{choices:coupleChoices026,continuity:coupleContinuity026},
  "CH-16":{choices:taranomChoices026,continuity:taranomContinuity026}
};

export function applyChoices026(turn,source,visit){
  const dossier=cases[turn.id.slice(0,5)];
  if(!dossier)return turn;
  return dossier.continuity(applyCaseResponses(turn,source,dossier.choices[turn.id]),visit);
}
