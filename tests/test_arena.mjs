import assert from "node:assert/strict";
import {requestFor,streamBattle,normalize} from "../site/arena/transport.mjs";
const secret="NOT_A_REAL_KEY";
for (const [provider,model,type] of [["OpenAI","test","responses"],["Anthropic","test","anthropic"],["Google","models/test","gemini"],["Groq","test","chat"]]){
 const r=requestFor({provider,model,key:secret},"same prompt",128);assert.equal(r.type,type);
 assert(!r.url.includes(secret));assert(!JSON.stringify(r.body).includes(secret));assert(JSON.stringify(r.body).includes("same prompt"));
}
let request=requestFor({provider:"Local",model:"qwen2.5:0.5b"},"same prompt",128,true);assert.equal(request.url,"../api/local/chat");assert.equal(request.headers["X-DAB-Local"],"1");
const enc=new TextEncoder();
const payload='data: {"choices":[{"delta":{"content":"Klk "}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":"mi gente"},"finish_reason":"stop"}],"usage":{"prompt_tokens":12,"completion_tokens":4}}\n\ndata: [DONE]\n\n';
const fake=async()=>new Response(new ReadableStream({start(c){for(let i=0;i<payload.length;i+=7)c.enqueue(enc.encode(payload.slice(i,i+7)));c.close();}}));
let seen=0;const result=await streamBattle({provider:"Local",model:"a"},"same",128,new AbortController().signal,()=>seen++,true,fake);assert.equal(result.text,"Klk mi gente");assert.equal(result.status,"complete");assert.equal(result.cost,0);assert.equal(result.usage.output,4);assert(seen>=3);
let state={usage:{input:null,output:null}};
assert.equal(normalize("responses",{type:"response.output_text.delta",delta:"hola"},state).text,"hola");
assert.equal(normalize("anthropic",{type:"content_block_delta",delta:{type:"text_delta",text:"hola"}},state).text,"hola");
assert.equal(normalize("gemini",{candidates:[{content:{parts:[{text:"hidden",thought:true},{text:"hola"}]}}]},state).text,"hola");
const error=await streamBattle({provider:"Local",model:"a"},"same",128,new AbortController().signal,()=>{},true,async()=>new Response("",{status:429}));assert.equal(error.status,"error");assert.equal(error.error,"HTTP 429");
const incomplete=await streamBattle({provider:"Local",model:"a"},"same",128,new AbortController().signal,()=>{},true,async()=>new Response('data: {"choices":[{"delta":{"content":"partial"}}]}\n'));assert.equal(incomplete.status,"incomplete");
console.log("Arena transport: 4 protocols, chunking, completion/partial/error and key isolation passed");
