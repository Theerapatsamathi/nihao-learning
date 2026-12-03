/**
 * Shared Multi-Language UI Component Library Barrel (`src/ui/index.js`)
 * Exposed on `window.NihaoCore.ui` so every feature plugin (`month1`, `lesson-path`,
 * `speak-studio`, `games-reading`, `arena`, `platform`) shares 100% identical UI primitives.
 */

export {
  escapeHtmlSafe,
  parseInlineRuby,
  renderRubyHtml,
  bindRubyReveal
} from './ruby-text.js';

export {
  isLexemeStarred,
  toggleLexemeStar,
  renderLexemeCardHtml,
  bindLexemeCards
} from './lexeme-card.js';

export {
  openUniversalPopover,
  closeUniversalPopover,
  renderInteractiveTokensHtml
} from './word-popover.js';

export {
  gradeSpokenTranscript,
  renderVoiceRecorderHtml,
  mountVoiceRecorder
} from './voice-recorder.js';

export {
  WRITING_GRID_TYPES,
  resolveGridForCourse,
  buildWritingGridSvg,
  mountWritingCanvas
} from './writing-canvas.js';

export {
  COURSE_BRAND_META,
  renderCourseSwitcherHtml,
  syncHeaderBrandWithCourse,
  initCourseSwitcher
} from './course-switcher.js';
