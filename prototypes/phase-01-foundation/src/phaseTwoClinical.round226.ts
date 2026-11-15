import type {PhaseTwoEncounterContent} from './phaseTwoData.generated';
import {branchPhaseTwoEncounter, type PhaseTwoBranchContext} from './phaseTwoBranches.round223';
import {phaseTwoFarhadRound224} from './phaseTwoFarhad.round224';

// Narrow, source-informed wording repair. Prior node IDs still use the untouched
// R223/R224 renderers; no historical patient response is rewritten by this file.
export const hasPhaseTwoRound226=(e:PhaseTwoEncounterContent)=>/^(ARA5|FAR[123])$/.test(e.dialogueKey??'');
const farhadPlan:Record<string,string>={
 FAR1:'یک نمونه از جایی که حالم بد شد، فکر و کاری که بعدش کردم را می‌نویسم و اطلاعات درمانگاه و دارو را می‌آورم. فعلاً تمرین ایجاد تپش یا تغییر دارو ندارم.',
 FAR2:'هم سفرهایی را که رفتم و هم آن‌هایی را که از ترس کنار گذاشتم می‌نویسم. قبل از انتخاب تمرین بعدی، اطلاعات پزشکی را با هم مرور می‌کنیم.',
 FAR3:'یادداشت‌های تازه و اطلاعات پزشکی‌ام را می‌آورم. یک مسیر کوتاه و لازم برای کارم را با شما بررسی می‌کنم؛ هنوز قرار نیست خودم تمرین بدنی تازه‌ای انجام بدهم.'
};
export function phaseTwoRound226(base:PhaseTwoEncounterContent,choices:number[]=[],repairs:string[]=[],context?:PhaseTwoBranchContext):PhaseTwoEncounterContent{
 const key=base.dialogueKey??'';
 const farhad=key.startsWith('FAR');
 const oldPrefix=farhad?'R224-':'R223-';
 const oldRepairs=repairs.map(id=>id.replace(/^R226-/,oldPrefix));
 const e=farhad?phaseTwoFarhadRound224(base,choices,oldRepairs,context):branchPhaseTwoEncounter(base,choices,oldRepairs,context);
 if(!hasPhaseTwoRound226(base))return e;
 return {...e,revision:'p2-r226',nodes:e.nodes.map(node=>{
  const n={...node,id:node.id.replace(/^R22[34]-/,'R226-'),choices:node.choices.map(c=>({...c}))};
  const suffix=n.id.split('-').at(-1);
  if(key==='ARA5'&&suffix==='OPENING')n.choices=n.choices.map(c=>c.text.includes('نتیجه قدم‌هایی')?{
   ...c,text:'هم‌زمان با قدم‌هایی که امتحان کردید، بعضی چیزها کمی تغییر کرده و دلتنگی و خستگی هم مانده است. از نگاه خودتان چه چیزی کمک کرد و کدام بخش هنوز سخت است؟',
   feedback:'تغییر محدود را کنار نیاز باقی می‌بینیم. از هم‌زمانی فعالیت و بهترشدن، علت قطعی نمی‌سازیم؛ برداشت خود آرش و تفاوت روزها باید شنیده شود.'
  }:c);
  if(farhad&&suffix==='CONSENT')n.choices[0].response=`با همین قدم موافقم. ${farhadPlan[key]}`;
  if(farhad&&suffix==='TEACH')n.choices[0].response=`${farhadPlan[key]} اگر علامت تازه یا شدیدی پیدا شد، منتظر دفترچه یا جلسه بعد نمی‌مانم و کمک پزشکی می‌گیرم.`;
  return n;
 })};
}
