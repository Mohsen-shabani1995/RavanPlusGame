// Export the authored runtime text for portable review; no knowledge-base writes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {phaseThreeEncounters:rows}=require('../src/phaseThreeData.ts');
const root=path.resolve(__dirname,'../../..');
const dir=path.join(root,'docs/game-design/phase-3-adult-individual/runtime-round224/dialogues');fs.mkdirSync(dir,{recursive:true});
const registry=JSON.parse(fs.readFileSync(path.join(root,'docs/game-design/phase-3-adult-individual/PHASE3-ENCOUNTER-REGISTRY.json'),'utf8').replace(/^\uFEFF/,''));
assert.equal(rows.length,registry.encounters.length);
let total=0,choices=0;
for(const [i,e] of rows.entries()){
 const r=registry.encounters[i];assert.deepEqual([e.week,e.day,e.time],[r.week,r.day,r.time],e.key);
 const text=[`# ${e.key} — ${e.client}، جلسه ${e.session}`, '', '**وضعیت:** متن تازه نمونه محلی دور۲۲۴؛ تألیف برای بازبینی محسن، نه تأیید مستقل بالینی. متن R109 سابقه مصوب است و با این خروجی بازنویسی نمی‌شود.', '',`هفته ${e.week}، روز ${e.day}، ساعت ${e.time}، ${e.fictionalMinutes} دقیقه داستانی. جلسه قبل در همین فصل: ${e.predecessor??'ارجاع به فصل دوم/پرونده انتقال'}.`, '', `منابع متصل: ${e.sourceIds.join('، ')}`, '', `هدف: ${e.focus}`, '', '## پیوستگی', '',`- داده معلوم: ${e.continuity.known}`,`- در صورت توافق قبلی: ${e.continuity.priorPlan}`,`- بدون توافق: ${e.continuity.ifNoPlan}`,`- ادامه: ${e.continuity.next}`, '', '## آغاز درمانگر', '',e.opening];
 for(const t of e.turns){total++;choices+=t.choices.length;text.push('',`## ${t.id} — ${t.title} (${t.kind})`,'',`مراجع: ${t.cue}`);if(t.withoutPriorPlan)text.push('',`مراجع، بدون برنامه قبلی: ${t.withoutPriorPlan}`);if(t.withoutCurrentPlan)text.push('',`مراجع، بدون توافق در این جلسه: ${t.withoutCurrentPlan}`);
  for(const c of t.choices){text.push('',`### انتخاب ${c.id}`,'',`درمانگر: ${c.text}`,'',`پاسخ مراجع: ${c.response}`,'',`بازخورد سوپرویژن: ${c.reason}`,'',`متناسب هدف آموزشی: ${c.preferred?'بله':'نیازمند مرور'}؛ توافق: ${c.plan??'این گزینه توافقی ثبت نمی‌کند'}.`);for(const [key,label] of Object.entries({textWithoutPriorPlan:'متن درمانگر بدون برنامه قبلی',responseWithoutPriorPlan:'پاسخ بدون برنامه قبلی',textWithoutCurrentPlan:'متن درمانگر بدون توافق جاری',responseWithoutCurrentPlan:'پاسخ بدون توافق جاری',reasonWithoutPriorPlan:'بازخورد شاخه بدون برنامه قبلی',reasonWithoutCurrentPlan:'بازخورد شاخه بدون توافق جاری'}))if(c[key])text.push('',`${label}: ${c[key]}`);}
 }
 fs.writeFileSync(path.join(dir,e.key+'.md'),text.join('\n')+'\n','utf8');
}
const intro=['# متن کامل قابل مرور فصل سوم — دور۲۲۴','','این خروجی از متن نمونه بازی تهیه شده و برای انتقال پروژه مستقل از حافظه گفت‌وگو است. چارچوب پیشین تأییدشده حفظ است؛ نگارش تازه باید توسط محسن بازبینی شود. صرف شمارش یا گذر آزمون تأیید بالینی نیست.','',`تعداد: ${rows.length} جلسه، ${total} نوبت تصمیم، ${choices} گزینه. روز و ساعت‌ها با رجیستری تطبیق دارند. نمایش هر جلسه طبق تصمیم محسن در دور۲۲۴ برابر ۴۵ دقیقه است؛ این یک قرارداد نمایشی است و جای دوز پروتکل واقعی را نمی‌گیرد.`,'','|جلسه|مراجع|هدف|','|---|---|---|',...rows.map(e=>`|[${e.key}](dialogues/${e.key}.md)|${e.client} · ${e.session}|${e.focus}|`),'','منابع و حدود: [ادامه‌ها](../continuations/ROUND224-CLINICAL-REVIEW.md)، [چهار پرونده تازه](../cases/ROUND224-NEW-CASE-REVIEW.md).','', 'مسیرها همگی AUTHORED هستند. این متن، دیالوگ بالینی مدل زنده یا نمره‌دهی نوشته آزاد نیست.'];
fs.writeFileSync(path.join(dir,'../README.md'),intro.join('\n')+'\n');console.log(JSON.stringify({sessions:rows.length,turns:total,choices,calendarMatched:true}));
