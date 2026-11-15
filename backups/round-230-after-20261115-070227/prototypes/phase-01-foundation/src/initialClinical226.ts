import {historicalInitialClinicalNodes} from './initialClinicalHistorical';
import type {ClinicalChoiceAttempt} from './types';
export const initialClinicalRevision='p1-nil1-r226' as const;
export function initialClinicalNodesFor(attempts:ClinicalChoiceAttempt[]){
 const historical=attempts.some(a=>a.contentRevision!==initialClinicalRevision);
 if(historical)return historicalInitialClinicalNodes;
 const selected=(id:string,index=0)=>attempts.some(a=>a.nodeId===id&&a.choice===index);
 return historicalInitialClinicalNodes.map(old=>{
  const n={...old,choices:[...old.choices],responses:[...old.responses]};
  if(n.id==='N02'){
   n.choices[0]='من در این مرکز زیر نظر دکتر شعبانی کار می‌کنم. یادداشت جلسه برای مراقبت شما نگهداری می‌شود و در سوپرویژن فقط اطلاعات لازم را مرور می‌کنیم. بدون اجازه شما اطلاعات را به خانواده نمی‌دهیم. اگر خطر جدی برای ایمنی یا الزام قانونی مطرح شود، ممکن است کمک و اطلاع‌رسانی محدود لازم باشد؛ تا جایی که ممکن باشد با خودتان توضیح می‌دهیم. درباره این روند چه سؤالی دارید؟';
   n.responses[0]='متوجه شدم؛ یعنی خانواده‌ام خودکار از صحبت‌ها باخبر نمی‌شوند. فعلاً سؤالی ندارم، اگر مبهم شد می‌پرسم.';
  }
  if(n.id==='N06')n.choices[0]='خوابتان این روزها چطور است؟ از نظر جسمی تغییر یا بیماری‌ای داشته‌اید؟ دارو، قهوه یا ماده‌ای مصرف می‌کنید که مقدارش تازگی عوض شده باشد؟';
  if(n.id==='N07')n.choices[0]='جدا از خستگی، بیشتر روزها احساس غم یا کم‌شدن علاقه هم دارید؟ پیش آمده چند روز انرژی‌تان برخلاف معمول خیلی زیاد باشد و با خواب خیلی کمتر خسته نشوید؟';
  if(n.id==='N08')n.choices[0]='می‌شنوم فشار زیادی تحمل می‌کنید. برای اینکه حالتان را درست بفهمم مستقیم می‌پرسم: این روزها به مرگ یا آسیب‌زدن به خودتان فکر کرده‌اید؟';
  if(n.id==='N10'){
   const duration=selected('N04')?'حدود شش هفته':'این مدت';
   const sleep=selected('N06')?' و بیدارشدن شبانه':'';
   const domains=selected('N04')?'کار و مادرتان':'کار';
   n.choices[0]=`اگر درست فهمیده باشم، ${duration} نگرانی درباره ${domains}${sleep} برایتان فشار ایجاد کرده است. هنوز همه چیز را بررسی نکرده‌ایم و تشخیص قطعی نمی‌گذارم. چه چیزی را ناقص یا نادرست فهمیدم؟`;
   n.responses[0]=selected('N04')?'بله، همین است؛ نگرانی درباره مادرم هم برایم پررنگ است.':'نگرانی کار را درست گفتید؛ درباره مادرم هم زیاد نگرانم که هنوز بازش نکرده‌ایم.';
   n.responses[1]=selected('N04')?'اما گفتید هنوز بررسی کامل نشده و این وضعیت حدود شش هفته است.':'قبل از اینکه قطعی بگوییم، نمی‌خواهید درباره زمان شروع و بقیه شرایط بیشتر بدانید؟';
  }
  if(n.id==='N11'){
   n.choices[0]='امروز از نگرانی و فشاری که تجربه می‌کنید گفتیم؛ بعضی بخش‌ها هنوز روشن نیست. با دکتر شعبانی مرور می‌کنم و هفته بعد از همان موضوع‌های باقی و تجربه این هفته ادامه می‌دهیم. اگر برایتان شدنی است، یک موقعیت نگرانی و اثری را که بر کار یا خوابتان داشته به خاطر بسپارید یا کوتاه یادداشت کنید. این قدم برایتان قابل انجام است؟ چیزی از حرفتان جا مانده؟';
  }
  return n;
 });
}
export function initialClinicalSnapshot(node:ReturnType<typeof initialClinicalNodesFor>[number],choice:number){
 return {patientLine:node.patientLine,prompt:node.prompt,therapistText:node.choices[choice],response:node.responses[choice]};
}
export function initialChoiceIsPreferred(nodeId:string,choice:number,attempts:ClinicalChoiceAttempt[]){
 const nodes=initialClinicalNodesFor(attempts),historical=attempts.some(a=>a.contentRevision!==initialClinicalRevision);
 return choice===nodes.find(n=>n.id===nodeId)?.preferred||(!historical&&((nodeId==='N03'&&choice===3)||(nodeId==='N09'&&choice===2)));
}
export function validInitialClinicalHistory(attempts:ClinicalChoiceAttempt[]){
 if(attempts.length>historicalInitialClinicalNodes.length)return false;
 if(attempts.some(a=>a.contentRevision===initialClinicalRevision)&&attempts.some(a=>a.contentRevision!==initialClinicalRevision))return false;
 return attempts.every((a,i)=>{
  if(a.nodeId!==historicalInitialClinicalNodes[i]?.id)return false;
  const node=initialClinicalNodesFor(attempts.slice(0,i).concat(a.contentRevision?[]:[a]))[i];
  if(!node?.choices[a.choice]||a.preferred!==initialChoiceIsPreferred(a.nodeId,a.choice,attempts.slice(0,i).concat(a.contentRevision?[]:[a])))return false;
  if(a.contentRevision===undefined)return a.snapshot===undefined;
  return a.contentRevision===initialClinicalRevision&&!!a.snapshot&&JSON.stringify(a.snapshot)===JSON.stringify(initialClinicalSnapshot(node,a.choice));
 });
}
