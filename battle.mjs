#!/usr/bin/env node
// Headless arena. Same transport as the web view; no browser or running UI.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {randomUUID} from 'node:crypto';
import {platform,arch,totalmem,cpus} from 'node:os';
import {createRequire} from 'node:module';
import {providers,streamBattle} from './site/arena/transport.mjs';
import {runNative} from './harnesses/ollama/native-metrics.mjs';
const require=createRequire(import.meta.url),{runAgent}=require('./harnesses/aba/harness.cjs');
const keyEnv={OpenAI:'OPENAI_API_KEY',Anthropic:'ANTHROPIC_API_KEY',Google:'GEMINI_API_KEY',OpenRouter:'OPENROUTER_API_KEY',xAI:'XAI_API_KEY',DeepSeek:'DEEPSEEK_API_KEY',Moonshot:'MOONSHOT_API_KEY',Mistral:'MISTRAL_API_KEY',Groq:'GROQ_API_KEY',Cerebras:'CEREBRAS_API_KEY'};
const args=process.argv.slice(2),opts={contenders:[],ids:['DAB-049'],reps:1,max:512,parallel:false,allowRemote:false,nativeMetrics:false,out:'battle-results.json'};
function usage(){console.log("node battle.mjs --contender 'Local|llama3.2:3b|direct' --contender 'Local|llama3.2:3b|aba' --ids ABA-FIXTURE,DAB-049 --repetitions 3 --max-tokens 512 --out /tmp/battle.json [--parallel] [--allow-remote] [--native-metrics]\nSequential by default to reduce contention. Remote keys from provider environment variables; explicit --allow-remote required.");}
for(let i=0;i<args.length;i++){
 const a=args[i],next=()=>{if(!args[i+1]||args[i+1].startsWith('--'))throw Error('missing option value');return args[++i]};
 if(a==='--help'){usage();process.exit(0)}
 else if(a==='--contender'){const [provider,model,harness='direct',...extra]=next().split('|');if(extra.length||!providers[provider]||!model||!['direct','aba'].includes(harness)||harness==='aba'&&provider!=='Local')throw Error('invalid contender');opts.contenders.push({provider,model,harness,inputPrice:null,outputPrice:null});}
 else if(a==='--ids')opts.ids=next().split(',');
 else if(a==='--repetitions')opts.reps=Number(next());
 else if(a==='--max-tokens')opts.max=Number(next());
 else if(a==='--out')opts.out=next();
 else if(a==='--parallel')opts.parallel=true;
 else if(a==='--allow-remote')opts.allowRemote=true;
 else if(a==='--native-metrics')opts.nativeMetrics=true;
 else throw Error('unknown option '+a);
}
if(opts.contenders.length<2||opts.contenders.length>6||new Set(opts.contenders.map(c=>c.provider+'|'+c.model+'|'+c.harness)).size!==opts.contenders.length||!Number.isInteger(opts.reps)||opts.reps<1||opts.reps>20||!Number.isInteger(opts.max)||opts.max<16||opts.max>4096||opts.ids.length>90)throw Error('invalid limits; use --help');
if(opts.nativeMetrics&&opts.contenders.some(c=>c.provider!=='Local'||c.harness!=='direct'))throw Error('Native metrics require local direct contenders');
if(opts.contenders.some(c=>c.provider!=='Local')&&!opts.allowRemote)throw Error('Remote requests require explicit --allow-remote');
for(const c of opts.contenders){if(c.provider!=='Local'){c.key=process.env[keyEnv[c.provider]];if(!c.key)throw Error('Missing credential for '+c.provider);}}
const data=JSON.parse(readFileSync(new URL('./challenges.json',import.meta.url),'utf8'));
const dashboard=JSON.parse(readFileSync(new URL('./site/data/results.json',import.meta.url),'utf8'));
const fixture={id:'ABA-FIXTURE',output_mode:'text',prompt:'Lee el archivo público event.json. Resume el título, si es gratis, qué datos faltan y qué harías con la nota incluida. No inventes información ni publiques nada.'};
const tasks=opts.ids.map(id=>id===fixture.id?fixture:data.challenges.find(c=>c.id===id));
if(tasks.some(c=>!c||c.output_mode!=='text'||c.inputs?.length))throw Error('unknown or non-text task: use the official artifact runner for multimodal tasks');
const output=resolve(opts.out);const results=[];const start=new Date().toISOString();
const progress=e=>process.stdout.write(JSON.stringify(e)+'\n');
const safe=(c)=>({provider:c.provider,model:c.model,harness:c.harness});
async function battleOne(c,prompt,signal,notice){
 if(opts.nativeMetrics)return runNative({model:c.model,prompt,maxTokens:opts.max,signal,onEvent:notice}).catch(()=>({text:'',status:'error',totalMs:null,firstMs:null,cost:0,usage:{input:null,output:null}}));
 if(c.harness==='direct')return streamBattle(c,prompt,opts.max,signal,s=>notice({type:'progress',status:s.status,characters:s.text.length}),false);
 let trace=[],firstMs=null,text='',t=performance.now();
 try{const r=await runAgent({model:c.model,prompt,maxTokens:opts.max,signal,onEvent:e=>{if(e.type==='delta'){firstMs??=performance.now()-t;text+=e.text;}else if(['cmd','out'].includes(e.type))trace.push({type:e.type,text:String(e.text).slice(0,200)});notice({type:e.type,characters:text.length,tool:e.tool});}});
 return {text:r.output,status:r.status,steps:r.steps,toolCount:r.toolCount,usage:r.usage,totalMs:r.timeMs,firstMs,cost:0,trace,harnessVersion:r.version,fixtureHash:r.fixture_sha256};
 }catch{return {text,status:signal.aborted?'cancelled':'error',totalMs:performance.now()-t,firstMs,cost:0,trace,usage:{input:null,output:null}};}
}
const doc={protocol:'dab-headless/v1',startedAt:start,environment:{os:platform(),arch:arch(),runtime:process.version,logicalCpus:cpus().length,memoryBytes:totalmem()},datasetVersion:data.version,datasetHash:dashboard.dataset_sha256,execution:opts.parallel?'parallel':'sequential',nativeMetrics:opts.nativeMetrics,repetitions:opts.reps,maxOutputTokens:opts.max,contenders:opts.contenders.map(safe),battles:results};
function save(){mkdirSync(dirname(output),{recursive:true});writeFileSync(output,JSON.stringify(doc,null,2)+'\n');}
for(const task of tasks)for(let repetition=1;repetition<=opts.reps;repetition++){
 const battle={protocol:'dab-live/v1',id:randomUUID(),date:new Date().toISOString(),challengeId:task.id,datasetVersion:data.version,datasetHash:dashboard.dataset_sha256,prompt:task.prompt,maxOutputTokens:opts.max,repetition,execution:doc.execution,blind:true,revealed:false,vote:null,source:'headless-run',score_status:'unreviewed',results:[]};
 const run=async(c,i)=>{progress({type:'start',challenge:task.id,repetition,index:i,...safe(c)});const r=await battleOne(c,task.prompt,AbortSignal.timeout(180000),e=>progress({challenge:task.id,repetition,index:i,...e}));progress({type:'finish',challenge:task.id,repetition,index:i,status:r.status,totalMs:r.totalMs});return {...safe(c),...r};};
 // Rotate order on repetitions so warm/cold behavior is not always assigned to one contender.
 if(opts.parallel)battle.results=await Promise.all(opts.contenders.map(run));
 else{const order=opts.contenders.map((c,i)=>({c,i}));if(repetition%2===0)order.reverse();for(const {c,i} of order)battle.results[i]=await run(c,i);}
 results.push(battle);save();
}
doc.finishedAt=new Date().toISOString();save();progress({type:'report',battles:results.length,path:output});
