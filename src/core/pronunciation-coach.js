import { getLanguageAdapter } from '../languages/registry.js';

export function getPronunciationCoach(course = 'zh') {
  const adapter = getLanguageAdapter(course);
  return {
    course: adapter.id,
    language: adapter.bcp47 || adapter.id,
    focus: adapter.aiProfile?.pronunciationFocus || adapter.pronunciationFocus || '',
    label: adapter.shortName?.th || adapter.name?.th || adapter.id,
    grade(transcript, target) {
      const passed = typeof adapter.isReadingMatch === 'function' && adapter.isReadingMatch(transcript, target);
      return { passed, score: passed ? 100 : 0, course: adapter.id };
    }
  };
}
