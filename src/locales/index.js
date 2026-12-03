/**
 * Structured key-based i18n dictionary (`src/locales/index.js`)
 * Provides `t(key, params, lang)` for clean multi-language UI and course labels,
 * complementing the legacy DOM text translator during incremental migration.
 */

export const LOCALES = {
  th: {
    'app.brand': '你好 Nihao',
    'course.zh.name': 'ภาษาจีนกลาง',
    'course.zh.short': 'จีน',
    'course.zh.sub': 'พินอิน · HSK 1–4',
    'course.en.name': 'ภาษาอังกฤษ',
    'course.en.short': 'อังกฤษ',
    'course.en.sub': 'IPA · CEFR A1–B2',
    'course.ja.name': 'ภาษาญี่ปุ่น',
    'course.ja.short': 'ญี่ปุ่น',
    'course.ja.sub': 'คานะ/คันจิ · JLPT N5–N3',
    'course.switched': 'สลับวิชาเรียนเป็น {course} แล้ว',
    'auth.signIn': 'เข้าสู่ระบบ',
    'auth.signOut': 'ออกจากระบบ',
    'auth.myAccount': 'บัญชีของฉัน',
    'audio.listen': 'ฟัง',
    'audio.slow': 'ช้าชัดๆ',
    'audio.normal': 'ปกติ',
    'audio.unavailable': 'ไม่สามารถเล่นเสียง {course} ได้ กรุณาตรวจสอบอินเทอร์เน็ตหรือเสียงอ่านในอุปกรณ์',
    'display.both': 'ตัวอักษร + คำอ่าน',
    'display.scriptOnly': 'เฉพาะตัวอักษร',
    'display.readingOnly': 'เฉพาะคำอ่าน',
    'display.tapReveal': 'แตะเพื่อดูคำอ่าน',
    'hub.todayGoal': 'เป้าหมายวันนี้: Day {day} ({level})',
    'hub.startSession': 'เริ่มเรียนวันนี้ ({min} นาที)',
    'srs.dueCount': 'รอทวน {count} คำ',
    'xp.gained': '+{xp} XP',
    'ai.rateLimited': 'ครบโควตา AI วันนี้แล้ว ({limit} ครั้ง/วัน)'
  },
  en: {
    'app.brand': '你好 Nihao',
    'course.zh.name': 'Mandarin Chinese',
    'course.zh.short': 'Chinese',
    'course.zh.sub': 'Pinyin · HSK 1–4',
    'course.en.name': 'English',
    'course.en.short': 'English',
    'course.en.sub': 'IPA · CEFR A1–B2',
    'course.ja.name': 'Japanese',
    'course.ja.short': 'Japanese',
    'course.ja.sub': 'Kana/Kanji · JLPT N5–N3',
    'course.switched': 'Switched active course to {course}',
    'auth.signIn': 'Sign In',
    'auth.signOut': 'Sign Out',
    'auth.myAccount': 'My Account',
    'audio.listen': 'Listen',
    'audio.slow': 'Slow',
    'audio.normal': 'Normal',
    'audio.unavailable': 'Unable to play {course} audio. Please check your connection or device voices.',
    'display.both': 'Script + Reading',
    'display.scriptOnly': 'Script Only',
    'display.readingOnly': 'Reading Only',
    'display.tapReveal': 'Tap to Reveal Reading',
    'hub.todayGoal': 'Today’s Goal: Day {day} ({level})',
    'hub.startSession': 'Start Today’s Session ({min} min)',
    'srs.dueCount': '{count} due for review',
    'xp.gained': '+{xp} XP',
    'ai.rateLimited': 'Daily AI quota reached ({limit}/day)'
  }
};

export function normalizeLocale(lang) {
  return String(lang || 'th').toLowerCase().startsWith('en') ? 'en' : 'th';
}

/**
 * Translates `key` in `lang` (`th` | `en`) and interpolates `{param}` placeholders.
 */
export function t(key, params = {}, lang = 'th') {
  const loc = normalizeLocale(lang);
  const dict = LOCALES[loc] || LOCALES.th;
  const fallback = LOCALES.th;
  let template = dict[key] ?? fallback[key] ?? String(key || '');
  if (params && typeof params === 'object') {
    template = template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) =>
      params[k] !== undefined && params[k] !== null ? String(params[k]) : `{${k}}`
    );
  }
  return template;
}

export function createTranslator(getLangFn = () => 'th') {
  return (key, params = {}, explicitLang) => t(key, params, explicitLang || getLangFn());
}
