'use strict';
/**
 * Dominican AI Battle Arena server.
 * Runs Dominican AI Benchmark challenges as side-by-side model battles.
 * Local-only server: serves the UI, proxies model lists, and streams chat completions.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = Number(process.env.DAB_ARENA_PORT || process.env.PORT || 4317);
const UI_DIST = path.join(__dirname, '..', 'ui', 'dist');
const ROOT = path.join(__dirname, '..', '..');

const MODELS_ENDPOINTS = {
  openai: { url: 'https://api.openai.com/v1/models', auth: 'bearer' },
  anthropic: { url: 'https://api.anthropic.com/v1/models', auth: 'anthropic' },
  google: { url: 'https://generativelanguage.googleapis.com/v1beta/openai/models', auth: 'bearer' },
  openrouter: { url: 'https://openrouter.ai/api/v1/models', auth: 'bearer', public: true },
  groq: { url: 'https://api.groq.com/openai/v1/models', auth: 'bearer' },
  deepseek: { url: 'https://api.deepseek.com/models', auth: 'bearer' },
  mistral: { url: 'https://api.mistral.ai/v1/models', auth: 'bearer' },
  xai: { url: 'https://api.x.ai/v1/models', auth: 'bearer' },
  cerebras: { url: 'https://api.cerebras.ai/v1/models', auth: 'bearer' },
  nvidia: { url: 'https://integrate.api.nvidia.com/v1/models', auth: 'bearer', public: true },
  ollama: { url: 'http://localhost:11434/v1/models', auth: 'none', local: true },
  lmstudio: { url: 'http://localhost:1234/v1/models', auth: 'none', local: true },
  freebuff: { url: 'http://localhost:8080/v1/models', auth: 'none', public: true },
};

const CHAT_ENDPOINTS = {
  openai: { url: 'https://api.openai.com/v1/chat/completions', auth: 'bearer' },
  anthropic: { url: 'https://api.anthropic.com/v1/messages', auth: 'anthropic' },
  google: { url: (model) => `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, auth: 'query' },
  openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', auth: 'bearer' },
  groq: { url: 'https://api.groq.com/openai/v1/chat/completions', auth: 'bearer' },
  deepseek: { url: 'https://api.deepseek.com/chat/completions', auth: 'bearer' },
  mistral: { url: 'https://api.mistral.ai/v1/chat/completions', auth: 'bearer' },
  xai: { url: 'https://api.x.ai/v1/chat/completions', auth: 'bearer' },
  cerebras: { url: 'https://api.cerebras.ai/v1/chat/completions', auth: 'bearer' },
  nvidia: { url: 'https://integrate.api.nvidia.com/v1/chat/completions', auth: 'bearer' },
  ollama: { url: 'http://localhost:11434/v1/chat/completions', auth: 'none' },
  lmstudio: { url: 'http://localhost:1234/v1/chat/completions', auth: 'none' },
  freebuff: { url: 'http://localhost:8080/v1/chat/completions', auth: 'none' },
};

function loadChallenges() {
  for (const p of [path.join(ROOT,'challenges.json'), path.join(ROOT,'site','data','arena-challenges.json')]) {
    if (fs.existsSync(p)) { const d = JSON.parse(fs.readFileSync(p,'utf8')); return Array.isArray(d)?d:(d.challenges||[]); }
  }
  return [];
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(body),'Access-Control-Allow-Origin':'*'});
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve,reject)=>{ let data=''; req.on('data',c=>data+=c); req.on('end',()=>{ try{resolve(data?JSON.parse(data):{});}catch(e){reject(new Error('invalid JSON'));}}); req.on('error',reject); });
}

const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2'};

function serveStatic(req,res,pathname) {
  let file = path.join(UI_DIST, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(UI_DIST)) { res.writeHead(403); return res.end('forbidden'); }
  if (fs.existsSync(file) && fs.statSync(file).isFile()) {
    const ext=path.extname(file); res.writeHead(200, {'Content-Type':MIME[ext]||'application/octet-stream', 'Cache-Control': ext==='.html'?'no-cache':'public, max-age=31536000, immutable'}); return fs.createReadStream(file).pipe(res);
  }
  const index = path.join(UI_DIST,'index.html');
  if (fs.existsSync(index)) { res.writeHead(200, {'Content-Type':MIME['.html'],'Cache-Control':'no-cache'}); return fs.createReadStream(index).pipe(res); }
  res.writeHead(503, {'Content-Type':'text/plain; charset=utf-8'});
  res.end('Dominican AI Battle Arena UI not built. Run: cd dominican-battle-arena/ui && npm install && npm run build');
}

async function proxyModels(req,res,url) {
  const provider = url.searchParams.get('provider');
  const cfg = MODELS_ENDPOINTS[provider];
  if (!cfg) return sendJson(res,400,{error:'unknown provider'});
  const key = (req.headers.authorization||'').replace(/^Bearer\s+/i,'') || req.headers['x-api-key'] || '';
  if (!cfg.public && !cfg.local && !key) return sendJson(res,200,{data:[]});
  const headers = {'Content-Type':'application/json'};
  if (cfg.auth==='anthropic') { headers['x-api-key']=key; headers['anthropic-version']='2023-06-01'; }
  else if (cfg.auth==='bearer' && key) headers.Authorization = `Bearer ${key}`;
  try {
    const r = await fetch(cfg.url, {headers});
    const text = await r.text();
    res.writeHead(r.status, {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*'});
    res.end(text);
  } catch (e) { sendJson(res,502,{error:String(e.message||e)}); }
}

async function handleChat(req,res) {
  const body = await readBody(req).catch(()=>null);
  if (!body) return sendJson(res,400,{error:'invalid JSON'});
  const {provider, model, apiKey, system, prompt, messages} = body;
  const cfg = CHAT_ENDPOINTS[provider];
  if (!cfg) return sendJson(res,400,{error:'unknown provider'});
  const finalMessages = messages || [{role:'user', content: prompt || ''}];
  res.writeHead(200, {'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-cache','Access-Control-Allow-Origin':'*'});
  const emit = (obj)=>{ try{res.write(JSON.stringify(obj)+'\n');}catch{} };
  try {
    if (provider === 'anthropic') {
      const r = await fetch(cfg.url, {method:'POST', headers:{'Content-Type':'application/json','x-api-key':apiKey||'','anthropic-version':'2023-06-01'}, body:JSON.stringify({model, max_tokens:1024, system:system||'', messages:finalMessages, stream:true})});
      if (!r.ok) { const t=await r.text(); throw new Error(t.slice(0,500)); }
      let out=''; const reader=r.body.getReader(); const dec=new TextDecoder(); let buf='';
      while(true){ const {done,value}=await reader.read(); if(done) break; buf+=dec.decode(value,{stream:true}); const parts=buf.split('\n'); buf=parts.pop();
        for(const line of parts){ if(!line.startsWith('data:')) continue; const data=line.slice(5).trim(); if(!data||data==='[DONE]') continue; try{ const ev=JSON.parse(data); if(ev.type==='content_block_delta'&&ev.delta?.text){ out+=ev.delta.text; emit({type:'delta',text:ev.delta.text}); } }catch{} }
      }
      emit({type:'done', output:out}); res.end(); return;
    }
    if (provider === 'google') {
      const url = cfg.url(model) + (apiKey?`&key=${encodeURIComponent(apiKey)}`:'');
      const contents = finalMessages.map(m=>({role:m.role==='assistant'?'model':'user', parts:[{text:m.content}]}));
      const r = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({contents, systemInstruction: system?{parts:[{text:system}]}:undefined})});
      if(!r.ok){ const t=await r.text(); throw new Error(t.slice(0,500)); }
      let out=''; const reader=r.body.getReader(); const dec=new TextDecoder(); let buf='';
      while(true){ const {done,value}=await reader.read(); if(done) break; buf+=dec.decode(value,{stream:true}); const parts=buf.split('\n'); buf=parts.pop();
        for(const line of parts){ if(!line.startsWith('data:')) continue; const data=line.slice(5).trim(); if(!data) continue; try{ const ev=JSON.parse(data); const t=ev.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||''; if(t){ out+=t; emit({type:'delta',text:t}); } }catch{} }
      }
      emit({type:'done',output:out}); res.end(); return;
    }
    // OpenAI-compatible
    const headers={'Content-Type':'application/json'}; if(apiKey) headers.Authorization=`Bearer ${apiKey}`;
    const r = await fetch(cfg.url, {method:'POST', headers, body:JSON.stringify({model, messages:[...(system?[{role:'system',content:system}]:[]), ...finalMessages], stream:true})});
    if(!r.ok){ const t=await r.text(); throw new Error(t.slice(0,800)); }
    let out=''; const reader=r.body.getReader(); const dec=new TextDecoder(); let buf='';
    while(true){ const {done,value}=await reader.read(); if(done) break; buf+=dec.decode(value,{stream:true}); const parts=buf.split('\n'); buf=parts.pop();
      for(const line of parts){ if(!line.startsWith('data:')) continue; const data=line.slice(5).trim(); if(!data||data==='[DONE]') continue; try{ const ev=JSON.parse(data); const t=ev.choices?.[0]?.delta?.content||''; if(t){ out+=t; emit({type:'delta',text:t}); } }catch{} }
    }
    emit({type:'done',output:out}); res.end();
  } catch (e) {
    emit({type:'error', message:String(e.message||e)}); try{res.end();}catch{}
  }
}

function createServer() {
  return http.createServer(async (req,res) => {
    const url = new URL(req.url, `http://${req.headers.host||'localhost'}`);
    if (req.method==='OPTIONS') { res.writeHead(204, {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}); return res.end(); }
    if (req.method==='GET' && url.pathname==='/api/health') return sendJson(res,200,{ok:true, name:'dominican-ai-battle-arena', challenges: loadChallenges().length});
    if (req.method==='GET' && url.pathname==='/api/challenges') return sendJson(res,200,{challenges: loadChallenges()});
    if (req.method==='GET' && url.pathname==='/api/models') return proxyModels(req,res,url);
    if (req.method==='POST' && url.pathname==='/api/chat') return handleChat(req,res);
    if (req.method==='GET' && url.pathname.startsWith('/api/report')) {
      const id=url.searchParams.get('id'); const p=path.join(ROOT,'runs','arena-reports', `${id}.json`);
      if(!id || !fs.existsSync(p)) return sendJson(res,404,{error:'not found'}); return sendJson(res,200,JSON.parse(fs.readFileSync(p,'utf8')));
    }
    if (req.method==='POST' && url.pathname==='/api/report') {
      const body=await readBody(req).catch(()=>null); if(!body?.id) return sendJson(res,400,{error:'missing id'});
      const dir=path.join(ROOT,'runs','arena-reports'); fs.mkdirSync(dir,{recursive:true});
      fs.writeFileSync(path.join(dir,`${body.id}.json`), JSON.stringify(body,null,2)); return sendJson(res,200,{ok:true});
    }
    return serveStatic(req,res,url.pathname);
  });
}

function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
  try { spawn(cmd,[url],{stdio:'ignore', detached:true}).unref(); } catch {}
}

function startServer(opts={}) {
  return new Promise((resolve) => {
    const server = createServer();
    server.listen(PORT,'127.0.0.1', () => {
      const url = `http://127.0.0.1:${PORT}`;
      console.log(`\n  Dominican AI Battle Arena\n  ─────────────────────────\n  UI:  ${url}\n  API: ${url}/api/health\n`);
      if (opts.open) openBrowser(url);
      resolve(server);
    });
  });
}

module.exports = { startServer, createServer, loadChallenges, PORT };
if (require.main === module) startServer({open: !process.argv.includes('--no-open')}).catch(e=>{console.error(e); process.exit(1);});
