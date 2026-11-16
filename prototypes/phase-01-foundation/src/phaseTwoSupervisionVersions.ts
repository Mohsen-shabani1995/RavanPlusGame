import { farhadSupervisionRound224 } from './phaseTwoFarhad.round224';
import { supervisionPlans } from './phaseTwoSupervisionPlans';

// R233 changes the dialogue identifiers, not Farhad's R224 care formulation.
// Saved supervision revisions remain pinned to the plan originally presented.
export function hasCurrentFarhadDialogue(nodeIds: readonly string[] | undefined): boolean {
  return Boolean(nodeIds?.some(id => /^R(?:224|226|233)-FAR/.test(id)));
}

export function phaseTwoSupervisionPlanFor(dialogueKey: string, nodeIds: readonly string[] | undefined, revision: string | undefined) {
  return revision === 'r224' && hasCurrentFarhadDialogue(nodeIds)
    ? farhadSupervisionRound224[dialogueKey] ?? supervisionPlans[dialogueKey]
    : supervisionPlans[dialogueKey];
}
