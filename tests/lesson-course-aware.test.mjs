import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLessonExercises } from '../src/features/lesson-path/lesson-engine.js';

const unit = {
  id: 'en-u1',
  words: [
    { id: 'a', script: 'hello', reading: 'həˈləʊ', th: 'สวัสดี' },
    { id: 'b', script: 'work', reading: 'wɜːk', th: 'ทำงาน' },
    { id: 'c', script: 'today', reading: 'təˈdeɪ', th: 'วันนี้' },
    { id: 'd', script: 'name', reading: 'neɪm', th: 'ชื่อ' }
  ],
  sentences: [{ hz: 'My name is Anna.', th: 'ฉันชื่อแอนนา', tokens: ['My', 'name', 'is', 'Anna'] }],
  lessons: [{ id: 'en-l1', emoji: '👋', title: 'Meet and greet', focus: 'speaking' }]
};

test('lesson engine normalizes English CoursePack words into its shared exercise contract', () => {
  const exercises = buildLessonExercises(unit, unit.lessons[0], [unit], false, 'en');
  assert.ok(exercises.length >= 5);
  const choice = exercises.find((item) => item.word);
  assert.equal(choice.word.hz, 'hello');
  assert.equal(choice.word.py, 'həˈləʊ');
});
