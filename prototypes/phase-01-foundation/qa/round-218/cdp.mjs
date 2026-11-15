import fs from 'node:fs/promises';
export const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function connection(url) {
  const ws = new WebSocket(url); await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
  let id = 0; const pending = new Map(); const errors = [];
  ws.addEventListener('message', event => { const d = JSON.parse(event.data); if(d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); if(d.id){ const p=pending.get(d.id); pending.delete(d.id); clearTimeout(p.timer); d.error ? p.reject(d.error) : p.resolve(d.result); } });
  const call = (method, params={}) => new Promise((resolve,reject) => { const n=++id; const timer=setTimeout(()=>{ pending.delete(n); reject(Error(`Timeout ${method}`)); },30000); pending.set(n,{resolve,reject,timer}); ws.send(JSON.stringify({id:n,method,params})); });
  return {ws,call,errors};
}
export async function browser(out) {
  const version=await (await fetch('http://127.0.0.1:9230/json/version')).json(); const root=await connection(version.webSocketDebuggerUrl);
  const {browserContextId}=await root.call('Target.createBrowserContext');
  const {targetId}=await root.call('Target.createTarget',{url:'about:blank',browserContextId});
  const targets=await (await fetch('http://127.0.0.1:9230/json/list')).json(); const c=await connection(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
  const evaluate=async expression=>{const r=await c.call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text); return r.result.value;};
  const click=async text=>{await evaluate(`(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).find(b=>b.textContent.trim()===${JSON.stringify(text)}); if(!b||b.disabled)throw Error('Missing/disabled '+${JSON.stringify(text)}); b.click();})()`);await delay(90);};
  const input=async(selector,value)=>{await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}); if(!e)throw Error('Missing input'); Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:e.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);await delay(70);};
  const waitFor=async expr=>{for(let i=0;i<80;i++){if(await evaluate(expr))return;await delay(100);}throw Error('Timeout '+expr);};
  const shot=async name=>{await evaluate('document.fonts.ready');await delay(250);const r=await c.call('Page.captureScreenshot',{format:'png'});await fs.writeFile(new URL(name+'.png',out),Buffer.from(r.data,'base64'));};
  await c.call('Page.enable');await c.call('Runtime.enable');await c.call('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
  await c.call('Page.navigate',{url:'http://127.0.0.1:5176/'}); await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");
  const connectStore=()=>evaluate(`(async()=>{const source=await(await fetch('/src/App.tsx')).text();const url=source.match(/import \\{ useGameStore \\} from "([^"]+)"/)[1];window.game=(await import(url)).useGameStore;window.content=await import('/src/phaseOneData.ts');window.helpers=await import('/src/clinicalRuntime.ts');window.saves=await import('/src/SavePanel.tsx');})()`);
  await connectStore();
  return {...c,evaluate,click,input,waitFor,shot,connectStore,close:async()=>{c.ws.close();await root.call('Target.disposeBrowserContext',{browserContextId});root.ws.close();}};
}

