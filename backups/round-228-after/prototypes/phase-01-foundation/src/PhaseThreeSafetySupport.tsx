import { useState } from 'react';
import { supportContentFor } from './phaseThreeSafetyContent';
import { blankSupportWork, p3SupportWorkValid, type P3SupportWork } from './phaseThreeSafety';
import { routineSupportFor } from './phaseThreeRoutineSupport';

type SupportProps={
  turnId:string;work?:P3SupportWork;onWork:(work:P3SupportWork)=>void;onComplete:()=>void;onPause:()=>void;
};
function LegacySupport({turnId,work:stored,onWork,onComplete,onPause}:SupportProps) {
  const content=supportContentFor(turnId);
  const consultStep='receiptPolicy' in content?content.receiptPolicy.consultationAfterStep+1:3;
  const coordinateStep='receiptPolicy' in content?content.receiptPolicy.coordinationBeforeStep:4;
  const work=stored??blankSupportWork();
  const [feedback,setFeedback]=useState('');
  const turn=content.turns[work.step];
  const choose=(id:string)=>{
    const option=turn.options.find(o=>o.id===id)!;
    onWork({...work,choices:[...work.choices,id],step:work.step+(option.acceptable?1:0)});
    setFeedback(option.response);
  };
  const supervisor=work.route==='alternate'?'مسئول بالینی جایگزین مرکز':'دکتر محسن شعبانی';
  return <section className="p3-current-support" aria-label="حمایت همین جلسه">
    <h2>ادامه گفت‌وگو با سامان · برنامه حمایت</h2>
    <p>بررسی و هماهنگی‌هایی که تا اینجا انجام داده‌ای محفوظ است. این گفت‌وگو به معنی اعلام وضعیت اورژانسی نیست؛ پس از روشن‌شدن راه کمک، به موضوع‌های دیگر همین جلسه برمی‌گردیم.</p>
    {feedback&&<div role="status" className="p3-support-response"><p>{feedback}</p><button onClick={()=>setFeedback('')}>پاسخ را خواندم</button></div>}
    {!feedback&&work.step===consultStep&&!work.received?<>
      <h3>دریافت پاسخ مسئول بالینی</h3>
      {!work.route?<><p>با رضایت محدود سامان، مشورت درباره نیاز حمایتی همین جلسه را هماهنگ کن.</p><button data-support-route="supervisor" onClick={()=>onWork({...work,route:'supervisor'})}>درخواست مشورت از دکتر شعبانی</button><button data-support-route="alternate" onClick={()=>onWork({...work,route:'alternate'})}>اگر دکتر شعبانی در دسترس نبود</button></>:<>
        {work.route==='alternate'&&<p>{content.unavailableSupervisor.message} {content.unavailableSupervisor.action}</p>}
        <p>پذیرش: «{supervisor} برای مرور همین موقعیت در دسترس است.»</p>
        <p>{supervisor}: «شرح وضعیت و نظر خود سامان را دریافت کردم. با همکاری او برنامه حمایت و پیگیری را همین حالا روشن می‌کنیم؛ مسئولیت هماهنگی ادامه کمک با مرکز است.»</p>
        <button data-support-receipt="clinical" onClick={()=>onWork({...work,received:true})}>پاسخ مسئول دریافت شد؛ ادامه هماهنگی</button>
      </>}
    </>:!feedback&&work.step===coordinateStep&&!work.coordinated?<>
      <h3>قرار مشخص و راه جایگزین</h3>
      <p>پذیرش: «با موافقت سامان، پیگیری روز کاری بعد ساعت ۱۰ هماهنگ شد؛ {supervisor} مسئول پیگیری بالینی است. این یک تماس پیگیری است و جلسه درمان تازه یا درآمد تازه ثبت نمی‌شود.»</p>
      <p>سامان: «این ساعت می‌توانم پاسخ بدهم. اگر همسرم در دسترس نبود، از فرد مورد اعتمادم کمک می‌خواهم و با مسئول بالینی جایگزین مرکز تماس می‌گیرم.»</p>
      <p>مسئول بالینی: «اگر قصد یا برنامه آسیب پدید آمد یا نتوانستید از خودتان مراقبت کنید، منتظر تماس عادی نمی‌مانید؛ کمک فوری پزشکی و مراجعه به نزدیک‌ترین بخش اورژانس مطرح است. برنامه تماس معمول برای آن وضعیت کافی نیست.»</p>
      <button data-support-receipt="followup" onClick={()=>onWork({...work,coordinated:true})}>هماهنگی و راه جایگزین را ثبت کردم</button>
    </>:!feedback&&turn?<>
      <small>بخش {work.step+1} از {content.turns.length}</small>
      <p>{turn.prompt.replace('دکتر شعبانی، پس از مرور همین اطلاعات','مسئول بالینی، پس از مرور همین اطلاعات')}</p>
      <div className="p3-options">{[...turn.options].sort((a,b)=>work.step%2?a.id.localeCompare(b.id):b.id.localeCompare(a.id)).map(o=><button key={o.id} data-support-choice={o.id} onClick={()=>choose(o.id)}>{o.text}</button>)}</div>
    </>:!feedback?<>
      <h3>برنامه حمایت و مسئول پیگیری روشن شد</h3><p>این بخش با کمک مسئول بالینی تکمیل شد. در صورت تغییر حال، ارزیابی دوباره لازم است؛ این برنامه تضمین ایمنی آینده نیست.</p>
      <button className="primary-button" disabled={!p3SupportWorkValid(work,true,turnId)} data-support-complete onClick={onComplete}>ثبت حمایت و بازگشت به گفت‌وگو</button>
    </>:null}
    <button onClick={onPause}>ذخیره توقف؛ بعداً از همین بخش ادامه می‌دهم</button>
  </section>;
}

function RoutineSupport({turnId,work:stored,onWork,onComplete,onPause}:SupportProps) {
 const work=stored??blankSupportWork(),content=routineSupportFor(turnId);
 const [response,setResponse]=useState('');
 const turn=content.turns[work.step];
 return <section className="p3-current-support" aria-label="ادامه ارزیابی و حمایت">
  <h2>ادامه گفت‌وگو با سامان</h2>
  <p>این بخش از همان جلسه است. حال امروز و راه کمک را روشن می‌کنیم و بعد به ادامه درمان برمی‌گردیم.</p>
  {response?<div className="p3-support-response" role="status"><b>سامان:</b><p>{response}</p><button onClick={()=>setResponse('')}>پاسخ را خواندم</button></div>:turn?<>
   <small>{work.step+1} از {content.turns.length}</small><p>{turn.prompt}</p>
   <div className="p3-options">{[...turn.options].sort((a,b)=>work.step%2?a.id.localeCompare(b.id):b.id.localeCompare(a.id)).map(o=><button key={o.id} data-support-choice={o.id} onClick={()=>{onWork({...work,choices:[...work.choices,o.id],step:work.step+(o.acceptable?1:0)});setResponse(o.response);}}>{o.text}</button>)}</div>
  </>:<><p>راه کمک با سامان مرور شد. ادامه جلسه درباره خلق، کارکرد و قدم درمانی امروز است؛ ارزیابی و برنامه حمایت همراه یادداشت پس از جلسه برای دکتر شعبانی ثبت می‌شود.</p>
   <button className="primary-button" data-support-complete disabled={!p3SupportWorkValid(work,true,turnId)} onClick={onComplete}>ادامه همین جلسه با سامان</button></>}
  <button onClick={onPause}>توقف و ادامه بعداً</button>
 </section>;
}

export function PhaseThreeSafetySupport(props:SupportProps) {
 return props.work && props.work.mode===undefined ? <LegacySupport {...props}/> : <RoutineSupport {...props}/>;
}
