import { parseLocalSpokespeople, SPOKESPEOPLE_SOURCE } from './localSpokespeople';

export async function readLocalSpokespeople(fetchImpl: typeof fetch = fetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    // Workers reject redirect "error" before sending; refuse 3xx explicitly instead.
    const response = await fetchImpl(SPOKESPEOPLE_SOURCE, { signal: controller.signal, redirect: 'manual', headers: { Accept: 'text/html' } });
    if (response.status >= 300 && response.status < 400) { await response.body?.cancel(); throw new Error('Woordvoerdersbron verwijst door'); }
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html') || !response.body) throw new Error('Woordvoerdersbron niet beschikbaar');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let html = '', size = 0;
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > 2_000_000) throw new Error('Woordvoerdersbron is te groot');
        html += decoder.decode(chunk.value, { stream: true });
      }
      html += decoder.decode();
      return { people: parseLocalSpokespeople(html), source: SPOKESPEOPLE_SOURCE };
    } finally { await reader.cancel(); }
  } finally { clearTimeout(timeout); }
}