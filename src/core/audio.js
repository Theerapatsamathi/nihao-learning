export function createChime({ emit, isEnabled, pandaReact }) {
  let audioCtx = null;
  return function playChime(type, noEvent = false) {
    if (!noEvent && type === 'ok') emit('answer', { correct: true });
    else if (!noEvent && type === 'err') emit('answer', { correct: false });
    if (!isEnabled()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const playTone = (freq, start, dur, vol = 0.06) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(start); osc.stop(start + dur + 0.02);
      };
      if (type === 'ok') { playTone(587.33, now, 0.12, 0.055); playTone(880, now + 0.07, 0.18, 0.06); }
      else if (type === 'err') { playTone(260, now, 0.16, 0.05); pandaReact?.('encourage'); }
      else if (type === 'levelup') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, now + i * 0.08, 0.24, 0.07));
    } catch { /* audio errors must never block learning */ }
  };
}
