import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getAiMemoryStats,
  getActiveWeakMemory,
  recordAiWeakItem,
  recordAiMasteredUtterance,
  dismissAiWeakItem,
  buildWeakWordsPayload
} from '../src/modules/ai-memory.js';

import {
  CHINA_SUPERAPP_MODES,
  MILKTEA_MISSIONS,
  DIDI_MISSIONS,
  METRO_MISSIONS,
  PAY_MISSIONS
} from '../src/features/platform/china-apps-sim.js';

import { CDRAMA_SCENES } from '../src/features/speak-studio/cdrama-dubbing.js';
import { getDailyFlowPackForToday } from '../src/features/platform/smart-daily-flow.js';

function createMockCore() {
  const extStore = {};
  return {
    todayKey: () => '2026-12-01',
    getExt: (ns) => extStore[ns] || {},
    setExt: (ns, val) => {
      extStore[ns] = typeof val === 'function' ? val(extStore[ns] || {}) : val;
      return extStore[ns];
    }
  };
}

test('Closed-Loop AI Memory records weak utterances, mirrors to reviewQueue, and graduates on high score', () => {
  const core = createMockCore();
  assert.equal(getActiveWeakMemory(core).length, 0);

  recordAiWeakItem(core, {
    hz: '珍珠奶茶',
    py: 'zhēnzhū nǎichá',
    th: 'ชานมไข่มุก',
    score: 68,
    source: 'โทรคุยสด · น้องเสี่ยวเหม่ย'
  });

  const active1 = getActiveWeakMemory(core);
  assert.equal(active1.length, 1);
  assert.equal(active1[0].hz, '珍珠奶茶');
  assert.equal(active1[0].lastScore, 68);

  // Verify Speak Studio reviewQueue also received the item automatically
  const ssQueue = core.getExt('speak-studio').reviewQueue || [];
  assert.equal(ssQueue.length, 1);
  assert.equal(ssQueue[0].hz, '珍珠奶茶');

  // Verify buildWeakWordsPayload produces clean payload for /api/ai/voice-call
  const payload = buildWeakWordsPayload(core, 4);
  assert.equal(payload.length, 1);
  assert.equal(payload[0].hz, '珍珠奶茶');

  // Pronouncing a sentence containing the weak phrase at >=94% graduates it immediately
  const redeemed = recordAiMasteredUtterance(core, {
    hz: '我要一杯珍珠奶茶',
    score: 95
  });
  assert.equal(redeemed.length, 1);
  assert.equal(getActiveWeakMemory(core).length, 0);
  assert.equal(getAiMemoryStats(core).graduatedCount, 1);
});

test('Closed-Loop AI Memory dismissAiWeakItem marks item graduated cleanly', () => {
  const core = createMockCore();
  const item = recordAiWeakItem(core, { hz: '故宫', py: 'Gùgōng', th: 'พระราชวังต้องห้าม', score: 70 });
  assert.equal(getActiveWeakMemory(core).length, 1);
  dismissAiWeakItem(core, item.id);
  assert.equal(getActiveWeakMemory(core).length, 0);
});

test('China Super-App Simulator provides 4 authentic Chinese app modes and valid missions', () => {
  assert.equal(CHINA_SUPERAPP_MODES.length, 4);
  assert.ok(MILKTEA_MISSIONS.length >= 3);
  assert.ok(DIDI_MISSIONS.length >= 2);
  assert.ok(METRO_MISSIONS.length >= 2);
  assert.ok(PAY_MISSIONS.length >= 2);
  for (const m of MILKTEA_MISSIONS) {
    assert.ok(m.thGoal && m.expected.drink && m.expected.sugar && m.expected.ice);
  }
});

test('C-Drama Dubbing & C-Pop Karaoke Studio provides curated multi-line scenes with word chips', () => {
  assert.ok(CDRAMA_SCENES.length >= 4);
  for (const sc of CDRAMA_SCENES) {
    assert.ok(sc.id && sc.title && sc.lines.length >= 2);
    for (const ln of sc.lines) {
      assert.ok(ln.hz && ln.py && ln.th);
      assert.ok(ln.voice === 'male' || ln.voice === 'female');
      assert.ok(Array.isArray(ln.words) && ln.words.length >= 2);
    }
  }
});

test('Smart Daily Flow 15-Minute pack selector is deterministic by date and complete', () => {
  const p1 = getDailyFlowPackForToday('2026-12-01');
  const p2 = getDailyFlowPackForToday('2026-12-01');
  assert.equal(p1.id, p2.id);
  assert.ok(p1.vocab.length >= 4);
  assert.ok(p1.sentences.length >= 3);
  assert.ok(p1.shadowing.length >= 2);
  assert.ok(p1.callRoleId);
});

import { HANZI_FAMILIES, buildFusionQuestions } from '../src/features/platform/hanzi-xray.js';
import { XHS_POSTS } from '../src/features/platform/xiaohongshu-feed.js';
import { COMMUTE_PACKS } from '../src/features/speak-studio/audio-commute.js';
import { MAHJONG_DECKS, buildShuffledMahjongTiles } from '../src/features/platform/hanzi-mahjong.js';

test('Hanzi LEGO X-Ray provides 6 phonetic root families and valid fusion forge questions', () => {
  assert.ok(HANZI_FAMILIES.length >= 6);
  const questions = buildFusionQuestions();
  assert.ok(questions.length >= 20);
  for (const q of questions) {
    assert.ok(q.root && q.hz && q.py && q.th && q.radical);
  }
});

test('Xiaohongshu Feed provides authentic posts with viral slang and quick comment starters', () => {
  assert.ok(XHS_POSTS.length >= 4);
  for (const p of XHS_POSTS) {
    assert.ok(p.id && p.author && p.titleHz && p.bodyHz && p.photo);
    assert.ok(Array.isArray(p.slang) && p.slang.length >= 3);
    assert.ok(Array.isArray(p.quickComments) && p.quickComments.length >= 2);
  }
});

test('Hands-Free Audio Quiz Commute packs contain Thai prompts and Mandarin answers', () => {
  assert.ok(COMMUTE_PACKS.length >= 3);
  for (const pk of COMMUTE_PACKS) {
    assert.ok(pk.id && pk.items.length >= 4);
    for (const it of pk.items) {
      assert.ok(it.thPrompt && it.hz && it.py);
    }
  }
});

test('Hanzi Mahjong Tile Fusion builds 16 shuffled tiles per 8-word compound deck', () => {
  assert.equal(MAHJONG_DECKS.length, 3);
  for (const d of MAHJONG_DECKS) {
    assert.equal(d.words.length, 8);
    const tiles = buildShuffledMahjongTiles(d.words);
    assert.equal(tiles.length, 16);
    for (const w of d.words) {
      assert.equal(w.c1 + w.c2, w.hz);
    }
  }
});
