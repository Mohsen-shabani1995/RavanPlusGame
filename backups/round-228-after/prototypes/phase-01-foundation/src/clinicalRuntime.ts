import { legacyClinicalOrder } from "./legacyClinicalOrder";
import type { ClinicalNoteDraft, ProbationEncounterAttempt } from './types';
import type { ProbationEncounterContent } from './phaseOneData';
import {clinicalNoteSummary} from './clinicalNoteAssist';
import {phaseOneEncounterForAnswers,phaseOneHandoffSummary,phaseOneExplicitPlan} from './phaseOneClinical.round226';

// Presentation order only: stored answers always retain the original content index.
export function shuffledIndices(count: number): number[] {
  const items = Array.from({ length: count }, (_, index) => index);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function sessionEvidence(encounter: ProbationEncounterContent, choices: number[]) {
  return encounter.nodes.flatMap((node, index) => {
    const choice = node.choices[choices[index]];
    return choice ? [{ node, choice }] : [];
  });
}

export function draftFromConversation(encounter: ProbationEncounterContent, choices: number[]): ClinicalNoteDraft {
  const evidence = sessionEvidence(encounter, choices);
  const handoff=phaseOneHandoffSummary(encounter,choices);
  const note=clinicalNoteSummary({client:encounter.client,focus:encounter.focus,openQuestions:encounter.openQuestions,safetyPending:Boolean(encounter.safety&&!handoff),plan:phaseOneExplicitPlan(encounter,choices),
    evidence:evidence.map(({node,choice})=>({id:node.id,title:node.title,cue:node.clientLine,text:choice.text,response:choice.response}))});
  return handoff?{...note,therapistObservation:`${note.therapistObservation}\n${handoff.observation}`,nextPlan:handoff.nextPlan}:note;
}

export function clientAttempts(client: string, attempts: ProbationEncounterAttempt[], encounters: ProbationEncounterContent[]) {
  return attempts.filter(attempt => encounters.find(item => item.id === attempt.encounterId)?.client === client);
}

// Historical answers use stable node IDs. Newly added questions are never invented as old answers.
export function recordedSessionEvidence(encounter: ProbationEncounterContent, attempt: ProbationEncounterAttempt) {
  const ids = attempt.nodeIds ?? legacyClinicalOrder[encounter.id] ?? [];
  const initial=phaseOneEncounterForAnswers(encounter,ids,attempt.phaseOneContext);
  const aligned=initial.nodes.map(n=>{const i=ids.indexOf(n.id);return i<0?-1:attempt.nodeChoices[i]??-1;});
  const authored=phaseOneEncounterForAnswers(encounter,ids,attempt.phaseOneContext,aligned);
  return ids.flatMap((id, i) => { const node = authored.nodes.find(n => n.id === id); const choice = node?.choices[attempt.nodeChoices[i]]; return node && choice ? [{ node, choice }] : []; });
}
export function alignSessionDraft(encounter: ProbationEncounterContent, draft?: { choices: number[]; nodeIds?: string[]; node: number }) {
  if (!draft) return { choices: [] as number[], node: 0 };
  const ids = draft.nodeIds ?? legacyClinicalOrder[encounter.id] ?? [];
  const choices = encounter.nodes.map(n => { const i=ids.indexOf(n.id); return i >= 0 ? draft.choices[i] ?? -1 : -1; });
  const next=choices.findIndex(i=>i<0); return { choices, node: next<0 ? choices.length : next };
}
