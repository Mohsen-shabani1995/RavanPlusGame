import { p3ClinicalR226 } from './phaseThreeClinicalR226';
import { applyP3ContinuingR230, adaptR230Shiva6ToLegacyPrior } from './phaseThreeDialogueR230Shiva';
import { transformR230NewCases, adaptR230Saman3ToLegacyPrior } from './phaseThreeDialogueR230Negar';
import type { P3ClinicalRevision, P3Encounter, P3Save } from './phaseThreeTypes';
import {phaseThreeDialogueR233} from './clinicalDialogueR233';

export const p3CurrentClinicalRevision: P3ClinicalRevision = 'r233';
export const p3ClinicalRevisionValid = (value: unknown): value is P3ClinicalRevision | undefined =>
 value === undefined || value === 'r226' || value === 'r230' || value === 'r233';

// Overlays cannot alter the calendar, client identity or order. They replace only
// authored scripts. Historical encounters stay available to validation and review.
const scripts = transformR230NewCases(applyP3ContinuingR230(p3ClinicalR226));
const latest = p3ClinicalR226.map(base => {
 const script = scripts.find(item => item.key === base.key);
 if (!script) throw Error(`Missing R230 script: ${base.key}`);
 return {...script, key:base.key, client:base.client, week:base.week, day:base.day,
  time:base.time, session:base.session, phaseSession:base.phaseSession,
  fictionalMinutes:base.fictionalMinutes, predecessor:base.predecessor, caseId:base.caseId};
});
export function p3EncounterFor(key: string, revision?: P3ClinicalRevision, priorRevision:P3ClinicalRevision = 'r233'): P3Encounter | undefined {
 if (!p3ClinicalRevisionValid(revision)) return undefined;
 let encounter=(revision === 'r230'||revision==='r233' ? latest : p3ClinicalR226).find(e => e.key === key);
 if(encounter&&(revision==='r230'||revision==='r233')&&priorRevision==='r226'&&key==='SHI6')encounter={...encounter,...adaptR230Shiva6ToLegacyPrior(encounter)};
 if(encounter&&(revision==='r230'||revision==='r233')&&priorRevision==='r226'&&key==='SAM3')encounter={...encounter,...adaptR230Saman3ToLegacyPrior(encounter)};
 if(encounter&&revision==='r233')return phaseThreeDialogueR233(encounter);
 return encounter;
}
export function p3EncounterForSave(key: string, save: P3Save): P3Encounter | undefined {
 const existing = save.attempts.find(a => a.encounter === key) ?? save.drafts[key];
 const predecessor=p3ClinicalR226.find(e=>e.key===key)?.predecessor;
 const prior=predecessor?save.attempts.find(a=>a.encounter===predecessor):undefined;
 return p3EncounterFor(key, existing ? existing.clinicalRevision : p3CurrentClinicalRevision,
  prior?prior.clinicalRevision??'r226':p3CurrentClinicalRevision);
}
