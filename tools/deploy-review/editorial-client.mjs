// Authoring-only client. Credentials are passed in memory; never persisted.
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {createHash} from 'node:crypto';
const ROOT = resolve('D:/work/RavanPlusGame');
const OUT = resolve(ROOT, 'reports/round-239/deepseek');
const endpoint = 'https://api-sf1-cdn.deploy.com/api/v1/chat/completions';
export async function consult({key, id, system, content, maxTokens = 6000}) {
  if (!key) throw new Error('Missing credential');
  if (!/^[a-z0-9_-]+$/.test(id)) throw new Error('Invalid report ID');
  if (typeof content !== 'string' || content.length > 650000) throw new Error('Invalid input size');
  if (maxTokens < 100 || maxTokens > 24000) throw new Error('Invalid output cap');
  const target = resolve(OUT, id + '.json');
  if (!target.startsWith(OUT + sep)) throw new Error('Output outside report directory');
  // Reserve the report: repeated calls cannot overwrite an earlier response.
  await mkdir(OUT, {recursive:true});
  const started = Date.now();
  const record = {id, status:'started', endpoint, model:'deepseek-ai/deepseek-v4.1-flash-1017',
    inputSha256:createHash('sha256').update(system+'\n'+content).digest('hex'),
    inputCharacters:content.length, maxTokens, startedAt:new Date().toISOString(),
    scope:'fictional content authoring; no runtime or clinical validation'};
  await writeFile(target, JSON.stringify(record,null,2)+'\n', {flag:'wx'});
  try {
    const response = await fetch(endpoint,{method:'POST',redirect:'error',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model:record.model,messages:[{role:'system',content:system},{role:'user',content}],
        temperature:0.25, reasoning_effort:'none', max_completion_tokens:maxTokens, stream:false}),
      signal:AbortSignal.timeout(180000)});
    record.httpStatus=response.status;
    if(!response.ok) throw new Error('Provider HTTP '+response.status);
    const data=await response.json(), choice=data.choices?.[0];
    if(typeof choice?.message?.content!=='string') throw new Error('No response text');
    record.status=choice.finish_reason==='stop'?'complete':'incomplete';
    record.finishReason=choice.finish_reason;
    record.model=data.model;
    record.usage=data.usage;
    record.response=choice.message.content;
    record.elapsedSeconds=Math.round((Date.now()-started)/1000);
    // Reasoning traces, request headers and credentials are not stored.
    await writeFile(target,JSON.stringify(record,null,2)+'\n');
    return {id,status:record.status,httpStatus:record.httpStatus,usage:record.usage,
      elapsedSeconds:record.elapsedSeconds,report:target};
  } catch(error) {
    record.status='failed';
    record.error = error.message.startsWith('Provider HTTP') ? error.message : 'Connection or response failure';
    record.elapsedSeconds=Math.round((Date.now()-started)/1000);
    await writeFile(target,JSON.stringify(record,null,2)+'\n');
    return {id,status:record.status,error:record.error,report:target};
  }
}
