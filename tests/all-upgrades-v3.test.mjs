import test from 'node:test';
import assert from 'node:assert/strict';

import { registerCourseLoader, ensureCoursePackLoaded } from '../src/core/course-data.js';
import { buildLessonExercises } from '../src/features/lesson-path/lesson-engine.js';
import {
  HSK_MOCK_EXAMS,
  HSK4_WRITING_SCRAMBLE,
  HSK4_PICTURE_PROMPTS,
  gradeHskPictureWritingOffline
} from '../src/modules/hsk-exam-hub.js';
import {
  DUAL_SUB_EPISODES,
  parseCustomTranscriptToCues,
  computeNextCueIndex
} from '../src/features/games-reading/dual-sub-player.js';
import {
  computeSeasonProgress,
  create8PlayerBracket,
  advanceBracketRound
} from '../src/features/arena/season-tournament.js';
import {
  HOMEWORK_TEMPLATES,
  generateClassroomCode,
  summarizeClassroomRoster,
  createDemoClassroom
} from '../src/features/platform/classroom-hub.js';

test('Phase 4 Japanese (`ja`) pack loads 46x2 Kana, 6 JLPT N5-N4 units, grammar, roleplays, and JLPT exams', async () => {
  registerCourseLoader('ja', () => import('../src/languages/ja/pack.js'));
  const pack = await ensureCoursePackLoaded('ja');

  assert.equal(pack.course, 'ja');
  assert.equal(pack.raw.kana.length, 46);
  assert.equal(pack.units.length, 6);
  assert.ok(pack.vocab.length >= 60);
  assert.ok(pack.phrases.length >= 10);
  assert.ok(pack.grammar.length >= 6);
  assert.ok(pack.roleplays.length >= 4);
  assert.ok(pack.raw.exams.n5.questions.length >= 10);
  assert.ok(pack.raw.exams.n4.questions.length >= 8);

  const u1 = pack.units[0];
  const exs = buildLessonExercises(u1, u1.lessons[0], pack.units, false);
  assert.ok(exs.length >= 10);
});

test('HSK 4 Mock Exam & HSK 4 Writing (Scramble + Picture Rubric) validate accurately', () => {
  assert.ok(HSK_MOCK_EXAMS.hsk4);
  assert.equal(HSK_MOCK_EXAMS.hsk4.questions.length, 10);
  assert.ok(HSK4_WRITING_SCRAMBLE.length >= 4);
  assert.ok(HSK4_PICTURE_PROMPTS.length >= 3);

  const prompt = HSK4_PICTURE_PROMPTS[0]; // keyword: 突然
  const good = gradeHskPictureWritingOffline('外面突然下起了大雨，他只好跑着去地铁站。', prompt);
  assert.ok(good.overallScore >= 85);
  assert.equal(good.hasKeyword, true);

  const missingKw = gradeHskPictureWritingOffline('今天天气不好，下大雨了。', prompt);
  assert.equal(missingKw.hasKeyword, false);
  assert.ok(missingKw.overallScore < good.overallScore);
});

test('Dual-Subtitle Player supports ZH/EN/JA episodes, SRT parsing, and A-B Loop bounds', () => {
  assert.ok(DUAL_SUB_EPISODES.zh.length >= 2);
  assert.ok(DUAL_SUB_EPISODES.en.length >= 1);
  assert.ok(DUAL_SUB_EPISODES.ja.length >= 1);

  const srt = `1\n00:00:01,000 --> 00:00:03,500\n你好，欢迎光临！ | สวัสดี ยินดีต้อนรับ!\n\n2\n00:00:04,000 --> 00:00:06,200\n今天想喝点什么？ | วันนี้อยากดื่มอะไรดี?`;
  const cues = parseCustomTranscriptToCues(srt);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].script, '你好，欢迎光临！');
  assert.equal(cues[0].th, 'สวัสดี ยินดีต้อนรับ!');

  // Normal advance
  assert.equal(computeNextCueIndex(0, 5, null, null), 1);
  assert.equal(computeNextCueIndex(4, 5, null, null), -1);
  // A-B loop [1..3]
  assert.equal(computeNextCueIndex(1, 5, 1, 3), 2);
  assert.equal(computeNextCueIndex(3, 5, 1, 3), 1);
});

test('Season Pass & 8-Player Knockout Tournament advance through 3 rounds to Champion', () => {
  const sp = computeSeasonProgress(650, ['frame-bamboo']);
  assert.equal(sp.currentTier, 3);
  assert.equal(sp.tiers[0].claimed, true);
  assert.equal(sp.tiers[2].unlocked, true);
  assert.equal(sp.tiers[3].unlocked, false);

  let b = create8PlayerBracket({ name: 'Tester', avatar: '🐼' });
  assert.equal(b.round, 0);
  assert.equal(b.quarters.length, 4);

  b = advanceBracketRound(b, true);
  assert.equal(b.round, 1);
  assert.equal(b.semis.length, 2);

  b = advanceBracketRound(b, true);
  assert.equal(b.round, 2);
  assert.equal(b.final.length, 1);

  b = advanceBracketRound(b, true);
  assert.equal(b.round, 3);
  assert.equal(b.champion.name, 'Tester');
});

test('Teacher & Classroom Hub generates 6-char codes and aggregates roster weak words', () => {
  assert.ok(HOMEWORK_TEMPLATES.length >= 4);
  const code = generateClassroomCode(0.123456);
  assert.equal(code.length, 6);

  const demo = createDemoClassroom();
  const summary = summarizeClassroomRoster(demo.students, 60);
  assert.equal(summary.totalStudents, 3);
  assert.equal(summary.completedCount, 2);
  assert.equal(summary.completionPct, 67);
  assert.ok(summary.topWeakWords.some((w) => w.word === '虽然' || w.word === '确认'));
});

test('Zero Mandarin CJK leakage in English (`en`) Season Pass, Tournament Rivals, Dual-Sub, and Classroom', () => {
  const cjkRe = /[\u4e00-\u9fff]/;

  // 1. English Season Pass rewards & Tournament rivals must have zero Chinese characters
  const enSeason = computeSeasonProgress(1600, [], 'en');
  for (const t of enSeason.tiers) {
    assert.equal(cjkRe.test(t.reward), false, `Unexpected Chinese in EN Season reward: ${t.reward}`);
  }
  const enBracket = create8PlayerBracket({ name: 'Alex', avatar: '🦉' }, 'en');
  for (const pair of enBracket.quarters) {
    for (const entrant of pair) {
      assert.equal(cjkRe.test(entrant.name), false, `Unexpected Chinese in EN Tournament rival: ${entrant.name}`);
    }
  }

  // 2. English Dual-Subtitle episodes must have zero Chinese characters
  for (const ep of DUAL_SUB_EPISODES.en) {
    assert.equal(cjkRe.test(ep.title), false);
    for (const cue of ep.cues) {
      assert.equal(cjkRe.test(cue.script), false, `Unexpected Chinese in EN cue: ${cue.script}`);
      assert.equal(cjkRe.test(cue.speaker), false);
    }
  }

  // 3. English & Japanese Demo Classrooms isolate weak words to their own target language
  const enRoom = createDemoClassroom('en');
  assert.equal(enRoom.course, 'en');
  for (const st of enRoom.students) {
    for (const w of st.weakWords) {
      assert.equal(cjkRe.test(w), false, `Unexpected Chinese weak word in EN Classroom: ${w}`);
    }
  }

  const jaRoom = createDemoClassroom('ja');
  assert.equal(jaRoom.course, 'ja');
  assert.ok(jaRoom.students.some((s) => s.weakWords.includes('すみません')));
});
