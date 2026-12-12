import { intakeChanges } from "./pilot-intake-267.mjs";
import { adultSafetyChanges } from "./pilot-adult-safety-267.mjs";
import { contactTurn, contactSession, contactContext } from "./pilot-adult-contact-267.mjs";
export { adultPilotHold, adultAdministrativeVisit } from "./pilot-adult-contact-267.mjs";

export function adultPilotTurn(turn, visit) {
  if (!(visit?.reviewVersion >= 267)) return turn;
  const rows = intakeChanges[turn.id] || adultSafetyChanges[turn.id];
  if (!rows) return contactTurn(turn);
  let client = turn.client;
  if (turn.id === "AD-18-S02-T05") client = client.split("تحلیل گزینه‌های مداخله")[0].trim();
  return {
    ...turn, client, ...(turn.id === "AD-03-S01-T01" ? {title:"آغاز دیدار اول"} : {}),
    options: turn.options.map(option => {
      const edited = rows[option.id];
      if (!edited) return option;
      return {...option, ...(edited.reply ? {replyKind:"speech"} : {}),
        ...(edited.text ? {nextGoal:"",reviewAlternative:""} : {}), ...edited};
    })
  };
}

export function adultPilotSession(session, visit) {
  return visit?.reviewVersion >= 267 ? contactSession(session, visit) : session;
}

export const adultPilotContext = contactContext;
