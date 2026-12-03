const SCENARIOS = {
  intro: {
    id: 'intro',
    eyebrow: 'บทสนทนาเริ่มต้น A1 · แนะนำตัว',
    turnKey: 'introTurn',
    reviewKey: 'introReview',
    unitIdx: 0,
    nextUnitLabel: 'บทเรียน Unit 1: Meet and greet (คำศัพท์ & เรียงประโยค)',
    turns: [
      {
        prompt: "Hi! Welcome to the class. What's your name?",
        phrase: "What's your name",
        task: 'ทักทายกลับและแนะนำชื่อตัวเองด้วย “Hi, I’m ...”',
        hint: 'ขึ้นต้นด้วย Hi, I’m ... หรือ My name is ... ตามด้วยชื่อของคุณ',
        sample: "Hi, I'm Ploy.",
        accept: /\b(hi|hello)?\s*(i am|i m|my name is)\s+[a-z]{2,}\b/,
        review: 'แนะนำชื่อของคุณเป็นภาษาอังกฤษเมื่อมีคนถาม What’s your name?'
      },
      {
        prompt: 'Nice to meet you! Where are you from?',
        phrase: 'Where are you from',
        task: 'บอกว่าคุณมาจากประเทศไทยหรือกรุงเทพฯ',
        hint: 'ใช้ I’m from Thailand หรือ I’m from Bangkok',
        sample: "I'm from Thailand.",
        accept: /\b(i am|i m|from)\s+(thailand|bangkok|chiang mai|phuket|thai)\b|\b(thailand|bangkok)\b/,
        review: 'ตอบเพื่อนใหม่ว่าคุณมาจากประเทศไทย (Where are you from?)'
      },
      {
        prompt: "Great! It's really nice to meet you today.",
        phrase: 'nice to meet you',
        task: 'ตอบกลับอย่างสุภาพว่ายินดีที่ได้รู้จักเช่นกัน',
        hint: 'พูดว่า Nice to meet you too! หรือ Glad to meet you',
        sample: 'Nice to meet you too!',
        accept: /\b(nice|glad|pleased|good|happy)\s+to\s+meet\s+you(\s+too)?\b/,
        review: 'ตอบรับอย่างเป็นธรรมชาติเมื่ออีกฝ่ายพูดว่า Nice to meet you!'
      }
    ]
  },
  airport: {
    id: 'airport',
    eyebrow: 'ที่เคาน์เตอร์สนามบิน · A1 ท่องเที่ยว',
    turnKey: 'airportTurn',
    reviewKey: 'airportReview',
    unitIdx: 1,
    nextUnitLabel: 'บทเรียน Unit 2: Travel Survival (At the airport)',
    turns: [
      {
        prompt: 'May I see your boarding pass?',
        phrase: 'May I see your',
        task: 'ยื่นบอร์ดดิ้งพาสให้เจ้าหน้าที่',
        hint: 'ลองขึ้นต้นด้วย Here…',
        sample: 'Sure, here you go.',
        accept: /\b(here (you (go|are)|it is)|of course|sure|certainly|this is my boarding pass)\b/,
        review: 'ยื่นพาสปอร์ตเมื่อเจ้าหน้าที่ถาม May I see your passport?'
      },
      {
        prompt: 'Where are you flying today?',
        phrase: 'Where are you flying',
        task: 'บอกว่าคุณกำลังไปลอนดอน',
        hint: 'บอกชื่อเมืองได้เลย หรือใช้ I’m flying to…',
        sample: 'I’m flying to London.',
        accept: /\blondon\b/,
        review: 'บอกเพื่อนร่วมทางว่าปลายทางของคุณคือลอนดอน'
      },
      {
        prompt: 'Do you have any bags to check?',
        phrase: 'bags to check',
        task: 'บอกว่ามีกระเป๋าโหลดหนึ่งใบ',
        hint: 'จำนวนหนึ่งใช้ one หรือ a ตามด้วย bag หรือ suitcase',
        sample: 'Yes, just one suitcase.',
        accept: /\b((one|a|1) (checked |large )?(bag|suitcase)|just one|only one)\b|^(yes )?(one|1)$/,
        review: 'ที่เคาน์เตอร์โรงแรม บอกว่าคุณมีกระเป๋าหนึ่งใบ'
      }
    ]
  },
  meeting: {
    id: 'meeting',
    eyebrow: 'ในการประชุมงาน · A2 ทำงาน',
    turnKey: 'meetingTurn',
    reviewKey: 'meetingReview',
    unitIdx: 2,
    nextUnitLabel: 'บทเรียน Unit 3: Work and Meetings (Stand-up meeting)',
    turns: [
      {
        prompt: 'Good morning! Are we ready to review the agenda?',
        phrase: 'review the agenda',
        task: 'ตอบรับว่าพร้อมเริ่มทบทวนวาระการประชุม',
        hint: 'ลองใช้ Yes, let’s start หรือ Sure, I’m ready',
        sample: "Yes, let's review the agenda.",
        accept: /\b(yes|sure|ready|let s|let us|go ahead|of course)\b/,
        review: 'ตอบรับเมื่อหัวหน้าถามว่าพร้อมเริ่มทบทวนวาระประชุมหรือยัง'
      },
      {
        prompt: 'Could you share a quick update on your task?',
        phrase: 'share a quick update',
        task: 'บอกว่างานคืบหน้าตามแผนและใกล้เสร็จแล้ว',
        hint: 'ใช้ It is on track หรือ I’m almost finished',
        sample: "It's on track and almost done.",
        accept: /\b(on track|almost (done|finished|ready)|going well|in progress|completed|finished)\b/,
        review: 'อัปเดตสั้นๆ ในที่ประชุมว่างานของคุณเป็นไปตามแผน'
      },
      {
        prompt: 'Do we need more time before the deadline?',
        phrase: 'before the deadline',
        task: 'ขอเลื่อนเวลาส่งออกไปเป็นพรุ่งนี้อย่างสุภาพ',
        hint: 'ใช้ Could we move it to tomorrow? หรือ Can we have until tomorrow?',
        sample: 'Could we move the deadline to tomorrow?',
        accept: /\b(tomorrow|more time|extend|move)\b/,
        review: 'ขอขยายกำหนดส่งงานออกไปเป็นวันพรุ่งนี้อย่างสุภาพ'
      }
    ]
  }
};

export function getEnglishScenario(scenarioId = 'intro') {
  return SCENARIOS[scenarioId] || SCENARIOS.intro;
}

export function matchesScenarioReply(scenarioId, index, text) {
  const scenario = getEnglishScenario(scenarioId);
  const turn = scenario.turns[index];
  if (!turn) return false;
  const words = String(text || '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!words) return false;
  return turn.accept.test(words) && !/\b(not|never|no bags|no luggage|isn t|don t|cannot|can t)\b/.test(words);
}

export function matchesAirportReply(index, text) {
  return matchesScenarioReply('airport', index, text);
}

export function scenarioDue(core, scenarioId = 'airport') {
  const scenario = getEnglishScenario(scenarioId);
  const today = core.todayKey();
  const ext = core.getExt('month1') || {};
  return Object.entries(ext[scenario.reviewKey] || {})
    .filter(([id, date]) => scenario.turns[id] && date <= today)
    .map(([id]) => Number(id));
}

export function airportDue(core) {
  return scenarioDue(core, 'airport');
}

export function openEnglishDialogue(core, host, back, { scenarioId = 'intro', review = false, onAdvanceUnit = null } = {}) {
  const scenario = getEnglishScenario(scenarioId);
  const queue = review ? scenarioDue(core, scenario.id) : scenario.turns.map((_, idx) => idx);
  const extInit = core.getExt('month1') || {};
  let position = review ? 0 : Number(extInit[scenario.turnKey]) || 0;
  if (!queue[position] && queue[position] !== 0) position = 0;

  const renderCompletionCard = () => {
    const prevDone = core.getExt('month1')?.dialogueDone || {};
    core.setExt('month1', { dialogueDone: { ...prevDone, [scenario.id]: true }, [scenario.turnKey]: 0 }, { course: 'en' });
    core.addXp?.(20, `en-dialogue-${scenario.id}`);
    core.spawnConfetti?.(24);
    host.innerHTML = `
      <section class="card-panel airport-session" style="text-align:center;padding:24px 20px">
        <div style="font-size:44px">🎉</div>
        <span class="m1-status-pill pass" style="margin-top:6px">✓ ผ่านบทสนทนาครบ ${queue.length} รอบ (+20 XP)</span>
        <h2 style="margin:10px 0 6px">${core.escapeHtml(scenario.eyebrow)} สำเร็จ!</h2>
        <p class="m1-muted" style="margin:0 0 14px">ประโยคที่คุณพูดผ่านแล้วในบทนี้ (แตะเพื่อฟังทวนสำเนียง):</p>
        <div style="display:flex;flex-direction:column;gap:8px;text-align:left;margin-bottom:18px">
          ${scenario.turns
            .map(
              (t) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--sys-fill-3,rgba(120,120,128,.09))">
              <div>
                <strong class="latin-font" lang="en">${core.escapeHtml(t.sample)}</strong>
                <div class="m1-muted" style="font-size:12px">${core.escapeHtml(t.task)}</div>
              </div>
              <button type="button" class="btn-secondary m1-mini-btn" data-say-sample="${core.escapeHtml(t.sample)}">🔊 ฟัง</button>
            </div>
          `
            )
            .join('')}
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          ${
            typeof onAdvanceUnit === 'function'
              ? `<button type="button" class="btn-primary ux-primary-cta" data-go-next-unit>▶ ไปขั้นถัดไป: ${core.escapeHtml(scenario.nextUnitLabel)}</button>`
              : ''
          }
          <button type="button" class="btn-secondary" data-back-today>กลับหน้า Today</button>
        </div>
      </section>
    `;
    host.querySelectorAll('[data-say-sample]').forEach((btn) => {
      btn.addEventListener('click', () => core.speak(btn.dataset.saySample, undefined, 'en-US', 1));
    });
    host.querySelector('[data-go-next-unit]')?.addEventListener('click', () => onAdvanceUnit(scenario.unitIdx));
    host.querySelector('[data-back-today]')?.addEventListener('click', () => back());
  };

  const draw = () => {
    const id = queue[position];
    const turn = scenario.turns[id];
    let recognition;
    const save = (patch) => core.setExt('month1', patch, { course: 'en' });
    const listen = (text, rate) => core.speak(text, undefined, 'en-US', rate);

    host.innerHTML =
      `<section class="card-panel airport-session">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">` +
      `<small class="m1-tag">${core.escapeHtml(review ? `ทวนวลี · ${scenario.eyebrow}` : scenario.eyebrow)} · ${position + 1}/${queue.length}</small>` +
      `<button type="button" class="btn-secondary m1-mini-btn" data-exit>✕ กลับหน้าวันนี้</button>` +
      `</div>` +
      `<h2 style="margin:10px 0 8px">${core.escapeHtml(review ? turn.review : turn.task)}</h2>` +
      (review
        ? ''
        : `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">` +
          `<button type="button" class="btn-secondary" data-audio>▶ ฟังคู่สนทนา</button>` +
          `<button type="button" class="btn-secondary" data-slow>🐢 ฟังช้า</button>` +
          `<button type="button" class="btn-secondary" data-piece>🔍 ฟังเฉพาะวลีสำคัญ</button>` +
          `</div>` +
          `<details style="margin-bottom:8px"><summary>อ่านประโยคที่อีกฝ่ายพูด</summary><p lang="en" class="latin-font" style="margin:6px 0 0;font-weight:600">${core.escapeHtml(turn.prompt)}</p></details>`) +
      `<form>` +
      `<label>คำตอบของคุณ (พิมพ์หรือกดไมค์พูด)<input required autocomplete="off" lang="en" placeholder="${core.escapeHtml(turn.sample)}"></label>` +
      `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">` +
      `<button type="submit" class="btn-primary">ส่งคำตอบ</button>` +
      `<button type="button" class="btn-secondary" data-mic>🎙️ พูดคำตอบ</button>` +
      `<button type="button" class="btn-secondary" data-hint>💡 ขอคำใบ้</button>` +
      `</div>` +
      `</form>` +
      `<p role="status" style="font-weight:600;margin:8px 0"></p>` +
      `<div style="display:flex;gap:8px;flex-wrap:wrap">` +
      `<button type="button" class="btn-primary" data-next hidden>ข้อถัดไป →</button>` +
      `</div>` +
      `</section>`;

    const el = (selector) => host.querySelector(selector);
    const status = el('[role=status]');
    const remember = () => {
      const dates = { ...(core.getExt('month1')?.[scenario.reviewKey] || {}) };
      dates[id] = core.todayKey(1);
      save({ [scenario.reviewKey]: dates });
    };

    if (!review) {
      el('[data-audio]').onclick = () => listen(turn.prompt, 1);
      el('[data-slow]').onclick = () => listen(turn.prompt, 0.72);
      el('[data-piece]').onclick = () => listen(turn.phrase, 0.8);
    }
    el('[data-hint]').onclick = () => {
      remember();
      status.textContent = `${turn.hint} · ตัวอย่าง: "${turn.sample}"`;
    };

    const Speech = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    el('[data-mic]').hidden = !Speech;
    el('[data-mic]').onclick = () => {
      recognition?.abort();
      recognition = new Speech();
      recognition.lang = 'en-US';
      recognition.onresult = (event) => {
        if (status.isConnected) el('input').value = event.results[0][0].transcript;
      };
      recognition.onerror = () => {
        status.textContent = 'รับเสียงไม่ได้ ลองพิมพ์คำตอบได้เลย';
      };
      recognition.start();
    };

    el('form').onsubmit = (event) => {
      event.preventDefault();
      if (!matchesScenarioReply(scenario.id, id, el('input').value)) {
        remember();
        core.playChime?.('err');
        status.textContent = `ลองปรับอีกนิด · ${turn.hint}`;
        return;
      }
      recognition?.abort();
      core.playChime?.('ok');
      if (review && scenarioDue(core, scenario.id).includes(id)) {
        const dates = { ...(core.getExt('month1')?.[scenario.reviewKey] || {}) };
        delete dates[id];
        save({ [scenario.reviewKey]: dates });
      }
      status.textContent = `✅ สื่อความหมายได้ชัดเจน! · ตัวอย่างธรรมชาติ: "${turn.sample}"`;
      el('form').hidden = true;
      el('[data-next]').hidden = false;
      if (position + 1 === queue.length) el('[data-next]').textContent = 'จบบทฝึกวันนี้ ✓';
    };

    el('[data-next]').onclick = () => {
      position++;
      if (!review) save({ [scenario.turnKey]: position % queue.length });
      if (position < queue.length) {
        draw();
      } else if (review) {
        core.addXp?.(15, `en-dialogue-review-${scenario.id}`);
        back();
        core.showToast?.('ทวนวลีครบแล้ว!', '+15 XP');
      } else {
        renderCompletionCard();
      }
    };
    el('[data-exit]').onclick = () => {
      recognition?.abort();
      back();
    };
  };

  if (queue.length) draw();
  else back();
}

export function openAirportDialogue(core, host, back, review = false, onAdvanceUnit = null) {
  return openEnglishDialogue(core, host, back, { scenarioId: 'airport', review, onAdvanceUnit });
}
