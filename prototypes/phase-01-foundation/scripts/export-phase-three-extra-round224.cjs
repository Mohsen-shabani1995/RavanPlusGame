const fs=require('node:fs'),path=require('node:path');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {phaseThreeReferralHistory}=require('../src/phaseThreeReferralHistory.ts');
const root=path.resolve(__dirname,'../../..'),dir=path.join(root,'docs/game-design/phase-3-adult-individual/runtime-round224');
fs.mkdirSync(dir,{recursive:true});
const labels={report:'گزارش و داده جلسه',understanding:'برداشت و کار انجام‌شده',remaining:'مجهول و نیاز باقی',nextPlan:'برنامه بعد و انتقال'};
const lines=['# سوابق انتقالی نیما و پریسا — دور۲۲۴','','این پنج یادداشت داستانی متعلق به درمانگر قبلی‌اند. درآمد، عملکرد یا جلسه انجام‌شده بازیکن نیستند. نگارش تفصیلی تازه بر پایه Case Bible، برای بازبینی محسن؛ اعتبارسنجی مستقل بالینی نیست.'];
for(const h of phaseThreeReferralHistory){lines.push('',`## ${h.id} — ${h.client}`,'',h.label);for(const [key,label] of Object.entries(labels))lines.push('',`### ${label}`,'',h.note[key]);}
fs.writeFileSync(path.join(dir,'REFERRAL-HISTORY.md'),lines.join('\n')+'\n');
console.log('Exported five prior-provider notes without copying any source book.');
