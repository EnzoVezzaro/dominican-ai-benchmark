async function request(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `${res.status} ${res.statusText}`);
  return body;
}

export function health() {
  return request('/api/health');
}

export function loadChallenges() {
  return request('/api/challenges');
}

export function saveReport(report) {
  return request('/api/report', { method: 'POST', body: JSON.stringify(report) });
}

export function loadReport(id) {
  return request(`/api/report?id=${encodeURIComponent(id)}`);
}

/**
 * Stream one model completion from the local arena server.
 * The server emits NDJSON lines: {type:'delta', text}, {type:'done', output},
 * or {type:'error', message}.
 */
export async function streamChat(body, { signal, onEvent } = {}) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status} ${res.statusText}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let final = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line) continue;
      let evt;
      try {
        evt = JSON.parse(line);
      } catch {
        continue;
      }
      if (evt.type === 'error') throw new Error(evt.message || 'error');
      if (evt.type === 'done') final = evt;
      onEvent?.(evt);
    }
  }
  return final;
}
