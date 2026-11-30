// Chinese Guofeng Lofi (国风 Lo-Fi) Web Audio Studio Engine:
// - 5 Authentic Chinese Lofi Stations with lookahead-scheduled grooves, warm Rhodes chords,
//   stereo courtyard delay, and synthesized Chinese instruments (Guzheng, Dizi, Guqin, Pipa, Erhu)
// - 6 Mixable Chinese Ambient Layers (Eave Rain, Hot Tea Pour, Wind Chimes, Bamboo Breeze, Hearth Fire, Vinyl Dust)
// - Independent Music & Ambient volume controls

export const LOFI_STATIONS = [
  {
    id: 'jiangnan-guzheng',
    icon: '🏮',
    label: 'เจียงหนาน กู่เจิง Lofi',
    short: 'กู่เจิง Lofi',
    sub: '古筝 · 72 BPM · บีทนุ่ม + พิณกู่เจิงพลิ้วๆ',
    bpm: 72,
    hasBeat: true
  },
  {
    id: 'bamboo-dizi',
    icon: '🎋',
    label: 'ขลุ่ยไผ่ตี๋จื่อ Chillhop',
    short: 'ขลุ่ยไผ่ Lofi',
    sub: '笛子 · 68 BPM · ขลุ่ยไม้ไผ่จีนคลอบีทยามค่ำ',
    bpm: 68,
    hasBeat: true
  },
  {
    id: 'zen-guqin',
    icon: '🌙',
    label: 'กู่ฉินโบราณ สมาธิลึก',
    short: 'กู่ฉิน สมาธิ',
    sub: '古琴 · ไร้เสียงกลอง · สงบนิ่งสไตล์ห้องหนังสือจีน',
    bpm: 56,
    hasBeat: false
  },
  {
    id: 'shanghai-pipa',
    icon: '🌸',
    label: 'คาเฟ่เซี่ยงไฮ้ ผีผา Lofi',
    short: 'ผีผา คาเฟ่',
    sub: '琵琶 · 78 BPM · ผีผาจังหวะชิล + เปียโนอุ่นๆ',
    bpm: 78,
    hasBeat: true
  },
  {
    id: 'erhu-moon',
    icon: '🏔️',
    label: 'ซอเอ้อร์หู แสงจันทร์',
    short: 'เอ้อร์หู ชิล',
    sub: '二胡 · 62 BPM · เมโลดี้ซอจีนละมุนชวนฝัน',
    bpm: 62,
    hasBeat: true
  },
  {
    id: 'off',
    icon: '🔇',
    label: 'ปิดเพลงหลัก (เฉพาะเสียงธรรมชาติ)',
    short: 'ปิดเพลง',
    sub: 'ฟังเฉพาะเสียงฝน ชาร้อน หรือกระดิ่งลม',
    bpm: 68,
    hasBeat: false
  }
];

export const AMBIENT_CHANNELS = [
  { id: 'rain', icon: '🌧️', label: 'ฝนชายคากระเบื้องจีน', sub: 'Eave Rain' },
  { id: 'tea', icon: '🍵', label: 'รินน้ำชาร้อน & กาชา', sub: 'Warm Tea Kettle' },
  { id: 'chimes', icon: '🎐', label: 'กระดิ่งลมชายคา (风铃)', sub: 'Jade Wind Chimes' },
  { id: 'wind', icon: '🎋', label: 'ลมพัดป่าไผ่', sub: 'Bamboo Breeze' },
  { id: 'fire', icon: '🔥', label: 'เตาผิงไฟอุ่น', sub: 'Cozy Hearth' },
  { id: 'vinyl', icon: '💿', label: 'แผ่นเสียงไวนิล', sub: 'Lo-Fi Vinyl Dust' }
];

// 4-bar Guofeng Pentatonic Progression (Fmaj9 -> G6 -> Em7 -> Am9)
// Melody notes strictly use Gong/Yu Pentatonic (C, D, E, G, A across octaves)
const PROGRESSION = [
  {
    bass: 87.31, // F2
    chord: [174.61, 220.0, 261.63, 329.63, 392.0],
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]
  },
  {
    bass: 98.0, // G2
    chord: [196.0, 246.94, 293.66, 392.0, 440.0],
    scale: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99]
  },
  {
    bass: 82.41, // E2
    chord: [164.81, 246.94, 293.66, 392.0],
    scale: [261.63, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]
  },
  {
    bass: 110.0, // A2
    chord: [220.0, 261.63, 329.63, 392.0, 493.88],
    scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
  }
];

const CHIME_NOTES = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

export function createChineseLofiStudio() {
  let ctx = null;
  let musicBus = null;
  let delayInput = null;
  let ambientBus = null;
  let noiseBuf = null;

  let musicVolume = 0.46;
  let ambientVolume = 0.42;
  let stationId = 'jiangnan-guzheng';
  let isRunning = false;

  // Sequencer state
  let seqTimer = null;
  let nextStepTime = 0;
  let stepIndex = 0;
  let melodyCursor = 2;

  // Ambient state
  const ambientState = {
    rain: false,
    tea: false,
    chimes: false,
    wind: false,
    fire: false,
    vinyl: false
  };
  const ambientStoppers = {};

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3;
      comp.connect(ctx.destination);

      musicBus = ctx.createGain();
      musicBus.gain.value = musicVolume;
      musicBus.connect(comp);

      // Warm courtyard stereo echo send for Chinese instruments
      delayInput = ctx.createGain();
      delayInput.gain.value = 0.28;
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const fb = ctx.createGain();
      fb.gain.value = 0.26;
      const dlp = ctx.createBiquadFilter();
      dlp.type = 'lowpass';
      dlp.frequency.value = 1450;
      delayInput.connect(delay);
      delay.connect(dlp);
      dlp.connect(fb);
      fb.connect(delay);
      dlp.connect(musicBus);

      ambientBus = ctx.createGain();
      ambientBus.gain.value = ambientVolume;
      ambientBus.connect(comp);

      // Shared 3-second white-noise buffer for drums, breath, and ambience
      const len = ctx.sampleRate * 3;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  // --- Drum & Warm Lo-Fi Backing Voices ---
  function triggerKick(t) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(112, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(g);
    g.connect(musicBus);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  function triggerRimSnare(t) {
    // Soft woodblock/rim body
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(215, t);
    osc.frequency.exponentialRampToValueAtTime(125, t + 0.06);
    og.gain.setValueAtTime(0.11, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(og);
    og.connect(musicBus);
    osc.start(t);
    osc.stop(t + 0.1);

    // Muted brush snap
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 1.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.09, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(musicBus);
    src.start(t, Math.random() * 1.5, 0.14);
  }

  function triggerHat(t, accent = false) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 5800;
    hp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(accent ? 0.042 : 0.024, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);
    src.connect(hp);
    hp.connect(g);
    g.connect(musicBus);
    src.start(t, Math.random() * 2.0, 0.07);
  }

  function triggerWarmChord(freqs, bassFreq, t, dur) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(0.055, t + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0015, t + dur);
    lp.connect(env);
    env.connect(musicBus);

    // Warm sub bass
    const bass = ctx.createOscillator();
    const bg = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(bassFreq, t);
    bg.gain.setValueAtTime(0.001, t);
    bg.gain.linearRampToValueAtTime(0.13, t + 0.08);
    bg.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.92);
    bass.connect(bg);
    bg.connect(musicBus);
    bass.start(t);
    bass.stop(t + dur);

    freqs.forEach((f, idx) => {
      const o = ctx.createOscillator();
      o.type = idx % 2 === 0 ? 'sine' : 'triangle';
      // Subtle Lo-Fi tape detune
      o.frequency.setValueAtTime(f * (1 + (idx - 2) * 0.0012), t);
      o.connect(lp);
      o.start(t + idx * 0.022);
      o.stop(t + dur + 0.04);
    });
  }

  // --- 5 Authentic Chinese Lead Instruments ---
  function playGuzheng(freq, t, dur = 2.4, amp = 0.17) {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq * 0.996, t);
    o1.frequency.exponentialRampToValueAtTime(freq, t + 0.035); // subtle string bend
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, t);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2900, t);
    lp.frequency.exponentialRampToValueAtTime(480, t + dur);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(amp, t + 0.016);
    env.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    o1.connect(lp);
    o2.connect(lp);
    lp.connect(env);
    env.connect(musicBus);
    env.connect(delayInput);

    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.04);
    o2.stop(t + dur + 0.04);
  }

  function playDiziFlute(freq, t, dur = 1.6, amp = 0.14) {
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'sine';
    // Chinese flute grace slide (Huayin) into target note
    osc.frequency.setValueAtTime(freq * 0.94, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.09);

    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, t);
    const hg = ctx.createGain();
    hg.gain.value = 0.22;

    vib.frequency.value = 5.2;
    vibGain.gain.setValueAtTime(0, t);
    vibGain.gain.linearRampToValueAtTime(freq * 0.011, t + 0.25);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    lp.type = 'lowpass';
    lp.frequency.value = 2100;

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(amp, t + 0.12);
    env.gain.setValueAtTime(amp * 0.85, t + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);

    // Subtle bamboo breath chiff
    const breath = ctx.createBufferSource();
    breath.buffer = noiseBuf;
    const bbp = ctx.createBiquadFilter();
    bbp.type = 'bandpass';
    bbp.frequency.value = freq * 2.5;
    bbp.Q.value = 3.5;
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.024, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    breath.connect(bbp);
    bbp.connect(bg);
    bg.connect(musicBus);

    osc.connect(lp);
    harm.connect(hg);
    hg.connect(lp);
    lp.connect(env);
    env.connect(musicBus);
    env.connect(delayInput);

    osc.start(t);
    harm.start(t);
    vib.start(t);
    breath.start(t, Math.random(), 0.18);
    osc.stop(t + dur + 0.05);
    harm.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
  }

  function playGuqinDeep(freq, t, isHarmonic = false) {
    const dur = isHarmonic ? 3.2 : 4.2;
    const targetFreq = isHarmonic ? freq * 2 : freq * 0.5;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    o1.type = isHarmonic ? 'sine' : 'triangle';
    o1.frequency.setValueAtTime(targetFreq, t);
    if (!isHarmonic) {
      // Subtle Yin-Nao string slide
      o1.frequency.linearRampToValueAtTime(targetFreq * 1.018, t + 0.55);
      o1.frequency.linearRampToValueAtTime(targetFreq, t + 1.25);
    }
    o2.type = 'sine';
    o2.frequency.setValueAtTime(targetFreq * (isHarmonic ? 2 : 1.5), t);
    const o2g = ctx.createGain();
    o2g.gain.value = isHarmonic ? 0.18 : 0.25;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isHarmonic ? 2400 : 980, t);
    lp.frequency.exponentialRampToValueAtTime(280, t + dur);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(isHarmonic ? 0.13 : 0.22, t + 0.028);
    env.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    o1.connect(lp);
    o2.connect(o2g);
    o2g.connect(lp);
    lp.connect(env);
    env.connect(musicBus);
    env.connect(delayInput);

    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.06);
    o2.stop(t + dur + 0.06);
  }

  function playPipaPluck(freq, t, dur = 1.35, amp = 0.16) {
    const o1 = ctx.createOscillator();
    const body = ctx.createBiquadFilter();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    o1.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);

    body.type = 'peaking';
    body.frequency.value = 960;
    body.Q.value = 2.2;
    body.gain.value = 5;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3100, t);
    lp.frequency.exponentialRampToValueAtTime(520, t + dur * 0.75);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(amp, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    o1.connect(body);
    body.connect(lp);
    lp.connect(env);
    env.connect(musicBus);
    env.connect(delayInput);

    o1.start(t);
    o1.stop(t + dur + 0.03);
  }

  function playErhuBow(freq, prevFreq, t, dur = 2.1, amp = 0.12) {
    const osc = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    const f1 = ctx.createBiquadFilter();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(prevFreq || freq * 0.96, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.14);

    vib.frequency.value = 5.4;
    vibG.gain.setValueAtTime(0, t);
    vibG.gain.linearRampToValueAtTime(freq * 0.014, t + 0.32);
    vib.connect(vibG);
    vibG.connect(osc.frequency);

    // Wooden snakeskin resonator formant
    f1.type = 'bandpass';
    f1.frequency.value = 1180;
    f1.Q.value = 1.65;

    lp.type = 'lowpass';
    lp.frequency.value = 2300;

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(amp, t + 0.22);
    env.gain.setValueAtTime(amp * 0.88, t + dur * 0.68);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(f1);
    f1.connect(lp);
    lp.connect(env);
    env.connect(musicBus);
    env.connect(delayInput);

    osc.start(t);
    vib.start(t);
    osc.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
  }

  // --- 16-Step Pentatonic & Chillhop Sequencer ---
  function pickNextScaleIndex(scaleLen) {
    const delta = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)];
    melodyCursor = Math.max(0, Math.min(scaleLen - 1, melodyCursor + delta));
    return melodyCursor;
  }

  function scheduleStep(step, t) {
    const stMeta = LOFI_STATIONS.find((s) => s.id === stationId) || LOFI_STATIONS[0];
    if (stMeta.id === 'off') return;

    const stepDur = 60 / stMeta.bpm / 4; // 16th note
    const barIdx = Math.floor(step / 16) % PROGRESSION.length;
    const stepInBar = step % 16;
    const bar = PROGRESSION[barIdx];
    const swingOffset = stepInBar % 2 === 1 ? stepDur * 0.18 : 0;
    const st = t + swingOffset;

    // 1) Backing Chords
    if (stMeta.id !== 'zen-guqin' && stepInBar === 0) {
      triggerWarmChord(bar.chord, bar.bass, t, stepDur * 15.5);
    }

    // 2) Lo-Fi Chillhop Drum Groove
    if (stMeta.hasBeat) {
      if (stepInBar === 0 || stepInBar === 10 || (stepInBar === 7 && Math.random() < 0.28)) {
        triggerKick(st);
      }
      if (stepInBar === 4 || stepInBar === 12) {
        triggerRimSnare(st);
      }
      if (stepInBar % 2 === 0 || (stepInBar === 15 && Math.random() < 0.45)) {
        triggerHat(st, stepInBar % 4 === 2);
      }
    }

    // 3) Station-Specific Chinese Lead Instrument Phrasing
    const sc = bar.scale;
    if (stMeta.id === 'jiangnan-guzheng') {
      // Signature Guzheng glissando sweep at end of bar 2 or 4
      if (stepInBar === 12 && barIdx % 2 === 1 && Math.random() < 0.72) {
        for (let k = 0; k < 5; k++) {
          playGuzheng(sc[(k + 1) % sc.length], st + k * 0.075, 1.9, 0.11);
        }
      } else if ([0, 3, 6, 8, 10, 14].includes(stepInBar) && Math.random() < 0.68) {
        const f = sc[pickNextScaleIndex(sc.length)];
        playGuzheng(f, st, 2.3, 0.16);
      }
    } else if (stMeta.id === 'bamboo-dizi') {
      if ((stepInBar === 0 || stepInBar === 6 || stepInBar === 11) && Math.random() < 0.72) {
        const f = sc[pickNextScaleIndex(sc.length)];
        playDiziFlute(f, st, stepDur * (stepInBar === 11 ? 4.5 : 5.5), 0.13);
      }
    } else if (stMeta.id === 'zen-guqin') {
      if (stepInBar === 0 || (stepInBar === 8 && Math.random() < 0.65) || (stepInBar === 13 && Math.random() < 0.4)) {
        const f = sc[pickNextScaleIndex(sc.length)];
        playGuqinDeep(f, st, Math.random() < 0.32);
      }
    } else if (stMeta.id === 'shanghai-pipa') {
      if (stepInBar === 8 && Math.random() < 0.45) {
        // Rapid Pipa lunzhi tremolo ornament
        const f = sc[pickNextScaleIndex(sc.length)];
        for (let k = 0; k < 4; k++) {
          playPipaPluck(f, st + k * 0.065, 0.9, 0.11);
        }
      } else if ([0, 2, 5, 10, 12, 14].includes(stepInBar) && Math.random() < 0.65) {
        const f = sc[pickNextScaleIndex(sc.length)];
        playPipaPluck(f, st, 1.3, 0.15);
      }
    } else if (stMeta.id === 'erhu-moon') {
      if ((stepInBar === 0 || stepInBar === 8) && Math.random() < 0.82) {
        const prevF = sc[melodyCursor % sc.length];
        const nextF = sc[pickNextScaleIndex(sc.length)];
        playErhuBow(nextF, prevF, st, stepDur * 7.4, 0.12);
      }
    }
  }

  function schedulerTick() {
    if (!isRunning || !ctx) return;
    const stMeta = LOFI_STATIONS.find((s) => s.id === stationId) || LOFI_STATIONS[0];
    const stepDur = 60 / stMeta.bpm / 4;
    while (nextStepTime < ctx.currentTime + 0.18) {
      scheduleStep(stepIndex, nextStepTime);
      nextStepTime += stepDur;
      stepIndex++;
    }
  }

  // --- 6 Mixable Chinese Ambient Sound Generators ---
  function startFilteredNoise(filterType, freq, qVal, gainVal, lfoRate = 0, lfoDepth = 0) {
    if (!ensureCtx()) return () => {};
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = qVal;

    const g = ctx.createGain();
    g.gain.value = gainVal;

    let lfo = null;
    if (lfoRate > 0) {
      lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = lfoRate;
      lg.gain.value = lfoDepth;
      lfo.connect(lg);
      lg.connect(filter.frequency);
      lfo.start();
    }

    src.connect(filter);
    filter.connect(g);
    g.connect(ambientBus);
    src.start(0, Math.random() * 1.5);

    return () => {
      try { src.stop(); } catch {}
      try { lfo?.stop(); } catch {}
    };
  }

  function startAmbientChannel(id) {
    if (!ensureCtx()) return () => {};

    if (id === 'rain') {
      const stopWash = startFilteredNoise('lowpass', 920, 0.7, 0.22);
      // Soft ceramic-eave raindrop plinks
      const timer = setInterval(() => {
        if (!ambientState.rain || !ctx) return;
        const now = ctx.currentTime;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        const f = 900 + Math.random() * 900;
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.045);
        g.gain.setValueAtTime(0.018, now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.06);
        o.connect(g);
        g.connect(ambientBus);
        o.start(now);
        o.stop(now + 0.07);
      }, 260);
      return () => { stopWash(); clearInterval(timer); };
    }

    if (id === 'tea') {
      // Simmering clay kettle + periodic gentle tea pour
      const stopKettle = startFilteredNoise('bandpass', 520, 1.8, 0.09, 0.35, 90);
      const timer = setInterval(() => {
        if (!ambientState.tea || !ctx) return;
        const now = ctx.currentTime;
        // Soft water pour stream or porcelain cup touch
        if (Math.random() < 0.55) {
          const src = ctx.createBufferSource();
          src.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(720, now);
          bp.frequency.linearRampToValueAtTime(1280, now + 1.1);
          bp.Q.value = 3.2;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.065, now + 0.3);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
          src.connect(bp);
          bp.connect(g);
          g.connect(ambientBus);
          src.start(now, Math.random(), 1.3);
        } else {
          // Delicate porcelain teacup clink
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = 2350 + Math.random() * 350;
          g.gain.setValueAtTime(0.022, now);
          g.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
          o.connect(g);
          g.connect(ambientBus);
          o.start(now);
          o.stop(now + 0.2);
        }
      }, 3600);
      return () => { stopKettle(); clearInterval(timer); };
    }

    if (id === 'chimes') {
      const fireChimeCluster = () => {
        if (!ambientState.chimes || !ctx) return;
        const hits = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < hits; i++) {
          const t = ctx.currentTime + i * (0.14 + Math.random() * 0.22);
          const f = CHIME_NOTES[Math.floor(Math.random() * CHIME_NOTES.length)];
          const o = ctx.createOscillator();
          const o2 = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = f;
          o2.type = 'sine';
          o2.frequency.value = f * 2.76;
          const o2g = ctx.createGain();
          o2g.gain.value = 0.15;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.048, t + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0006, t + 2.4);
          o.connect(g);
          o2.connect(o2g);
          o2g.connect(g);
          g.connect(ambientBus);
          o.start(t);
          o2.start(t);
          o.stop(t + 2.5);
          o2.stop(t + 2.5);
        }
      };
      fireChimeCluster();
      const timer = setInterval(fireChimeCluster, 3400);
      return () => clearInterval(timer);
    }

    if (id === 'wind') {
      return startFilteredNoise('bandpass', 390, 2.4, 0.16, 0.16, 150);
    }

    if (id === 'fire') {
      const stopWarmth = startFilteredNoise('lowpass', 320, 0.8, 0.16);
      const timer = setInterval(() => {
        if (!ambientState.fire || !ctx) return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 1600;
        bp.Q.value = 2.0;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        src.connect(bp);
        bp.connect(g);
        g.connect(ambientBus);
        src.start(now, Math.random() * 2, 0.04);
      }, 210);
      return () => { stopWarmth(); clearInterval(timer); };
    }

    if (id === 'vinyl') {
      const stopHiss = startFilteredNoise('bandpass', 2400, 0.9, 0.032);
      const timer = setInterval(() => {
        if (!ambientState.vinyl || !ctx) return;
        if (Math.random() > 0.55) return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 3200;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.045, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
        src.connect(hp);
        hp.connect(g);
        g.connect(ambientBus);
        src.start(now, Math.random() * 2, 0.022);
      }, 180);
      return () => { stopHiss(); clearInterval(timer); };
    }

    return () => {};
  }

  return {
    ambientState,
    getStation: () => stationId,
    setStation(id) {
      if (!LOFI_STATIONS.some((s) => s.id === id)) return;
      stationId = id;
      if (id === 'off') {
        if (seqTimer) { clearInterval(seqTimer); seqTimer = null; }
        isRunning = false;
      } else if (!isRunning) {
        this.startStation();
      }
    },
    startStation() {
      if (stationId === 'off') return;
      if (!ensureCtx()) return;
      if (isRunning) return;
      isRunning = true;
      nextStepTime = ctx.currentTime + 0.05;
      seqTimer = setInterval(schedulerTick, 80);
    },
    stopStation() {
      isRunning = false;
      if (seqTimer) {
        clearInterval(seqTimer);
        seqTimer = null;
      }
    },
    isStationPlaying: () => isRunning && stationId !== 'off',
    toggleAmbient(id) {
      if (!(id in ambientState)) return false;
      ambientState[id] = !ambientState[id];
      if (ambientStoppers[id]) {
        ambientStoppers[id]();
        delete ambientStoppers[id];
      }
      if (ambientState[id]) {
        ambientStoppers[id] = startAmbientChannel(id);
      }
      return ambientState[id];
    },
    activeSoundCount() {
      return (this.isStationPlaying() ? 1 : 0) + Object.values(ambientState).filter(Boolean).length;
    },
    getMusicVolume: () => musicVolume,
    setMusicVolume(v) {
      musicVolume = Math.max(0, Math.min(1, Number(v)));
      if (musicBus) musicBus.gain.value = musicVolume;
    },
    getAmbientVolume: () => ambientVolume,
    setAmbientVolume(v) {
      ambientVolume = Math.max(0, Math.min(1, Number(v)));
      if (ambientBus) ambientBus.gain.value = ambientVolume;
    },
    stopAll() {
      this.stopStation();
      for (const k of Object.keys(ambientState)) {
        if (ambientState[k]) {
          ambientState[k] = false;
          if (ambientStoppers[k]) {
            ambientStoppers[k]();
            delete ambientStoppers[k];
          }
        }
      }
    }
  };
}
