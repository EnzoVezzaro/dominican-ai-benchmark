#!/usr/bin/env node
'use strict';
const {runAgent}=require('./harness.cjs');
const model=process.argv[2],maxTokens=Number(process.argv[3]||512);
let raw='';process.stdin.setEncoding('utf8');
process.stdin.on('data',chunk=>{raw+=chunk;if(raw.length>65536)process.exit(2);});
process.stdin.on('end',async()=>{
 try{
  const req=JSON.parse(raw);
  if(req.protocol!=='dab-agent/v1'||req.output_mode!=='text'||req.inputs?.length)throw Error('unsupported envelope');
  // Only local model inference, fixed endpoint; no arbitrary URL or shell.
  const response=await runAgent({model,prompt:req.prompt,maxTokens,onEvent:()=>{}});
  if(response.status!=='complete')return process.stdout.write(JSON.stringify({status:'error',error_code:'aba_'+response.status})+'\n');
  process.stdout.write(JSON.stringify({status:'completed',text:response.output,artifacts:[],usage:{input_tokens:response.usage.input,output_tokens:response.usage.output,agent_steps:response.steps,tool_calls:response.toolCount}})+'\n');
 }catch{process.stdout.write(JSON.stringify({status:'error',error_code:'aba_runtime_unavailable'})+'\n');}
});
