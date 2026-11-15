import {freshP3,validateP3} from './phaseThreeRuntime';
import {makeP3Source} from './phaseThreeSource';
const prefix='ravanplus-p3-r224:';
export function loadP3(standalone:boolean,savedId:string|null){
 const source=makeP3Source(standalone),key=prefix+(savedId??source.id);
 const empty=freshP3(source,standalone||source.reviewSource===true);
 try{
  const raw=localStorage.getItem(key);
  if(savedId&&!raw)throw Error('فایل بازیابی‌شده در این مرورگر پیدا نشد. فایل فصل سوم را دوباره انتخاب کن.');
  const previous=raw?validateP3(JSON.parse(raw)):null;
  if(previous&&previous.source.id!==(savedId??source.id))throw Error('شناسه فایل ذخیره با مسیر انتخاب‌شده هم‌خوان نیست.');
  // An archived revision retains its recorded source as well as its dialogue.
  const save=previous??empty;
  return {key,save,error:'',restored:!!savedId};
 }catch(error){return {key,save:empty,error:(error as Error).message,restored:false};}
}
export async function restoreP3File(raw:string){
 const parsed=JSON.parse(raw);
 if(parsed?.revision==='p3-r223'){
  const historical=(await import('../phaseThreeR223/phaseThreeRuntime')).validateP3(parsed);
  const oldKey='ravanplus-p3-r223:'+historical.source.id,old=localStorage.getItem(oldKey);
  if(old)localStorage.setItem(`${oldKey}:before-import:${Date.now()}`,old);
  localStorage.setItem(oldKey,JSON.stringify(historical));
  return `/?chapter=3&revision=223&saved=${encodeURIComponent(historical.source.id)}`;
 }
 const save=validateP3(parsed),key=prefix+save.source.id,previous=localStorage.getItem(key);
 if(previous)localStorage.setItem(`${key}:before-import:${Date.now()}`,previous);
 localStorage.setItem(key,JSON.stringify(save));
 return `/?chapter=3&revision=224&saved=${encodeURIComponent(save.source.id)}`;
}
