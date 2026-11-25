import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile, readdir, writeFile} from "node:fs/promises";

const dir=new URL("../../docs/content-revision/round-250/",import.meta.url);
const prior=new URL("../round-249/",dir);
const readJson=async (dir,name)=>JSON.parse((await readFile(new URL(name,dir),"utf8")).replace(/^\uFEFF/,""));
const verifyOnly=process.argv.includes("--check");
async function save(name,obj){
  const string=JSON.stringify(obj,null,2)+"\n",url=new URL(name,dir);
  if(verifyOnly)assert.equal(await readFile(url,"utf8"),string,name);
  else await writeFile(url,string,"utf8");
}
const incoming=new URL("incoming/",dir);
const manifest=await readJson(dir,"DRIVE-RECEIPTS.json");
const files=(await readdir(incoming)).sort();
assert.equal(files.length,7);
const packs=[];
for(const [i,name] of files.entries()){
  const meta=manifest[i],bytes=await readFile(new URL(name,incoming));
  assert.ok(name.startsWith("028-PACK-0"+(i+1)+"-"));
  assert.equal(name,meta.name);
  assert.equal(bytes.length,meta.bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),meta.sha256);
  const data=await readJson(incoming,name);
  assert.equal(data.clinical_release_allowed,false);
  packs.push(data);
}
const [,soroush,small,medium,large]=packs;
function reference(rows,key){
  const map=new Map();
  for(const scene of rows)for(const [id,therapist] of scene[key]){
    const locator=scene.turn+"/"+id;
    assert.ok(!map.has(locator),locator);
    map.set(locator,{turn:scene.turn,choice:id,source:scene.source,opening:scene.opening,therapist,case:scene.case});
  }
  return map;
}
const replyBase=reference((await readJson(prior,"MISSING-REPLIES.json")).scenes,"missing");
const reasonBase=reference((await readJson(prior,"SUPERVISION-GAPS.json")).scenes,"choices");
const rowsByPack=[
  soroush.part_2_soroush_ad21_turns.flatMap(({turn_id,case_id,source_ref,opening,choices})=>choices.map(c=>({...c,turn_id,case_id,source_ref,opening}))),
  small.part_2_missing_replies_83,medium.missing_replies_filled,large.missing_replies_filled
];
function reconcile(reference,rows){
  const unique=new Set();
  for(const r of rows){
    const id=r.turn_id+"/"+r.choice_id, item=reference.get(id);
    assert.ok(item && !unique.has(id),"missing, unrelated or repeated "+id);
    unique.add(id);
    assert.equal(r.case_id,item.case,id);
    assert.equal(r.source_ref,item.source,id);
    assert.equal(r.therapist_text,item.therapist,id);
    assert.equal(r.opening,item.opening,id);
  }
  assert.deepEqual([...unique].sort(),[...reference.keys()].sort());
  return unique;
}
const provided=reconcile(replyBase,rowsByPack.flat());
const reasons=reconcile(reasonBase,small.part_1_supervision_gaps_148);
const status={
  request:"028",reviewRound:250,gameEdition:248,packageCount:files.length,
  missingReplyIds:{requested:replyBase.size,matched:provided.size,contributionsFromPacks2to5:rowsByPack.map(r=>r.length)},
  missingSupervisionIds:{requested:reasonBase.size,matched:reasons.size},
  overlap:[...reasons].filter(id=>provided.has(id)).length,
  verifiedFields:["case","turn","choice","source range","opening","original therapist text"],
  eligibility:"receipt and editorial review only; no rows were activated by this delivery",
  clinicalReleaseAllowed:false
};
await save("COVERAGE.json",status);
const pilot=[
  ["AD-21-S02-T02/A","سروش","جملهٔ فعلی از نوبت بعد آمده است. شماره سطر آرشیو F064، خود نوبت و امکان یا نبود انتساب به A را بررسی کن. اگر گزینهٔ گوینده معلوم نیست، متن تازه را به‌عنوان پیشنهاد بنویس."],
  ["AD-21-S02-T11/A","سروش","سلام و خداحافظی را در توالی T11 و T12 بررسی کن. سخن پایانی بعد از نوبت آخر قرار بگیرد و برای نوبت قبل، واکنش متناسب با همان سؤال نوشته شود."],
  ["CP-31-S02-T01/B","مهشید","مهشید تنها در اتاق است و ماجرای خانه را نقل می‌کند. بعد از سؤال سرزنش‌آمیز درمانگر، فقط گفته یا رفتار قابل مشاهدهٔ خود مهشید را بنویس. برای سعید هیچ کنشِ داخل اتاق نساز."],
  ["CP-19-S09-T09/C","شروین و مهسا","درمانگر دربارهٔ تغییر مقدار دارو حرف زده است. واکنش زوج و توضیح شعبانی باید به همان پیشنهاد مربوط باشد. مصرف واقعی، تغییر دارو یا تماس انجام‌شده را فرض نکن."],
  ["CH-16-S02-T01/B","ترنم","نتیجهٔ آزمایش را مادر نقل می‌کند و ترنم تجربهٔ خودش را. پاسخِ طبیعی نوجوان به لحن سرزنش‌آمیز درمانگر، سؤال جایگزین و حدود آنچه می‌توان ثبت کرد را جدا بیاور."],
  ["AD-20-S02-T06/B","بهرام","به اطمینان‌دادن بی‌پشتوانهٔ درمانگر پاسخ بده. بازخورد از همان گفته و شرایط شغلی بیاید. پیشینهٔ جدید یا نتیجهٔ ایمنی از طرف مراجع ننویس."],
  ["CH-09-S01-T01/B","ماهان و والدین","روشن کن کدام والد چه می‌گوید یا چه رفتار قابل‌مشاهده‌ای نشان می‌دهد. یادداشت بازی باید همان مشاهده را ثبت کند. اصطلاح نویسندگی، نام راهنما یا تحسین کلیِ انتخاب به‌تنهایی بازخورد شعبانی نیست."],
  ["AD-05-S05-T03/B","مهتاب","جهت مفید پیشنهاد قبلی را حفظ کن. دغدغهٔ خودش دربارهٔ خواهرش را به محدودکردن دستور جلسه به کار وصل کن. میان آنچه گفته و برداشت درمانگر فرق بگذار."]
];
const tasks=pilot.map(([id,title,editorRequest])=>{
  const ref=replyBase.get(id) || reasonBase.get(id);
  assert.ok(ref,id);
  return {id,title,source:ref.source,opening:ref.opening,therapistChoice:ref.therapist,editorRequest};
});
await save("029-GEMINI-TARGETED-REVISION.json",{
  request:"029",related:"028, packs 01–07",gameEdition:248,clinicalReleaseAllowed:false,
  instructions:[
    "ابتدا برای همین هشت انتخاب پیشنهاد قابل خواندن در اتاق آماده کن. نسخهٔ قبلی پیشنهادها و منابعِ تحویل ۰۲۸ مبناست. این هشت ردیف نمونهٔ اصلاح‌اند و به معنی بستن بقیهٔ پرونده‌ها نیستند.",
    "برای هر ردیف، نسخه، منبع، شرط ورود، فرد حاضر و گوینده، پاسخ مراجع یا رفتار مشاهده‌شده، یک یادداشت مستند در صورت نیاز، دلیل شعبانی و یک جملهٔ جایگزین واقعی را بده. ادامهٔ نوبت بعد را بنویس تا تکرار یا پرش دیده شود.",
    "گفتهٔ صریحِ منتسب به همان انتخاب، گزارش شخص دیگر، سکوت، و دیالوگ تازهٔ پیشنهادی را تفکیک کن. تنها اینکه جمله کنار گزینهٔ A آمده، این انتساب را اثبات نمی‌کند.",
    "انتخاب‌های مرتبط می‌توانند بعضی عبارت‌ها را مشترک داشته باشند؛ نقل لفظ‌به‌لفظ دکمه در پاسخ یا درج آموزش نویسنده در پرونده، به‌تنهایی مسیر تازه ایجاد نمی‌کند.",
    "آستانهٔ ایمنی، درجهٔ آموزشی، مدت/روش درمان و قطعی‌کردن هویت‌های متعارض در این بازنویسی تغییر نکنند. تصمیم لازم را با دلیل به متخصص یا محسن برگردان."
  ],tasks,
  optionalFlowExample:{id:"CP-01-S02-T01",condition:"هیچ تمرین قبلی ثبت نشده و بازیکن همان گزارش را در کارت پیش از ورود خوانده است.",deliver:"یک شروع واقعی از فرد حاضر، بدون تکرار کارت و بدون فرضِ توافق. بگو این جمله کجا نمایش داده شود."}
});
console.log(JSON.stringify(status));
