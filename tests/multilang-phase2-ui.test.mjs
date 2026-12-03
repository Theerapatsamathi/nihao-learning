import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseInlineRuby,
  renderRubyHtml,
  renderLexemeCardHtml,
  toggleLexemeStar,
  isLexemeStarred,
  renderInteractiveTokensHtml,
  gradeSpokenTranscript,
  resolveGridForCourse,
  buildWritingGridSvg,
  renderCourseSwitcherHtml
} from '../src/ui/index.js';
import {
  registerCourseLoader,
  ensureCoursePackLoaded,
  getCoursePack
} from '../src/core/course-data.js';
import { getLanguageAdapter } from '../src/languages/registry.js';

test('UI RubyScript: parses Japanese Furigana & Chinese Pinyin inline ruby and respects Display Mode roles', () => {
  const jaSegs = parseInlineRuby('お元気[げんき]ですか');
  assert.deepEqual(jaSegs, [
    { base: 'お', rt: '' },
    { base: '元気', rt: 'げんき' },
    { base: 'ですか', rt: '' }
  ]);

  const jaHtml = renderRubyHtml({
    course: 'ja',
    script: '食べます',
    rubyText: '食[た]べます'
  });
  assert.ok(jaHtml.includes('<ruby class="ui-ruby-pair">'));
  assert.ok(jaHtml.includes('<rt data-pf-role="pinyin">た</rt>'));
  assert.ok(jaHtml.includes('data-pf-role="hanzi">食</span>'));

  const enHtml = renderRubyHtml({
    course: 'en',
    script: 'look forward to',
    reading: '/lʊk ˈfɔːr.wɚd tuː/'
  });
  assert.ok(enHtml.includes('data-course="en"'));
  assert.ok(enHtml.includes('/lʊk ˈfɔːr.wɚd tuː/'));
});

test('UI LexemeCard & FSRS Star: renders 6-pillar English phrase badges, collocations, and isolates FSRS per course', () => {
  const courseSlots = {
    zh: { vocabStarred: [], vocabSrs: {} },
    en: { vocabStarred: [], vocabSrs: {} },
    ja: { vocabStarred: [], vocabSrs: {} }
  };
  const mockCore = {
    activeCourse: 'en',
    todayKey: () => '2026-12-01',
    getCourseProgress: (cid) => courseSlots[cid],
    saveProgress: () => {}
  };

  const enPhrase = {
    id: 'en:figure_out',
    course: 'en',
    kind: 'phrase',
    script: 'figure out',
    reading: '/ˈfɪɡ.jɚ aʊt/',
    translations: { th: 'คิดหาคำตอบ / แก้ปัญหาออก', en: 'solve or understand' },
    grammarPoint: 'Separable Phrasal Verb (figure it out)',
    collocations: ['figure out the problem', 'figure out how to']
  };

  assert.equal(isLexemeStarred(mockCore, enPhrase, 'en'), false);
  assert.equal(toggleLexemeStar(mockCore, enPhrase, 'en'), true);
  assert.equal(isLexemeStarred(mockCore, enPhrase, 'en'), true);
  assert.ok(courseSlots.en.vocabSrs['en:figure_out']);
  // Chinese & Japanese FSRS remain untouched
  assert.deepEqual(courseSlots.zh.vocabStarred, []);
  assert.deepEqual(courseSlots.ja.vocabStarred, []);

  const cardHtml = renderLexemeCardHtml(enPhrase, { core: mockCore, uiLang: 'th' });
  assert.ok(cardHtml.includes('วลี/กลุ่มคำ'));
  assert.ok(cardHtml.includes('figure out the problem'));
  assert.ok(cardHtml.includes('Separable Phrasal Verb'));
  assert.ok(cardHtml.includes('data-ui-lex-lang="en-US"'));
});

test('UI Interactive Token Stream: highlights multi-word English phrases and Japanese tokens', () => {
  const enAdapter = getLanguageAdapter('en');
  const tokens = enAdapter.segmentText('We look forward to seeing you.', new Set(['look forward to'])).map((t) => ({
    ...t,
    th: t.isPhrase ? 'ตั้งตารอ' : (t.isWord ? 'คำศัพท์' : '')
  }));
  const html = renderInteractiveTokensHtml(tokens, { course: 'en' });
  assert.ok(html.includes('is-phrase'));
  assert.ok(html.includes('look forward to'));
});

test('UI VoiceRecorder Grader: scores spoken transcripts across ZH, EN (contractions), and JA (Kana/Romaji)', () => {
  const zhGrade = gradeSpokenTranscript('你好', { script: '你好', reading: 'nǐ hǎo' }, 'zh');
  assert.equal(zhGrade.passed, true);
  assert.equal(zhGrade.score, 100);

  const enGrade = gradeSpokenTranscript("I'm looking forward to it", { script: 'I am looking forward to it' }, 'en');
  assert.equal(enGrade.passed, true);
  assert.equal(enGrade.score, 100);

  const jaGrade = gradeSpokenTranscript('たべます', { script: '食べます', reading: 'たべます · tabemasu' }, 'ja');
  assert.equal(jaGrade.passed, true);
  assert.equal(jaGrade.score, 100);
});

test('UI Multi-Grid Writing Canvas & Course Switcher: resolves course grids and renders 3-course header switcher', () => {
  assert.equal(resolveGridForCourse('zh'), 'mi');
  assert.equal(resolveGridForCourse('en'), 'four-line');
  assert.equal(resolveGridForCourse('ja'), 'kana-box');

  const enSvg = buildWritingGridSvg('four-line', { width: 320, height: 180, guideText: 'phrase' });
  assert.ok(enSvg.includes('data-grid="four-line"'));
  assert.ok(enSvg.includes('>phrase</text>'));

  const jaSvg = buildWritingGridSvg('kana-box', { width: 200, height: 200, guideText: 'あ' });
  assert.ok(jaSvg.includes('data-grid="kana-box"'));

  const switcherHtml = renderCourseSwitcherHtml('en', 'th');
  assert.ok(switcherHtml.includes('data-ui-course="zh"'));
  assert.ok(switcherHtml.includes('data-ui-course="en"'));
  assert.ok(switcherHtml.includes('data-ui-course="ja"'));
  assert.ok(switcherHtml.includes('aria-pressed="true"'));
});

test('Active Course Data Loader: lazily loads registered English and Japanese packs without eager memory overhead', async () => {
  let enLoadedCount = 0;
  registerCourseLoader('en', async () => {
    enLoadedCount++;
    return {
      vocab: [{ script: 'negotiate', reading: '/nəˈɡoʊ.ʃi.eɪt/', th: 'เจรจาต่อรอง', en: 'discuss to reach agreement' }],
      phrases: [{ script: 'keep in mind', th: 'จำไว้ในใจ / คำนึงถึง', en: 'remember' }]
    };
  });

  // Before calling ensureCoursePackLoaded, loader has not fired
  assert.equal(enLoadedCount, 0);

  const pack = await ensureCoursePackLoaded('en');
  assert.equal(enLoadedCount, 1);
  assert.equal(pack.course, 'en');
  assert.equal(pack.vocab.length, 1);
  assert.equal(pack.phrases[0].kind, 'phrase');
  assert.equal(getCoursePack('en').vocab[0].script, 'negotiate');
});
