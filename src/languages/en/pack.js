import { ENGLISH_UNITS, ENGLISH_VOCAB, ENGLISH_SENTENCES, ENGLISH_GOALS } from './curriculum-units.js';
import { ENGLISH_GRAMMAR } from './grammar-data.js';
import { ENGLISH_PHRASES, PHRASE_SET, ENGLISH_LISTENING_TRAPS } from './phrases-listening-data.js';
import { ENGLISH_ROLEPLAYS, ENGLISH_SHADOWING, ENGLISH_WRITING_PROMPTS } from './speak-writing-data.js';
import { ENGLISH_DUEL_BANK } from './arena-data.js';

export const COURSE_PACK = { course: 'en', units: ENGLISH_UNITS, goals: ENGLISH_GOALS, vocab: ENGLISH_VOCAB, phrases: ENGLISH_PHRASES, phraseSet: PHRASE_SET, traps: ENGLISH_LISTENING_TRAPS, grammar: ENGLISH_GRAMMAR, roleplays: ENGLISH_ROLEPLAYS, shadowing: ENGLISH_SHADOWING, writingPrompts: ENGLISH_WRITING_PROMPTS, writingTargets: ENGLISH_WRITING_PROMPTS, duelBank: ENGLISH_DUEL_BANK, dayPlan30: ENGLISH_UNITS.flatMap((u) => u.lessons) };
export default COURSE_PACK;
