/**
 * Season Pass, 8-Player Knockout Tournament Bracket & Live Lofi Co-op Study Room
 * (`src/features/arena/season-tournament.js`)
 */

import { buildSeededDuelQuestions } from './logic.js';

export const SEASON_PASS_BY_COURSE = {
  zh: [
    { tier: 1, xpReq: 100, icon: '🎋', reward: 'กรอบอวตารไม้ไผ่มรกต', rewardId: 'frame-bamboo' },
    { tier: 2, xpReq: 300, icon: '🍵', reward: 'ฉายา "เซียนโรงน้ำชา"', rewardId: 'title-teahouse' },
    { tier: 3, xpReq: 600, icon: '🏮', reward: 'สกินโคมแดงฉงชิ่ง', rewardId: 'skin-lantern' },
    { tier: 4, xpReq: 1000, icon: '⚔️', reward: 'ฉายา "จอมยุทธ์ HSK"', rewardId: 'title-hsk-hero' },
    { tier: 5, xpReq: 1500, icon: '🐉', reward: 'สกินจักรพรรดิมังกรทอง (Legendary)', rewardId: 'skin-dragon-king' }
  ],
  en: [
    { tier: 1, xpReq: 100, icon: '📘', reward: 'Sapphire Scholar Frame', rewardId: 'en-frame-sapphire' },
    { tier: 2, xpReq: 300, icon: '☕', reward: 'ฉายา "London Espresso Speaker"', rewardId: 'title-london-speaker' },
    { tier: 3, xpReq: 600, icon: '🎙️', reward: 'Golden Podcast Badge', rewardId: 'en-skin-mic' },
    { tier: 4, xpReq: 1000, icon: '🎓', reward: 'ฉายา "IELTS & TOEIC Master"', rewardId: 'title-ielts-master' },
    { tier: 5, xpReq: 1500, icon: '👑', reward: 'Global Fluent Crown (Legendary)', rewardId: 'en-skin-crown' }
  ],
  ja: [
    { tier: 1, xpReq: 100, icon: '🌸', reward: 'กรอบอวตารกลีบซากุระ', rewardId: 'ja-frame-sakura' },
    { tier: 2, xpReq: 300, icon: '🍵', reward: 'ฉายา "เซียนคาเฟ่มัทฉะเกียวโต"', rewardId: 'title-kyoto-matcha' },
    { tier: 3, xpReq: 600, icon: '⛩️', reward: 'สกินเสาโทริอิสีชาด', rewardId: 'ja-skin-torii' },
    { tier: 4, xpReq: 1000, icon: '🚅', reward: 'ฉายา "นักเดินทางชินคันเซ็น"', rewardId: 'title-shinkansen' },
    { tier: 5, xpReq: 1500, icon: '🗻', reward: 'มงกุฎยอดภูเขาไฟฟูจิทองคำ (Legendary)', rewardId: 'ja-skin-fuji' }
  ]
};
export const SEASON_PASS_TIERS = SEASON_PASS_BY_COURSE.zh;

export const TOURNAMENT_AI_RIVALS_BY_COURSE = {
  zh: [
    { id: 'r1', name: '小龙 · เสี่ยวหลง', avatar: '🐉', power: 78 },
    { id: 'r2', name: '美玲 · เหม่ยหลิง', avatar: '🦊', power: 81 },
    { id: 'r3', name: '阿杰 · อาเจี๋ย', avatar: '🐼', power: 83 },
    { id: 'r4', name: '雪儿 · เสวี่ยเอ๋อร์', avatar: '🐰', power: 85 },
    { id: 'r5', name: '子轩 · จื่อซวน', avatar: '🐯', power: 87 },
    { id: 'r6', name: '若曦 · รั่วซี', avatar: '🦉', power: 89 },
    { id: 'r7', name: '宗师 · ปรมาจารย์ไป๋', avatar: '👑', power: 92 }
  ],
  en: [
    { id: 'r1', name: 'Liam · เลียม', avatar: '🦁', power: 78 },
    { id: 'r2', name: 'Emma · เอ็มม่า', avatar: '🦉', power: 81 },
    { id: 'r3', name: 'Noah · โนอาห์', avatar: '🦊', power: 83 },
    { id: 'r4', name: 'Olivia · โอลิเวีย', avatar: '🐰', power: 85 },
    { id: 'r5', name: 'Ethan · อีธาน', avatar: '🐯', power: 87 },
    { id: 'r6', name: 'Sophia · โซเฟีย', avatar: '🦄', power: 89 },
    { id: 'r7', name: 'Prof. Arthur · โปรเฟสเซอร์อาเธอร์', avatar: '👑', power: 92 }
  ],
  ja: [
    { id: 'r1', name: 'けんじ · เคนจิ', avatar: '🐯', power: 78 },
    { id: 'r2', name: 'さくら · ซากุระ', avatar: '🐰', power: 81 },
    { id: 'r3', name: 'はると · ฮารุโตะ', avatar: '🦊', power: 83 },
    { id: 'r4', name: 'ゆい · ยุย', avatar: '🐱', power: 85 },
    { id: 'r5', name: 'れん · เร็น', avatar: '🦅', power: 87 },
    { id: 'r6', name: 'あおい · อาโออิ', avatar: '🦉', power: 89 },
    { id: 'r7', name: 'たなか先生 · ทานากะเซนเซ', avatar: '👑', power: 92 }
  ]
};
export const TOURNAMENT_AI_RIVALS = TOURNAMENT_AI_RIVALS_BY_COURSE.zh;

export function computeSeasonProgress(totalXp = 0, claimedIds = [], courseId = 'zh') {
  const xp = Math.max(0, Number(totalXp) || 0);
  const claimed = new Set(Array.isArray(claimedIds) ? claimedIds : []);
  const tierDefs = SEASON_PASS_BY_COURSE[courseId] || SEASON_PASS_TIERS;
  const tiers = tierDefs.map((t) => ({
    ...t,
    unlocked: xp >= t.xpReq,
    claimed: claimed.has(t.rewardId)
  }));
  const currentTier = tiers.filter((t) => t.unlocked).length;
  const nextTier = tiers.find((t) => !t.unlocked) || null;
  return { xp, currentTier, nextTier, tiers };
}

export function create8PlayerBracket(player = { name: 'คุณ', avatar: '🐼' }, courseId = 'zh') {
  const rivals = TOURNAMENT_AI_RIVALS_BY_COURSE[courseId] || TOURNAMENT_AI_RIVALS_BY_COURSE.zh;
  const entrants = [
    { id: 'me', name: player.name || 'คุณ', avatar: player.avatar || '🐼', isUser: true, power: 90 },
    ...rivals
  ];
  return {
    course: courseId,
    round: 0, // 0=Quarterfinals, 1=Semifinals, 2=Grand Final, 3=Champion
    champion: null,
    eliminated: false,
    quarters: [
      [entrants[0], entrants[1]],
      [entrants[2], entrants[3]],
      [entrants[4], entrants[5]],
      [entrants[6], entrants[7]]
    ],
    semis: [],
    final: []
  };
}

export function advanceBracketRound(bracket, userWonRound = true) {
  const next = JSON.parse(JSON.stringify(bracket));
  const pickAiWinner = (a, b) => ((a.power || 80) >= (b.power || 80) ? a : b);

  if (next.round === 0) {
    const w0 = userWonRound ? next.quarters[0][0] : next.quarters[0][1];
    const w1 = pickAiWinner(next.quarters[1][0], next.quarters[1][1]);
    const w2 = pickAiWinner(next.quarters[2][0], next.quarters[2][1]);
    const w3 = pickAiWinner(next.quarters[3][0], next.quarters[3][1]);
    next.semis = [[w0, w1], [w2, w3]];
    next.eliminated = !userWonRound;
    next.round = 1;
  } else if (next.round === 1) {
    const wSemi0 = userWonRound ? next.semis[0][0] : next.semis[0][1];
    const wSemi1 = pickAiWinner(next.semis[1][0], next.semis[1][1]);
    next.final = [[wSemi0, wSemi1]];
    next.eliminated = !userWonRound;
    next.round = 2;
  } else if (next.round === 2) {
    next.champion = userWonRound ? next.final[0][0] : next.final[0][1];
    next.eliminated = !userWonRound;
    next.round = 3;
  }
  return next;
}

export function renderSeasonAndTournamentView(core, host, getPlayerProfile, getActiveDuelBank) {
  const activeCourse = core?.activeCourse || 'zh';
  const ext = core.getExt('arena') || {};
  const g = core.computeGameStats();
  const season = computeSeasonProgress(g.xp, ext.claimedSeasonRewards || [], activeCourse);
  const seasonTitle = activeCourse === 'en' ? '🌟 Season 1 · Global Mastery Pass' : activeCourse === 'ja' ? '🌸 Season 1 · Sakura & Fuji Pass' : '🐉 Season 1 · Jade Dragon Pass';
  const me = getPlayerProfile();

  let bracket = (ext.activeBracket && ext.activeBracket.course === activeCourse)
    ? ext.activeBracket
    : create8PlayerBracket(me, activeCourse);
  let matchQuestions = null;
  let qIdx = 0;
  let userPts = 0;
  let rivalPts = 0;

  const saveBracket = (b) => {
    bracket = b;
    core.setExt('arena', { activeBracket: b }, { save: false, reason: 'arena-bracket' });
  };

  const draw = () => {
    if (matchQuestions) {
      const q = matchQuestions[qIdx];
      const roundNames = ['รอบ 8 คนสุดท้าย (Quarterfinal)', 'รอบรองชนะเลิศ (Semifinal)', 'รอบชิงแชมป์ (Grand Final)'];
      const currentPair = bracket.round === 0 ? bracket.quarters[0] : bracket.round === 1 ? bracket.semis[0] : bracket.final[0];
      const rival = currentPair?.[1] || TOURNAMENT_AI_RIVALS[0];

      host.innerHTML = `
        <div class="card-panel" style="max-width:720px;margin:0 auto">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <span class="m1-tag">🏆 ${roundNames[bracket.round] || 'Tournament'} · ข้อ ${qIdx + 1}/${matchQuestions.length}</span>
            <strong>${me.avatar} คุณ ${userPts} : ${rivalPts} ${rival.avatar} ${core.escapeHtml(rival.name)}</strong>
          </div>
          <h3 style="font-size:20px;margin:10px 0 14px;text-align:center">${core.escapeHtml(q.q)}</h3>
          <div class="drill-options" style="grid-template-columns:1fr 1fr">
            ${(q.opts || []).map((opt) => `<button type="button" class="drill-opt" data-tm-opt="${core.escapeHtml(opt)}">${core.escapeHtml(opt)}</button>`).join('')}
          </div>
        </div>
      `;

      host.querySelectorAll('[data-tm-opt]').forEach((btn) => btn.addEventListener('click', () => {
        const ok = btn.dataset.tmOpt === q.a;
        if (ok) { userPts += 100; core.playChime?.('ok'); }
        else { core.playChime?.('err'); }
        // Deterministic rival accuracy (~75%)
        if (((qIdx + bracket.round) % 4) !== 1) rivalPts += 90;

        if (qIdx + 1 >= matchQuestions.length) {
          const won = userPts >= rivalPts;
          matchQuestions = null;
          const nextB = advanceBracketRound(bracket, won);
          saveBracket(nextB);
          if (won && nextB.round === 3) {
            core.addXp?.(150, 'tournament-champion');
            core.spawnConfetti?.(45);
            core.showToast?.('👑 คว้าแชมป์สายทัวร์นาเมนต์ 8 คนสำเร็จ! (+150 XP)', '+150 XP');
          } else if (won) {
            core.addXp?.(40, 'tournament-round-win');
            core.showToast?.('ชนะเข้ารอบถัดไปแล้ว! (+40 XP)', '+40 XP');
          } else {
            core.showToast?.('พลาดท่าในรอบนี้ กดเริ่มสายแข่งใหม่เพื่อแก้มือได้เลย!');
          }
          draw();
        } else {
          qIdx++;
          draw();
        }
      }));
      return;
    }

    host.innerHTML = `
      <div class="card-panel" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <span class="m1-tag">${seasonTitle}</span>
            <h3 style="margin:6px 0 2px">Season Pass ประจำเดือน · เลเวล ${season.currentTier}/5 (${season.xp} XP)</h3>
            <div class="ar-muted" style="font-size:12.5px">${season.nextTier ? `อีก ${season.nextTier.xpReq - season.xp} XP เพื่อปลดล็อก "${season.nextTier.reward}"` : 'ปลดล็อกรางวัลครบทุกขั้นในซีซันนี้แล้ว! 🎉'}</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">
          ${season.tiers.map((t) => `
            <div class="card-panel" style="padding:12px;text-align:center;border:${t.unlocked ? '1.5px solid #10b981' : '1px solid var(--sys-border,#e5e7eb)'};background:${t.claimed ? 'rgba(16,185,129,.08)' : ''}">
              <div style="font-size:28px">${t.icon}</div>
              <div style="font-size:12px;font-weight:700;margin-top:4px">Tier ${t.tier} · ${t.xpReq} XP</div>
              <div style="font-size:12.5px;margin:4px 0 8px">${core.escapeHtml(t.reward)}</div>
              ${t.claimed
                ? `<span class="m1-tag">✓ รับแล้ว</span>`
                : t.unlocked
                  ? `<button type="button" class="btn-primary m1-mini-btn" data-claim-tier="${t.rewardId}" data-claim-title="${core.escapeHtml(t.reward)}">🎁 กดรับรางวัล</button>`
                  : `<span class="ar-muted" style="font-size:11.5px">🔒 ล็อกอยู่</span>`}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div>
            <h3 style="margin:0">🏆 สายทัวร์นาเมนต์แพ้คัดออก 8 คน (8-Player Knockout Bracket)</h3>
            <div class="ar-muted" style="font-size:12.5px">ดวลสด 5 ข้อต่อรอบ ชนะรวด 3 รอบคว้าถ้วยแชมป์ประจำสัปดาห์ +150 XP</div>
          </div>
          <div style="display:flex;gap:8px">
            ${!bracket.eliminated && bracket.round < 3
              ? `<button type="button" class="btn-primary" id="tm-play-next">⚔️ ลงแข่งรอบถัดไปเดี๋ยวนี้</button>`
              : ''}
            <button type="button" class="btn-secondary" id="tm-reset-bracket">🔄 จัดสายแข่งใหม่</button>
          </div>
        </div>

        ${bracket.champion ? `
          <div class="info-box" style="text-align:center;margin-bottom:12px;background:rgba(250,204,21,.16)">
            👑 <b>แชมป์ทัวร์นาเมนต์:</b> ${bracket.champion.avatar} ${core.escapeHtml(bracket.champion.name)}
          </div>
        ` : ''}

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">
          <div>
            <strong style="font-size:13px">รอบ 8 คน (Quarterfinals)</strong>
            ${bracket.quarters.map((pair) => `
              <div class="card-panel" style="padding:8px 10px;margin-top:6px;font-size:13px">
                <div>${pair[0].avatar} <b>${core.escapeHtml(pair[0].name)}</b></div>
                <div style="color:var(--sys-label-2)">vs ${pair[1].avatar} ${core.escapeHtml(pair[1].name)}</div>
              </div>
            `).join('')}
          </div>
          <div>
            <strong style="font-size:13px">รอบรองชนะเลิศ (Semifinals)</strong>
            ${bracket.semis.length ? bracket.semis.map((pair) => `
              <div class="card-panel" style="padding:8px 10px;margin-top:6px;font-size:13px">
                <div>${pair[0].avatar} <b>${core.escapeHtml(pair[0].name)}</b></div>
                <div style="color:var(--sys-label-2)">vs ${pair[1].avatar} ${core.escapeHtml(pair[1].name)}</div>
              </div>
            `).join('') : '<div class="ar-muted" style="margin-top:8px;font-size:12.5px">รอผลรอบ 8 คน...</div>'}
          </div>
          <div>
            <strong style="font-size:13px">รอบชิงชนะเลิศ (Grand Final)</strong>
            ${bracket.final.length ? bracket.final.map((pair) => `
              <div class="card-panel" style="padding:10px;margin-top:6px;font-size:13.5px;border:1.5px solid #f59e0b">
                <div>${pair[0].avatar} <b>${core.escapeHtml(pair[0].name)}</b></div>
                <div style="color:var(--sys-label-2)">vs ${pair[1].avatar} ${core.escapeHtml(pair[1].name)}</div>
              </div>
            `).join('') : '<div class="ar-muted" style="margin-top:8px;font-size:12.5px">รอผู้ชนะเข้าชิง...</div>'}
          </div>
        </div>
      </div>
    `;

    host.querySelectorAll('[data-claim-tier]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.claimTier;
      const rewardTitle = btn.dataset.claimTitle;
      const cur = new Set(core.getExt('arena')?.claimedSeasonRewards || []);
      cur.add(id);
      const patch = { claimedSeasonRewards: Array.from(cur) };
      if (id.startsWith('title-')) patch.title = rewardTitle.replace(/^ฉายา\s*"?|"?$/g, '');
      core.setExt('arena', patch, { reason: `season-claim-${id}` });
      core.playChime?.('ok');
      core.spawnConfetti?.(20);
      core.showToast?.(`ปลดล็อก ${rewardTitle} แล้ว! 🎁`);
      draw();
    }));

    host.querySelector('#tm-reset-bracket')?.addEventListener('click', () => {
      saveBracket(create8PlayerBracket(getPlayerProfile(), activeCourse));
      draw();
    });

    host.querySelector('#tm-play-next')?.addEventListener('click', () => {
      matchQuestions = buildSeededDuelQuestions('vocab', Date.now() % 100000, 5, null, getActiveDuelBank());
      qIdx = 0;
      userPts = 0;
      rivalPts = 0;
      draw();
    });
  };

  draw();
}

export function renderLiveLofiStudyRoom(core, host, getPlayerProfile) {
  let pollTimer = null;
  let pomoSeconds = 25 * 60;
  let pomoRunning = false;
  let clockTimer = null;
  let roomState = {
    members: [],
    cheers: []
  };

  const COMPANIONS_BY_COURSE = {
    zh: [
      { userId: 'npc-1', name: 'หลินหลิน (เซี่ยงไฮ้)', avatar: '🐼', status: 'คัดอักษร HSK 4 · โรงชาซูโจว', minutes: 42 },
      { userId: 'npc-2', name: 'อาเจี๋ย (ปักกิ่ง)', avatar: '🐯', status: 'ฝึกซับซีรีส์จีน A–B Loop', minutes: 28 },
      { userId: 'npc-3', name: 'พลอย (กรุงเทพฯ)', avatar: '🐰', status: 'ทบทวนคำศัพท์ FSRS', minutes: 19 }
    ],
    en: [
      { userId: 'npc-en1', name: 'Maya (London)', avatar: '🦉', status: 'Practicing IELTS Writing · Cozy Library', minutes: 42 },
      { userId: 'npc-en2', name: 'Liam (New York)', avatar: '🦁', status: 'Reviewing Phrasal Verbs & Collocations', minutes: 28 },
      { userId: 'npc-en3', name: 'Beam (Bangkok)', avatar: '🐰', status: 'TOEIC Listening Loop 25m', minutes: 19 }
    ],
    ja: [
      { userId: 'npc-ja1', name: 'Haruto (โตเกียว)', avatar: '🦊', status: 'คัดตัวคันจิ JLPT N5 · คาเฟ่มัทฉะ', minutes: 42 },
      { userId: 'npc-ja2', name: 'Sakura (เกียวโต)', avatar: '🐰', status: 'ฝึกฟังซับ Vlog อาซากุสะ A–B Loop', minutes: 28 },
      { userId: 'npc-ja3', name: 'มิว (กรุงเทพฯ)', avatar: '🐱', status: 'ทบทวนตารางคาตาคานะ 46 ตัว', minutes: 19 }
    ]
  };
  const DEFAULT_COZY_COMPANIONS = COMPANIONS_BY_COURSE[core?.activeCourse || 'zh'] || COMPANIONS_BY_COURSE.zh;

  const stopAll = () => {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const syncPresence = async (sticker = '') => {
    const me = getPlayerProfile();
    const res = await core.api('/api/arena/study-room', {
      name: me.name,
      avatar: me.avatar,
      course: core.activeCourse || 'zh',
      status: pomoRunning ? `กำลังโฟกัส Pomodoro (${fmt(pomoSeconds)})` : 'กำลังอ่านหนังสือเงียบๆ 🍵',
      sticker
    }, 'POST');
    if (res.ok && res.data?.room) {
      roomState = res.data.room;
    }
  };

  const draw = () => {
    const mergedMembers = [
      ...(roomState.members || []),
      ...DEFAULT_COZY_COMPANIONS
    ].slice(0, 8);

    host.innerHTML = `
      <div class="card-panel" style="background:linear-gradient(135deg,#0f172a,#1e293b);color:#f8fafc">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div>
            <span class="m1-tag" style="background:rgba(56,189,248,.2);color:#bae6fd">🍵 Live Co-op Lofi Study Room</span>
            <h3 style="margin:8px 0 4px;color:#fff">ห้องอ่านหนังสือเงียบๆ พร้อมเพื่อนออนไลน์ (${mergedMembers.length} คนกำลังโฟกัส)</h3>
            <div style="font-size:13px;color:#cbd5e1">จับเวลา Pomodoro ร่วมกัน ส่งสติกเกอร์ชานม/กำลังใจแบบไร้เสียงรบกวน หรือเปิดฉาก Guofeng Lofi เต็มจอ</div>
          </div>
          <div style="text-align:right">
            <div class="tabular-nums" id="coop-pomo-clock" style="font-size:30px;font-weight:800;color:#fde68a">${fmt(pomoSeconds)}</div>
            <div style="display:flex;gap:6px;margin-top:6px">
              <button type="button" class="btn-primary" id="coop-pomo-toggle">${pomoRunning ? '⏸ พักเบรก' : '▶ เริ่มโฟกัส 25 นาที'}</button>
              <button type="button" class="btn-secondary" id="coop-open-lofi">🏮 เปิดฉาก Lofi เต็มจอ</button>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:16px">
          ${mergedMembers.map((m) => `
            <div style="padding:12px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);display:flex;gap:10px;align-items:center">
              <div style="font-size:28px">${core.escapeHtml(m.avatar || '🐼')}</div>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:13.5px;color:#fff">${core.escapeHtml(m.name)}</div>
                <div style="font-size:12px;color:#93c5fd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${core.escapeHtml(m.status || 'กำลังโฟกัส')}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.12)">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${['🍵 ชงชาให้กำลังใจ', '🧋 ส่งชานมไข่มุก', '🔥 สู้ไปด้วยกันนะ!', '🌸 พักสายตาดื่มน้ำก่อน'].map((st) => `
              <button type="button" class="btn-secondary m1-mini-btn" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.2)" data-coop-sticker="${core.escapeHtml(st)}">${core.escapeHtml(st)}</button>
            `).join('')}
          </div>
          <div style="font-size:12.5px;color:#fde68a">
            ${(roomState.cheers || [])[0] ? `💬 ล่าสุด: ${core.escapeHtml(roomState.cheers[0].name)} ส่ง "${core.escapeHtml(roomState.cheers[0].sticker)}"` : '✨ บรรยากาศเงียบสงบเหมาะกับการทวนศัพท์'}
          </div>
        </div>
      </div>
    `;

    host.querySelector('#coop-pomo-toggle')?.addEventListener('click', () => {
      pomoRunning = !pomoRunning;
      if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
      if (pomoRunning) {
        clockTimer = setInterval(() => {
          pomoSeconds--;
          const el = host.querySelector('#coop-pomo-clock');
          if (el) el.textContent = fmt(Math.max(0, pomoSeconds));
          if (pomoSeconds <= 0) {
            clearInterval(clockTimer);
            clockTimer = null;
            pomoRunning = false;
            pomoSeconds = 25 * 60;
            core.addXp?.(35, 'coop-pomodoro-done');
            core.playChime?.('ok');
            core.showToast?.('จบโฟกัส 25 นาทีในห้องอ่านหนังสือสด! (+35 XP)', '+35 XP');
            draw();
          }
        }, 1000);
      }
      syncPresence().then(() => draw());
    });

    host.querySelector('#coop-open-lofi')?.addEventListener('click', () => {
      if ((core?.activeCourse || 'zh') !== 'zh') {
        pomoRunning = true;
        core.showToast?.('เริ่มโหมดโฟกัส Pomodoro 25 นาทีแล้ว! 🍵');
        draw();
        return;
      }
      document.getElementById('header-lofi-btn')?.click() || document.getElementById('nihao-fab-lofi')?.click() || core.switchTab('vibe-focus-studio');
    });

    host.querySelectorAll('[data-coop-sticker]').forEach((btn) => btn.addEventListener('click', async () => {
      await syncPresence(btn.dataset.coopSticker);
      core.addXp?.(3, 'study-room-cheer');
      core.showToast?.(`ส่ง "${btn.dataset.coopSticker}" ให้เพื่อนร่วมห้องแล้ว!`);
      draw();
    }));
  };

  syncPresence().then(() => draw());
  pollTimer = setInterval(() => {
    core.api('/api/arena/study-room', null, 'GET').then((r) => {
      if (r.ok && r.data?.room) {
        roomState = r.data.room;
        if (!pomoRunning) draw();
      }
    });
  }, 15000);

  return stopAll;
}
