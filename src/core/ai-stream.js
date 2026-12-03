// Progressive SSE / JSON Streaming Client for AI Tutor & Roleplay
// Renders live partial Chinese/Pinyin/Thai fields as tokens arrive from Gemini (`generateContentStream`)
// and triggers first-sentence TTS prefetch before the full JSON finishes, while falling back cleanly
// to standard JSON responses when a proxy or environment buffers the stream.

/**
 * Extracts partial string fields (e.g. "hz", "py", "th") from an incomplete JSON buffer.
 */
export function extractPartialJsonFields(rawBuffer = '', keys = ['hz', 'py', 'th', 'tip', 'correction']) {
  const out = {};
  const str = String(rawBuffer || '');
  if (!str) return out;

  for (const key of keys) {
    const marker = `"${key}"`;
    const idx = str.indexOf(marker);
    if (idx === -1) continue;
    const colonIdx = str.indexOf(':', idx + marker.length);
    if (colonIdx === -1) continue;

    let i = colonIdx + 1;
    while (i < str.length && /\s/.test(str[i])) i++;
    if (str[i] !== '"') continue;
    i++; // opening quote

    let val = '';
    let closed = false;
    while (i < str.length) {
      const ch = str[i];
      if (ch === '\\') {
        const next = str[i + 1];
        if (next === undefined) break;
        if (next === 'n') val += '\n';
        else if (next === 't') val += '\t';
        else if (next === '"' || next === '\\' || next === '/') val += next;
        else if (next === 'u' && i + 5 < str.length) {
          const hex = str.slice(i + 2, i + 6);
          if (/^[0-9a-fA-F]{4}$/.test(hex)) {
            val += String.fromCharCode(parseInt(hex, 16));
            i += 6;
            continue;
          }
        } else {
          val += next;
        }
        i += 2;
        continue;
      }
      if (ch === '"') {
        closed = true;
        break;
      }
      val += ch;
      i++;
    }
    if (val) {
      out[key] = val;
      out[`_${key}Complete`] = closed;
    }
  }
  return out;
}

/**
 * Extracts the first complete Chinese clause/sentence if sentence-ending punctuation is present.
 */
export function extractFirstCompleteSentence(hzText = '') {
  const m = String(hzText || '').match(/^([^。！？!?]+[。！？!?])/);
  return m ? m[1].trim() : '';
}

/**
 * Sends a POST request with `stream: true` and invokes `onPartial(partialFields)` on live SSE chunks,
 * returning the final parsed JSON payload `{ ok, status, data }`.
 */
export async function postStreamingAiJson(url, body, { onPartial, onFirstSentence, headers = {} } = {}) {
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream, application/json',
      ...headers
    },
    body: JSON.stringify({ ...body, stream: true })
  });

  const ctype = String(res.headers.get('content-type') || '').toLowerCase();
  if (!res.ok || !ctype.includes('text/event-stream') || !res.body) {
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data.ok !== false, status: res.status, data };
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let sseBuf = '';
  let rawJsonAcc = '';
  let finalData = null;
  let firstSentenceFired = false;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    sseBuf += decoder.decode(value, { stream: true });

    let sepIdx;
    while ((sepIdx = sseBuf.indexOf('\n\n')) !== -1) {
      const block = sseBuf.slice(0, sepIdx);
      sseBuf = sseBuf.slice(sepIdx + 2);
      const dataLines = block
        .split('\n')
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trim());
      if (!dataLines.length) continue;

      for (const payloadStr of dataLines) {
        if (!payloadStr || payloadStr === '[DONE]') continue;
        let evt;
        try { evt = JSON.parse(payloadStr); } catch { continue; }

        if (evt.type === 'delta' && typeof evt.text === 'string') {
          rawJsonAcc += evt.text;
          const partial = extractPartialJsonFields(rawJsonAcc);
          if (onPartial && Object.keys(partial).length > 0) {
            onPartial(partial);
          }
          if (!firstSentenceFired && onFirstSentence && partial.hz) {
            const first = partial._hzComplete ? partial.hz : extractFirstCompleteSentence(partial.hz);
            if (first && first.length >= 2) {
              firstSentenceFired = true;
              onFirstSentence(first);
            }
          }
        } else if (evt.type === 'done') {
          finalData = evt;
        } else if (evt.type === 'error') {
          return { ok: false, status: 500, data: { ok: false, error: evt.error || 'AI stream failed' } };
        }
      }
    }
  }

  if (finalData) {
    return { ok: true, status: 200, data: finalData };
  }
  if (rawJsonAcc.trim()) {
    try {
      const parsed = JSON.parse(rawJsonAcc.trim());
      return { ok: true, status: 200, data: { ok: true, reply: parsed } };
    } catch { /* fall through */ }
  }
  return { ok: false, status: 502, data: { ok: false, error: 'Incomplete AI stream' } };
}
