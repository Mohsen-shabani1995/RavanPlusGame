import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,waitFor}=b,key='ravanplus-p3-r226:review-fictional-r223';
const seed=JSON.parse(await fs.readFile(new URL('fresh-r230-completed-fictional.json',out),'utf8'));
try{
 await ev(`(async()=>{const rt=await import('/src/phaseThreeRuntime.ts'),s=${JSON.stringify(seed)};rt.validateP3(s);localStorage.setItem('${key}',JSON.stringify(s));})()`);
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-ending'))");
 const image=await ev(`(async()=>{const css=getComputedStyle(document.querySelector('.p3-month-finale')).backgroundImage;const img=new Image();img.src='./visuals/orientation-player-room-v1.png';await img.decode();const response=await fetch(img.src);return {background:css,src:img.src,width:img.naturalWidth,height:img.naturalHeight,status:response.status};})()`);
 assert(image.background.includes('orientation-player-room-v1.png'));assert(!image.background.includes('negar'));assert(image.width>0&&image.height>0);assert.equal(image.status,200);
 const shots=[];
 for(const [width,height,name]of [[1600,1000,'wide'],[1366,768,'laptop']]){
  await b.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await ev("document.querySelector('.p3-month-finale').scrollIntoView({block:'start'})");await delay(200);assert(await ev('document.documentElement.scrollWidth<=innerWidth'));await b.shot(`fresh-r230-ending-${name}-v2`);shots.push(`fresh-r230-ending-${name}-v2.png`);
  await ev("document.querySelector('.p3-next-chapter').scrollIntoView({block:'start'})");await delay(200);const text=await ev("document.querySelector('.p3-next-chapter').innerText");assert(!/مهین|همسر/.test(text));await b.shot(`fresh-r230-ending-teaser-${name}-v2`);shots.push(`fresh-r230-ending-teaser-${name}-v2.png`);
 }
 assert.equal(b.errors.length,0);const result={passed:true,isolated:true,image,shots,errors:b.errors};await fs.writeFile(new URL('ending-final-visual-results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{await b.close();}
