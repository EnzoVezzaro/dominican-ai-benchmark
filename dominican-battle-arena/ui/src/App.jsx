import React, { useEffect, useState } from 'react';
import { PROVIDERS, getProvider, loadKeys, fetchProviderModels, PUBLIC_MODELS_PROVIDERS, modelIdList } from './providers.js';
import { DEFAULT_TASKS } from './tasks.js';
import { health } from './api.js';
import { Icon, PanelConfig, KeyModal, HistoryDrawer, SettingsModal, DEFAULT_SYSTEM, HISTORY_KEY, PENDING_BATTLE_KEY, INITIAL_PANELS, loadHistory } from './components.jsx';
import IconSprite from './icons.jsx';

const navigateToBattle = () => { window.location.href = '/battle'; };

export default function App() {
  const [panels, setPanels] = useState(INITIAL_PANELS);
  const [tasks, setTasks] = useState(DEFAULT_TASKS.slice(0, 4).map(t => ({...t})));
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM);
  const [history, setHistory] = useState([]);
  const [keyModal, setKeyModal] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [liveModels, setLiveModels] = useState({});
  const [modelsLoading, setModelsLoading] = useState({});
  const [backend, setBackend] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [custom, setCustom] = useState('');

  useEffect(() => { health().then(setBackend).catch(()=>setBackend({ok:false})); setHistory(loadHistory()); }, []);
  useEffect(() => {
    setPanels(prev => {
      const keys = loadKeys();
      const available = PROVIDERS.filter(p => !p.needsKey || keys[p.id] || PUBLIC_MODELS_PROVIDERS.has(p.id) || p.local || p.free);
      let changed = false;
      const next = prev.map(panel => {
        const ok = available.some(p => p.id === panel.provider);
        const providerId = ok ? panel.provider : (available[0]?.id || 'openai');
        if (providerId !== panel.provider) changed = true;
        const list = modelIdList(providerId, liveModels[providerId]);
        const model = (ok && panel.model) ? panel.model : (list[0] || '');
        if (model !== panel.model) changed = true;
        return { ...panel, provider: providerId, model };
      });
      return changed ? next : prev;
    });
  }, [liveModels]);

  async function refreshModels() {
    const keys = loadKeys();
    const targets = PROVIDERS.filter(p => !p.needsKey || keys[p.id] || PUBLIC_MODELS_PROVIDERS.has(p.id) || p.local || p.free);
    setModelsLoading(Object.fromEntries(targets.map(p => [p.id, true])));
    await Promise.all(targets.map(async (p) => {
      try { const models = await fetchProviderModels(p.id, keys[p.id]); if (models.length) setLiveModels(prev => ({...prev,[p.id]:models})); } catch {}
      setModelsLoading(prev => ({...prev,[p.id]:false}));
    }));
  }
  useEffect(() => { refreshModels(); }, []);

  const categories = Array.from(new Set(DEFAULT_TASKS.map(t => t.category)));
  const filtered = DEFAULT_TASKS.filter(t => (!category || t.category===category) && (!query || (t.title+t.prompt+t.category+t.id).toLowerCase().includes(query.toLowerCase()))).slice(0, 60);
  function addTask(t) { if (tasks.find(x=>x.id===t.id)) return; setTasks(prev => [...prev, {...t}]); }
  function removeTask(id) { setTasks(prev => prev.filter(t=>t.id!==id)); }
  function addCustom() { const p=custom.trim(); if(!p) return; setTasks(prev=>[...prev,{id:`custom-${Date.now()}`, title:'Reto personalizado', prompt:p, category:'Custom', difficulty:'custom', mode:'answer', minChars:20}]); setCustom(''); }
  function startBattle() {
    const keys = loadKeys();
    const battle = { id:`battle-${Date.now()}`, ts:Date.now(), status:'pending', systemPrompt, tasks, panels: panels.map(p => ({...p, apiKey: keys[p.provider] || ''})) };
    localStorage.setItem(PENDING_BATTLE_KEY, JSON.stringify(battle)); navigateToBattle();
  }

  return <div className="min-h-screen bg-[#faf7f2] text-[#1f2937]">
    <IconSprite />
    <header className="sticky top-0 z-20 border-b border-black/10 bg-[#faf7f2]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <div className="flex items-center gap-3"><div className="text-2xl">🇩🇴</div><div><div className="text-[10px] font-bold tracking-[0.22em] text-red-700">DOMINICAN AI BENCHMARK</div><h1 className="text-2xl font-black tracking-tight">Plátano Power Arena</h1></div></div>
        <div className="flex items-center gap-2">
          <button className="rounded-lg border border-black/15 px-3 py-2 text-sm hover:bg-black/5" onClick={()=>setKeyModal(true)}>API keys</button>
          <button className="rounded-lg border border-black/15 px-3 py-2 text-sm hover:bg-black/5" onClick={()=>setHistoryOpen(true)}>Historial</button>
          <button className="rounded-lg border border-black/15 px-3 py-2 text-sm hover:bg-black/5" onClick={()=>setSettingsOpen(true)}>Ajustes</button>
        </div>
      </div>
    </header>
    <main className="mx-auto grid max-w-7xl gap-6 px-5 py-6">
      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <p className="text-lg leading-relaxed">Compara modelos lado a lado con los <strong>{DEFAULT_TASKS.length}</strong> retos reales del Dominican AI Benchmark. Arena personalizada para el Dominican AI Benchmark (retos dominicanos, batalla lado a lado).</p>
        <div className="mt-2 text-sm text-black/60">{backend?.ok ? 'Servidor local listo' : 'Servidor local no detectado. Inicia: `node dominican-battle-arena/src/index.cjs`'}.</div>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-4"><h2 className="text-xl font-bold">1. Modelos</h2><button className="rounded-lg border border-black/15 px-3 py-2 text-sm" onClick={refreshModels}>Refrescar modelos</button></div>
        <div className="grid gap-4 md:grid-cols-2">
          {panels.map((p,i)=><PanelConfig key={p.id} panel={p} index={i} modelsLoading={!!modelsLoading[p.provider]} liveModels={liveModels[p.provider]} onChange={(next)=>setPanels(prev=>prev.map(x=>x.id===p.id?next:x))} onCopyAcc={()=>setPanels(prev=>prev.map(x=>x.id==='b'?{...x,provider:prev[0]?.provider||x.provider,model:prev[0]?.model||x.model}:x))} />)}
        </div>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">2. Retos dominicanos</h2>
          <div className="flex gap-2"><select className="rounded-lg border border-black/15 px-3 py-2 text-sm" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas las categorías</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select><input className="rounded-lg border border-black/15 px-3 py-2 text-sm" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar reto..."/></div>
        </div>
        <div className="mb-4 flex max-h-56 flex-wrap gap-2 overflow-auto rounded-xl bg-[#faf7f2] p-3">
          {filtered.map(t=><button key={t.id} className={`rounded-full border px-3 py-1.5 text-left text-xs ${tasks.find(x=>x.id===t.id)?'border-red-700 bg-red-50 text-red-800':'border-black/10 bg-white hover:bg-black/5'}`} onClick={()=>addTask(t)} title={t.prompt}><strong>{t.id}</strong> {t.title}</button>)}
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold">Seleccionados ({tasks.length})</h3>
          {tasks.map(t=><div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-black/10 px-3 py-2"><div><div className="text-sm"><strong>{t.id}</strong> {t.title}</div><div className="text-xs text-black/55">{t.category} · {t.difficulty} · {t.output_mode}</div></div><button className="rounded-lg border border-black/15 px-2 py-1 text-xs" onClick={()=>removeTask(t.id)}>Quitar</button></div>)}
        </div>
        <div className="mt-4 flex gap-2"><input className="flex-1 rounded-lg border border-black/15 px-3 py-2 text-sm" value={custom} onChange={e=>setCustom(e.target.value)} placeholder="O escribe un reto personalizado..."/><button className="rounded-lg border border-black/15 px-3 py-2 text-sm" onClick={addCustom}>Añadir</button></div>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-xl font-bold">3. Correr batalla</h2>
        <label className="block text-sm font-medium">System prompt</label>
        <textarea className="mt-2 w-full rounded-xl border border-black/15 p-3 text-sm" value={systemPrompt} onChange={e=>setSystemPrompt(e.target.value)} rows={4}/>
        <div className="mt-4 flex items-center gap-3"><button className="rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-40" disabled={!tasks.length} onClick={startBattle}>Run battle</button><span className="text-sm text-black/60">Abre la vista de batalla y transmite respuestas en vivo.</span></div>
      </section>
    </main>
    {keyModal && <KeyModal onClose={()=>{setKeyModal(false); refreshModels();}} />}
    {settingsOpen && <SettingsModal onClose={()=>setSettingsOpen(false)} />}
    {historyOpen && <HistoryDrawer history={history} onClose={()=>setHistoryOpen(false)} onClear={()=>{localStorage.removeItem(HISTORY_KEY); setHistory([]);}} onOpen={(id)=>{window.location.href=`/battle?battle=${encodeURIComponent(id)}`;}} />}
  </div>;
}
