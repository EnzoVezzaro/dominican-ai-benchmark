// Opt-in local-only telemetry. Native Ollama durations are nanoseconds;
// never derive provider phases from frontend wall-clock timings.
import {platform,arch,totalmem} from 'node:os';
const base='http://127.0.0.1:11434';
const nsFields=['total_duration','load_duration','prompt_eval_duration','eval_duration'];
const countFields=['prompt_eval_count','eval_count'];
const metric=v=>Number.isFinite(v)&&v>=0?v:null;
const safeString=(v,max=80)=>typeof v==='string'&&v.length<=max?v:null;
async function get(path){try{const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(3000)});return r.ok?await r.json():null;}catch{return null;}}
export function receiptFor({tag,resident,version,final,device}){
 const receipt={protocol:'dab-ollama-perf/v1',transport:'ollama-native-chat',runtime:safeString(version?.version),
  model_digest:/^(?:sha256:)?[a-f0-9]{64}$/.test(tag?.digest||'')?tag.digest.replace(/^sha256:/,''):null,
  quantization:safeString(tag?.details?.quantization_level,32),
  device:{os:device.os,arch:device.arch,memory_gib:device.memory_gib},
  warm_policy:'observe_only_no_forced_unload',resident_before:typeof resident==='boolean'?resident:null,
  options:{temperature:0,seed:42},duration_unit:'ns',phases:Object.fromEntries([...nsFields,...countFields].map(k=>[k,metric(final?.[k])]))};
 return receipt;
}
export async function* ndjson(body){
 const reader=body.getReader(),decoder=new TextDecoder();let buf='';
 try{for(;;){const {done,value}=await reader.read();buf+=decoder.decode(value??new Uint8Array(),{stream:!done});const lines=buf.split('\n');buf=lines.pop();if(done&&buf)lines.push(buf);for(const line of lines)if(line.trim())yield JSON.parse(line);if(done)return;}}
 finally{await reader.cancel().catch(()=>{});}
}
export async function runNative({model,prompt,maxTokens,signal,onEvent=()=>{}}){
 // Explicitly allow only already installed GGUF weights with a local digest.
 // Refuse cloud tags, no downloads, no remote API keys, no model eviction.
 const tags=await get('/api/tags'),tag=tags?.models?.find(m=>m.name===model);
 if(!tag||tag.details?.format!=='gguf'||! /^(?:sha256:)?[a-f0-9]{64}$/.test(tag.digest||'')||/cloud/i.test(model)||tag.remote_model||tag.remote_host)throw Error('Native metrics require an installed local GGUF model');
 const versions=await get('/api/version'),ps=await get('/api/ps');
 const resident=Array.isArray(ps?.models)?ps.models.some(m=>m.digest===tag.digest):null;
 const device={os:platform(),arch:arch(),memory_gib:Math.round(totalmem()/1073741824)};
 const start=performance.now();let firstMs=null,text='',final=null,status='incomplete';
 try{
  const r=await fetch(base+'/api/chat',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({model,messages:[{role:'user',content:prompt}],stream:true,options:{num_predict:maxTokens,temperature:0,seed:42}})});
  if(!r.ok||!r.body)throw Error('Provider unavailable');
  for await(const e of ndjson(r.body)){if(e.error)throw Error('Provider error');const delta=e.message?.content;if(typeof delta==='string'&&delta){if(firstMs===null)firstMs=performance.now()-start;text+=delta;onEvent({type:'progress',characters:text.length});}if(e.done){final=e;break;}}
  if(final)status=final.done_reason==='length'?'truncated':final.done_reason==='stop'&&text?'complete':'incomplete';
 }catch{status=signal.aborted?'cancelled':'error';}
 return {text,status,totalMs:performance.now()-start,firstMs,cost:0,usage:{input:metric(final?.prompt_eval_count),output:metric(final?.eval_count)},finish:final?.done_reason??null,performance_receipt:receiptFor({tag,resident,version:versions,final,device})};
}
