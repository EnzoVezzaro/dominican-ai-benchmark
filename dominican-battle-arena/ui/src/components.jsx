import React from 'react';
import {
  PROVIDERS,
  getProvider,
  loadKeys,
  saveKey,
  PUBLIC_MODELS_PROVIDERS,
  modelIdList,
} from './providers.js';

export const DEFAULT_SYSTEM =
  'Eres un asistente evaluado en el Dominican AI Benchmark. Responde con precisión cultural, claridad y respeto. Si algo depende de contexto dominicano, dilo explícitamente. No inventes hechos.';

export const HISTORY_KEY = 'dab.history.v1';
export const PENDING_BATTLE_KEY = 'dab.pendingBattle.v1';
export const MAX_HISTORY = 20;

export function makePanel(id, label) {
  return { id, label, provider: 'openai', model: 'gpt-4o', apiKey: '' };
}

export const INITIAL_PANELS = [makePanel('a', 'Modelo A'), makePanel('b', 'Modelo B')];

export function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveHistory(history) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
}

export function loadGithub() {
  return {};
}

export function Icon({ name, className = 'size-4' }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}

function availableProviders() {
  const keys = loadKeys();
  return PROVIDERS.filter(
    (p) => !p.needsKey || keys[p.id] || PUBLIC_MODELS_PROVIDERS.has(p.id) || p.local || p.free
  );
}

export function PanelConfig({
  panel,
  index = 0,
  liveModels,
  modelsLoading,
  onChange,
  onCopyAcc,
}) {
  const available = availableProviders();
  const currentProvider = getProvider(panel.provider);
  const providerAvailable = available.some((p) => p.id === panel.provider);
  const effectiveId = providerAvailable ? panel.provider : available[0]?.id || panel.provider;
  const effective = getProvider(effectiveId);
  const models = modelIdList(effectiveId, liveModels);
  const keys = loadKeys();
  const configured = !effective.needsKey || !!keys[effectiveId];

  function changeProvider(id) {
    const nextModels = modelIdList(id, liveModels);
    onChange({ ...panel, provider: id, model: nextModels[0] || '' });
  }

  return (
    <div
      className={`rounded-xl border p-4 ${
        index === 0
          ? 'border-red-700/30 bg-red-50/40'
          : 'border-black/10 bg-[#faf7f2]'
      }`}
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="rounded-md border border-black/15 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black/70">
          {panel.label}
        </span>
        {index > 0 && onCopyAcc && (
          <button
            type="button"
            onClick={onCopyAcc}
            title="Copiar configuración del Modelo A"
            className="rounded-md border border-black/15 px-2 py-0.5 text-[10px] text-black/60 hover:bg-black/5"
          >
            Copiar config
          </button>
        )}
        <span
          className={`ml-auto size-2 rounded-full ${configured ? 'bg-emerald-500' : 'bg-black/25'}`}
          title={configured ? 'Configurado' : 'Falta API key'}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-black/55">
            Proveedor
          </span>
          <select
            className="w-full rounded-lg border border-black/15 bg-white px-2.5 py-2 text-sm"
            value={effectiveId}
            onChange={(e) => changeProvider(e.target.value)}
          >
            {available.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-black/55">
            Modelo
            {modelsLoading && (
              <span className="inline-block size-3 animate-spin rounded-full border-2 border-black/15 border-t-red-700" />
            )}
          </span>
          <select
            className="w-full rounded-lg border border-black/15 bg-white px-2.5 py-2 text-sm"
            value={panel.model}
            onChange={(e) => onChange({ ...panel, model: e.target.value })}
          >
            {models.length === 0 && <option value={panel.model}>{panel.model || 'Sin modelos'}</option>}
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-2 text-[11px] text-black/50">
        {modelsLoading
          ? 'Cargando modelos del proveedor…'
          : liveModels?.length
            ? `${liveModels.length} modelos en vivo desde ${effective.label}`
            : effective.needsKey && !configured
              ? 'Sin API key — añádela en API keys'
              : `Lista offline de ${currentProvider.label}`}
      </p>
    </div>
  );
}

export function KeyModal({ onClose, onSaved }) {
  const [providerId, setProviderId] = React.useState(
    () => PROVIDERS.find((p) => p.needsKey)?.id || 'openai'
  );
  const [draft, setDraft] = React.useState('');
  const [keys, setKeys] = React.useState(loadKeys);
  const keyed = PROVIDERS.filter((p) => p.needsKey);

  function saveCurrent() {
    if (!draft.trim()) return;
    saveKey(providerId, draft.trim());
    setKeys(loadKeys());
    setDraft('');
    onSaved?.();
  }

  function removeKey(id) {
    saveKey(id, '');
    setKeys(loadKeys());
    onSaved?.();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-black/10 bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">API keys</h2>
            <p className="text-xs text-black/55">
              Las llaves se guardan solo en este navegador y se envían únicamente al proveedor.
            </p>
          </div>
          <button className="rounded-md px-2 py-1 text-black/50 hover:bg-black/5" onClick={onClose} aria-label="Cerrar">
            <Icon name="x" />
          </button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_1.4fr]">
          <label className="block">
            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-black/55">Proveedor</span>
            <select
              className="w-full rounded-lg border border-black/15 bg-white px-2.5 py-2 text-sm"
              value={providerId}
              onChange={(e) => {
                setProviderId(e.target.value);
                setDraft(loadKeys()[e.target.value] || '');
              }}
            >
              {keyed.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-black/55">
              API key {keys[providerId] ? '(guardada)' : ''}
            </span>
            <input
              type="password"
              className="w-full rounded-lg border border-black/15 px-2.5 py-2 font-mono text-sm"
              placeholder={`${getProvider(providerId).label} API key…`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoComplete="off"
            />
          </label>
        </div>
        <button className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white" onClick={saveCurrent}>
          Guardar key
        </button>

        <div className="mt-5 border-t border-black/10 pt-4">
          <h3 className="text-sm font-bold">Proveedores conectados</h3>
          {Object.keys(keys).length === 0 ? (
            <p className="mt-2 text-xs text-black/50">Aún no hay proveedores conectados.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {keyed.filter((p) => keys[p.id]).map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-lg border border-black/10 px-3 py-2 text-sm">
                  <span>{p.label}</span>
                  <button className="text-xs text-red-700 hover:underline" onClick={() => removeKey(p.id)}>
                    Eliminar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Ajustes</h2>
          <button className="rounded-md px-2 py-1 text-black/50 hover:bg-black/5" onClick={onClose} aria-label="Cerrar">
            <Icon name="x" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm text-black/70">
          <p>
            Esta arena corre en tu máquina. Los retos provienen del Dominican AI Benchmark
            (90 desafíos) y las respuestas se transmiten en vivo desde el servidor local.
          </p>
          <div className="rounded-lg border border-black/10 bg-[#faf7f2] p-3 text-xs">
            <div className="font-bold text-black">Servidor local</div>
            <div className="mt-1">Inicia con:</div>
            <code className="mt-1 block rounded bg-black/5 px-2 py-1 font-mono">
              node dominican-battle-arena/src/index.cjs
            </code>
          </div>
          <button
            className="rounded-lg border border-black/15 px-3 py-1.5 text-xs hover:bg-black/5"
            onClick={() => {
              localStorage.removeItem(HISTORY_KEY);
              localStorage.removeItem(PENDING_BATTLE_KEY);
              window.location.reload();
            }}
          >
            Borrar historial y datos locales de batalla
          </button>
        </div>
      </div>
    </div>
  );
}

export function HistoryDrawer({ history, onClose, onClear, onOpen }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true">
      <div className="flex h-full w-full max-w-md flex-col bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Historial</h2>
          <button className="rounded-md px-2 py-1 text-black/50 hover:bg-black/5" onClick={onClose} aria-label="Cerrar">
            <Icon name="x" />
          </button>
        </div>
        <div className="mt-4 flex-1 space-y-2 overflow-y-auto">
          {(!history || history.length === 0) && (
            <p className="text-sm text-black/50">Todavía no hay batallas guardadas.</p>
          )}
          {(history || []).map((h) => (
            <button
              key={h.id}
              className="block w-full rounded-xl border border-black/10 p-3 text-left hover:bg-[#faf7f2]"
              onClick={() => onOpen(h.id)}
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate text-sm">{h.title || 'Batalla'}</strong>
                <span className="text-[10px] uppercase tracking-wider text-black/45">{h.status || ''}</span>
              </div>
              <div className="mt-1 text-xs text-black/50">
                {new Date(h.ts || Date.now()).toLocaleString()}
              </div>
              {h.summary && <div className="mt-1 text-xs text-black/55">{h.summary}</div>}
            </button>
          ))}
        </div>
        {(history || []).length > 0 && (
          <button className="mt-3 rounded-lg border border-black/15 px-3 py-2 text-xs text-red-700" onClick={onClear}>
            Limpiar historial
          </button>
        )}
      </div>
    </div>
  );
}
