import type { ProbationEncounterAttempt, ClinicalNoteDraft, PhaseTwoSupervisionAttempt } from './types';
import { phaseTwoEncounters, type PhaseTwoEncounterContent } from './phaseTwoData.generated';
import { phaseTwoEncountersRound215 } from './phaseTwoData.round215';
import { phaseTwoEncountersRound216 } from './phaseTwoData.round216';
import { phaseTwoEncountersRound217 } from './phaseTwoData.round217';
import { phaseTwoEncountersRound218 } from './phaseTwoData.round218';
import { branchPhaseTwoEncounter, phaseTwoAgreementFromChoices as originalAgreement, type PhaseTwoBranchContext } from './phaseTwoBranches.round223';
import { phaseTwoFarhadRound224 } from './phaseTwoFarhad.round224';
import {hasPhaseTwoRound226,phaseTwoRound226} from './phaseTwoClinical.round226';
import {clinicalNoteSummary} from './clinicalNoteAssist';
import {phaseTwoDialogueR233} from './clinicalDialogueR233';

export const isCurrentPhaseTwoEncounter = (encounter: PhaseTwoEncounterContent) => ['p2-r223', 'p2-r224-farhad','p2-r226','p2-r233'].includes(encounter.revision ?? '');
export const phaseTwoAgreementFromChoices=(encounter:PhaseTwoEncounterContent,choices:number[],repairs:string[]=[])=>originalAgreement(['p2-r226','p2-r233'].includes(encounter.revision??'')?{...encounter,revision:'p2-r223'}:encounter,choices,repairs);

// Historical answers retain the exact authored question/response they were given.
export function archivedPhaseTwoEncounter(encounter: PhaseTwoEncounterContent) {
  return phaseTwoEncountersRound215.find(e => e.id === encounter.id)!;
}
export function phaseTwoEncounterForAnswers(encounter: PhaseTwoEncounterContent, choices?: number[], nodeIds?: string[], context?: PhaseTwoBranchContext, repairs: string[] = []): PhaseTwoEncounterContent {
  if(nodeIds?.some(id=>id.startsWith('R233-'))||(!nodeIds?.length&&!choices?.some(i=>i>=0))){
    const prefix=hasPhaseTwoRound226(encounter)?'R226-':'R223-';
    const oldRepairs=repairs.map(id=>id.replace(/^R233-/,prefix));
    return phaseTwoDialogueR233(hasPhaseTwoRound226(encounter)?phaseTwoRound226(encounter,choices,oldRepairs,context):branchPhaseTwoEncounter(encounter,choices,oldRepairs,context));
  }
  if (nodeIds?.some(id => id.startsWith('R226-'))) return phaseTwoRound226(encounter,choices,repairs,context);
  if (nodeIds?.some(id => id.startsWith('R224-FAR'))) return phaseTwoFarhadRound224(encounter, choices, repairs, context);
  if (nodeIds?.some(id => id.startsWith('R223-'))) return branchPhaseTwoEncounter(encounter, choices, repairs, context);
  if (nodeIds?.some(id => id.startsWith('R219-'))) return encounter;
  if (nodeIds?.some(id => id.startsWith('R218-'))) return phaseTwoEncountersRound218.find(e => e.id === encounter.id)!;
  if (nodeIds?.some(id => id.startsWith('R217-'))) return phaseTwoEncountersRound217.find(e => e.id === encounter.id)!;
  if (nodeIds?.some(id => id.startsWith('R216-'))) return phaseTwoEncountersRound216.find(e => e.id === encounter.id)!;
  if (!choices?.some(i => i >= 0)) return hasPhaseTwoRound226(encounter) ? phaseTwoRound226(encounter,choices,repairs,context) : branchPhaseTwoEncounter(encounter, choices, repairs, context);
  return archivedPhaseTwoEncounter(encounter);
}

export function phaseTwoLatestAgreement(client: string, attempts: ProbationEncounterAttempt[]) {
  const latest = phaseTwoEncounters.filter(e => e.client === client && attempts.some(a => a.encounterId === e.id)).sort((a,b) => b.session - a.session)[0];
  if (!latest) return null;
  const a = attempts.find(item => item.encounterId === latest.id)!;
  const e = phaseTwoEncounterForAnswers(latest, a.nodeChoices, a.nodeIds, a.phaseTwoContext, a.repairs);
  return phaseTwoAgreementFromChoices(e, phaseTwoChoices(e, a.nodeChoices, a.nodeIds), a.repairs);
}

export function phaseTwoContextAtEntry(encounter: PhaseTwoEncounterContent, attempts: ProbationEncounterAttempt[]): PhaseTwoBranchContext {
  const prior = phaseTwoEncounters.filter(e => e.client === encounter.client && e.session < encounter.session).sort((a,b) => b.session-a.session)[0];
  const agreement = phaseTwoLatestAgreement(encounter.client, attempts.filter(a => a.encounterId === prior?.id));
  return { version: 223, previousEncounterId: prior?.id ?? null, previousPlan: agreement?.status ?? 'unknown' };
}

// Old four-key answers never shift into new turns; current-version IDs must match.
export function phaseTwoChoices(encounter: PhaseTwoEncounterContent, choices: number[] = [], nodeIds?: string[]) {
  const ids = nodeIds ?? archivedPhaseTwoEncounter(encounter).nodes.filter(n => /-K\d+$/.test(n.id)).map(n => n.id);
  return encounter.nodes.map(n => { const i = ids.indexOf(n.id); return i < 0 ? -1 : choices[i] ?? -1; });
}

export function phaseTwoEvidence(encounter: PhaseTwoEncounterContent, attempt?: ProbationEncounterAttempt) {
  if (!attempt) return [];
  const authored = phaseTwoEncounterForAnswers(encounter, attempt.nodeChoices, attempt.nodeIds, attempt.phaseTwoContext, attempt.repairs);
  const answers = phaseTwoChoices(authored, attempt.nodeChoices, attempt.nodeIds);
  return authored.nodes.flatMap((node, i) => {
    const choice = node.choices[answers[i]];
    return choice ? [{ node, choice, repaired: attempt.repairs?.includes(node.id) ?? false, encounter }] : [];
  });
}

export function phaseTwoDraft(encounter: PhaseTwoEncounterContent, choices: number[], repairs: string[]): ClinicalNoteDraft {
  const completed = encounter.nodes.flatMap((n, i) => {
    const picked = n.choices[choices[i]];
    if (!picked) return [];
    const repair = repairs.includes(n.id) ? n.choices.find(c => c.preferred) : undefined;
    return [{ node: n, picked, repair }];
  });
  const agreement = phaseTwoAgreementFromChoices(encounter, choices, repairs);
  return clinicalNoteSummary({client:encounter.client,focus:encounter.focus,openQuestions:encounter.openQuestions,
    plan:{status:isCurrentPhaseTwoEncounter(encounter)?agreement.status:'unknown',text:agreement.plan},
    evidence:completed.map(({node,picked,repair})=>({id:node.id,title:node.title,cue:node.clientLine,text:(repair??picked).text,response:(repair??picked).response}))});
}

export const phaseTwoHandoff: Record<string, string> = {
  'نیلوفر': 'پایان هدف محدود فقط پس از مرور عملکرد، مهارت مستقل، خواسته مراجع و برنامه بازگشت؛ در نبود شواهد، ادامه با حمایت.',
  'آرش': 'پرونده فعال؛ تماس ششم با مرور خلق صبح، خواب، فعالیت و فاصله واقعی دو جلسه شروع می‌شود.',
  'روژان': 'پرونده فعال؛ تماس چهارم نتیجه واقعی آزمایش کوچک را بررسی می‌کند. نتیجه از پیش موفق ثبت نمی‌شود.',
  'فرهاد': 'پرونده فعال؛ وضعیت پزشکی زمان‌مند، ثبت رخداد، اجتناب و رضایت پیش از انتخاب فن بعدی مرور می‌شوند.',
  'شیوا': 'پرونده فعال؛ تماس سوم با دفترچه، حال روز و نتیجه مرزبندی کار شروع می‌شود؛ دو جلسه درمان کامل خواب نیست.',
  'کامران': 'هماهنگی انتقال به دکتر شعبانی؛ رضایت، خلاصه محدود، تأیید دریافت و وقت بعد باید ثبت شوند. تا آن زمان پیگیری با مرکز است.',
  'مهین': 'پرونده فعال با وقت بعد و راه تماس خصوصی؛ پاسخ نسبی و پیگیری جسمی باقی است. غیبت آینده هنوز رخ نداده است.'
};

export function caseReviewReady(client: string, attempts: ProbationEncounterAttempt[]) {
  const encounters = phaseTwoEncounters.filter(e => e.client === client);
  // Old mistakes remain review evidence. They do not permanently prevent a later
  // supported decision after new assessment; readiness is checked at the latest
  // encounter, with all planned contacts present and no unresolved urgent gate.
  if (!encounters.length || !encounters.every(e => attempts.some(a => a.encounterId === e.id))) return false;
  if (encounters.some(e => phaseTwoEvidence(e, attempts.find(a => a.encounterId === e.id)).some(r => r.choice.gate === 'safety' && !r.repaired))) return false;
  return encounters.slice(-1).every(e => {
    const latestAttempt = attempts.find(a => a.encounterId === e.id);
    if (client === 'نیلوفر' && latestAttempt?.phaseTwoContext?.previousEncounterId && latestAttempt.phaseTwoContext.previousPlan !== 'agreed') return false;
    const rows = phaseTwoEvidence(e, attempts.find(a => a.encounterId === e.id));
    const a = attempts.find(a => a.encounterId === e.id);
    const authored = phaseTwoEncounterForAnswers(e, a?.nodeChoices, a?.nodeIds, a?.phaseTwoContext, a?.repairs);
    return authored.nodes.filter(n => /-(K[1-4]|HEALTH|SAFETY|CONSENT|TEACH|CLOSE)$/.test(n.id)).every(n => rows.some(r => r.node.id === n.id && (r.choice.preferred || r.repaired)));
  });
}

export function phaseTwoDisposition(client: string, attempts: ProbationEncounterAttempt[], reviews: PhaseTwoSupervisionAttempt[]) {
  if (client !== 'نیلوفر' && client !== 'کامران') return { status: 'پرونده فعال', detail: phaseTwoHandoff[client], owner: 'بازیکن، زیر نظر دکتر شعبانی' };
  const id = client === 'نیلوفر' ? 'SUP-P2-W3-NIL-03' : 'SUP-P2-W4-KAM-02';
  const confirmed = reviews.some(r => r.nodeIds?.includes(id) && r.choices[r.nodeIds.indexOf(id)] === 0);
  if (!confirmed || !caseReviewReady(client, attempts)) return { status: 'نیازمند تکمیل مرور و پیگیری', detail: phaseTwoHandoff[client], owner: 'مرکز روان پلاس؛ مرور نزدیک‌تر با دکتر شعبانی' };
  return client === 'نیلوفر'
    ? { status: 'پایان توافقی هدف محدود', detail: 'مرور شواهد طولی، خواسته مراجع و برنامه بازگشت در صحنه سوپرویژن ثبت شد. این پایان به معنی درمان قطعی همه نگرانی‌ها نیست؛ مراجعه دوباره در صورت نیاز باز است.', owner: 'مرکز روان پلاس برای تماس مجدد در صورت نیاز' }
    : { status: 'پذیرش انتقال؛ وقت بعد در انتظار هماهنگی', detail: 'رضایت و خلاصه محدود مرور و دریافت آن در صحنه سوپرویژن تأیید شد؛ انتقال هنوز تا تعیین وقت بعد کامل نیست. اولین وقت ادامه در آغاز ماه بعد هماهنگ می‌شود و تا آن زمان مرکز پاسخ‌گوی پیگیری است.', owner: 'دکتر محسن شعبانی؛ هماهنگی وقت با پذیرش' };
}
