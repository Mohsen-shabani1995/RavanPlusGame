// Portable, exact authored content snapshots. Never writes to the knowledge base.
const fs=require('node:fs'),path=require('node:path');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {phaseThreeEncounters:rows}=require('../src/phaseThreeData.ts');
const {phaseThreeReferralHistory}=require('../src/phaseThreeReferralHistory.ts');
const {samanCurrentSupport,samanFollowupSupport}=require('../src/phaseThreeSafetyContent.ts');
const root=path.resolve(__dirname,'../../..'),dir=path.join(root,'docs/game-design/phase-3-adult-individual/runtime-round226');
fs.mkdirSync(path.join(dir,'dialogues'),{recursive:true});
const write=(file,value)=>fs.writeFileSync(path.join(dir,file),value,'utf8');
const stringify=value=>JSON.stringify(value,null,2)+'\n';
write('AUTHORED-CONTENT.json',stringify({revision:'p3-r226',clinicalValidation:'pending',encounters:rows,referralHistory:phaseThreeReferralHistory,sameSessionSupport:{SAM1:samanCurrentSupport,...samanFollowupSupport}}));
let turns=0,choices=0;
const extraLabels={textWithoutPriorPlan:'پاسخ درمانگر بدون توافق قبلی',responseWithoutPriorPlan:'پاسخ مراجع بدون توافق قبلی',textWithoutCurrentPlan:'پاسخ درمانگر بدون توافق جاری',responseWithoutCurrentPlan:'پاسخ مراجع بدون توافق جاری',reasonWithoutPriorPlan:'دلیل شاخه بدون توافق قبلی',reasonWithoutCurrentPlan:'دلیل شاخه بدون توافق جاری',plan:'وضعیت توافق',planScope:'محدوده توافق',intervention:'اجرای مداخله',interventionWithoutPriorPlan:'اجرا بدون برنامه قبلی',interventionWithoutCurrentPlan:'اجرا بدون توافق جاری',safety:'نیاز به حمایت همان زمان'};
for(const e of rows){
 const text=[`# ${e.key} — ${e.client}، تماس ${e.session}`,'','نگارش جاری دور۲۲۶، AUTHORED؛ برای داوری مستقل. اجرای نمایشی ۴۵ دقیقه به معنی دریافت کامل پروتکل نیست.','',`هفته ${e.week} · روز ${e.day} · ساعت ${e.time}`,'',`هدف: ${e.focus}`,'',`منابع: ${e.sourceIds.join('، ')}`,'','## پیوستگی','',...Object.entries(e.continuity).map(([k,v])=>`- ${k}: ${v}`),'','## آغاز','',e.opening];
 for(const t of e.turns){turns++;choices+=t.choices.length;text.push('',`## ${t.id} — ${t.title}`,'',`مراجع: ${t.cue}`);for(const key of ['withoutPriorPlan','withoutCurrentPlan'])if(t[key])text.push('',`${key}: ${t[key]}`);for(const c of t.choices){text.push('',`### ${c.id}`,'',`درمانگر: ${c.text}`,'',`مراجع: ${c.response}`,'',`در سوپرویژن: ${c.reason}`,'',`متناسب با هدف: ${c.preferred?'بله':'نیازمند مرور'}`);for(const [key,label]of Object.entries(extraLabels))if(c[key]!==undefined)text.push('',`${label}: ${String(c[key])}`);}}
 write(`dialogues/${e.key}.md`,text.join('\n')+'\n');
}
write('SUPPORT-AND-REFERRAL.json',stringify({referralHistory:phaseThreeReferralHistory,sameSessionSupport:{SAM1:samanCurrentSupport,...samanFollowupSupport}}));
write('README.md',['# متن نمونه فصل سوم — دور۲۲۶','','این خروجی دقیقِ متن جاری است؛ نسخه دور۲۲۴ در پوشه خودش محفوظ است. پوشش مرور بالینی و محدودیت‌ها در گزارش دور۲۲۶ آمده‌اند. بهبود فنی یا استناد علمی به معنی تأیید بالینی مستقل نیست.','',`${rows.length} جلسه · ${turns} نوبت اصلی · ${choices} گزینه اصلی؛ علاوه بر این، مسیر حمایت سامان و سوابق درمانگر قبلی در خروجی ساختاریافته موجود است.`,'','- [همه داده‌ها و شاخه‌ها](AUTHORED-CONTENT.json)','- [حمایت جاری و سوابق انتقال](SUPPORT-AND-REFERRAL.json)','- [گزارش اصلاح و حدود](../../../quality/clinical-repairs/round-226/README.md)','','|جلسه|مراجع|هدف|','|---|---|---|',...rows.map(e=>`|[${e.key}](dialogues/${e.key}.md)|${e.client}|${e.focus}|`)].join('\n')+'\n');
console.log(JSON.stringify({sessions:rows.length,turns,choices,export:dir}));
