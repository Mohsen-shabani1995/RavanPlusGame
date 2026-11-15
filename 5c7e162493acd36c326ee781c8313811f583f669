import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
try{
 await b.call('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-opening'))");await b.shot('layout-opening');
 for(let i=0;i<3;i++)await click('ادامه');await click('ورود به میز کار');await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-panel-scroll'))");await b.shot('layout-chart');
 const rect=await ev("(()=>{const e=document.querySelector('.p3-panel-scroll');const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,scroll:e.scrollHeight,client:e.clientHeight};})()");
 await b.call('Input.dispatchMouseEvent',{type:'mouseWheel',x:rect.x,y:rect.y,deltaX:0,deltaY:650});await delay(250);assert(await ev('document.querySelector(".p3-panel-scroll").scrollTop>0'));
 assert(await ev("document.querySelector('.p3-panel-footer').getBoundingClientRect().bottom<=innerHeight"));
 await click('نوشتن برنامه امروز');await input('textarea[aria-label="هدف جلسه"]','مرور تجربه قبلی و توافق درباره قدم بعد درمان');await ev("document.querySelector('input[type=checkbox]').click()");await click('ورود به اتاق درمان');await b.shot('layout-rozhan');
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await b.shot('layout-mobile-session');assert(await ev('document.documentElement.scrollWidth<=innerWidth'));
 await fs.writeFile(new URL('layout-check.json',out),JSON.stringify({wheel:true,footerVisible:true,mobileNoHorizontalOverflow:true,errors:b.errors},null,2));console.log('PASS layout: real wheel, footer, mobile');
}finally{await b.close();}
