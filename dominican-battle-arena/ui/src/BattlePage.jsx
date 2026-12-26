import React, { useEffect, useRef, useState } from 'react';
import { getProvider, loadKeys, estimateCost } from './providers.js';
import { estimateUsage } from './estimate.js';
import { checkSuccess } from './tasks.js';
import { loadReport, saveReport, streamChat } from './api.js';
import {
  Icon,
  PENDING_BATTLE_KEY,
  loadHistory,
  saveHistory,
} from './components.jsx';
import IconSprite from './icons.jsx';

const PANEL_TIMEOUT_MS = 120000;
const IDLE_TIMEOUT_MS = 45000;

const systemPrompt = (battle) =>
  battle?.systemPrompt ||
  'Eres un asistente evaluado en el Dominican AI Benchmark. Responde con precisión y claridad.';

function loadPendingBattle() {
  try {
    return JSON.parse(localStorage.getItem(PENDING_BATTLE_KEY) || 'null');
  } catch {
    return null;
  }
}

function upsertHistory(patch) {
  const h = loadHistory();
  const idx = h.findIndex((x) => x.id === patch.id);
  if (idx >= 0) h[idx] = { ...h[idx], ...patch, ts: h[idx].ts || patch.ts };
  else h.unshift(patch);
  saveHistory(h);
}

export default function BattlePage() {
  const [viewReportId] = useState(
    () => new URLSearchParams(window.location.search).get('battle')
  );
  const [battle, setBattle] = useState(() => (viewReportId ? null : loadPendingBattle()));
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState(() => (viewReportId ? 'loading' : 'idle'));
  const [error, setError] = useState('');
  const [blind, setBlind] = useState(true);

  const abortRef = useRef(new Set());
  const stopRef = useRef(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!viewReportId) return;
    (async () => {
      try {
        const report = await loadReport(viewReportId);
        setBattle(report.battle || report);
        setResults(report.results || []);
        setStatus(report.status || 'done');
      } catch (err) {
        setError(err.message || String(err));
        setStatus('error');
      }
    })();
  }, [viewReportId]);

  async function runPanel(panel, task, onDelta) {
    const provider = getProvider(panel.provider);
    const key = panel.apiKey || loadKeys()[panel.provider];
    if (provider.needsKey && !key) {
      throw new Error(`Falta API key para ${provider.label}`);
    }

    const controller = new AbortController();
    abortRef.current.add(controller);
    const startedAt = Date.now();
    let firstTokenAt = null;
    let output = '';
    let lastChunkAt = Date.now();

    const consume = streamChat(
      {
        provider: panel.provider,
        model: panel.model,
        apiKey: key || '',
        system: systemPrompt(battle),
        prompt: task.prompt,
      },
      {
        signal: controller.signal,
        onEvent(evt) {
          if (evt.type !== 'delta') return;
          if (firstTokenAt == null) firstTokenAt = Date.now();
          output += evt.text || '';
          lastChunkAt = Date.now();
          onDelta(output);
        },
      }
    );

    let watchdog;
    const guard = new Promise((_, reject) => {
      watchdog = setInterval(() => {
        if (Date.now() - lastChunkAt > IDLE_TIMEOUT_MS) {
          reject(new Error('El modelo dejó de responder (timeout de inactividad).'));
        } else if (Date.now() - startedAt > PANEL_TIMEOUT_MS) {
          reject(new Error('Tiempo máximo de respuesta excedido.'));
        }
      }, 1000);
    });

    try {
      const done = await Promise.race([consume, guard]);
      const finishedAt = Date.now();
      const finalOutput = done?.output ?? output;
      return {
        status: 'done',
        output: finalOutput,
        timeMs: finishedAt - startedAt,
        ttftMs: firstTokenAt ? firstTokenAt - startedAt : null,
        model: panel.model,
        provider: panel.provider,
        success: checkSuccess(finalOutput, task),
      };
    } finally {
      clearInterval(watchdog);
      abortRef.current.delete(controller);
      try {
        controller.abort();
      } catch {
        // ignore
      }
    }
  }

  async function start() {
    if (!battle || startedRef.current) return;
    startedRef.current = true;
    stopRef.current = false;
    setStatus('running');
    setError('');

    upsertHistory({
      id: battle.id,
      ts: battle.ts || Date.now(),
      status: 'running',
      title:
        battle.tasks?.length > 1
          ? `${battle.tasks.length} retos`
          : battle.tasks?.[0]?.title || 'Batalla',
    });

    const rounds = [];
    for (let i = 0; i < (battle.tasks || []).length; i++) {
      if (stopRef.current) break;
      const task = battle.tasks[i];
      const round = { task, panels: {} };
      setResults((prev) => {
        const next = [...prev];
        next[i] = round;
        return next;
      });

      const push = () =>
        setResults((prev) => {
          const next = [...prev];
          next[i] = { ...round, panels: { ...round.panels } };
          return next;
        });

      await Promise.all(
        (battle.panels || []).map(async (panel) => {
          round.panels[panel.id] = {
            status: 'running',
            output: '',
            model: panel.model,
            provider: panel.provider,
            timeMs: 0,
          };
          push();
          try {
            const res = await runPanel(panel, task, (text) => {
              round.panels[panel.id] = {
                ...(round.panels[panel.id] || {}),
                status: 'running',
                output: text,
              };
              push();
            });
            const usage = estimateUsage({
              system: systemPrompt(battle),
              prompt: task.prompt,
              output: res.output,
            });
            round.panels[panel.id] = {
              ...res,
              ...usage,
              cost: estimateCost(panel.model, usage.inputTokens, usage.outputTokens, panel.provider),
            };
          } catch (err) {
            if (stopRef.current) {
              round.panels[panel.id] = {
                ...(round.panels[panel.id] || {}),
                status: 'stopped',
                error: 'Detenido',
              };
            } else {
              round.panels[panel.id] = {
                status: 'error',
                output: '',
                error: err?.message || 'Error desconocido',
                model: panel.model,
                provider: panel.provider,
                timeMs: 0,
              };
            }
          }
          push();
        })
      );
      rounds.push(round);
    }

    const finalStatus = stopRef.current ? 'stopped' : 'done';
    setStatus(finalStatus);

    const report = {
      id: battle.id,
      battle,
      results: rounds,
      status: finalStatus,
      ts: battle.ts || Date.now(),
    };
    upsertHistory({
      id: battle.id,
      status: finalStatus,
      summary: `${battle.panels?.length || 0} modelos · ${battle.tasks?.length || 0} retos`,
    });
    try {
      await saveReport(report);
    } catch {
      // Saving the report is best-effort; the battle still finished locally.
    }
  }

  useEffect(() => {
    if (!viewReportId && battle && status === 'idle') start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle]);

  function stop() {
    stopRef.current = true;
    for (const c of abortRef.current) {
      try {
        c.abort();
      } catch {
        // ignore
      }
    }
    setStatus('stopped');
  }

  const panels = battle?.panels || [];
  const tasks = battle?.tasks || [];
  const rounds = results.length
    ? results
    : tasks.map((task) => ({ task, panels: {} }));

  const labelFor = (p, idx) => (blind ? `Modelo ${String.fromCharCode(65 + idx)}` : p.label);

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#1f2937]">
      <IconSprite />
      <header className="sticky top-0 z-20 border-b border-black/10 bg-[#faf7f2]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🇩🇴</div>
            <div>
              <div className="text-[10px] font-bold tracking-[0.22em] text-red-700">
                DOMINICAN AI BENCHMARK
              </div>
              <h1 className="text-2xl font-black tracking-tight">Batalla en vivo</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="rounded-lg border border-black/15 px-3 py-2 text-sm hover:bg-black/5"
              onClick={() => setBlind((b) => !b)}
            >
              {blind ? 'Revelar modelos' : 'Modo ciego'}
            </button>
            {status === 'running' ? (
              <button
                className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white"
                onClick={stop}
              >
                Detener
              </button>
            ) : (
              <a
                className="rounded-lg border border-black/15 px-3 py-2 text-sm hover:bg-black/5"
                href="/"
              >
                Nueva batalla
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-5 py-6">
        <section className="rounded-2xl border border-black/10 bg-white p-4 text-sm shadow-sm">
          <span className="font-semibold">Estado:</span> {status} · {tasks.length} reto(s) ·{' '}
          {panels.length} modelos
          {error && <div className="mt-2 rounded-lg bg-red-50 p-2 text-red-700">{error}</div>}
        </section>

        {rounds.map((round, i) => (
          <section key={round.task?.id || i} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">
                  {round.task?.id ? `${round.task.id} — ` : ''}
                  {round.task?.title || 'Reto'}
                </h2>
                <div className="text-xs text-black/50">
                  {round.task?.category} · {round.task?.difficulty}
                </div>
              </div>
            </div>
            <p className="mt-3 rounded-xl bg-[#faf7f2] p-3 text-sm leading-relaxed">
              {round.task?.prompt}
            </p>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {panels.map((p, idx) => {
                const r = round.panels?.[p.id] || { status: 'pending', output: '' };
                const shownModel = blind && !p.model ? p.model : r.model || p.model;
                return (
                  <article key={p.id} className="flex min-w-0 flex-col rounded-xl border border-black/10">
                    <div className="flex items-center gap-2 border-b border-black/10 px-3 py-2">
                      <strong className="text-sm">{labelFor(p, idx)}</strong>
                      {!blind && (
                        <span className="text-xs text-black/50">
                          {p.provider} · {p.model}
                        </span>
                      )}
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          r.status === 'done'
                            ? 'bg-emerald-50 text-emerald-700'
                            : r.status === 'error'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-black/5 text-black/55'
                        }`}
                      >
                        {r.status || 'pending'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-[11px] text-black/50">
                      <span>{shownModel || '—'}</span>
                      {r.timeMs > 0 && <span>{(r.timeMs / 1000).toFixed(1)}s</span>}
                      {r.ttftMs != null && <span>TTFT {(r.ttftMs / 1000).toFixed(2)}s</span>}
                      {typeof r.cost === 'number' && <span>${r.cost.toFixed(4)}</span>}
                      {r.inputTokens != null && (
                        <span>
                          {r.inputTokens} in / {r.outputTokens} out (est.)
                        </span>
                      )}
                    </div>
                    {r.error && (
                      <div className="mx-3 mb-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                        {r.error}
                      </div>
                    )}
                    <pre className="min-h-24 flex-1 overflow-auto whitespace-pre-wrap px-3 pb-3 font-sans text-sm leading-relaxed">
                      {r.output || (r.status === 'running' ? 'Generando…' : '—')}
                    </pre>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
