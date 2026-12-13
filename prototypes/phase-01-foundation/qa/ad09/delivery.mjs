// Invoked by match.mjs --delivery after matching the original packet. Never
// report a source-only comparison as a played choice.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";

const subjects={
  S01:{
    T01:"شنیدن دلیل مراجعه پیش از نام‌گذاری مشکل",
    T02:"معرفی نقش کارآموز، دو دیدار ارزیابی و نظارت",
    T03:"دامنهٔ مرور پرونده و خواستهٔ کامران دربارهٔ شریک کاری",
    T04:"موافقت برای ارزیابی فقط پس از شنیدن پاسخ روشن",
    T05:"علت مراجعه از زبان کامران",
    T06:"مرور تأخیر سفارش و جدا کردن برداشت از رفتار",
    T07:"اثر رفتار بر ارتباط کاری",
    T08:"تفکیک گفتهٔ مربوط به آن اتفاق از قصد فعلی",
    T09:"ثبت هر پاسخ در محدودهٔ همان سؤال",
    T10:"رابطهٔ گزارش‌شده با خواب بدون علت‌تراشی",
    T11:"نشانهٔ شخصی بالا رفتن تنش",
    T12:"پیشنهاد و موافقت جدا ثبت می‌شوند. فقط A توافق برای آینده دارد",
    T13:"مرور با سوپروایزر به معنی رضایت به انتقال نیست",
    T14:"بازبینی برداشت مشترک و هدف خود کامران",
    T15:"بازگشت برای ادامهٔ ارزیابی بدون ادعای تحویل یا بهبود"
  },
  S02:{
    T01:"آغاز از تجربهٔ این هفته بر اساس سابقهٔ توافق",
    T02:"نگرانی از کنار گذاشته شدن و اختیار نظر دادن دربارهٔ ادامه",
    T03:"تفکیک آگاهی از تنش، مکث گزارش‌شده، نوشته و نتیجه",
    T04:"تفکیک گزارش آرام بودن هفته از پاسخ روشن به پرسش امروز",
    T05:"باز ماندن سؤال‌های بی‌پاسخ در کنار شنیدن ترجیح مراجع",
    T06:"فقط A رضایت محدود برای خلاصهٔ مرورشده می‌دهد",
    T07:"ارسال، دریافت پاسخ و اطلاع به کامران جدا ثبت می‌شوند",
    T09:"پیشنهاد عملی با توجه به وضعیت واقعی وقت بعدی",
    T10:"حفظ مثال و تفکیک دو بازخورد دربارهٔ شاهد تغییر رفتار",
    T11:"خبر دادن به خود کامران بدون فرض تماس، اجازه یا وقت",
    T12:"حفظ سه انتخاب قبلی. نتیجه از شواهد مستقل خوانده می‌شود"
  }
};
const open=id=>{
  if(/S01-T0[89]|S02-T0[45]/.test(id))return "نظر متخصص دربارهٔ ایمنی و شرایط مکث";
  if(/S01-T0[234]|S01-T13|S02-T0[67]|S02-T11/.test(id))return "تأیید متخصص برای رضایت، محرمانگی و دسترسی";
  return "مورد فنی باز در این اجرا دیده نشد";
};
const plain=s=>s.replace(/^[^\n]+\n\n/u,"").replaceAll("|","\\|").replace(/\s+/gu," ").trim();
const quote=text=>"«"+plain(text)+"»";
const label=id=>"`"+id+"`";

export function writeDelivery(previous) {
  const c=JSON.parse(readFileSync(new URL("candidate.json",import.meta.url),"utf8"));
  assert.equal(c.scenarios.length,20);
  const unique=new Set(c.options.map(o=>o.id));
  assert.deepEqual([...unique].sort(),[...previous.keys()].sort());
  const output=["# کامران · گزارش به تفکیک ۹۹ شناسه","","[بازگشت به گزارش تحویل](DELIVERY-FA.md) · [تطبیق منبع](match.json) · [متن و ترتیب‌های مشاهده‌شده در بازی](candidate.json)","",
    "هر ردیف مشاهدهٔ یک انتخاب در دو ترتیب متفاوت است. پس از ثبت جلسه و بازگشایی، پروندهٔ همان مسیر و بازخورد مربوط به آن انتخاب خوانده شد. نام مسیر به بخش "+label("scenarios")+" در فایل شواهد اشاره دارد. اگر انتخاب در چند مسیر اجرا شده، یک نمونه آمده و تفاوت‌های انتقال و تمرین در گزارش تحویل جدا شده‌اند.",
    "مقایسهٔ متن با مبنای ۲۶۸ در شروع بدون سابقه انجام شده است. «واکنش» پاسخ اول در اتاق است. ادامهٔ اصلاحی فقط با انتخاب مجدد بازیکن شنیده می‌شود. نقل قول گزینه‌های ضعیف بخشی از سناریوی آموزشی است. ستون بازخورد، گفتهٔ دکتر شعبانی در خود بازی را نشان می‌دهد.",""];
  let last="";
  for(const [i,o] of c.options.entries()){
    assert.notDeepEqual(o.order,o.secondOrder);
    assert.equal(o.id,o.turn+"/"+o.choice);
    const session=o.turn.slice(6,9),turn=o.turn.slice(-3);
    const s=c.scenarios.find(r=>r.name===o.scenario);
    assert.ok(s.chart && s.picks[o.turn]===o.choice && o.supervision && o.reply);
    if(last!==o.turn){
      const subject=subjects[session][turn];
      assert.ok(subject);
      output.push("## "+label(o.turn)+" · "+subject,"","گفته یا موقعیت در مسیر نمونه · "+quote(o.prompt),"",
        "| شناسه | تغییر نسبت به ۲۶۸ و انتخاب بازیکن | مشاهده در بازی در هر دو ترتیب | بازخورد پس از بازگشایی | باز برای بررسی |",
        "|---|---|---|---|---|");
      last=o.turn;
    }
    const old=previous.get(o.id);
    const diff=[["visited_cue",o.prompt,"آغاز"],["choice",o.text,"گزینه"],["response",o.reply,"واکنش"],["supervision",o.supervision,"بازخورد"]]
      .filter(([key,value])=>plain(old[key])!==plain(value)).map(([, ,word])=>word);
    const change=session==="S02"&&turn==="T12"?"متن حفظ شد، ثبت وضعیت مستقل است":
      session==="S02"&&turn==="T10"?"بازخورد اختصاصی":diff.join("، ")||"متن حفظ شد";
    const steps=(o.steps||[]).map(step=>"پس از "+quote(step.action)+" ← "+quote(step.response));
    const live=[label(o.scenario),quote(o.reply),...steps].join("<br>");
    output.push("| "+label(o.id)+" | "+change+"<br>"+quote(o.text)+" | "+live+" | "+quote(o.supervision)+" | "+open(o.id)+" |");
    if(c.options[i+1]?.turn!==o.turn)output.push("");
  }
  writeFileSync(new URL("OPTIONS-FA.md",import.meta.url),output.join("\n"));
}
