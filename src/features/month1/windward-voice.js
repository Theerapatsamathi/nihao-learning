import { transcribeAudioWithChirp2 } from '../../modules/gcp-ai.js';

export function windwardVoiceSupported(env = globalThis) {
  return Boolean(env.SpeechRecognition || env.webkitSpeechRecognition || (env.navigator?.mediaDevices?.getUserMedia && env.MediaRecorder));
}

// Independent session with explicit cancellation. Only final recognition results can grade a turn.
export function startWindwardVoice({ onStatus, onResult, onError, captureAudio = false, env = globalThis, duration = 10000, transcribe = transcribeAudioWithChirp2 } = {}) {
  let cancelled = false, finished = false, processing = false, stream, recorder, recognition, timer;
  let transcript = '';
  const chunks = [];
  const SR = env.SpeechRecognition || env.webkitSpeechRecognition;
  const release = () => { clearTimeout(timer); stream?.getTracks().forEach(track => track.stop()); stream = null; };
  const fail = message => {
    if (cancelled || finished) return;
    finished = true; release();
    try { recognition?.abort(); } catch { /* already ended */ }
    try { if (recorder?.state === 'recording') recorder.stop(); } catch { /* already ended */ }
    onError?.(message);
  };
  const finish = async () => {
    if (cancelled || finished || processing) return;
    processing = true; clearTimeout(timer);
    if (recorder?.state === 'recording') {
      await new Promise(resolve => { recorder.onstop = resolve; recorder.stop(); });
    }
    release();
    if (cancelled || finished) return;
    const audioBlob = chunks.length ? new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' }) : null;
    try {
      if (!transcript && !SR && audioBlob) {
        onStatus?.('กำลังถอดเสียง · เวลาการต่อสู้หยุดอยู่');
        let timeout;
        try {
          const result = await Promise.race([transcribe(audioBlob, 'en-US'), new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('timeout')), 15000); })]);
          transcript = String(result?.transcript || '').trim();
        } finally { clearTimeout(timeout); }
      }
      if (cancelled || finished) return;
      if (!transcript) { processing = false; fail('ยังไม่ได้ยินคำพูดชัดเจน ลองใหม่ได้โดยไม่เสียพลัง'); return; }
      finished = true;
      onResult?.({ transcript, audioBlob, engine: SR ? 'web-speech' : 'cloud-stt' });
    } catch { processing = false; fail('บริการถอดเสียงยังไม่พร้อม ลองใหม่หรือเลือกฝึกพิมพ์ โดยผลการพูดยังคงรอทดสอบ'); }
  };
  const stop = () => {
    if (cancelled || finished) return;
    if (recognition) { try { recognition.stop(); } catch { finish(); } }
    else finish();
  };
  const start = async () => {
    try {
      if ((!SR || captureAudio) && env.navigator?.mediaDevices?.getUserMedia && env.MediaRecorder) {
        stream = await env.navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) { release(); return; }
        const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(type => env.MediaRecorder.isTypeSupported?.(type));
        recorder = mimeType ? new env.MediaRecorder(stream, { mimeType }) : new env.MediaRecorder(stream);
        recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
        recorder.onerror = () => fail('ไมโครโฟนหยุดทำงาน ลองเปิดใหม่อีกครั้ง');
        recorder.start();
      }
      if (cancelled) return;
      if (SR) {
        recognition = new SR(); recognition.lang = 'en-US'; recognition.interimResults = true; recognition.continuous = false;
        recognition.onresult = event => {
          if (cancelled || finished) return;
          const finals = [], interim = [];
          for (let i = 0; i < event.results.length; i++) {
            const result = event.results[i], text = result[0]?.transcript || '';
            (result.isFinal ? finals : interim).push(text);
          }
          if (finals.length) transcript = finals.join(' ').trim();
          onStatus?.(`ได้ยินว่า: ${finals.join(' ') || interim.join(' ')}${finals.length ? '' : '…'}`);
        };
        recognition.onend = finish;
        recognition.onerror = event => {
          const message = event.error === 'not-allowed' || event.error === 'service-not-allowed' ? 'กรุณาอนุญาตไมโครโฟนก่อนเริ่มพูด' : event.error === 'no-speech' ? 'ยังไม่ได้ยินเสียง ลองใหม่ได้โดยไม่เสียพลัง' : 'การรับเสียงขัดข้อง ลองใหม่หรือฝึกพิมพ์ก่อนได้';
          fail(message);
        };
        recognition.start();
      } else if (!recorder) { fail('อุปกรณ์นี้ยังไม่รองรับไมโครโฟน เลือกโหมดเงียบหรือฝึกพิมพ์ได้'); return; }
      if (!finished) { onStatus?.('กำลังฟัง · พูดแล้วกดหยุด หรือรอได้สูงสุด 10 วินาที'); timer = setTimeout(stop, duration); }
    } catch { fail('เปิดไมโครโฟนไม่ได้ ตรวจสิทธิ์การใช้งานแล้วลองใหม่ได้'); }
  };
  queueMicrotask(start);
  return { stop, cancel() { cancelled = true; release(); try { recognition?.abort(); } catch {} try { if (recorder?.state === 'recording') recorder.stop(); } catch {} } };
}
