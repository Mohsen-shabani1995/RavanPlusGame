const fs=require('node:fs');const path=require('node:path');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {phaseTwoEncounters}=require('../src/phaseTwoData.generated.ts');
const rt=require('../src/phaseTwoClinicalRuntime.ts');
const {farhadSupervisionRound224}=require('../src/phaseTwoFarhad.round224.ts');
const lines=['# فرهاد — متن قابل مرور سه جلسه ماه دوم، دور۲۲۴','','این متن از همان محتوای متصل به نمونه استخراج شده است. مسیر اصلی و تفاوت شاخه عدم توافق را نشان می‌دهد؛ تألیف آموزشی برای بازبینی است، نه تأیید مستقل بالینی. ذخیره‌های نسخه‌های قدیمی با متن خودشان باقی می‌مانند.','','در نمایش، فقط نام «فرهاد» به کار می‌رود؛ هویت و شناسه ثابت پرونده تغییر نکرده‌اند. هر تماس ۴۵ دقیقه داستانی نمایش داده می‌شود؛ زمان واقعی بازی و دوز علمی درمان از این عدد نتیجه نمی‌شوند.',''];
const attempts=[];
for(const base of phaseTwoEncounters.filter(e=>/^FAR[123]$/.test(e.dialogueKey))){
 const context=rt.phaseTwoContextAtEntry(base,attempts),initial=rt.phaseTwoEncounterForAnswers(base,[],undefined,context),choices=initial.nodes.map(()=>0);
 const e=rt.phaseTwoEncounterForAnswers(base,choices,initial.nodes.map(n=>n.id),context);
 lines.push(`## دیدار ${e.phaseSession} · ${e.focus}`,`شناسه: \`${e.id}\` · متن: \`${e.revision}\` · ${e.fictionalMinutes} دقیقه داستانی`,'',`**درمانگر در شروع:** ${e.openingTherapist}`,'');
 for(const [i,n]of e.nodes.entries()){
  lines.push(`### ${i+1}. ${n.title}`,`شناسه نوبت: \`${n.id}\``,'',`**فرهاد:** ${n.clientLine}`,'');
  for(const [j,c]of n.choices.entries())lines.push(`**گزینه ${j+1} — ${c.preferred?'جهت آموزشی مناسب':'تصمیم نیازمند مرور'}:** ${c.text}`,`**پاسخ فرهاد:** ${c.response}`,'');
  lines.push(`**هدف/بازخورد سوپرویژن:** ${n.objective}`,'');
 }
 const weak=choices.map((v,i)=>/-(CONSENT|TEACH)$/.test(e.nodes[i].id)?1:v),weakE=rt.phaseTwoEncounterForAnswers(base,weak,e.nodes.map(n=>n.id),context);
 lines.push('### شاخه نبود توافق','','اگر گزینه نامناسب در رضایت و بازگویی انتخاب شود، پایان موفق از پیش نوشته نمی‌شود. انتخاب مناسبِ بازگویی می‌تواند با پاسخ صریح تازه فرهاد توافق ایجاد کند؛ رد صریح در پایان آن را لغو می‌کند.','');
 for(const n of weakE.nodes.filter(n=>/-(TEACH|CLOSE)$/.test(n.id)))lines.push(`**${n.title} — فرهاد:** ${n.clientLine}`,`**پاسخ مناسب درمانگر:** ${n.choices[0].text}`,`**پاسخ واقعی فرهاد در این شاخه:** ${n.choices[0].response}`,'');
 const p=farhadSupervisionRound224[e.dialogueKey];
 lines.push('### مرور هفتگی با دکتر شعبانی',`**صورت‌بندی قابل سنجش با پرونده:** ${p.formulation}`,`**پرسش:** ${p.question}`,...p.options.map((o,i)=>`- گزینه ${i+1}: ${o}`),`**راهنمایی:** ${p.advice}`,`**جلسه بعد:** ${p.followUp}`,'','در شاخه‌ای که برنامه قبلی یا فعلی توافق نشده است، مرور هفتگی به روشن‌کردن همان ابهام تغییر می‌کند. متن نمونه صورت‌بندی جای داده واقعی بازیکن را نمی‌گیرد.','');
 attempts.push({encounterId:e.id,nodeIds:e.nodes.map(n=>n.id),nodeChoices:choices,repairs:[],phaseTwoContext:context});
}
lines.push('## تحویل به ماه سوم','','تنها ثبت‌ها و تجربه واقعاً بیان‌شده، هدف رفت‌وآمد کوتاه و آشنا، زمان و محدودیت اطلاعات پزشکی، نامعلوم‌بودن دارو و وضعیت توافق به تماس چهارم منتقل می‌شوند. نتیجه سفر یا مواجهه انجام‌نشده، موفقیت درمان و رضایت برای فن تازه ساخته نمی‌شود. مراجعه بعد زیر نظر دکتر شعبانی ادامه دارد؛ پایان درمان در این سه تماس اعلام نمی‌شود.','');
const target=path.resolve(__dirname,'../../../docs/game-design/phase-2-adult-individual/complete-pack/cases/FARHAD-ROUND224-REVIEW.md');fs.writeFileSync(target,lines.join('\n'),'utf8');console.log(target);
