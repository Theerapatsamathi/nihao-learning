/**
 * Central Language Registry (`src/languages/registry.js`)
 * Single source of truth for resolving active target-language adapters (`zh`, `en`, `ja`)
 * across Frontend UI engines and Backend Cloud Run services.
 */

import { normalizeCourseId } from '../core/lexeme.js';
import { zhAdapter } from './zh/adapter.js';
import { enAdapter } from './en/adapter.js';
import { jaAdapter } from './ja/adapter.js';

const ADAPTERS = new Map([
  ['zh', zhAdapter],
  ['en', enAdapter],
  ['ja', jaAdapter]
]);

export function getLanguageAdapter(courseOrLang = 'zh') {
  const id = normalizeCourseId(courseOrLang);
  return ADAPTERS.get(id) || zhAdapter;
}

export function listLanguageAdapters() {
  return Array.from(ADAPTERS.values());
}

export function registerLanguageAdapter(adapter) {
  if (!adapter || !adapter.id) throw new Error('Invalid language adapter');
  ADAPTERS.set(String(adapter.id).toLowerCase(), adapter);
  return adapter;
}

export { zhAdapter, enAdapter, jaAdapter };
