import {freshP3,validateP3} from './phaseThreeRuntime';
import {makeP3Source,reconcileP3Source} from './phaseThreeSource';
const prefix='ravanplus-p3-r223:';
export function loadP3(standalone:boolean,savedId:string|null){
 const source=makeP3Source(standalone),key=prefix+(savedId??source.id);
 const empty=freshP3(source,standalone||source.reviewSource===true);
 try{
  const raw=localStorage.getItem(key);
  if(savedId&&!raw)throw Error('فایل بازیابی‌شده در این مرورگر پیدا نشد. فایل فصل سوم را دوباره انتخاب کن.');
  const previous=raw?validateP3(JSON.parse(raw)):null;
  if(previous&&previous.source.id!==(savedId??source.id))throw Error('شناسه فایل ذخیره با مسیر انتخاب‌شده هم‌خوان نیست.');
  const save=previous?reconcileP3Source(previous,source):empty;
  // A fresh source may amend prior history, never already-spoken P3 decisions.
  if(previous&&JSON.stringify(previous.source)!==JSON.stringify(save.source))localStorage.setItem(`${key}:before-source-refresh:${Date.now()}`,raw!);
  return {key,save,error:'',restored:!!savedId};
 }catch(error){return {key,save:empty,error:(error as Error).message,restored:false};}
}
export function restoreP3File(raw:string){
 const save=validateP3(JSON.parse(raw)),key=prefix+save.source.id,previous=localStorage.getItem(key);
 if(previous)localStorage.setItem(`${key}:before-import:${Date.now()}`,previous);
 localStorage.setItem(key,JSON.stringify(save));
 return `/?chapter=3&revision=223&saved=${encodeURIComponent(save.source.id)}`;
}
