import {freshP3,validateP3} from './phaseThreeRuntime';
import {makeP3Source,reconcileP3Source} from './phaseThreeSource';
const prefix='ravanplus-p3-r226:';
// Fork only the fictional review. Keep the entire old run recoverable at its key.
export function restartP3Review(save:Parameters<typeof validateP3>[0]) {
 const previous=validateP3(save);
 if(!previous.fixture)throw Error('شروع دوباره فقط برای بررسی با داده فرضی است.');
 const source=structuredClone(previous.source);
 source.id=`inherited-review:restart-${Date.now()}-${crypto.randomUUID()}`;
 const next=freshP3(source,true),key=prefix+source.id;
 localStorage.setItem(key,JSON.stringify(next));
 return `/?chapter=3&saved=${encodeURIComponent(source.id)}`;
}
export function loadP3(standalone:boolean,savedId:string|null){
 const source=makeP3Source(standalone),key=prefix+(savedId??source.id);
 const empty=freshP3(source,standalone||source.reviewSource===true);
 try{
  const raw=localStorage.getItem(key);
  if(!raw&&!standalone&&!savedId){
   for(const revision of ['224','223']){
    const historicalKey=`ravanplus-p3-r${revision}:${source.id}`;
    if(localStorage.getItem(historicalKey))return {key,save:empty,error:'',restored:false,legacyUrl:`/?chapter=3&revision=${revision}&saved=${encodeURIComponent(source.id)}`};
   }
  }
  if(savedId&&!raw)throw Error('فایل بازیابی‌شده در این مرورگر پیدا نشد. فایل فصل سوم را دوباره انتخاب کن.');
  const previous=raw?validateP3(JSON.parse(raw)):null;
  if(previous&&previous.source.id!==(savedId??source.id))throw Error('شناسه فایل ذخیره با مسیر انتخاب‌شده هم‌خوان نیست.');
  const save=previous?reconcileP3Source(previous,source):empty;
  // A fresh source may amend prior history, never already-spoken P3 decisions.
  if(previous&&JSON.stringify(previous.source)!==JSON.stringify(save.source))localStorage.setItem(`${key}:before-source-refresh:${Date.now()}`,raw!);
  return {key,save,error:'',restored:!!savedId};
 }catch(error){return {key,save:empty,error:(error as Error).message,restored:false};}
}
export async function restoreP3File(raw:string){
 const parsed=JSON.parse(raw);
 if(parsed?.revision==='p3-r224'){
  const historical=(await import('./phaseThreeR224/phaseThreeRuntime')).validateP3(parsed);
  const oldKey='ravanplus-p3-r224:'+historical.source.id,old=localStorage.getItem(oldKey);
  if(old)localStorage.setItem(`${oldKey}:before-import:${Date.now()}`,old);
  localStorage.setItem(oldKey,JSON.stringify(historical));
  return `/?chapter=3&revision=224&saved=${encodeURIComponent(historical.source.id)}`;
 }
 if(parsed?.revision==='p3-r223'){
  const historical=(await import('./phaseThreeR223/phaseThreeRuntime')).validateP3(parsed);
  const oldKey='ravanplus-p3-r223:'+historical.source.id,old=localStorage.getItem(oldKey);
  if(old)localStorage.setItem(`${oldKey}:before-import:${Date.now()}`,old);
  localStorage.setItem(oldKey,JSON.stringify(historical));
  return `/?chapter=3&revision=223&saved=${encodeURIComponent(historical.source.id)}`;
 }
 const save=validateP3(parsed),key=prefix+save.source.id,previous=localStorage.getItem(key);
 if(previous)localStorage.setItem(`${key}:before-import:${Date.now()}`,previous);
 localStorage.setItem(key,JSON.stringify(save));
 return `/?chapter=3&saved=${encodeURIComponent(save.source.id)}`;
}
