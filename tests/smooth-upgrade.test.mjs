import test from 'node:test';
import assert from 'node:assert/strict';
import { extractPartialJsonFields, extractFirstCompleteSentence } from '../src/core/ai-stream.js';
import { createTtsCache } from '../src/core/tts-cache.js';

test('extractPartialJsonFields parses live partial Chinese, Pinyin, and Thai fields from incomplete JSON stream', () => {
  const chunk1 = '{"hz":"你好！今天想喝';
  const p1 = extractPartialJsonFields(chunk1);
  assert.equal(p1.hz, '你好！今天想喝');
  assert.equal(p1._hzComplete, false);
  assert.equal(p1.py, undefined);

  const chunk2 = '{"hz":"你好！今天想喝什么奶茶？","py":"Nǐ hǎo! Jīntiān xiǎng hē shénme nǎichá?","th":"สวัสดี! วันนี้อยากดื่ม';
  const p2 = extractPartialJsonFields(chunk2);
  assert.equal(p2.hz, '你好！今天想喝什么奶茶？');
  assert.equal(p2._hzComplete, true);
  assert.equal(p2.py, 'Nǐ hǎo! Jīntiān xiǎng hē shénme nǎichá?');
  assert.equal(p2.th, 'สวัสดี! วันนี้อยากดื่ม');
});

test('extractFirstCompleteSentence detects first Chinese clause for zero-latency TTS prefetch', () => {
  assert.equal(extractFirstCompleteSentence('你好！今天想聊什么？'), '你好！');
  assert.equal(extractFirstCompleteSentence('欢迎光临'), '');
  assert.equal(extractFirstCompleteSentence('这件衣服很好看。喜欢吗？'), '这件衣服很好看。');
});

test('createTtsCache deduplicates concurrent requests and supports preload queue', async () => {
  let fetchCount = 0;
  const origFetch = globalThis.fetch;
  const origCreateObjUrl = URL.createObjectURL;
  const origRevokeObjUrl = URL.revokeObjectURL;

  globalThis.fetch = async (url) => {
    fetchCount++;
    const payload = new Uint8Array(256).fill(1);
    return new Response(payload, { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
  };
  URL.createObjectURL = () => `blob:mock-${fetchCount}`;
  URL.revokeObjectURL = () => {};

  try {
    const cache = createTtsCache({ maxEntries: 10, maxConcurrentPrefetch: 2 });
    const [u1, u2] = await Promise.all([
      cache.getBlobUrl('你好', 'zh-CN'),
      cache.getBlobUrl('你好', 'zh-CN')
    ]);
    assert.equal(u1, u2);
    assert.equal(fetchCount, 1);
    assert.equal(cache.has('你好', 'zh-CN'), true);

    cache.preload(['谢谢', '不客气', '你好'], 'zh-CN');
    await new Promise((r) => setTimeout(r, 40));
    assert.equal(fetchCount, 3);
    assert.equal(cache.has('谢谢', 'zh-CN'), true);
    assert.equal(cache.has('不客气', 'zh-CN'), true);
  } finally {
    globalThis.fetch = origFetch;
    URL.createObjectURL = origCreateObjUrl;
    URL.revokeObjectURL = origRevokeObjUrl;
  }
});
