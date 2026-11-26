import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

const root=new URL("../../",import.meta.url);
const web=new URL("prototypes/phase-01-foundation/public/",root);
const json=async url=>JSON.parse((await readFile(url,"utf8")).replace(/^\uFEFF/,""));
const source=await json(new URL("docs/content-revision/round-256/031-GEMINI-CONTENT-PATCH-AND-AD11-REFERRAL.json",root));
const catalog=(await json(new URL("campaign-data/index.json",web))).cases;
const cases=new Map();
const text=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fa=n=>n.toLocaleString("fa-IR");
const grade={optimal:"همسو با هدف",pitfall:"دام رایج",partial:"نیازمند تکمیل",harmful:"نیازمند بازبینی جدی"};
const line=(tag,value)=>value?'<p><strong>'+text(tag)+'</strong> '+text(value)+'</p>':"";
const url=(c,number)=>'index.html?edition=255&amp;preview=1&amp;track='+c.trackId+'&amp;case='+c.id+'&amp;session='+number;
const sessionLink=(c,n)=>'<a href="'+url(c,n)+'">ورود به جلسهٔ '+fa(n)+' '+text(c.title)+'</a>';
const proposals=[
  ["ترنم و گفت‌وگو دربارهٔ نوشیدنی انرژی‌زا",[source.fix_1_ch16_s02_t01_b]],
  ["بازخورد به انتخاب‌های درمانگر در جلسات والدین ماهان",source.fix_2_ch09_16_supervision_grades],
  ["پاسخ مراجع و گذار به پایان جلسه",source.fix_3_pack04_ad05_t03b_and_closing_turns],
  ["جمله‌های پیشنهادی برای سوپرویژن مهتاب",source.fix_4_ad05_7_speakable_alternatives]
];
const sections=[],ids=new Set();
for(const [title,rows] of proposals){
  const cards=[];
  for(const r of rows){
    const c=catalog.find(x=>x.id===r.case_id);
    assert(c,r.case_id);
    if(!cases.has(c.id))cases.set(c.id,await prepareCampaignCase(await json(new URL("campaign-data/"+c.path,web)),name=>json(new URL("campaign/"+name,web))));
    const raw=cases.get(c.id).sessions.find(s=>s.id===r.session_id),v={...makeVisit(null,4),reviewVersion:255};
    const session=sessionForVisit(raw,v),src=session.turns.find(t=>t.id===r.turn_id),turn=playableTurn(src,v);
    const o=turn.options.find(x=>x.id===r.choice_id),id=r.turn_id+"/"+r.choice_id;
    assert(o && !ids.has(id),id);ids.add(id);
    const edition=line("انتخاب درمانگر",o.text)+line("پاسخ مراجع",o.reply)+line("بازخورد",o.feedback||turn.feedback)+line("پیشنهاد گفتاری",o.reviewAlternative)+line("درجهٔ ثبت‌شده",grade[o.quality]||"درجهٔ صریح ثبت نشده");
    const draft=line("انتخاب در فایل جمینای",r.therapist_text)+line("پاسخ پیشنهادی",r.playable_client_reply)+line("بازخورد پیشنهادی",r.shabani_feedback)+line("پیشنهاد گفتاری",r.appropriate_alternative)+line("درجهٔ پیشنهادی",grade[r.recommended_quality])+line("گذار پیشنهادی",r.next_turn_transition);
    cards.push('<details><summary>'+text(c.title)+' · جلسهٔ '+fa(raw.number)+' · گزینهٔ <bdi>'+text(r.choice_id)+'</bdi> <small><bdi>'+text(r.turn_id)+'</bdi></small></summary>'+line("گفتهٔ آغاز این نوبت در بازی",turn.client)+'<div class="pair"><section><h3>نسخهٔ قابل بازی ۲۵۵</h3>'+edition+'</section><section><h3>پیشنهاد درایو</h3>'+draft+'</section></div>'+sessionLink(c,raw.number)+'</details>');
  }
  let review="";
  if(rows===source.fix_2_ch09_16_supervision_grades)review="هر ۱۶ درجه پیشنهادی‌اند. در هر ۱۶ ردیف، عبارت «مداخلهٔ فعلی استاندارد است» به‌عنوان جایگزین آمده؛ آن را با جمله‌ای که شعبانی در نسخهٔ فعلی پیشنهاد می‌کند مقایسه کن.";
  if(rows===source.fix_3_pack04_ad05_t03b_and_closing_turns)review="۹ ردیف به پایان جلسه مربوط‌اند. ردیف دیگر، پاسخ مهتاب دربارهٔ خواهرش در میانهٔ جلسهٔ پنجم است؛ به همخوانی بازخورد شعبانی با گزینهٔ B توجه کن. پایان جلسهٔ سوم نیلوفر، گزینهٔ C، در بستهٔ تازه نیامده است.";
  if(rows===source.fix_4_ad05_7_speakable_alternatives)review="متن هر هفت انتخاب درمانگر در نسخهٔ فعلی نسبت به نسخه‌ای که جمینای مبنا گرفته تغییر کرده است. جملهٔ پیشنهادی را با گزینه‌ای که اکنون در بازی نمایش داده می‌شود بسنج.";
  sections.push('<section><h2>'+text(title)+' <small>('+fa(rows.length)+')</small></h2>'+(review?'<p>'+text(review)+'</p>':'')+cards.join('\n')+'</section>');
}
assert.equal(ids.size,34);
const n=source.fix_5_ad11_nima_referral_letter;
const nima=catalog.find(c=>c.id===n.case_id),mahan=catalog.find(c=>c.id==="CH-09");
const letter='<section><h2>نیما · پیش‌نویس نامهٔ ارجاع داخلی</h2>'+line("شناسهٔ پیشنهادی",n.referral_id)+line("تاریخ پیشنهادی",n.referral_date)+line("فرستندهٔ پیشنهادی",n.referring_clinician)+line("متن پیشنهادی",n.documented_intake_summary)+'<p>این مدرک برای داستان بازی پیشنهاد شده و در انتظار نظر کارگردان و بازبین بالینی است. نوشتهٔ زیر را با پذیرش فعلی نیما مقایسه کن.</p>'+sessionLink(nima,1)+'</section>';
const note='<section><h2>ماهان · گویندهٔ گزارش خانواده</h2>'+line("متن بستهٔ جدید",source.fix_6_ch09_r3_parent_report_preservation.chart_note_entry)+sessionLink(mahan,1)+'</section>';
const page='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>اصلاحات تازهٔ درایو | روان‌پلاس</title><style>body{font:16px/1.9 Tahoma,sans-serif;background:#f3f6f2;color:#1c3933;max-width:70rem;margin:auto;padding:1.2rem}header,main>section{background:white;border:1px solid #c9d8cf;border-radius:.8rem;margin:.8rem 0;padding:1.1rem}a{color:#146650}h1,h2,h3{line-height:1.45}small{font-size:.79em;color:#526963}details{border-top:1px solid #dde8df;padding:.5rem 0}summary{cursor:pointer;font-weight:bold}summary small{margin-inline-start:.8em}.pair{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}.pair section{background:#f3f6f3;padding:.8rem;border-radius:.4rem}p{margin:.4rem 0}a:focus,summary:focus{outline:3px solid #ac712d}@media(max-width:720px){.pair{grid-template-columns:1fr}}</style></head><body><header><h1>اصلاحات تازهٔ درایو</h1><p>برای هر مورد، متن فعلی بازی و پیشنهاد جمینای را کنار هم بخوان. لینک هر جلسه نسخهٔ ۲۵۵ را با سابقهٔ فرضی برای بازبینی باز می‌کند. پیشنهادهای جدید منتظر بررسی‌اند.</p><a href="review-255.html">باز کردن فهرست کامل بازی</a></header><main>'+letter+sections.join('\n')+note+'</main></body></html>\n';
const destination=new URL("campaign/review-031.html",web);
if(process.argv.includes("--check"))assert.equal(await readFile(destination,"utf8"),page);
else await writeFile(destination,page);
console.log("Matched 34 unique dialogue/choice IDs plus referral and family note.");
