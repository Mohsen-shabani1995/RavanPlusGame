import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

// A reproducible, limited probe. It is not an enumeration of every history.
const web=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const output=new URL("../../docs/content-revision/round-245/",import.meta.url);
const json=async path=>JSON.parse(await readFile(new URL(path,web),"utf8"));
const hasText=text=>typeof text==="string" && !!text.trim() && !/^[-–—\s]+$/.test(text);
const measure=()=>({cases:0,sessions:0,emptySessions:0,choices:0,missingReplies:0,weakChoicesWithoutRationale:0,sourceLinkedFeedback:0});
const tracks={},previous={},remaining=[],caseTurns=new Map();
const index=await json("campaign-data/index.json");
for(const row of index.cases){
  const data=await prepareCampaignCase(await json("campaign-data/"+row.path),name=>json("campaign/"+name));
  const stats=tracks[row.trackId]??=measure();
  const old=previous[row.trackId]??=measure();
  stats.cases++;
  old.cases++;
  const gaps=[],requests=[];
  let withoutReason=0;
  for(const source of data.sessions){
    const priorVisit={...makeVisit(null,4),reviewVersion:244};
    const prior=row.id.startsWith("CP-") && source.previousScript ? source.previousScript : source;
    const priorSession=sessionForVisit(prior,priorVisit);
    old.sessions++;
    if(!priorSession.turns.length)old.emptySessions++;
    for(const raw of priorSession.turns){
      const turn=playableTurn(raw,priorVisit);
      for(const opt of turn.options){
        old.choices++;
        if(!hasText(opt.reply))old.missingReplies++;
        if(["partial","pitfall","harmful"].includes(opt.quality) && !hasText(opt.feedback) && !hasText(turn.feedback))old.weakChoicesWithoutRationale++;
      }
    }
    const visit={...makeVisit(null,4),reviewVersion:245}, session=sessionForVisit(source,visit);
    stats.sessions++;
    if(!session.turns.length)stats.emptySessions++;
    for(const rawTurn of session.turns){
      const turn=playableTurn(rawTurn,visit);
      const missing=[];
      for(const option of turn.options){
        stats.choices++;
        if(option.feedbackFromReviewLine)stats.sourceLinkedFeedback++;
        if(!hasText(option.reply)){
          stats.missingReplies++;
          missing.push({id:option.id,therapist:option.text,role:option.quality || null});
        }
        if(["partial","pitfall","harmful"].includes(option.quality) && !hasText(option.feedback) && !hasText(turn.feedback)){
          stats.weakChoicesWithoutRationale++;withoutReason++;
        }
      }
      if(missing.length){
        gaps.push([turn.id,missing.map(o=>o.id)]);
        requests.push({case:data.title,turn:turn.id,source:rawTurn.source,client:turn.client,options:missing});
      }
    }
  }
  remaining.push({id:row.id,case:data.title,track:row.trackId,missingReplies:gaps.reduce((n,g)=>n+g[1].length,0),weakChoicesWithoutRationale:withoutReason,turns:gaps});
  caseTurns.set(row.id,requests);
}
const method="نسخهٔ جدید هر پرونده با یک وضعیت مرجع ثابت، بدون توافق تمرین قبلی و بدون انتخاب‌های قبلی در همان جلسه خوانده شد. پاسخ خالی یا فقط خط تیره شمرده شد. برای گزینهٔ ضعیف، نبودِ هر دو توضیح اختصاصی گزینه و توضیح کلی صحنه جداگانه شمرده شد. کیفیت علمی، همهٔ پیشینه‌های ممکن و مناسب‌بودن متن‌های موجود نیاز به مرور جدا دارد.";
const queue={round:245,method,previous,tracks,cases:remaining};
const batch=[];
// Use a consecutive slice from one dossier per track, keeping the context of
// neighbouring turns and limiting the size of the external writing request.
for(const track of ["adult","couples","child"]){
  const largest=remaining.filter(c=>c.track===track).sort((a,b)=>b.missingReplies-a.missingReplies)[0];
  const rows=caseTurns.get(largest.id);
  const firstSession=rows[0]?.turn.split("-T")[0];
  batch.push(...rows.filter(row=>row.turn.startsWith(firstSession+"-")).slice(0,4));
}
const handoff={
  request:"025",clinicalReleaseAllowed:false,scope:"فقط گزینه‌های این پیوست در سه پرونده؛ ارزیابی مستقل متخصص باز است.",
  instructions:[
    "برای هر شناسه ابتدا پیشنهاد همان گزینه در تحویل ۰۱۶ را با گفتهٔ پیش از انتخاب، نقش گوینده و متن دقیق درمانگر تطبیق بدهید. اگر قابل استفاده است، همان را با شاهد برگردانید.",
    "اگر در سند منبع فقط تغییری در عدد آمده است، واکنش پیشنهادی را تألیف تازه علامت بزنید. هر واکنش به همان پاسخی مربوط باشد که بازیکن انتخاب کرده است. سخن از فرد غایب فقط از قول شخص حاضر مجاز است.",
    "برای سکوت، رفتار قابل مشاهده را بنویسید. دادهٔ نامعلوم، موافقت، ارجاع تکمیل‌شده، موفقیت درمان یا تمرین انجام‌شده فرض نشود.",
    "برای سوپرویژن، واکنش را از ارزیابی انتخاب جدا کنید. توضیح دهید چه فرصتی در این لحظه به دست آمد یا از دست رفت و یک جملهٔ جایگزین بنویسید. سابقه، روش، تعداد و مدت جلسات، نقش آموزشی گزینه و مسیر ایمنی حفظ شود.",
    "پاسخ را با شمارهٔ پرونده/نوبت/گزینه، منبع دقیق، شرط ورود، نام گوینده، واکنش مراجع، بازخورد شعبانی، نمونهٔ جایگزین و وضعیت source_supported یا proposed_for_review در سند هماهنگی معرفی کنید."
  ],
  findingsFrom016:[
    {choice:"CP-14-S07-T01/B",finding:"درمانگر از مونا دربارهٔ خاطرهٔ بستری‌شدن پرسیده ولی پیش‌نویس به حسین وقفه‌ای دربارهٔ فشار کاری و تنش عضلانی می‌دهد. این جابه‌جایی در صحنه پشتوانه ندارد."},
    {choice:"AD-20-S01-T01/B",finding:"بهرام عبارت همدلانهٔ ابتدای جمله را به شکل دستور نقل می‌کند. واکنش او باید به توصیهٔ ناگهانی دربارهٔ دارو مربوط باشد و تصمیم دارویی تازه‌ای به او نسبت ندهد."},
    {choice:"CH-16-S01-T01/B",finding:"در پیش‌نویس، ترنم کلمات مادر دربارهٔ به‌هم‌ریختن زندگی را در پاسخ خود تکرار می‌کند. نگرانی خود ترنم و گفتهٔ مادر در F159 جدا هستند."}
  ],
  method,tracks,requestedChoices:batch.reduce((n,row)=>n+row.options.length,0),scenes:batch
};
await mkdir(output,{recursive:true});
for(const [name,obj] of [["REMAINING-CHOICES.json",queue],["025-GEMINI-CHOICE-REVIEW.json",handoff]]){
  const text=JSON.stringify(obj,null,2)+"\n",path=new URL(name,output);
  if(process.argv.includes("--check"))assert.equal(await readFile(path,"utf8"),text,name);
  else await writeFile(path,text);
}
console.log(JSON.stringify({previous,tracks,batch:handoff.requestedChoices}));
