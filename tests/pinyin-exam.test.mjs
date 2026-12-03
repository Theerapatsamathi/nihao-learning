import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  decomposePinyinSyllable,
  buildChartReadingsIndex,
  evaluatePinyinSyllableAttempt,
  buildPinyinChartExam,
  buildMinimalPairQuiz,
  TONE_SANDHI_DRILLS
} from '../src/modules/pinyin-exam.js';
import { HSK_MOCK_EXAMS, HSKK_SPEAKING_TASKS, REALWORLD_STREET_ITEMS, scoreExamAnswers } from '../src/modules/hsk-exam-hub.js';

function loadChartData() {
  const code = fs.readFileSync(new URL('../public/data/pinyin-chart-data.js', import.meta.url), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx.window.PINYIN_CHART_DATA;
}

test('decomposePinyinSyllable separates retroflex, palatal u-dots, and zero initials accurately', () => {
  assert.deepEqual(decomposePinyinSyllable('zhuang'), { initial: 'zh', final: 'uang' });
  assert.deepEqual(decomposePinyinSyllable('qu'), { initial: 'q', final: 'ü' });
  assert.deepEqual(decomposePinyinSyllable('juan'), { initial: 'j', final: 'üan' });
  assert.deepEqual(decomposePinyinSyllable('er'), { initial: '', final: 'er' });
});

test('evaluatePinyinSyllableAttempt pinpoints exact mismatch among Initial, Final, and Tone', () => {
  const chart = loadChartData();
  const idx = buildChartReadingsIndex(chart);

  // 1) Exact match (吃 = chī: ch + i + tone 1)
  const exact = evaluatePinyinSyllableAttempt({
    targetPy: 'chi',
    targetInitial: 'ch',
    targetFinal: 'i',
    targetTone: 1,
    targetChar: '吃',
    rule: 'apical_i',
    transcript: '吃',
    readingsIndex: idx
  });
  assert.equal(exact.passed, true);
  assert.equal(exact.initialOk, true);
  assert.equal(exact.finalOk, true);
  assert.equal(exact.toneOk, true);
  assert.equal(exact.score, 100);

  // 2) Initial error: learner said flat-tongue cī (疵) instead of retroflex chī (吃)
  const wrongInitial = evaluatePinyinSyllableAttempt({
    targetPy: 'chi',
    targetInitial: 'ch',
    targetFinal: 'i',
    targetTone: 1,
    targetChar: '吃',
    rule: 'apical_i',
    transcript: 'ci1',
    readingsIndex: idx
  });
  assert.equal(wrongInitial.passed, false);
  assert.equal(wrongInitial.initialOk, false);
  assert.equal(wrongInitial.finalOk, true);
  assert.equal(wrongInitial.toneOk, true);
  assert.ok(wrongInitial.tips.some((t) => t.includes('แก้พยัญชนะต้น')));

  // 3) Final error: learner said chēn (-n) instead of chēng (-ng)
  const wrongFinal = evaluatePinyinSyllableAttempt({
    targetPy: 'cheng',
    targetInitial: 'ch',
    targetFinal: 'eng',
    targetTone: 1,
    transcript: 'chen1',
    readingsIndex: idx
  });
  assert.equal(wrongFinal.passed, false);
  assert.equal(wrongFinal.initialOk, true);
  assert.equal(wrongFinal.finalOk, false);
  assert.equal(wrongFinal.toneOk, true);
  assert.ok(wrongFinal.tips.some((t) => t.includes('แก้สระ')));

  // 4) Tone error: learner said mā (妈, tone 1) instead of mǎ (马, tone 3)
  const wrongTone = evaluatePinyinSyllableAttempt({
    targetPy: 'ma',
    targetInitial: 'm',
    targetFinal: 'a',
    targetTone: 3,
    targetChar: '马',
    transcript: '妈',
    readingsIndex: idx
  });
  assert.equal(wrongTone.passed, false);
  assert.equal(wrongTone.initialOk, true);
  assert.equal(wrongTone.finalOk, true);
  assert.equal(wrongTone.toneOk, false);
  assert.ok(wrongTone.tips.some((t) => t.includes('แก้วรรณยุกต์')));
});

test('buildPinyinChartExam generates 10 valid questions and prioritizes weak syllables', () => {
  const chart = loadChartData();
  const exam = buildPinyinChartExam(chart, { mode: 'traps', count: 10, weakKeys: ['zh|i', 'q|ü'], seed: 42 });
  assert.equal(exam.length, 10);
  const topKeys = exam.slice(0, 2).map((q) => q.key).sort();
  assert.deepEqual(topKeys, ['q|ü', 'zh|i']);
  for (const q of exam) {
    assert.ok(q.char.length >= 1);
    assert.ok(q.tone >= 1 && q.tone <= 4);
    assert.ok(q.markedPy.length >= 1);
  }
});

test('Minimal-Pair Ear Trainer, Tone Sandhi Linker, and HSK 2-3 / HSKK Exam Hub datasets are complete and valid', () => {
  const earQs = buildMinimalPairQuiz('retro_dental', 8, 99);
  assert.equal(earQs.length, 8);
  for (const q of earQs) {
    assert.ok(q.a.hz && q.b.hz && q.target.hz);
    assert.ok(q.answerSide === 'A' || q.answerSide === 'B');
  }

  assert.ok(TONE_SANDHI_DRILLS.length >= 8);
  assert.ok(TONE_SANDHI_DRILLS.some((d) => d.hz === '你好' && d.spokenPy === 'ní hǎo'));
  assert.ok(TONE_SANDHI_DRILLS.some((d) => d.hz === '不是' && d.spokenPy === 'bú shì'));

  assert.equal(HSK_MOCK_EXAMS.hsk2.questions.length, 10);
  assert.equal(HSK_MOCK_EXAMS.hsk3.questions.length, 10);
  assert.ok(HSKK_SPEAKING_TASKS.length >= 4);
  assert.ok(REALWORLD_STREET_ITEMS.length >= 4);

  const perfectAnswers = HSK_MOCK_EXAMS.hsk3.questions.map((q) => q.answer);
  const scored = scoreExamAnswers(HSK_MOCK_EXAMS.hsk3.questions, perfectAnswers, 300);
  assert.equal(scored.total, 300);
  assert.equal(scored.missed.length, 0);
});
