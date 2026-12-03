import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeLexeme,
  normalizeLexemeList,
  getScript,
  getReading,
  getMeaning,
  normalizeCourseId
} from '../src/core/lexeme.js';
import { t, createTranslator } from '../src/locales/index.js';
import { getLanguageAdapter, listLanguageAdapters } from '../src/languages/registry.js';
import { createProgressStore, getCourseProgress } from '../src/core/progress-store.js';
import { mergeCloudProgressData } from '../src/modules/progress-merge.js';
import { resolveCloudTtsVoices, resolveCloudSttCode } from '../gcp/gcp-services.mjs';

test('Universal Lexeme: bridges legacy Mandarin { hz, py, th } and multi-language { script, reading, translations }', () => {
  const legacyZh = normalizeLexeme({ hz: '你好', py: 'nǐ hǎo', th: 'สวัสดี', en: 'Hello' });
  assert.equal(legacyZh.course, 'zh');
  assert.equal(getScript(legacyZh), '你好');
  assert.equal(getReading(legacyZh), 'nǐ hǎo');
  assert.equal(getMeaning(legacyZh, 'th'), 'สวัสดี');
  assert.equal(getMeaning(legacyZh, 'en'), 'Hello');
  assert.deepEqual(legacyZh.writingChars, ['你', '好']);
  // Legacy aliases remain intact
  assert.equal(legacyZh.hz, '你好');
  assert.equal(legacyZh.py, 'nǐ hǎo');
  assert.equal(legacyZh.th, 'สวัสดี');

  const jaItem = normalizeLexeme({
    course: 'ja',
    level: 'JLPT N5',
    script: '食べます',
    reading: 'たべます · tabemasu',
    translations: { th: 'กิน (สุภาพ)', en: 'to eat (polite)' }
  });
  assert.equal(jaItem.course, 'ja');
  assert.equal(getScript(jaItem), '食べます');
  assert.equal(getReading(jaItem), 'たべます · tabemasu');
  assert.equal(getMeaning(jaItem, 'th'), 'กิน (สุภาพ)');
  assert.equal(getMeaning(jaItem, 'en'), 'to eat (polite)');
  assert.deepEqual(jaItem.writingChars, ['食', 'べ', 'ま', 'す']);
  assert.equal(jaItem.hz, '食べます'); // Compatible with existing exercise templates

  const enList = normalizeLexemeList([
    { script: 'opportunity', reading: '/ˌɑː.pɚˈtuː.nə.t̬i/', translations: { th: 'โอกาส', en: 'chance for advancement' } }
  ], 'en');
  assert.equal(enList.length, 1);
  assert.equal(enList[0].course, 'en');
  assert.equal(getMeaning(enList[0], 'th'), 'โอกาส');
});

test('Language Registry & Adapters: ZH, EN, and JA reading matchers, segmenters, and writing extractors', () => {
  const all = listLanguageAdapters();
  assert.deepEqual(all.map((a) => a.id), ['zh', 'en', 'ja']);
  assert.equal(normalizeCourseId('jp'), 'ja');
  assert.equal(normalizeCourseId('en-GB'), 'en');

  // Chinese adapter
  const zh = getLanguageAdapter('zh');
  assert.equal(zh.isReadingMatch('ni hao', 'nǐ hǎo', { strictTones: false }), true);
  assert.equal(zh.isReadingMatch('ni3 hao3', 'nǐ hǎo', { strictTones: true }), true);
  assert.equal(zh.isReadingMatch('ni2 hao3', 'nǐ hǎo', { strictTones: true }), false);
  assert.deepEqual(zh.extractWritingTargets('你好，世界！'), ['你', '好', '世', '界']);
  assert.ok(zh.segmentText('我喜欢喝奶茶').some((tok) => tok.isWord));

  // English adapter (6 Core Pillars: Vocabulary, Listening, Phrases, Speaking, Grammar, Writing)
  const en = getLanguageAdapter('en');
  assert.deepEqual(
    en.skillPillars.map((p) => p.id),
    ['vocabulary', 'listening', 'phrases', 'speaking', 'grammar', 'writing']
  );
  assert.equal(en.isReadingMatch("I'm ready!", 'I am ready'), true);
  assert.equal(en.isReadingMatch("don't worry", 'do not worry'), true);
  assert.deepEqual(en.extractWritingTargets('Practice makes perfect!'), ['Practice', 'makes', 'perfect']);
  const enTokens = en.segmentText('I look forward to meeting you!', new Set(['look forward to']));
  assert.ok(enTokens.some((t0) => t0.text === 'look forward to' && t0.isPhrase));
  assert.equal(en.evaluateWriting("I haven't finished yet.", ['I have not finished yet.']).exact, true);
  assert.equal(normalizeLexeme({ script: 'look forward to', th: 'ตั้งตารอ' }, 'en').kind, 'phrase');

  // Japanese adapter (accepts Hiragana, Katakana, or Romaji interchangeably)
  const ja = getLanguageAdapter('ja');
  assert.equal(ja.isReadingMatch('tabemasu', 'たべます · tabemasu'), true);
  assert.equal(ja.isReadingMatch('たべます', 'たべます · tabemasu'), true);
  assert.equal(ja.isReadingMatch('タベマス', 'たべます'), true);
  assert.equal(ja.isReadingMatch('arigatou', 'ありがとう'), true);
  assert.equal(ja.isReadingMatch('chotto', 'ちょっと'), true);
  assert.deepEqual(ja.extractWritingTargets('日本語・かな'), ['日', '本', '語', 'か', 'な']);
  assert.ok(ja.segmentText('日本語を勉強します').some((tok) => tok.isWord));
});

test('Key-based i18n translator interpolates parameters cleanly in TH and EN', () => {
  assert.equal(t('course.switched', { course: '🇯🇵 ภาษาญี่ปุ่น' }, 'th'), 'สลับวิชาเรียนเป็น 🇯🇵 ภาษาญี่ปุ่น แล้ว');
  assert.equal(t('course.switched', { course: '🇬🇧 English' }, 'en'), 'Switched active course to 🇬🇧 English');

  let active = 'th';
  const tr = createTranslator(() => active);
  assert.equal(tr('srs.dueCount', { count: 12 }), 'รอทวน 12 คำ');
  active = 'en';
  assert.equal(tr('srs.dueCount', { count: 12 }), '12 due for review');
});

test('Multi-Course Progress Store & Cloud Merge: auto-migrates legacy ZH and isolates EN/JA FSRS decks', () => {
  const oldStorage = globalThis.localStorage;
  const backing = new Map([
    [
      'nihao-mc-test',
      JSON.stringify({
        initials: ['zh', 'ch'],
        bonusXp: 250,
        vocabSrs: { 'zh:nihao': { step: 2, interval: 7, reviews: 3, updatedAt: 1000 } },
        ext: { month1: { doneDays: [1, 2] } }
      })
    ]
  ]);
  globalThis.localStorage = {
    getItem: (k) => backing.get(k) || null,
    setItem: (k, v) => backing.set(k, v)
  };

  try {
    const store = createProgressStore({ storageKey: 'nihao-mc-test', todayKey: () => '2026-12-01' });
    const p = store.load();
    assert.equal(p.activeCourse, 'zh');
    assert.deepEqual(p.courses.zh.initials, ['zh', 'ch']);
    assert.equal(p.courses.zh.vocabSrs['zh:nihao'].interval, 7);
    assert.deepEqual(p.courses.en.vocabSrs, {});
    assert.deepEqual(p.courses.ja.vocabSrs, {});

    // Add progress in English and Japanese slots without touching Chinese
    const enSlot = getCourseProgress(p, 'en');
    enSlot.vocabSrs['en:hello'] = { step: 1, interval: 3, reviews: 1, updatedAt: 2000 };
    const jaSlot = getCourseProgress(p, 'ja');
    jaSlot.ext.month1 = { doneDays: [1], updatedAt: 2500 };
    store.persist(p);

    // Simulate cloud merge from another device that studied Japanese Day 2 & English
    const cloudPayload = {
      activeCourse: 'ja',
      activity: { '2026-12-01': 5 },
      courses: {
        zh: { vocabSrs: { 'zh:nihao': { step: 3, interval: 14, reviews: 4, updatedAt: 3000 } } },
        en: { vocabSrs: { 'en:world': { step: 2, interval: 6, reviews: 2, updatedAt: 2200 } } },
        ja: { ext: { month1: { doneDays: [2], updatedAt: 2600 } } }
      }
    };

    const merged = mergeCloudProgressData(p, cloudPayload);
    assert.equal(merged.courses.zh.vocabSrs['zh:nihao'].interval, 14);
    assert.equal(merged.courses.en.vocabSrs['en:hello'].interval, 3);
    assert.equal(merged.courses.en.vocabSrs['en:world'].interval, 6);
    assert.deepEqual(merged.courses.ja.ext.month1.doneDays.sort(), [1, 2]);
    // Chinese month1 stays isolated from Japanese month1
    assert.deepEqual(merged.courses.zh.ext.month1.doneDays.sort(), [1, 2]);
  } finally {
    globalThis.localStorage = oldStorage;
  }
});

test('GCP Cloud TTS & STT resolvers map ZH, EN (US/GB), JA, and TH voices accurately', () => {
  assert.equal(resolveCloudTtsVoices('zh-CN', 'female').primaryVoice.languageCode, 'cmn-CN');
  assert.equal(resolveCloudTtsVoices('en-US', 'male').primaryVoice.languageCode, 'en-US');
  assert.equal(resolveCloudTtsVoices('en-GB', 'female').primaryVoice.languageCode, 'en-GB');
  assert.equal(resolveCloudTtsVoices('ja-JP', 'female').primaryVoice.languageCode, 'ja-JP');
  assert.equal(resolveCloudTtsVoices('th-TH', 'female').primaryVoice.languageCode, 'th-TH');

  assert.deepEqual(resolveCloudSttCode('zh-CN'), { v2: 'cmn-Hans-CN', v1: 'zh' });
  assert.deepEqual(resolveCloudSttCode('en-US'), { v2: 'en-US', v1: 'en-US' });
  assert.deepEqual(resolveCloudSttCode('ja-JP'), { v2: 'ja-JP', v1: 'ja-JP' });
});
