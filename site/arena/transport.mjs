// Original provider transport; only approved fixed endpoints receive credentials.
export const providers={
 Local:{type:"chat",url:"http://127.0.0.1:11434/v1/chat/completions"},
 OpenAI:{type:"responses",url:"https://api.openai.com/v1/responses"},
 Anthropic:{type:"anthropic",url:"https://api.anthropic.com/v1/messages"},
 Google:{type:"gemini",url:"https://generativelanguage.googleapis.com/v1beta/models/"},
 OpenRouter:{type:"chat",url:"https://openrouter.ai/api/v1/chat/completions"},
 xAI:{type:"chat",url:"https://api.x.ai/v1/chat/completions"},DeepSeek:{type:"chat",url:"https://api.deepseek.com/chat/completions"},
 Moonshot:{type:"chat",url:"https://api.moonshot.ai/v1/chat/completions"},Mistral:{type:"chat",url:"https://api.mistral.ai/v1/chat/completions"},
 Groq:{type:"chat",url:"https://api.groq.com/openai/v1/chat/completions"},Cerebras:{type:"chat",url:"https://api.cerebras.ai/v1/chat/completions"}
};
export const isLoopback=hostname=>["127.0.0.1","localhost"].includes(hostname);
export function requestFor(c,prompt,max,localBridge=false){
 const provider=providers[c.provider]; if(!provider)throw Error("Proveedor desconocido");
 let {type}=provider;let url=provider.url, headers={"Content-Type":"application/json"},body;
 if(c.provider==="Local"){if(localBridge)url=c.harness==="aba"?"../api/local/aba":"../api/local/chat";if(c.harness==="aba"){if(!localBridge)throw Error("ABA requiere servidor local");type="aba";}headers["X-DAB-Local"]="1";}
 else {if(!c.key)throw Error("Falta la clave");if(type==="anthropic")Object.assign(headers,{"x-api-key":c.key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"});else if(type==="gemini")headers["x-goog-api-key"]=c.key;else headers.Authorization="Bearer "+c.key;}
 if(type==="responses")body={model:c.model,input:prompt,max_output_tokens:max,stream:true};
 else if(type==="anthropic")body={model:c.model,messages:[{role:"user",content:prompt}],max_tokens:max,stream:true};
 else if(type==="gemini"){url+=encodeURIComponent(c.model.replace(/^models\//,""))+":streamGenerateContent?alt=sse";body={contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:max}};}
 else{body={model:c.model,messages:[{role:"user",content:prompt}],max_tokens:max,stream:true,stream_options:{include_usage:true}};}
 if(c.provider==="Local"&&!localBridge)delete headers["X-DAB-Local"];
 return {url,type,headers,body};
}
export async function* sse(body){
 const reader=body.getReader(),decoder=new TextDecoder();let buf="";
 try{for(;;){const {value,done}=await reader.read();buf+=decoder.decode(value||new Uint8Array(),{stream:!done});const lines=buf.split(/\r?\n/);buf=lines.pop();if(done&&buf)lines.push(buf);
 for(const line of lines){if(!line.startsWith("data:"))continue;const p=line.slice(5).trim();if(!p)continue;if(p==="[DONE]"){yield {done:true};return;}yield JSON.parse(p);}
 if(done)return;}}finally{await reader.cancel().catch(()=>{});}
}
export function normalize(type,e,state){
 if(e.error||e.type==="error"||e.type==="response.failed")throw Error("Provider reported an error");
 let text="",terminal=e.done===true,finish=null,u=state.usage;
 if(type==="chat"){const c=e.choices?.[0];text=c?.delta?.content||"";finish=c?.finish_reason;if(finish)terminal=true;if(e.usage)u={input:e.usage.prompt_tokens??null,output:e.usage.completion_tokens??null};}
 if(type==="responses"){if(e.type==="response.output_text.delta")text=e.delta||"";if(["response.completed","response.incomplete"].includes(e.type)){terminal=true;finish=e.type;u={input:e.response?.usage?.input_tokens??null,output:e.response?.usage?.output_tokens??null};}}
 if(type==="anthropic"){if(e.type==="content_block_delta"&&e.delta?.type==="text_delta")text=e.delta.text||"";if(e.type==="message_start")u={input:e.message?.usage?.input_tokens??null,output:e.message?.usage?.output_tokens??null};if(e.type==="message_delta"){u={...u,output:e.usage?.output_tokens??u.output};finish=e.delta?.stop_reason;}if(e.type==="message_stop")terminal=true;}
 if(type==="gemini"){const c=e.candidates?.[0];text=(c?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||"").join("");finish=c?.finishReason;if(finish)terminal=true;if(e.usageMetadata)u={input:e.usageMetadata.promptTokenCount??null,output:e.usageMetadata.candidatesTokenCount??null};}
 if(type==="aba"){if(e.type==="delta")text=e.text||"";if(e.type==="error")throw Error("ABA failure");if(e.type==="done"){terminal=true;finish=e.status;u=e.usage||u;}}
 return {text,terminal,finish,usage:u};
}
export async function streamBattle(c,prompt,max,signal,onUpdate,localBridge=false,fetcher=fetch){
 const req=requestFor(c,prompt,max,localBridge),start=performance.now();let state={text:"",firstMs:null,totalMs:null,usage:{input:null,output:null},status:"running",finish:null,cost:null,trace:[],steps:null,toolCount:null,harnessVersion:null,fixtureHash:null};
 const tick=()=>onUpdate({...state,usage:{...state.usage}});
 let finished=false;
 try{const response=await fetcher(req.url,{method:"POST",headers:req.headers,body:JSON.stringify(req.body),credentials:"omit",redirect:"error",cache:"no-store",signal});
 if(!response.ok)throw Error("HTTP "+response.status);if(!response.body)throw Error("No streaming body");
 for await(const e of sse(response.body)){const n=normalize(req.type,e,state);
 if(req.type==="aba"){if(["cmd","out"].includes(e.type)&&state.trace.length<32)state.trace.push({type:e.type,text:String(e.text).slice(0,200)});if(e.type==="done"){state.steps=e.steps;state.toolCount=e.toolCount;state.harnessVersion=e.version;state.fixtureHash=e.fixture_sha256;}}
if(n.text){if(state.firstMs===null)state.firstMs=performance.now()-start;state.text+=n.text;}state.usage=n.usage;finished ||= n.terminal;if(n.finish)state.finish=n.finish;tick();}
 state.status=finished&&state.text&&state.finish!=="incomplete"?(["length","max_tokens","MAX_TOKENS","response.incomplete","truncated"].includes(state.finish)?"truncated":"complete"):"incomplete";
 }catch(e){state.status=signal.aborted?"cancelled":"error";state.error=signal.aborted?"Cancelado":(e instanceof TypeError?"Conexión/CORS no disponible. Revisa el proveedor o el servidor local.": /^HTTP \d+$/.test(e.message)?e.message:"Respuesta del proveedor no válida");}
 state.totalMs=performance.now()-start;if(c.provider==="Local")state.cost=0;else if(c.inputPrice!==null&&c.outputPrice!==null&&Number.isFinite(state.usage.input)&&Number.isFinite(state.usage.output))state.cost=(state.usage.input*c.inputPrice+state.usage.output*c.outputPrice)/1e6;tick();return state;
}
