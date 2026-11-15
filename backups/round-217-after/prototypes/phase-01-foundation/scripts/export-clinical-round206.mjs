// Export authored review content; no browser/user save is read.
import fs from 'node:fs/promises';
globalThis.window={dispatchEvent(){}};
Object.defineProperty(globalThis,'localStorage',{value:{getItem(){return null},setItem(){}}});
const {probationEncounters,phaseOneWeeklySupervisions}=await import('../../../artifacts/round-206/clinical-test-bundle.mjs');
const target='../../artifacts/round-206/PHASE1-ROUND206-AUTHORED-DIALOGUE.json';
await fs.writeFile(target,JSON.stringify({revision:'phase-one-round206',routing:'AUTHORED',status:'implemented_local_review_not_clinically_validated',firstEncounterNote:'P1-NIL-01 dialogue remains in App.tsx clinicalNodes; its zero-length nodes here are not missing runtime content.',encounters:probationEncounters,weeklySupervisions:phaseOneWeeklySupervisions},null,2));
console.log(target);
