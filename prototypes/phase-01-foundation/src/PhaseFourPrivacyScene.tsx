import {p4PrivacyFrames,p4PrivacyDerived,p4PrivacyScript} from './phaseFourPrivacy';
import {p4Answer} from './phaseFourDialogue';
import {p4ChoiceOrder} from './phaseFourFlow';
import type {P4Privacy,P4Save,P4Update,P4Answer} from './phaseFourTypes';

export function P4PrivacyScene({save,update,close}:{save:P4Save;update:P4Update;close:()=>void}){
 const p:P4Privacy=save.privacy??{started:true,answers:[],disclosed:false,implicitDisclosure:false,responseHandled:false,patientInformed:false,note:''};
 const pending=(p.page??0)<p.answers.length?p.answers.at(-1):undefined;
 const set=(fn:(p:P4Privacy)=>P4Privacy)=>update(s=>({...s,privacy:fn(s.privacy??p)}));
 const frames=p4PrivacyFrames(p),frame=frames.find(f=>!p.answers.some(a=>a.frameId===f.id));
 const add=(answer:P4Answer)=>{set(prev=>{const answers=[...prev.answers,answer];return {...prev,answers,...p4PrivacyDerived(answers)};});};
 const breached=p.disclosed||p.implicitDisclosure;
 return <main className="p4-privacy" dir="rtl"><section className="p4-privacy-panel"><header><small>پذیرش مرکز روان پلاس · روز ۳۱</small><h1>درخواست گفت‌وگو</h1><button onClick={close}>ذخیره و بازگشت به میز کار</button></header><div className="p4-privacy-scroll"><p className="p4-muted">{p4PrivacyScript.opening.receptionist}</p>
 {pending?<><p className="p4-therapist"><b>شما:</b> {pending.therapistText}</p><p>{pending.patientText}</p><button className="primary-button" onClick={()=>set(prev=>({...prev,page:prev.answers.length}))}>خواندم؛ ادامه</button></>:frame?<><p className="p4-cue">{frame.cue}</p>{frame.therapistText&&<p className="p4-therapist"><b>شما:</b> {frame.therapistText}</p>}{frame.kind==='decision'?<div className="p4-options">{p4ChoiceOrder(frame.choices,save.runId+frame.id).map(c=><button key={c.id} onClick={()=>add(p4Answer(frame,c))}>{c.text}</button>)}</div>:<button className="primary-button" onClick={()=>add(p4Answer(frame))}>این اقدام را انجام می‌دهم</button>}</>:<><h2>ثبت آنچه اتفاق افتاد</h2><p>{breached?'گفت‌وگو پایان یافت و مسئول مرکز از جمله دقیق گفته‌شده آگاه شد. هنوز به مهین اطلاع نداده‌ایم؛ در اولین ارتباط امن، دامنه رخداد را صادقانه مطرح می‌کنیم و ترجیح او را می‌شنویم.':'درخواست پایان یافت. متن واقعی گفت‌وگو و نکته لازم برای پیگیری را ثبت کن؛ گفته درخواست‌کننده، اطلاعات تأییدشده مهین نیست.'}</p><details><summary>مرور پاسخ‌های من برای ثبت دقیق</summary>{p.answers.filter(a=>a.choiceId).map(a=><p key={a.frameId}>{a.therapistText}</p>)}</details><label>یادداشت من برای پرونده مهین<textarea aria-label="یادداشت رخداد پذیرش" rows={7} value={p.note} onChange={e=>set(prev=>({...prev,note:e.target.value}))}/></label><button className="primary-button" disabled={p.note.trim().length<15||(breached&&!p.responseHandled)} onClick={()=>{set(prev=>({...prev,completedAt:new Date().toISOString()}));close();}}>ثبت رخداد و بازگشت به برنامه</button><p className="p4-muted">بازخورد انتخاب‌ها در سوپرویژن این هفته دیده می‌شود. این گفت‌وگو جلسه درمان یا درآمد تازه ایجاد نمی‌کند.</p></>}
 </div></section></main>;
}
