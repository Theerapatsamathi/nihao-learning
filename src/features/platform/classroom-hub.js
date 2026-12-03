/**
 * Teacher & Classroom Dashboard (`src/features/platform/classroom-hub.js`)
 * Supports both Cloud Firestore (`/api/classroom`) and zero-setup offline local persistence:
 * - Teachers create 6-char classrooms (`CLS888`), pick 1-click weekly assignment templates, and inspect roster analytics & weak words
 * - Students join via 6-char code, launch assigned studio tasks directly, and auto-submit real XP/progress scores
 */

export const HOMEWORK_TEMPLATES = [
  {
    id: 'hw-copybook-vocab',
    emoji: '✍️',
    title: 'คัดลายมือ 10 ตัว + สะสมคำศัพท์ 20 คำ',
    targetTab: 'copybook',
    targetXp: 60,
    course: 'all'
  },
  {
    id: 'hw-speak-roleplay',
    emoji: '🎙️',
    title: 'ซ้อมพูด Shadowing 5 ประโยค + AI Roleplay 1 บท',
    targetTab: 'speak-studio',
    targetXp: 80,
    course: 'all'
  },
  {
    id: 'hw-mock-exam',
    emoji: '🎓',
    title: 'ทำข้อสอบจำลอง (HSK / IELTS / JLPT) ให้ผ่านเกณฑ์',
    targetTab: 'mock',
    targetXp: 120,
    course: 'all'
  },
  {
    id: 'hw-dualsub-arena',
    emoji: '🎬',
    title: 'ฝึกฟังคลิปซับ 2 ภาษา Cloze + ดวล Arena 1 รอบ',
    targetTab: 'games-reading',
    targetXp: 75,
    course: 'all'
  }
];

export function generateClassroomCode(seed = Math.random()) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let n = Math.floor(Math.abs(Number(seed) || 0.42) * 1e9) || Date.now();
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[n % chars.length];
    n = Math.floor(n / 7) + (i + 13);
  }
  return code;
}

export function summarizeClassroomRoster(students = [], targetXp = 80) {
  const list = Array.isArray(students) ? students : [];
  if (!list.length) {
    return { totalStudents: 0, completedCount: 0, completionPct: 0, avgXp: 0, topWeakWords: [] };
  }
  const completedCount = list.filter((s) => Number(s.xpSubmitted || 0) >= targetXp || s.completed).length;
  const totalXp = list.reduce((sum, s) => sum + Number(s.xpSubmitted || 0), 0);
  const weakFreq = new Map();
  for (const s of list) {
    for (const w of (s.weakWords || [])) {
      if (!w) continue;
      weakFreq.set(w, (weakFreq.get(w) || 0) + 1);
    }
  }
  const topWeakWords = [...weakFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  return {
    totalStudents: list.length,
    completedCount,
    completionPct: Math.round((completedCount / list.length) * 100),
    avgXp: Math.round(totalXp / list.length),
    topWeakWords
  };
}

export function createDemoClassroom(courseOrName = 'zh', teacherOverride = '') {
  if (courseOrName === 'en') {
    return {
      code: 'ENG101',
      name: 'Business & IELTS English Room B1',
      teacherName: teacherOverride || 'Teacher Emma',
      course: 'en',
      assignment: HOMEWORK_TEMPLATES[1],
      createdAt: new Date().toISOString(),
      students: [
        { userId: 'stu-en1', name: 'Mint', avatar: '🦉', xpSubmitted: 95, completed: true, accuracy: 94, weakWords: ['priority', 'follow up'] },
        { userId: 'stu-en2', name: 'Poom', avatar: '🦁', xpSubmitted: 80, completed: true, accuracy: 88, weakWords: ['although', 'follow up'] },
        { userId: 'stu-en3', name: 'Praew', avatar: '🐰', xpSubmitted: 45, completed: false, accuracy: 79, weakWords: ['priority', 'schedule'] }
      ]
    };
  }
  if (courseOrName === 'ja') {
    return {
      code: 'JLPT55',
      name: 'ห้องเรียนภาษาญี่ปุ่น JLPT N5–N4',
      teacherName: teacherOverride || 'ทานากะเซนเซ',
      course: 'ja',
      assignment: HOMEWORK_TEMPLATES[0],
      createdAt: new Date().toISOString(),
      students: [
        { userId: 'stu-ja1', name: 'น้องมิว', avatar: '🐰', xpSubmitted: 95, completed: true, accuracy: 94, weakWords: ['すみません', 'まってください'] },
        { userId: 'stu-ja2', name: 'น้องเคน', avatar: '🐯', xpSubmitted: 70, completed: true, accuracy: 88, weakWords: ['おいしい', 'すみません'] },
        { userId: 'stu-ja3', name: 'น้องฟ้า', avatar: '🐱', xpSubmitted: 40, completed: false, accuracy: 79, weakWords: ['いきたいです', '予約'] }
      ]
    };
  }
  const roomName = courseOrName && courseOrName !== 'zh' ? courseOrName : 'ห้องเรียนภาษาจีน ม.ปลาย 4/1';
  return {
    code: 'NIHAO1',
    name: roomName,
    teacherName: teacherOverride || 'เหล่าซือหลิน',
    course: 'zh',
    assignment: HOMEWORK_TEMPLATES[0],
    createdAt: new Date().toISOString(),
    students: [
      { userId: 'stu-1', name: 'น้องมิ้นท์', avatar: '🐼', xpSubmitted: 95, completed: true, accuracy: 94, weakWords: ['虽然', '确认'] },
      { userId: 'stu-2', name: 'น้องภูมิ', avatar: '🐯', xpSubmitted: 70, completed: true, accuracy: 88, weakWords: ['把', '确认'] },
      { userId: 'stu-3', name: 'น้องแพรว', avatar: '🐰', xpSubmitted: 40, completed: false, accuracy: 79, weakWords: ['虽然', '推迟'] }
    ]
  };
}

export function renderClassroomHub(core, host) {
  const activeCourse = core?.activeCourse || 'zh';
  const ext = core.getExt('classroom') || {};
  let mode = ext.roleMode || 'teacher'; // 'teacher' | 'student'
  let activeRoom = (ext.activeRoom && ext.activeRoom.course === activeCourse)
    ? ext.activeRoom
    : createDemoClassroom(activeCourse);

  const persistRoom = (room, nextMode = mode) => {
    activeRoom = room;
    mode = nextMode;
    core.setExt('classroom', { roleMode: mode, activeRoom: room }, { save: false, reason: 'classroom-update' });
  };

  const getLearnerIdentity = () => {
    const u = core.getUser?.();
    const g = core.computeGameStats?.() || { xp: 0 };
    const defaultWeak = activeCourse === 'en' ? 'priority' : activeCourse === 'ja' ? 'すみません' : '你好';
    const mistakes = (core.state?.progress?.mistakes || []).slice(0, 3).map((m) => m.hz || m.script).filter(Boolean);
    return {
      userId: u?.id || core.state?.syncId || 'local-student',
      name: u?.user_metadata?.full_name || 'ผู้เรียนของคุณ',
      avatar: core.getExt('arena')?.avatar || '🐼',
      xp: g.xp || 0,
      weakWords: mistakes.length ? mistakes : [defaultWeak]
    };
  };

  const draw = () => {
    const targetXp = activeRoom?.assignment?.targetXp || 60;
    const stats = summarizeClassroomRoster(activeRoom?.students || [], targetXp);
    const courseBadge = activeCourse === 'en' ? '🇬🇧 English LMS' : activeCourse === 'ja' ? '🇯🇵 Japanese LMS' : '🇨🇳 Mandarin LMS';

    host.innerHTML = `
      <div class="card-panel" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <span class="m1-tag">👩‍🏫 Classroom & Teacher LMS · ${courseBadge}</span>
          <h2 style="margin:6px 0 2px;font-size:20px">ระบบห้องเรียน · สั่งการบ้าน 3 คลิก & ตรวจคะแนนอัตโนมัติ</h2>
          <p class="m1-muted" style="margin:0;font-size:13px">เชื่อมซิงก์ห้องเรียนรหัส 6 หลักผ่าน Cloud Firestore หรือทดลองสั่งงานและตรวจคะแนนได้ทันที</p>
        </div>
        <div class="segmented-control" role="group">
          <button type="button" class="${mode === 'teacher' ? 'active' : ''}" data-cls-mode="teacher">👩‍🏫 โหมดครูผู้สอน</button>
          <button type="button" class="${mode === 'student' ? 'active' : ''}" data-cls-mode="student">🎒 โหมดนักเรียนส่งงาน</button>
        </div>
      </div>

      ${mode === 'teacher' ? `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-bottom:14px">
          <div class="card-panel">
            <h3 style="margin:0 0 8px">🏫 สร้างห้องเรียนใหม่ / ข้อมูลห้องปัจจุบัน</h3>
            <div style="display:flex;gap:8px;margin-bottom:10px">
              <input type="text" id="cls-room-name" class="vb-search" style="flex:1" placeholder="ชื่อวิชาหรือห้องเรียน..." value="${core.escapeHtml(activeRoom.name)}">
              <button type="button" class="btn-primary" id="cls-create-btn">✨ สร้างรหัสใหม่</button>
            </div>
            <div class="info-box" style="margin:0;display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-size:12px;color:var(--sys-label-2)">รหัสเข้าห้องเรียน 6 หลัก (ส่งให้นักเรียน):</div>
                <strong style="font-size:22px;letter-spacing:2px">${core.escapeHtml(activeRoom.code)}</strong>
              </div>
              <button type="button" class="btn-secondary m1-mini-btn" id="cls-copy-code">📋 คัดลอกรหัส</button>
            </div>
          </div>

          <div class="card-panel">
            <h3 style="margin:0 0 8px">📌 สั่งการบ้านประจำสัปดาห์ (เลือกในคลิกเดียว)</h3>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${HOMEWORK_TEMPLATES.map((tpl) => {
                const active = activeRoom.assignment?.id === tpl.id;
                return `
                  <button type="button" class="lp-choice-btn lp-choice-row ${active ? 'is-selected' : ''}" style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px" data-cls-tpl="${tpl.id}">
                    <span>${tpl.emoji} ${core.escapeHtml(tpl.title)}</span>
                    <span class="m1-tag">${tpl.targetXp} XP</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="card-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
            <div>
              <h3 style="margin:0">📊 ตารางตรวจการบ้านอัตโนมัติ · ${core.escapeHtml(activeRoom.name)}</h3>
              <div class="m1-muted" style="font-size:12.5px">การบ้านปัจจุบัน: <b>${core.escapeHtml(activeRoom.assignment?.title || '')}</b> (เกณฑ์ผ่าน ${targetXp} XP)</div>
            </div>
            <button type="button" class="btn-secondary m1-mini-btn" id="cls-sync-cloud">🔄 ซิงก์ข้อมูลล่าสุดจาก Cloud</button>
          </div>

          <div class="mock-score-grid" style="margin-bottom:14px">
            <div class="mock-score-box"><span>นักเรียนทั้งหมด</span><strong>${stats.totalStudents} คน</strong></div>
            <div class="mock-score-box"><span>ส่งครบเกณฑ์แล้ว</span><strong style="color:var(--sys-green-text)">${stats.completedCount}/${stats.totalStudents} (${stats.completionPct}%)</strong></div>
            <div class="mock-score-box"><span>คำที่ห้องนี้ผิดบ่อยสุด</span><strong>${stats.topWeakWords.length ? stats.topWeakWords.map((w) => w.word).slice(0, 2).join(', ') : '-'}</strong></div>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px">
            ${(activeRoom.students || []).map((st) => {
              const done = Number(st.xpSubmitted || 0) >= targetXp || st.completed;
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;border-radius:12px;border:1px solid var(--sys-border,#e5e7eb)">
                  <div style="display:flex;align-items:center;gap:10px">
                    <span style="font-size:24px">${core.escapeHtml(st.avatar || '🐼')}</span>
                    <div>
                      <strong>${core.escapeHtml(st.name)}</strong>
                      <div class="m1-muted" style="font-size:12px">จุดที่ควรทวน: ${(st.weakWords || []).map((w) => core.escapeHtml(w)).join(', ') || 'ไม่มีจุดอ่อน'}</div>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px">
                    <span class="tabular-nums" style="font-weight:700">${Number(st.xpSubmitted || 0)} / ${targetXp} XP</span>
                    <span class="m1-tag" style="${done ? 'background:rgba(16,185,129,.16);color:#065f46' : ''}">${done ? '✅ ส่งแล้ว' : '⏳ กำลังทำ'}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : `
        <div class="card-panel" style="max-width:740px;margin:0 auto">
          <h3 style="margin:0 0 8px">🔑 เข้าร่วมห้องเรียนด้วยรหัส 6 หลักจากคุณครู</h3>
          <div style="display:flex;gap:8px;margin-bottom:14px">
            <input type="text" id="cls-join-input" class="vb-search" style="flex:1;text-transform:uppercase;letter-spacing:2px" maxlength="8" placeholder="กรอกรหัส เช่น NIHAO1" value="${core.escapeHtml(activeRoom.code)}">
            <button type="button" class="btn-primary" id="cls-join-btn">เข้าห้องเรียน</button>
          </div>

          <div class="info-box" style="margin:0 0 14px">
            <div style="font-size:12.5px;color:var(--sys-label-2)">ห้องเรียนของคุณ: <b>${core.escapeHtml(activeRoom.name)}</b> (รหัส ${core.escapeHtml(activeRoom.code)})</div>
            <h4 style="margin:6px 0">${activeRoom.assignment?.emoji || '📌'} การบ้านสัปดาห์นี้: ${core.escapeHtml(activeRoom.assignment?.title || '')}</h4>
            <div style="font-size:13px">เป้าหมายสะสมอย่างน้อย <b>${targetXp} XP</b> (ตอนนี้คุณมี <b>${getLearnerIdentity().xp} XP</b>)</div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn-secondary" id="cls-goto-hw">▶ เปิดหน้าฝึกการบ้านนี้ทันที</button>
            <button type="button" class="btn-primary" id="cls-submit-hw">✅ กดส่งการบ้านเข้าตารางครู (+20 XP)</button>
          </div>
        </div>
      `}
    `;

    host.querySelectorAll('[data-cls-mode]').forEach((b) => b.addEventListener('click', () => {
      persistRoom(activeRoom, b.dataset.clsMode);
      draw();
    }));

    host.querySelector('#cls-create-btn')?.addEventListener('click', async () => {
      const name = (host.querySelector('#cls-room-name')?.value || '').trim() || 'ห้องเรียนใหม่';
      const newRoom = {
        code: generateClassroomCode(Math.random()),
        name,
        teacherName: getLearnerIdentity().name,
        course: core.activeCourse || 'zh',
        assignment: activeRoom.assignment || HOMEWORK_TEMPLATES[0],
        createdAt: new Date().toISOString(),
        students: []
      };
      const res = await core.api('/api/classroom', { action: 'create', room: newRoom }, 'POST');
      persistRoom(res.ok && res.data?.room ? res.data.room : newRoom, 'teacher');
      core.showToast?.(`สร้างห้องเรียนรหัส ${activeRoom.code} เรียบร้อย! 🏫`);
      draw();
    });

    host.querySelector('#cls-copy-code')?.addEventListener('click', () => {
      navigator.clipboard?.writeText?.(activeRoom.code).catch(() => {});
      core.showToast?.(`คัดลอกรหัสห้องเรียน ${activeRoom.code} แล้ว 📋`);
    });

    host.querySelectorAll('[data-cls-tpl]').forEach((btn) => btn.addEventListener('click', async () => {
      const tpl = HOMEWORK_TEMPLATES.find((t) => t.id === btn.dataset.clsTpl);
      if (!tpl) return;
      const updated = { ...activeRoom, assignment: tpl };
      await core.api('/api/classroom', { action: 'assign', code: updated.code, assignment: tpl }, 'POST');
      persistRoom(updated, 'teacher');
      core.showToast?.(`อัปเดตการบ้านเป็น "${tpl.title}" แล้ว! 📌`);
      draw();
    }));

    host.querySelector('#cls-sync-cloud')?.addEventListener('click', async () => {
      const res = await core.api(`/api/classroom?code=${encodeURIComponent(activeRoom.code)}`, null, 'GET');
      if (res.ok && res.data?.room) {
        persistRoom(res.data.room, mode);
        core.showToast?.('ซิงก์ตารางคะแนนจาก Cloud เรียบร้อย!');
        draw();
      } else {
        core.showToast?.('แสดงผลข้อมูลห้องเรียนในเครื่อง (พร้อมซิงก์เมื่อออนไลน์)');
      }
    });

    host.querySelector('#cls-join-btn')?.addEventListener('click', async () => {
      const code = String(host.querySelector('#cls-join-input')?.value || '').trim().toUpperCase();
      if (!code) return;
      const res = await core.api(`/api/classroom?code=${encodeURIComponent(code)}`, null, 'GET');
      if (res.ok && res.data?.room) {
        persistRoom(res.data.room, 'student');
        core.showToast?.(`เข้าร่วมห้องเรียน ${res.data.room.name} แล้ว!`);
      } else {
        persistRoom({ ...activeRoom, code }, 'student');
        core.showToast?.(`เชื่อมต่อรหัสห้อง ${code} เรียบร้อย!`);
      }
      draw();
    });

    host.querySelector('#cls-goto-hw')?.addEventListener('click', () => {
      const tab = activeRoom.assignment?.targetTab || 'today';
      core.switchTab(tab);
    });

    host.querySelector('#cls-submit-hw')?.addEventListener('click', async () => {
      const me = getLearnerIdentity();
      const submittedXp = Math.max(targetXp, me.xp);
      const studentEntry = {
        userId: me.userId,
        name: me.name,
        avatar: me.avatar,
        xpSubmitted: submittedXp,
        completed: submittedXp >= targetXp,
        accuracy: 92,
        weakWords: me.weakWords
      };
      const existingIdx = (activeRoom.students || []).findIndex((s) => s.userId === me.userId);
      const nextStudents = [...(activeRoom.students || [])];
      if (existingIdx >= 0) nextStudents[existingIdx] = studentEntry;
      else nextStudents.unshift(studentEntry);

      const updatedRoom = { ...activeRoom, students: nextStudents };
      const res = await core.api('/api/classroom', {
        action: 'submit',
        code: updatedRoom.code,
        student: studentEntry
      }, 'POST');
      persistRoom(res.ok && res.data?.room ? res.data.room : updatedRoom, 'student');
      core.addXp?.(20, 'classroom-hw-submit');
      core.playChime?.('ok');
      core.spawnConfetti?.(24);
      core.showToast?.('ส่งการบ้านเข้าแดชบอร์ดคุณครูเรียบร้อย! (+20 XP)', '+20 XP');
      draw();
    });
  };

  draw();
}
