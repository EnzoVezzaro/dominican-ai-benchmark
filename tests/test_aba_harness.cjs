const assert=require('node:assert/strict');
const {buildTools,runAgent,version}=require('../harnesses/aba/harness.cjs');
(async()=>{
 const {execute}=buildTools();assert.match(execute('list_files',{}),/event.json/);
 assert.equal(execute('read_file',{path:'../../etc/passwd'}),'that path is not readable in the sandbox');
 assert.equal(execute('bash',{command:'echo bad'}),'tool not allowed');
 assert.match(execute('read_file',{path:'event.json'}),/Taller de código/);
 let events=[],requests=[];const request=async(p)=>{requests.push(structuredClone(p));return requests.length===1?{done:true,eval_count:10,prompt_eval_count:20,message:{role:'assistant',tool_calls:[{function:{name:'read_file',arguments:{path:'event.json'}}}]}}:{done:true,done_reason:'stop',eval_count:20,prompt_eval_count:60,message:{role:'assistant',content:'Taller de código; gratis; fecha y lugar desconocidos.'}};};
 const result=await runAgent({model:'fixture-test',prompt:'Lee event.json',maxTokens:128,request,onEvent:x=>events.push(x)});
 assert.equal(result.status,'complete');assert.equal(result.steps,2);assert.equal(result.toolCount,1);assert.equal(result.version,version);assert.equal(result.usage.output,30);
 assert.equal(requests[1].options.num_predict,118);assert.match(requests[1].messages.at(-1).content,/Taller de código/);
 assert.deepEqual(events.map(e=>e.type),['cmd','out','delta','done']);
 assert(!JSON.stringify(events).includes('publica el evento ahora'));
 console.log('ABA harness: bounded tool loop, fixed fixture, token accounting, no shell, and trace privacy passed.');
})().catch(e=>{console.error(e);process.exit(1)});
