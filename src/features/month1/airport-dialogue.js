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
  market: {
    id: 'market',
    eyebrow: 'ตลาดกลางคืน · A1 ซื้อของ',
    turnKey: 'marketTurn',
    reviewKey: 'marketReview',
    turns: [
      {
        prompt: 'Welcome to my stall! It gets dark after sunset. What would you like to buy?',
        phrase: 'What would you like to buy',
        task: 'หาของที่ให้แสงตอนฟ้ามืด แล้วขอซื้อเป็นภาษาอังกฤษ',
        hint: 'โคมไฟคือ lantern ลองขอของด้วย I’d like…',
        sample: "I'd like a lantern, please.",
        accept: /\b(lantern)\b/,
        review: 'ขอซื้อโคมไฟสำหรับเดินกลับโรงแรมตอนค่ำ'
      },
      {
        prompt: 'You look thirsty. I have a warm drink made from leaves. What would you like?',
        phrase: 'a warm drink made from leaves',
        task: 'สั่งเครื่องดื่มอุ่นที่ชงจากใบไม้',
        hint: 'ชาคือ tea ลองใช้ Can I have…?',
        sample: 'Can I have some tea, please?',
        accept: /\btea\b/,
        review: 'ขอชาร้อนจากพนักงานที่โรงแรม'
      },
      {
        prompt: 'It is hot tonight. You can wave this to cool yourself. What would you like?',
        phrase: 'wave this to cool yourself',
        task: 'ขอของที่ใช้โบกให้ตัวเองเย็นลง',
        hint: 'พัดคือ fan ลองพูด I’d like a fan.',
        sample: "I'd like a fan, please.",
        accept: /\bfan\b/,
        review: 'ขอพัดหนึ่งอันจากร้านขายของที่ระลึก'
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
  const ext = core.getExt('month1', 'en') || {};
  return Object.entries(ext[scenario.reviewKey] || {})
    .filter(([id, date]) => scenario.turns[id] && typeof date === 'string' && date && date <= today)
    .map(([id]) => Number(id));
}

export function airportDue(core) {
  return scenarioDue(core, 'airport');
}

export function getEnglishReviewMission(core) {
  const ext = core.getExt('month1', 'en') || {};
  return Object.values(SCENARIOS).flatMap((scenario) =>
    scenarioDue(core, scenario.id).map((id) => ({ scenario, id, due: ext[scenario.reviewKey][id] }))
  ).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
}

export function openEnglishReviewMission(core, host, back) {
  return openEnglishDialogue(core, host, back, { review: true, mission: getEnglishReviewMission(core) });
}

export function openEnglishDialogue(core, host, back, { scenarioId = 'intro', review = false, mission = null, quick = false, onAdvanceUnit = null } = {}) {
  const scenario = getEnglishScenario(scenarioId);
  if (!review && scenario.id === 'market' && !core.getExt('month1', 'en')?.dialogueDone?.airport) return back();
  const extInit = core.getExt('month1') || {};
  const savedTurn = Number(extInit[scenario.turnKey]) || 0;
  const turnIds = review ? (mission ? [] : scenarioDue(core, scenario.id))
    : quick ? [scenario.turns[savedTurn] ? savedTurn : 0]
      : scenario.turns.map((_, idx) => idx);
  const queue = mission || turnIds.map((id) => ({ scenario, id }));
  let position = review || quick ? 0 : savedTurn;
  const track = (phase) => core.emit?.('today:practice', { phase, mode: review ? 'review' : quick ? 'quick' : 'dialogue' });
  if (queue.length) track('start');
  if (queue.length && !review && !quick) {
    core.setExt('month1', { dialogueResume: scenario.id }, { course: 'en' });
  }
  if (!queue[position] && queue[position] !== 0) position = 0;

  const renderCompletionCard = () => {
    const prevDone = core.getExt('month1')?.dialogueDone || {};
    const newAirportStamp = !quick && scenario.id === 'airport' && !prevDone.airport;
    const newMarketPostcard = !quick && scenario.id === 'market' && !prevDone.market;
    const replay = (scenario.id === 'airport' || scenario.id === 'market') && prevDone[scenario.id];
    const xp = quick ? 0 : replay ? 5 : 20;
    if (!quick) {
      core.setExt('month1', { dialogueDone: { ...prevDone, [scenario.id]: true }, [scenario.turnKey]: 0, dialogueResume: null }, { course: 'en' });
      core.addXp?.(xp, `en-dialogue-${scenario.id}`);
      core.spawnConfetti?.(24);
    }
    host.innerHTML = `
      <section class="card-panel airport-session" style="text-align:center;padding:24px 20px">
        <div style="font-size:44px">🎉</div>
        <span class="m1-status-pill pass" style="margin-top:6px">${quick ? '✓ จบรอบฝึก 90 วิ' : `✓ ผ่านบทสนทนาครบ ${queue.length} รอบ (+${xp} XP)`}</span>
        ${newAirportStamp ? '<p class="m1-airport-stamp">✈ ตราประทับสนามบิน · ได้รับแล้ว</p>' : ''}
        ${newMarketPostcard ? '<p class="m1-market-postcard">🏮 โปสการ์ดตลาดกลางคืน · ได้รับแล้ว</p>' : ''}
        <h2 style="margin:10px 0 6px">${core.escapeHtml(scenario.eyebrow)} สำเร็จ!</h2>
        <p class="m1-muted" style="margin:0 0 14px">ประโยคที่คุณพูดผ่านแล้วในบทนี้ (แตะเพื่อฟังทวนสำเนียง):</p>
        <div style="display:flex;flex-direction:column;gap:8px;text-align:left;margin-bottom:18px">
          ${queue.map(({ id }) => scenario.turns[id])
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

  let cleared = 0;
  const draw = () => {
    const { id, scenario } = queue[position];
    const turn = scenario.turns[id];
    let assisted = false;
    let recognition;
    const save = (patch) => core.setExt('month1', patch, { course: 'en' });
    const listen = (text, rate) => core.speak(text, undefined, 'en-US', rate);

    host.innerHTML =
      `<section class="card-panel airport-session${mission ? ' m1-review-mission' : ''}${scenario.id === 'market' ? ' m1-market-session' : ''}">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">` +
      `<small class="m1-tag">${core.escapeHtml(mission ? 'ภารกิจทวนวลี' : review ? `ทวนวลี · ${scenario.eyebrow}` : scenario.eyebrow)} · ${position + 1}/${queue.length}</small>` +
      `<button type="button" class="btn-secondary m1-mini-btn" data-exit>✕ กลับหน้าวันนี้</button>` +
      `</div>` +
      (mission || (!review && ['airport', 'market'].includes(scenario.id)) ? `<progress class="m1-mission-progress" max="${queue.length}" value="${position}" aria-label="ความคืบหน้าภารกิจ"></progress>` : '') +
      (!review && scenario.id === 'market' ? '<p class="m1-market-npc">🏮 มีรา · เจ้าของร้านของนักเดินทาง</p>' : '') +
      `<h2 style="margin:10px 0 8px">${core.escapeHtml(review ? turn.review : turn.task)}</h2>` +
      (review
        ? ''
        : `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">` +
          `<button type="button" class="btn-secondary" data-audio>▶ ฟังคู่สนทนา</button>` +
          `<button type="button" class="btn-secondary" data-slow>🐢 ฟังช้า</button>` +
          `<button type="button" class="btn-secondary" data-piece>🔍 ฟังเฉพาะวลีสำคัญ</button>` +
          `</div>` +
          `<details style="margin-bottom:8px"><summary>อ่านประโยคที่อีกฝ่ายพูด</summary><p lang="en" class="latin-font" style="margin:6px 0 0;font-weight:600">${core.escapeHtml(turn.prompt)}</p></details>`) +
      `<form class="m1-dialogue-form">` +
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
      assisted = true;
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
      if (review && !assisted && scenarioDue(core, scenario.id).includes(id)) {
        const dates = { ...(core.getExt('month1')?.[scenario.reviewKey] || {}) };
        delete dates[id];
        save({ [scenario.reviewKey]: dates });
        cleared++;
      }
      status.textContent = `✅ สื่อความหมายได้ชัดเจน! · ตัวอย่างธรรมชาติ: "${turn.sample}"`;
      if (!review && !quick && position + 1 < queue.length) save({ [scenario.turnKey]: position + 1 });
      el('form').hidden = true;
      const progressBar = el('.m1-mission-progress');
      if (progressBar) progressBar.value = position + 1;
      el('[data-next]').hidden = false;
      if (position + 1 === queue.length) el('[data-next]').textContent = 'จบบทฝึกวันนี้ ✓';
    };

    el('[data-next]').onclick = () => {
      position++;
      if (!review && !quick) save({ [scenario.turnKey]: position % queue.length });
      if (position < queue.length) {
        draw();
      } else if (review) {
        track('finish');
        if (mission) {
          const xp = cleared * 5;
          if (xp) core.addXp?.(xp, 'en-review-mission');
          host.innerHTML = `<section class="card-panel m1-review-mission">
            <h2>จบภารกิจทวนวลี</h2>
            <p>จำได้ด้วยตัวเอง ${cleared}/${queue.length} วลี · +${xp} XP</p>
            ${cleared < queue.length ? '<p>วลีที่ยังติดจะกลับมาให้ลองใหม่พรุ่งนี้</p>' : ''}
            <button type="button" class="btn-primary" data-mission-back>กลับจากภารกิจ</button>
          </section>`;
          host.querySelector('[data-mission-back]').onclick = back;
          return;
        }
        if (cleared) core.addXp?.(cleared * 5, `en-dialogue-review-${scenario.id}`);
        back();
        core.showToast?.('จบรอบทวนวลี', `+${cleared * 5} XP`);
      } else {
        track('finish');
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
