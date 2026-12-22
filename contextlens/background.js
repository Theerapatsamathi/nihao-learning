try {
  importScripts('config.local.js');
} catch {
  // Optional local-only config file not present
}

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
const FALLBACK_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest'
];
const REQUEST_TIMEOUT_MS = 10000;
const GEMINI_ENDPOINT_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const LOCAL_DEFAULT_KEY = (self.CONTEXTLENS_LOCAL_CONFIG?.geminiApiKey || '').trim();
const translationCache = new Map();

async function ensureLocalKeySeeded() {
  if (!LOCAL_DEFAULT_KEY) return;
  const stored = await chrome.storage.local.get([
    'geminiApiKey',
    'geminiModel',
    'lastSeededLocalKey'
  ]);
  const updates = {};
  const savedKey = (stored.geminiApiKey || '').trim();
  const lastSeeded = (stored.lastSeededLocalKey || '').trim();

  if (!savedKey || !lastSeeded || (savedKey === lastSeeded && LOCAL_DEFAULT_KEY !== lastSeeded)) {
    updates.geminiApiKey = LOCAL_DEFAULT_KEY;
    updates.lastSeededLocalKey = LOCAL_DEFAULT_KEY;
  }

  if (
    !stored.geminiModel ||
    stored.geminiModel === 'gemini-2.5-flash' ||
    stored.geminiModel === 'gemini-3.5-flash-lite'
  ) {
    updates.geminiModel = DEFAULT_MODEL;
  }

  if (Object.keys(updates).length > 0) {
    await chrome.storage.local.set(updates);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  ensureLocalKeySeeded();
});

chrome.runtime.onStartup.addListener(() => {
  ensureLocalKeySeeded();
});

ensureLocalKeySeeded();

// =========================================================================
// Structured JSON Schemas
// =========================================================================

const TRANSLATION_SCHEMA = {
  type: 'OBJECT',
  properties: {
    thai_meaning: {
      type: 'STRING',
      description: 'Complete, natural Thai translation of the ENTIRE highlighted text.'
    },
    english_def: {
      type: 'STRING',
      description: 'Clear, simple English paraphrase or explanation of the ENTIRE highlighted text.'
    },
    tone: {
      type: 'STRING',
      description: 'Single short label: Slang, Casual, Formal, Tech, Idiom, or Neutral.'
    },
    cefr: {
      type: 'STRING',
      description: 'Estimated CEFR difficulty level: A2, B1, B2, C1, or C2.'
    },
    breakdown: {
      type: 'ARRAY',
      description: '2 to 4 key vocabulary, idiom, or grammar chunks inside the highlighted text.',
      items: {
        type: 'OBJECT',
        properties: {
          term: { type: 'STRING' },
          role: { type: 'STRING' },
          meaning: { type: 'STRING' }
        },
        required: ['term', 'role', 'meaning']
      }
    },
    coach_tip: {
      type: 'STRING',
      description: 'One practical English learning tip in Thai: reusable pattern, native nuance, synonym comparison, or memory trick.'
    },
    natural_rewrite: {
      type: 'OBJECT',
      description: 'A natural alternative way a native speaker would express this idea.',
      properties: {
        register: { type: 'STRING', description: 'Short label like Casual, Workplace, or Native.' },
        text: { type: 'STRING', description: 'Natural alternative English phrasing.' }
      },
      required: ['register', 'text']
    },
    example: {
      type: 'STRING',
      description: 'One natural everyday or tech-related English example sentence.'
    },
    example_thai: {
      type: 'STRING',
      description: 'Natural Thai translation of the example sentence.'
    }
  },
  required: [
    'thai_meaning',
    'english_def',
    'tone',
    'cefr',
    'breakdown',
    'coach_tip',
    'natural_rewrite',
    'example',
    'example_thai'
  ]
};

const FOLLOW_UP_SCHEMA = {
  type: 'OBJECT',
  properties: {
    answer: {
      type: 'STRING',
      description: 'Concise, super-helpful Thai + English coaching answer (2 to 5 short lines, easy to scan).'
    }
  },
  required: ['answer']
};

const PAGE_SCAN_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      description: 'Exactly 5 high-value, non-trivial English words, idioms, or phrasal verbs found in the page text.',
      items: {
        type: 'OBJECT',
        properties: {
          word: { type: 'STRING' },
          thai_meaning: { type: 'STRING' },
          english_def: { type: 'STRING' },
          tone: { type: 'STRING' },
          cefr: { type: 'STRING' },
          coach_tip: { type: 'STRING' },
          context_sentence: { type: 'STRING' }
        },
        required: ['word', 'thai_meaning', 'english_def', 'tone', 'cefr', 'coach_tip', 'context_sentence']
      }
    }
  },
  required: ['items']
};

// =========================================================================
// Message Router
// =========================================================================

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') {
    return false;
  }

  let task = null;
  if (message.type === 'TRANSLATE_SELECTION') {
    task = handleTranslateSelection(message.payload);
  } else if (message.type === 'FOLLOW_UP_COACH') {
    task = handleFollowUpCoach(message.payload);
  } else if (message.type === 'SCAN_PAGE_VOCAB') {
    task = handleScanPageVocab(message.payload);
  }

  if (!task) return false;

  task
    .then((data) => sendResponse({ ok: true, data }))
    .catch((err) => {
      sendResponse({
        ok: false,
        code: err.code || 'API_ERROR',
        error: err.message || 'Something went wrong. Please try again.'
      });
    });

  return true;
});

// =========================================================================
// Handlers
// =========================================================================

async function handleTranslateSelection(payload) {
  const selection = (payload?.text || '').trim();
  const context = (payload?.context || '').trim();

  if (!selection) {
    throw createAppError('EMPTY_SELECTION', 'Highlight a word or short phrase to translate.');
  }

  const cacheKey = `${selection.toLowerCase()}||${context.slice(0, 180).toLowerCase()}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  const wordCount = selection.split(/\s+/).filter(Boolean).length;
  const isSentenceOrClause = wordCount >= 5;

  const prompt = [
    'You are an elite English-to-Thai language coach helping a Thai learner master real-world English from Reddit and tech/lifestyle articles.',
    'Analyze the highlighted English text strictly within the provided surrounding context.',
    '',
    `Highlighted text (${isSentenceOrClause ? 'sentence/clause' : 'word/short phrase'}): "${selection}"`,
    `Surrounding context: "${context || selection}"`,
    '',
    'CRITICAL RULES:',
    '1. "thai_meaning": Translate the ENTIRE highlighted text completely and naturally into Thai. NEVER omit parts of the sentence.',
    '2. "english_def": Give a clear, simple English paraphrase of the ENTIRE highlighted text (1 short sentence).',
    '3. "tone": One short badge ("Casual", "Slang", "Tech", "Idiom", "Formal", or "Neutral").',
    '4. "cefr": Estimate CEFR level ("A2", "B1", "B2", "C1", or "C2").',
    isSentenceOrClause
      ? '5. "breakdown": Pick 2 to 4 most valuable words, idioms, or grammar chunks from the highlighted sentence and explain each concisely in Thai.'
      : '5. "breakdown": Give 2 to 3 helpful learning angles in Thai (literal vs contextual meaning, collocations, or key synonyms).',
    '6. "coach_tip": Teach ONE practical technique in Thai — a reusable sentence pattern, native nuance, or synonym contrast (1–2 crisp sentences).',
    '7. "natural_rewrite": Provide ONE natural alternative way a native speaker would say this (e.g. register "Workplace" if input is casual, or "Casual" if input is formal/neutral).',
    '8. "example": Write one fresh, natural everyday or tech-related English example sentence.',
    '9. "example_thai": Give a natural Thai translation of that example.',
    '',
    'Return ONLY a valid JSON object matching the schema.'
  ].join('\n');

  const parsed = await callGeminiJson(prompt, TRANSLATION_SCHEMA, {
    temperature: 0.25,
    maxOutputTokens: 1000
  });

  const result = {
    thai_meaning: cleanField(parsed.thai_meaning, '—'),
    english_def: cleanField(parsed.english_def, 'No definition available.'),
    tone: cleanTone(parsed.tone),
    cefr: cleanCefr(parsed.cefr),
    breakdown: cleanBreakdown(parsed.breakdown),
    coach_tip: cleanField(parsed.coach_tip, ''),
    natural_rewrite: cleanRewrite(parsed.natural_rewrite),
    example: cleanField(parsed.example, ''),
    example_thai: cleanField(parsed.example_thai, '')
  };

  if (translationCache.size >= 100) {
    const firstKey = translationCache.keys().next().value;
    translationCache.delete(firstKey);
  }
  translationCache.set(cacheKey, result);
  return result;
}

async function handleFollowUpCoach(payload) {
  const selection = (payload?.selection || '').trim();
  const context = (payload?.context || '').trim();
  const thaiMeaning = (payload?.thaiMeaning || '').trim();
  const question = (payload?.question || '').trim();

  if (!question) {
    throw createAppError('EMPTY_QUESTION', 'Type a quick question for the coach.');
  }

  const prompt = [
    'You are ContextLens Coach, a sharp, concise English-to-Thai tutor.',
    `The learner is studying: "${selection}"`,
    `Context sentence: "${context || selection}"`,
    thaiMeaning ? `Current Thai meaning: "${thaiMeaning}"` : '',
    `Learner follow-up request: "${question}"`,
    '',
    'Answer directly in natural Thai with clear English examples where helpful.',
    'Keep it tight, practical, and scannable (max 4 short bullet points or 3–4 short lines, use plain text with "• " bullets if listing).',
    'Return ONLY JSON matching the schema.'
  ]
    .filter(Boolean)
    .join('\n');

  const parsed = await callGeminiJson(prompt, FOLLOW_UP_SCHEMA, {
    temperature: 0.35,
    maxOutputTokens: 520
  });

  return {
    answer: cleanMultilineField(parsed.answer, 'ไม่พบคำตอบ ลองถามใหม่อีกครั้งครับ')
  };
}

async function handleScanPageVocab(payload) {
  const pageText = (payload?.text || '').trim().slice(0, 5000);
  const pageTitle = (payload?.title || '').trim();
  const savedSet = new Set(
    (Array.isArray(payload?.savedWords) ? payload.savedWords : []).map((w) =>
      String(w || '').toLowerCase().trim()
    )
  );

  if (pageText.length < 40) {
    throw createAppError(
      'PAGE_TOO_SHORT',
      'Not enough readable English text on this page to scan.'
    );
  }

  const skipList = Array.from(savedSet).slice(0, 40).join(', ');
  const prompt = [
    'You are an English-to-Thai language coach scanning a web page or Reddit thread.',
    'Extract the 5 MOST VALUABLE intermediate-to-advanced English words, idioms, or phrasal verbs (B2–C1 level, slang, or native expressions) that actually appear verbatim in the page text below.',
    skipList ? `Skip these already-saved words: ${skipList}` : '',
    pageTitle ? `Page title: "${pageTitle}"` : '',
    '',
    'Page text:',
    pageText,
    '',
    'For each of the 5 items provide:',
    '- "word": Exact word/idiom/phrasal verb as used on the page (1–4 words).',
    '- "thai_meaning": Natural Thai meaning in this page context.',
    '- "english_def": Crisp English explanation (max 15 words).',
    '- "tone": Single badge (Casual, Slang, Tech, Idiom, Formal, Neutral).',
    '- "cefr": B1, B2, C1, or C2.',
    '- "coach_tip": Short practical usage tip in Thai (1 sentence).',
    '- "context_sentence": The actual sentence snippet from the page where it appears.',
    '',
    'Return ONLY valid JSON matching the schema.'
  ]
    .filter(Boolean)
    .join('\n');

  const parsed = await callGeminiJson(prompt, PAGE_SCAN_SCHEMA, {
    temperature: 0.3,
    maxOutputTokens: 1300
  });

  const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
  const items = rawItems
    .filter((item) => item && typeof item.word === 'string' && item.word.trim())
    .slice(0, 5)
    .map((item) => ({
      word: cleanField(item.word, ''),
      thai_meaning: cleanField(item.thai_meaning, '—'),
      english_def: cleanField(item.english_def, ''),
      tone: cleanTone(item.tone),
      cefr: cleanCefr(item.cefr),
      coach_tip: cleanField(item.coach_tip, ''),
      context_sentence: cleanField(item.context_sentence, '')
    }));

  if (items.length === 0) {
    throw createAppError('NO_VOCAB_FOUND', 'Could not extract notable vocabulary from this page.');
  }

  return { items };
}

// =========================================================================
// Shared Gemini Caller
// =========================================================================

async function callGeminiJson(prompt, responseSchema, options = {}) {
  const stored = await chrome.storage.local.get(['geminiApiKey', 'geminiModel']);
  const apiKey = (stored.geminiApiKey || '').trim() || LOCAL_DEFAULT_KEY;
  const primaryModel = (stored.geminiModel || DEFAULT_MODEL).trim() || DEFAULT_MODEL;

  if (!apiKey) {
    throw createAppError(
      'MISSING_API_KEY',
      'Missing Gemini API key. Click the ContextLens toolbar icon and add your key in Settings.'
    );
  }

  // Try primary model first; on temporary 503/429 overload, seamlessly fall back to other Flash models
  const candidates = [
    primaryModel,
    ...FALLBACK_MODELS.filter((m) => m !== primaryModel)
  ];

  let lastError = null;
  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    try {
      return await fetchGeminiOnce(apiKey, model, prompt, responseSchema, options);
    } catch (err) {
      lastError = err;
      const isRetryable = err.code === 'OVERLOADED' || err.code === 'RATE_LIMITED';
      if (!isRetryable || i === candidates.length - 1) {
        throw err;
      }
    }
  }

  throw lastError || createAppError('API_ERROR', 'Gemini API is temporarily busy. Please try again.');
}

async function fetchGeminiOnce(apiKey, model, prompt, responseSchema, options) {
  const url = `${GEMINI_ENDPOINT_BASE}/${encodeURIComponent(model)}:generateContent`;

  const generationConfig = {
    temperature: options.temperature ?? 0.25,
    maxOutputTokens: options.maxOutputTokens ?? 900,
    responseMimeType: 'application/json',
    responseSchema
  };

  // Disable internal reasoning tokens on Flash/Flash-Lite models for ~1.5s snappy responses
  if (/flash/i.test(model)) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }]
          }
        ],
        generationConfig
      })
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw createAppError(
        'OVERLOADED',
        'Request timed out — trying another model…'
      );
    }
    throw createAppError(
      'NETWORK_ERROR',
      'Could not reach the Gemini API. Check your internet connection and try again.'
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const errorDetail = await extractApiError(response);
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw createAppError(
        'INVALID_API_KEY',
        errorDetail || 'Invalid API key or model access denied. Verify your key in Settings.'
      );
    }
    if (response.status === 404) {
      throw createAppError(
        'MODEL_NOT_FOUND',
        errorDetail || `Model "${model}" was not found. Pick another Gemini model in Settings.`
      );
    }
    if (response.status === 429) {
      throw createAppError(
        'RATE_LIMITED',
        'Gemini API rate limit reached. Wait a moment and try again.'
      );
    }
    if (response.status === 503 || response.status === 500 || response.status === 504) {
      throw createAppError(
        'OVERLOADED',
        errorDetail || 'Gemini model is temporarily busy. Please try again in a moment.'
      );
    }
    throw createAppError(
      'API_ERROR',
      errorDetail || `Gemini API returned status ${response.status}.`
    );
  }

  let payloadJson;
  try {
    payloadJson = await response.json();
  } catch {
    throw createAppError('PARSE_ERROR', 'Received an unreadable response from Gemini.');
  }

  const rawText = payloadJson?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!rawText) {
    const blockReason = payloadJson?.promptFeedback?.blockReason;
    if (blockReason) {
      throw createAppError('BLOCKED', `Request blocked by safety filters (${blockReason}).`);
    }
    throw createAppError('EMPTY_RESPONSE', 'Gemini returned an empty response. Please try again.');
  }

  const parsed = safeParseModelJson(rawText);
  if (!parsed) {
    throw createAppError('PARSE_ERROR', 'Could not parse response from Gemini.');
  }

  return parsed;
}

// =========================================================================
// Helpers
// =========================================================================

function safeParseModelJson(rawText) {
  try {
    return JSON.parse(rawText);
  } catch {
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        try {
          return JSON.parse(cleaned.slice(start, end + 1));
        } catch {
          return null;
        }
      }
      return null;
    }
  }
}

async function extractApiError(response) {
  try {
    const data = await response.json();
    const message = data?.error?.message;
    return typeof message === 'string' ? message.trim() : '';
  } catch {
    return '';
  }
}

function cleanField(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.replace(/\s+/g, ' ').trim();
  return trimmed || fallback;
}

function cleanMultilineField(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return trimmed || fallback;
}

function cleanTone(value) {
  const cleaned = cleanField(value, 'Neutral');
  const firstToken = cleaned.split(/[,/|]/)[0].trim();
  return firstToken.slice(0, 18) || 'Neutral';
}

function cleanCefr(value) {
  const upper = cleanField(value, '').toUpperCase();
  const match = upper.match(/\b(A1|A2|B1|B2|C1|C2)\b/);
  return match ? match[1] : '';
}

function cleanBreakdown(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => item && typeof item === 'object')
    .slice(0, 4)
    .map((item) => ({
      term: cleanField(item.term, ''),
      role: cleanTone(item.role || 'Note'),
      meaning: cleanField(item.meaning, '')
    }))
    .filter((item) => item.term && item.meaning);
}

function cleanRewrite(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const text = cleanField(obj.text, '');
  if (!text) return null;
  return {
    register: cleanTone(obj.register || 'Natural'),
    text
  };
}

function createAppError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}
