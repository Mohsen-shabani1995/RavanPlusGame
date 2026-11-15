import {useState} from 'react';
import './clinicalNoteSuggestion.css';

/** A visible proposal never silently replaces manual writing. */
export function ClinicalNoteSuggestion({label,current,suggestion,enabled=true,disabledReason='',onApply}:{label:string;current:string;suggestion:string;enabled?:boolean;disabledReason?:string;onApply:(value:string)=>void}){
 const [open,setOpen]=useState(false),[message,setMessage]=useState('');
 const apply=(append:boolean)=>{onApply(append&&current.trim()?`${current}\n\n${suggestion}`:suggestion);setOpen(false);setMessage(append?'پیشنهاد به نوشته خودت اضافه شد.':'پیشنهاد اعمال شد؛ پیش از ثبت آن را مرور کن.');};
 return <div className="clinical-note-suggestion"><button type="button" className="secondary-button" disabled={!enabled} onClick={()=>{setOpen(v=>!v);setMessage('');}}>پیشنهاد برای {label}</button>{!enabled&&<small>{disabledReason||'ابتدا یک جمله از خودت بنویس؛ سپس پیشنهاد را ببین.'}</small>}{open&&<section role="region" aria-label={`پیشنهاد ${label}`}><p style={{whiteSpace:'pre-wrap'}}>{suggestion}</p><small>این متن کمک نگارش از داده‌های ثبت‌شده است؛ تأیید بالینی یا تحلیل نوشته تو نیست.</small>{current.trim()?<><p>نوشته فعلی حفظ می‌شود؛ می‌توانی پیشنهاد را اضافه کنی یا با انتخاب صریح جایگزین کنی.</p><button type="button" onClick={()=>apply(true)}>افزودن به نوشته من</button><button type="button" onClick={()=>apply(false)}>جایگزینی با این پیشنهاد</button></>:<button type="button" onClick={()=>apply(false)}>قرار دادن در این بخش</button>}<button type="button" onClick={()=>setOpen(false)}>بستن بدون تغییر</button></section>}{message&&<p role="status">{message}</p>}</div>;
}
