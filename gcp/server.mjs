// Google Cloud Run production server for 你好 Nihao
// Serves Vite dist/ + all /api/* endpoints using @google/genai (Gemini API or Vertex AI).
// Supports verified Firebase ID tokens, multi-instance Firestore persistence, Boss Raid, and Gemini Vision.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  firestoreGet,
  firestoreSet,
  firestoreList,
  synthesizeCloudTts,
  transcribeCloudStt,
  generateVertexImagen,
  detectCloudVisionText,
  translateCloudText,
  bigqueryInsertEvent,
  startVertexVeoScene,
  getCacheBucket,
  getProjectId,
  verifyFirebaseIdToken
} from './gcp-services.mjs';
import { getLanguageAdapter, listLanguageAdapters } from '../src/languages/registry.js';
import {createWindwardAuthority} from './windward-authority.mjs';
import {createWindwardFirestoreStore} from './windward-store.mjs';
import {createWindwardOnlineHttp} from './windward-http.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 8080);
const windwardOnlineHttp=createWindwardOnlineHttp({authority:createWindwardAuthority({store:createWindwardFirestoreStore()}),verifyToken:verifyFirebaseIdToken,projectId:getProjectId(),readBody:readJsonBody,respond:sendJson});

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
  'gemini-2.0-flash'
].filter((m, i, a) => Boolean(m) && a.indexOf(m) === i);

const DAILY_AI_LIMIT = Math.max(1, Number(process.env.AI_DAILY_LIMIT || 50));

// In-memory L1 caches backed by Cloud Firestore for multi-instance consistency
const progressStore = new Map();
const aiUsageStore = new Map();
const leagueStore = new Map();
const friendsStore = new Map();
const arenaRoomsStore = new Map();
const arenaSquadsStore = new Map();
const raidStore = new Map();
const studyRoomPresence = new Map();
const studyRoomCheers = [];
const classroomsStore = new Map();
const arenaFeedStore = [];
const ttsCache = new Map();

function isAiConfigured() {
  return Boolean(
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    (process.env.GOOGLE_GENAI_USE_VERTEXAI === 'true' && process.env.GOOGLE_CLOUD_PROJECT)
  );
}

function createGenAiClient(modelName = '') {
  if (process.env.GOOGLE_GENAI_USE_VERTEXAI === 'true') {
    const defaultLoc = String(modelName).startsWith('gemini-3')
      ? 'global'
      : (process.env.GOOGLE_CLOUD_LOCATION || 'global');
    return new GoogleGenAI({
      vertexai: true,
      project: process.env.GOOGLE_CLOUD_PROJECT,
      location: process.env.GEMINI_VERTEX_LOCATION || defaultLoc
    });
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY });
}

async function generateStructuredJson({ contents, systemInstruction, responseSchema }) {
  let lastErr = null;
  for (const model of MODEL_CANDIDATES) {
    try {
      const ai = createGenAiClient(model);
      const config = { systemInstruction, responseMimeType: 'application/json' };
      if (responseSchema) config.responseSchema = responseSchema;
      if (String(model).startsWith('gemini-3')) {
        config.thinkingConfig = { thinkingBudget: 0 };
      }
      const res = await ai.models.generateContent({ model, contents, config });
      const raw = String(res.text || '').trim();
      if (!raw) throw new Error('Empty model response');
      return { data: JSON.parse(raw), model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All Gemini models failed');
}

async function streamStructuredJsonSse(res, { contents, systemInstruction, responseSchema, usage, resultField = 'reply' }) {
  let lastErr = null;
  for (const model of MODEL_CANDIDATES) {
    try {
      const ai = createGenAiClient(model);
      const config = { systemInstruction, responseMimeType: 'application/json' };
      if (responseSchema) config.responseSchema = responseSchema;
      if (String(model).startsWith('gemini-3')) {
        config.thinkingConfig = { thinkingBudget: 0 };
      }
      const stream = await ai.models.generateContentStream({ model, contents, config });
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no'
      });
      let acc = '';
      for await (const chunk of stream) {
        const piece = String(chunk?.text || '');
        if (piece) {
          acc += piece;
          res.write(`data: ${JSON.stringify({ type: 'delta', text: piece })}\n\n`);
        }
      }
      const parsed = JSON.parse(acc.trim());
      res.write(`data: ${JSON.stringify({ type: 'done', ok: true, model, usage, [resultField]: parsed })}\n\n`);
      return res.end();
    } catch (err) {
      lastErr = err;
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ type: 'error', error: 'AI stream interrupted' })}\n\n`);
        return res.end();
      }
    }
  }
  throw lastErr || new Error('All Gemini streaming models failed');
}

function parseDataUrlImage(imageStr) {
  const raw = String(imageStr || '').trim();
  const m = raw.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (m) {
    return { mimeType: m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase(), data: m[2].replace(/\s+/g, '') };
  }
  if (/^[A-Za-z0-9+/=]+$/.test(raw) && raw.length > 64) {
    return { mimeType: 'image/png', data: raw };
  }
  return null;
}

function sanitizeDocId(str) {
  return String(str || 'anon').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
}

/**
 * Resolves verified user identity:
 * 1. Cloud IAP header (`x-goog-authenticated-user-id`)
 * 2. Verified Firebase Auth Bearer JWT (`Authorization: Bearer <idToken>`)
 * 3. Unverified `x-nihao-user` is NEVER trusted as `fb:...` without a valid token; falls back to `guest:<ip>`
 */
async function resolveClientUser(req) {
  const iap = req.headers['x-goog-authenticated-user-id'];
  if (iap) {
    return { userId: String(iap).slice(0, 120), verified: true };
  }
  const authHeader = String(req.headers.authorization || '');
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    const fb = await verifyFirebaseIdToken(token);
    if (fb?.uid) {
      return { userId: `fb:${fb.uid}`, verified: true, email: fb.email, name: fb.name };
    }
  }
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'anon').split(',')[0].trim();
  const custom = String(req.headers['x-nihao-user'] || '').trim();
  // Allow harmless anonymous device IDs (non-fb:) scoped to guest prefix so users can't spoof another Firebase UID
  if (custom && !custom.startsWith('fb:') && /^[a-zA-Z0-9:_-]{3,64}$/.test(custom)) {
    return { userId: `guest:${custom}`, verified: false };
  }
  return { userId: `guest:${ip}`, verified: false };
}

async function getAiUsageToday(userId) {
  const today = new Date().toISOString().slice(0, 10);
  const key = `${userId}:${today}`;
  const docId = sanitizeDocId(key);
  const remote = await firestoreGet('nihao_ai_usage', docId);
  const memUsed = aiUsageStore.get(key) || 0;
  const used = Math.max(memUsed, Number(remote?.used || 0));
  if (used > 0) aiUsageStore.set(key, used);
  return { today, key, docId, used };
}

async function checkAiQuota(userId) {
  const { today, key, docId, used: prevUsed } = await getAiUsageToday(userId);
  const used = prevUsed + 1;
  if (used > DAILY_AI_LIMIT) {
    return { ok: false, used: DAILY_AI_LIMIT, limit: DAILY_AI_LIMIT, remaining: 0 };
  }
  aiUsageStore.set(key, used);
  await firestoreSet('nihao_ai_usage', docId, { userId, date: today, used });
  return { ok: true, used, limit: DAILY_AI_LIMIT, remaining: Math.max(0, DAILY_AI_LIMIT - used) };
}

function getIsoWeekId(d = new Date()) {
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function createDefaultBossState(weekId) {
  return {
    weekId,
    bossName: 'มังกรหยกคำศัพท์ · 翡翠词龙',
    maxHp: 50000,
    hp: 50000,
    totalHits: 0,
    defeatedAt: null,
    attackers: {},
    recentLogs: []
  };
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

async function readJsonBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const txt = Buffer.concat(chunks).toString('utf8');
        resolve(txt ? JSON.parse(txt) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg'
};

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  try { rel = decodeURIComponent(rel); } catch { /* ignore */ }
  const safePath = path.normalize(rel).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath);
  if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  };
  if (rel.startsWith('/assets/') || rel.startsWith('/vendor/')) {
    headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  } else if (rel === '/sw.js') {
    headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
  } else if (rel.startsWith('/data/')) {
    headers['Cache-Control'] = 'public, max-age=604800';
  }
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
}

async function handleApi(req, res, urlObj) {
  const p = urlObj.pathname;
  if(p==='/api/windward/character')return windwardOnlineHttp(req,res);
  const authInfo = await resolveClientUser(req);
  const userId = authInfo.userId;

  if (p === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      runtime: 'gcp-cloud-run',
      windwardOnline: {schema:1,storage:'firestore-cas',release:process.env.WINDWARD_RELEASE||'development'},
      aiConfigured: isAiConfigured(),
      verifiedAuth: authInfo.verified,
      gcsCache: Boolean(getCacheBucket())
    });
  }

  if (p === '/api/gcp/capabilities') {
    const hasProject = Boolean(getProjectId());
    const vertex = process.env.GOOGLE_GENAI_USE_VERTEXAI === 'true' && hasProject;
    return sendJson(res, 200, {
      ok: true,
      project: getProjectId() || null,
      supportedCourses: listLanguageAdapters().map((a) => ({
        id: a.id,
        bcp47: a.bcp47,
        flag: a.flag,
        levelSystem: a.levelSystem
      })),
      services: {
        vertexGemini: vertex || isAiConfigured(),
        chirp3HdTts: hasProject,
        chirp2Stt: hasProject,
        imagen3: hasProject,
        cloudVisionOcr: hasProject,
        cloudTranslateV3: hasProject,
        gcsCache: Boolean(getCacheBucket()),
        firestore: hasProject,
        cloudScheduler: true
      }
    });
  }

  // ---- BigQuery Learning Analytics Event Endpoint ----
  if (p === '/api/analytics/event' && req.method === 'POST') {
    const body = await readJsonBody(req, 32 * 1024);
    const row = {
      ts: new Date().toISOString(),
      userId,
      eventType: String(body.eventType || 'practice').slice(0, 48),
      detail: String(body.detail || '').slice(0, 200),
      score: Number(body.score || 0)
    };
    const streamed = await bigqueryInsertEvent(row);
    return sendJson(res, 200, { ok: true, streamed });
  }

  // ---- Cloud Scheduler Weekly Reset Webhook (League + Boss Raid) ----
  if (p === '/api/cron/weekly-reset' && req.method === 'POST') {
    const expectedSecret = String(process.env.CRON_SECRET || '').trim();
    const provided = String(req.headers['x-cron-secret'] || '').trim();
    const isCloudScheduler = String(req.headers['user-agent'] || '').includes('Google-Cloud-Scheduler');
    if (expectedSecret && provided !== expectedSecret && !isCloudScheduler) {
      return sendJson(res, 403, { ok: false, error: 'Forbidden' });
    }
    const remote = await firestoreList('nihao_arena_lb', 200);
    let resetCount = 0;
    for (const r of remote) {
      if (!r || !r.userId) continue;
      const updated = { ...r, lastWeekXp: Number(r.weeklyXp || 0), weeklyXp: 0, updatedAt: new Date().toISOString() };
      leagueStore.set(r.userId, updated);
      await firestoreSet('nihao_arena_lb', sanitizeDocId(r.userId), updated);
      resetCount++;
    }
    const weekId = getIsoWeekId();
    const freshBoss = createDefaultBossState(weekId);
    raidStore.set(weekId, freshBoss);
    await firestoreSet('nihao_arena_raid', weekId, freshBoss);
    return sendJson(res, 200, { ok: true, weekId, resetCount, bossName: freshBoss.bossName });
  }

  if (p === '/api/ai/status') {
    const { used } = await getAiUsageToday(userId);
    return sendJson(res, 200, {
      ok: true,
      configured: isAiConfigured(),
      model: MODEL_CANDIDATES[0],
      verified: authInfo.verified,
      usage: { used, limit: DAILY_AI_LIMIT, remaining: Math.max(0, DAILY_AI_LIMIT - used) }
    });
  }

  if (p === '/api/me/progress') {
    const progressToken=String(req.headers.authorization||'').match(/^Bearer ([^\s]+)$/i)?.[1];
    const progressUser=progressToken?await verifyFirebaseIdToken(progressToken):null;
    if(!progressUser?.uid)return sendJson(res,401,{ok:false,error:'กรุณาเข้าสู่ระบบด้วย Firebase ก่อนซิงก์ข้อมูล'});
    const progressUserId=`fb:${progressUser.uid}`,safeDocId = sanitizeDocId(progressUserId);
    if (req.method === 'GET') {
      let remote;try{remote=await firestoreGet('nihao_progress', safeDocId,{strict:true});}catch{return sendJson(res,503,{ok:false,error:'อ่านฐานข้อมูลไม่ได้ ยังไม่เปลี่ยนข้อมูลในอุปกรณ์'});}
      const rec = remote || progressStore.get(progressUserId) || null;
      return sendJson(res, 200, {
        ok: true,
        user: { id: progressUserId, email: progressUser.email || '', fullName: progressUser.name || 'Learner', verified: true },
        progress: rec ? rec.progress : null,
        updatedAt: rec ? rec.updatedAt : null
      });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const progress = body.progress && typeof body.progress === 'object' ? body.progress : body;
      const updatedAt = new Date().toISOString();
      const rec = { progress, updatedAt };
      const stored=await firestoreSet('nihao_progress', safeDocId, rec);
      if(!stored)return sendJson(res,503,{ok:false,error:'บันทึกฐานข้อมูลไม่สำเร็จ เก็บข้อมูลในอุปกรณ์ไว้รอซิงก์ใหม่'});
      progressStore.set(progressUserId, rec);
      return sendJson(res, 200, { ok: true, updatedAt });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (p === '/api/tts') {
    const text = String(urlObj.searchParams.get('text') || '').trim().slice(0, 160);
    const lang = String(urlObj.searchParams.get('lang') || 'zh-CN').trim();
    const voiceGender = String(urlObj.searchParams.get('voice') || 'female').trim().toLowerCase();
    const rateParam = urlObj.searchParams.get('rate');
    const rate = rateParam ? Math.max(0.5, Math.min(1.5, Number(rateParam) || 1.0)) : null;
    if (!text) return sendJson(res, 400, { ok: false, error: 'Missing text' });
    const cacheKey = `${lang}:${voiceGender}:${rate ? rate.toFixed(2) : 'def'}:${text}`;
    if (ttsCache.has(cacheKey)) {
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=604800', 'X-TTS-Source': 'memory' });
      return res.end(ttsCache.get(cacheKey));
    }
    try {
      const gcpTts = await synthesizeCloudTts(text, lang, rate, voiceGender);
      let buf = gcpTts?.buffer || null;
      let source = gcpTts?.source || 'fallback';
      if (!buf) {
        const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(text)}`;
        const upstream = await fetch(ttsUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (!upstream.ok) return sendJson(res, 502, { ok: false, error: 'TTS upstream failed' });
        buf = Buffer.from(await upstream.arrayBuffer());
      }
      if (ttsCache.size > 400) ttsCache.clear();
      ttsCache.set(cacheKey, buf);
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=604800', 'X-TTS-Source': source });
      return res.end(buf);
    } catch {
      return sendJson(res, 502, { ok: false, error: 'TTS fetch error' });
    }
  }

  if (p === '/api/league') {
    const safeId = sanitizeDocId(userId);
    if (req.method === 'GET') {
      const remote = await firestoreList('nihao_arena_lb', 40);
      for (const r of remote) { if (r && r.userId) leagueStore.set(r.userId, r); }
      const members = [...leagueStore.values()]
        .map(m => ({ userId: m.userId, name: m.name || 'ผู้เรียน', xp: Number(m.weeklyXp ?? m.xp ?? 0) }))
        .sort((a, b) => b.xp - a.xp)
        .slice(0, 30);
      return sendJson(res, 200, { ok: true, tier: 'Jade', members });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const prev = leagueStore.get(userId) || {};
      const rec = {
        ...prev,
        userId,
        name: String(body.name || prev.name || 'ผู้เรียน').slice(0, 40),
        weeklyXp: Math.max(0, Number(body.xp ?? prev.weeklyXp ?? 0)),
        xp: Math.max(0, Number(body.xp ?? prev.xp ?? 0)),
        updatedAt: new Date().toISOString()
      };
      leagueStore.set(userId, rec);
      await firestoreSet('nihao_arena_lb', safeId, rec);
      return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (p === '/api/friends') {
    const safeId = sanitizeDocId(userId);
    if (req.method === 'GET') {
      const remote = await firestoreGet('nihao_friends', safeId);
      const list = Array.isArray(remote?.friends) ? remote.friends : (friendsStore.get(userId) || []);
      friendsStore.set(userId, list);
      return sendJson(res, 200, { ok: true, code: safeId.slice(-8).toUpperCase(), friends: list });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const remote = await firestoreGet('nihao_friends', safeId);
      const list = Array.isArray(remote?.friends) ? [...remote.friends] : [...(friendsStore.get(userId) || [])];
      const code = String(body.code || '').trim().toUpperCase().slice(0, 20);
      if (code && !list.some(f => f.code === code)) {
        list.push({ code, addedAt: new Date().toISOString() });
      }
      const trimmed = list.slice(-50);
      friendsStore.set(userId, trimmed);
      await firestoreSet('nihao_friends', safeId, { userId, friends: trimmed });
      return sendJson(res, 200, { ok: true, friends: trimmed });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  // ---- Multiplayer Arena & Live Social APIs (Firestore + memory cache) ----
  if (p === '/api/arena/leaderboard') {
    const safeId = sanitizeDocId(userId);
    if (req.method === 'GET') {
      const remote = await firestoreList('nihao_arena_lb', 60);
      for (const r of remote) { if (r && r.userId) leagueStore.set(r.userId, r); }
      const sortBy = String(urlObj.searchParams.get('sort') || 'weeklyXp');
      const key = ['weeklyXp', 'totalXp', 'streak', 'speedBest'].includes(sortBy) ? sortBy : 'weeklyXp';
      const rows = [...leagueStore.values()].sort((a, b) => (Number(b[key] || 0) - Number(a[key] || 0))).slice(0, 50);
      return sendJson(res, 200, { ok: true, sort: key, players: rows });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      if (body.cheerTarget) {
        const targetId = String(body.cheerTarget).slice(0, 80);
        const targetDoc = sanitizeDocId(targetId);
        const cur = leagueStore.get(targetId) || (await firestoreGet('nihao_arena_lb', targetDoc));
        if (cur) {
          cur.cheers = (Number(cur.cheers) || 0) + 1;
          leagueStore.set(targetId, cur);
          await firestoreSet('nihao_arena_lb', targetDoc, cur);
        }
        return sendJson(res, 200, { ok: true });
      }
      const prev = leagueStore.get(userId) || (await firestoreGet('nihao_arena_lb', safeId)) || {};
      const clampXp = (val, fallback) => Math.max(0, Math.min(2_000_000, Number(val ?? fallback ?? 0)));
      const rec = {
        userId,
        verified: authInfo.verified,
        name: String(body.name || authInfo.name || prev.name || 'ผู้เรียน').slice(0, 36),
        avatar: String(body.avatar || prev.avatar || '🐼').slice(0, 8),
        title: String(body.title || prev.title || 'ผู้เริ่มต้น').slice(0, 36),
        weeklyXp: clampXp(body.weeklyXp, prev.weeklyXp),
        totalXp: clampXp(body.totalXp, prev.totalXp),
        streak: Math.max(0, Math.min(3650, Number(body.streak ?? prev.streak ?? 0))),
        speedBest: Math.max(0, Math.min(50000, Number(body.speedBest ?? prev.speedBest ?? 0))),
        cheers: Number(prev.cheers || 0),
        updatedAt: new Date().toISOString()
      };
      leagueStore.set(userId, rec);
      await firestoreSet('nihao_arena_lb', safeId, rec);
      return sendJson(res, 200, { ok: true, player: rec });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  // ---- Teacher & Classroom Dashboard API (Firestore + L1 cache) ----
  if (p === '/api/classroom') {
    if (req.method === 'GET') {
      const code = String(urlObj.searchParams.get('code') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
      if (!code) return sendJson(res, 400, { ok: false, error: 'Missing code' });
      const room = (await firestoreGet('nihao_classrooms', code)) || classroomsStore.get(code);
      if (!room) return sendJson(res, 404, { ok: false, error: 'Classroom not found' });
      classroomsStore.set(code, room);
      return sendJson(res, 200, { ok: true, room });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const action = String(body.action || 'create');
      if (action === 'create' && body.room) {
        const code = String(body.room.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'CLS101';
        const room = {
          code,
          name: String(body.room.name || 'ห้องเรียน').slice(0, 80),
          teacherName: String(body.room.teacherName || authInfo.name || 'คุณครู').slice(0, 40),
          course: String(body.room.course || 'zh').slice(0, 8),
          assignment: body.room.assignment || null,
          createdAt: new Date().toISOString(),
          students: []
        };
        classroomsStore.set(code, room);
        await firestoreSet('nihao_classrooms', code, room);
        return sendJson(res, 200, { ok: true, room });
      }
      const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
      let room = (await firestoreGet('nihao_classrooms', code)) || classroomsStore.get(code);
      if (!room) {
        room = { code, name: `ห้องเรียน ${code}`, teacherName: 'คุณครู', course: 'zh', assignment: body.assignment || null, students: [] };
      }
      if (action === 'assign' && body.assignment) {
        room.assignment = body.assignment;
      } else if (action === 'submit' && body.student) {
        const st = {
          userId: String(body.student.userId || userId).slice(0, 80),
          name: String(body.student.name || authInfo.name || 'นักเรียน').slice(0, 40),
          avatar: String(body.student.avatar || '🐼').slice(0, 8),
          xpSubmitted: Math.max(0, Math.min(500000, Number(body.student.xpSubmitted || 0))),
          completed: Boolean(body.student.completed),
          accuracy: Math.max(0, Math.min(100, Number(body.student.accuracy || 0))),
          weakWords: Array.isArray(body.student.weakWords) ? body.student.weakWords.slice(0, 5).map((w) => String(w).slice(0, 24)) : [],
          updatedAt: new Date().toISOString()
        };
        if (!Array.isArray(room.students)) room.students = [];
        const idx = room.students.findIndex((x) => x.userId === st.userId);
        if (idx >= 0) room.students[idx] = st;
        else room.students.unshift(st);
        room.students = room.students.slice(0, 80);
      }
      classroomsStore.set(code, room);
      await firestoreSet('nihao_classrooms', code, room);
      return sendJson(res, 200, { ok: true, room });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  // ---- Live Co-op Lofi Study Room API ----
  if (p === '/api/arena/study-room') {
    const pruneCutoff = Date.now() - 30 * 60 * 1000;
    for (const [uid, rec] of studyRoomPresence.entries()) {
      if ((rec.ts || 0) < pruneCutoff) studyRoomPresence.delete(uid);
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const name = String(body.name || authInfo.name || 'ผู้เรียน').slice(0, 36);
      const avatar = String(body.avatar || '🐼').slice(0, 8);
      const status = String(body.status || 'กำลังโฟกัส 🍵').slice(0, 80);
      studyRoomPresence.set(userId, { userId, name, avatar, status, ts: Date.now() });
      const sticker = String(body.sticker || '').trim().slice(0, 48);
      if (sticker) {
        studyRoomCheers.unshift({ name, avatar, sticker, at: new Date().toISOString() });
        if (studyRoomCheers.length > 15) studyRoomCheers.length = 15;
      }
    }
    return sendJson(res, 200, {
      ok: true,
      room: {
        members: [...studyRoomPresence.values()].slice(0, 20),
        cheers: studyRoomCheers.slice(0, 8)
      }
    });
  }

  // ---- Weekend Co-op Boss Raid API ----
  if (p === '/api/arena/raid') {
    const weekId = getIsoWeekId();
    let raid = (await firestoreGet('nihao_arena_raid', weekId)) || raidStore.get(weekId) || createDefaultBossState(weekId);
    if (req.method === 'GET') {
      raidStore.set(weekId, raid);
      return sendJson(res, 200, { ok: true, raid });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const dmg = Math.max(0, Math.min(2500, Math.round(Number(body.damage || 0))));
      const name = String(body.name || authInfo.name || 'ผู้กล้า').slice(0, 36);
      const avatar = String(body.avatar || '🐼').slice(0, 8);
      const squadCode = String(body.squadCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

      if (dmg > 0) {
        raid.hp = Math.max(0, Number(raid.hp || 0) - dmg);
        raid.totalHits = (Number(raid.totalHits) || 0) + 1;
        if (raid.hp === 0 && !raid.defeatedAt) {
          raid.defeatedAt = new Date().toISOString();
        }
        if (!raid.attackers) raid.attackers = {};
        const prev = raid.attackers[userId] || { userId, name, avatar, damage: 0, hits: 0, squadCode: '' };
        raid.attackers[userId] = {
          userId,
          name,
          avatar,
          squadCode: squadCode || prev.squadCode || '',
          damage: Number(prev.damage || 0) + dmg,
          hits: Number(prev.hits || 0) + 1,
          updatedAt: new Date().toISOString()
        };
        if (!Array.isArray(raid.recentLogs)) raid.recentLogs = [];
        raid.recentLogs.unshift({
          name,
          avatar,
          damage: dmg,
          squadCode,
          at: new Date().toISOString()
        });
        raid.recentLogs = raid.recentLogs.slice(0, 15);
        raidStore.set(weekId, raid);
        await firestoreSet('nihao_arena_raid', weekId, raid);
      }
      return sendJson(res, 200, { ok: true, raid });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (p === '/api/arena/rooms' && req.method === 'POST') {
    const body = await readJsonBody(req);
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    const customQuestions = Array.isArray(body.customQuestions)
      ? body.customQuestions.slice(0, 12).map(q => ({
          q: String(q.q || '').slice(0, 120),
          py: String(q.py || '').slice(0, 120),
          a: String(q.a || '').slice(0, 120),
          mode: String(q.mode || 'choice').slice(0, 20),
          audioText: String(q.audioText || '').slice(0, 60),
          char: String(q.char || '').slice(0, 4),
          opts: Array.isArray(q.opts) ? q.opts.slice(0, 4).map(o => String(o).slice(0, 80)) : []
        })).filter(q => q.q && q.a)
      : null;

    const room = {
      code,
      topic: String(body.topic || 'vocab').slice(0, 24),
      title: String(body.title || '').slice(0, 60),
      seed: Math.floor(Math.random() * 999999),
      customQuestions: customQuestions && customQuestions.length >= 4 ? customQuestions : null,
      hostName: String(body.name || 'Host').slice(0, 36),
      createdAt: new Date().toISOString(),
      players: {
        [userId]: {
          userId,
          name: String(body.name || 'Host').slice(0, 36),
          avatar: String(body.avatar || '🐼').slice(0, 8),
          score: 0,
          progress: 0,
          done: false
        }
      }
    };
    arenaRoomsStore.set(code, room);
    await firestoreSet('nihao_arena_rooms', code, room);
    return sendJson(res, 200, { ok: true, room });
  }

  if (p.startsWith('/api/arena/rooms/')) {
    const parts = p.split('/').filter(Boolean);
    const code = String(parts[3] || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (!code) return sendJson(res, 400, { ok: false, error: 'Invalid room code' });
    let room = (await firestoreGet('nihao_arena_rooms', code)) || arenaRoomsStore.get(code);
    if (!room) return sendJson(res, 404, { ok: false, error: 'ไม่พบห้องแข่งรหัสนี้' });
    arenaRoomsStore.set(code, room);

    if (req.method === 'GET') {
      return sendJson(res, 200, { ok: true, room });
    }
    if (req.method === 'POST' && parts[4] === 'score') {
      const body = await readJsonBody(req);
      if (!room.players) room.players = {};
      room.players[userId] = {
        userId,
        name: String(body.name || 'ผู้เล่น').slice(0, 36),
        avatar: String(body.avatar || '🐼').slice(0, 8),
        score: Math.max(0, Math.min(25000, Number(body.score || 0))),
        progress: Math.max(0, Math.min(20, Number(body.progress || 0))),
        done: Boolean(body.done),
        updatedAt: new Date().toISOString()
      };
      arenaRoomsStore.set(code, room);
      await firestoreSet('nihao_arena_rooms', code, room);
      return sendJson(res, 200, { ok: true, room });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (p === '/api/arena/squads') {
    if (req.method === 'GET') {
      const code = String(urlObj.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (!code) return sendJson(res, 400, { ok: false, error: 'Missing squad code' });
      const squad = (await firestoreGet('nihao_arena_squads', code)) || arenaSquadsStore.get(code);
      if (!squad) return sendJson(res, 404, { ok: false, error: 'ไม่พบกลุ่มเรียนรหัสนี้' });
      arenaSquadsStore.set(code, squad);
      return sendJson(res, 200, { ok: true, squad });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const action = String(body.action || 'create');
      if (action === 'create') {
        const code = Math.random().toString(36).slice(2, 8).toUpperCase();
        const squad = {
          code,
          name: String(body.squadName || 'แก๊งเรียนจีน').slice(0, 40),
          goalXp: 2000,
          members: {
            [userId]: {
              userId,
              name: String(body.name || 'หัวหน้ากลุ่ม').slice(0, 36),
              avatar: String(body.avatar || '🐼').slice(0, 8),
              weeklyXp: Math.max(0, Number(body.weeklyXp || 0))
            }
          }
        };
        arenaSquadsStore.set(code, squad);
        await firestoreSet('nihao_arena_squads', code, squad);
        return sendJson(res, 200, { ok: true, squad });
      }
      const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      const squad = (await firestoreGet('nihao_arena_squads', code)) || arenaSquadsStore.get(code);
      if (!squad) return sendJson(res, 404, { ok: false, error: 'ไม่พบกลุ่มเรียนรหัสนี้' });
      if (!squad.members) squad.members = {};
      squad.members[userId] = {
        userId,
        name: String(body.name || 'สมาชิก').slice(0, 36),
        avatar: String(body.avatar || '🐼').slice(0, 8),
        weeklyXp: Math.max(0, Number(body.weeklyXp || 0))
      };
      arenaSquadsStore.set(code, squad);
      await firestoreSet('nihao_arena_squads', code, squad);
      return sendJson(res, 200, { ok: true, squad });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (p === '/api/arena/feed') {
    if (req.method === 'GET') {
      const remote = await firestoreGet('nihao_arena_feed', 'latest');
      const items = Array.isArray(remote?.items) ? remote.items : arenaFeedStore;
      return sendJson(res, 200, { ok: true, items: items.slice(0, 25) });
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const remote = await firestoreGet('nihao_arena_feed', 'latest');
      const items = Array.isArray(remote?.items) ? remote.items : [...arenaFeedStore];
      if (body.reactId) {
        const hit = items.find(x => x.id === body.reactId);
        if (hit) hit.claps = (Number(hit.claps) || 0) + 1;
      } else if (body.text) {
        items.unshift({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: String(body.name || 'ผู้เรียน').slice(0, 36),
          avatar: String(body.avatar || '🐼').slice(0, 8),
          text: String(body.text).slice(0, 140),
          claps: 0,
          at: new Date().toISOString()
        });
      }
      const trimmed = items.slice(0, 25);
      arenaFeedStore.splice(0, arenaFeedStore.length, ...trimmed);
      await firestoreSet('nihao_arena_feed', 'latest', { items: trimmed });
      return sendJson(res, 200, { ok: true, items: trimmed });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  // AI Endpoints (/api/ai/tutor, /api/ai/speak, /api/ai/speak-audio, /api/ai/voice-call, /api/ai/story, /api/ai/vocab-story, /api/ai/vision, /api/ai/stt, /api/ai/imagen, /api/ai/translate)
  if (p.startsWith('/api/ai/') && req.method === 'POST') {
    const maxBytes = (p === '/api/ai/vision' || p === '/api/ai/stt' || p === '/api/ai/speak-audio' || p === '/api/ai/voice-call') ? 6 * 1024 * 1024 : 256 * 1024;
    const body = await readJsonBody(req, maxBytes);

    // ---- Cloud Speech-to-Text V2 (Chirp 2) Endpoint (works even without Gemini API key if GCP token present) ----
    if (p === '/api/ai/stt') {
      const rawAudio = String(body.audio || '').trim();
      const b64 = rawAudio.includes(',') ? rawAudio.split(',').pop().replace(/\s+/g, '') : rawAudio.replace(/\s+/g, '');
      const sttCourse = getLanguageAdapter(req.headers['x-nihao-course'] || body.course || 'zh');
      const lang = String(body.lang || sttCourse.gcpSttCode || 'cmn-Hans-CN').trim();
      if (!b64 || b64.length < 32) {
        return sendJson(res, 400, { ok: false, error: 'Missing or invalid audio payload' });
      }
      const stt = await transcribeCloudStt(b64, lang);
      if (!stt) {
        return sendJson(res, 503, { ok: false, error: 'Cloud Speech-to-Text (Chirp 2) ไม่พร้อมใช้งานในสภาพแวดล้อมนี้' });
      }
      return sendJson(res, 200, { ok: true, ...stt });
    }

    // ---- Cloud Translation API v3 (Fast, Low-Cost Instant Lookup) ----
    if (p === '/api/ai/translate') {
      const text = String(body.text || '').trim().slice(0, 500);
      const target = String(body.target || 'th').trim().slice(0, 12);
      const source = String(body.source || '').trim().slice(0, 12);
      if (!text) return sendJson(res, 400, { ok: false, error: 'Missing text' });
      const cloudTr = await translateCloudText(text, target, source);
      if (cloudTr) {
        return sendJson(res, 200, { ok: true, ...cloudTr });
      }
      if (!isAiConfigured()) {
        return sendJson(res, 503, { ok: false, error: 'Cloud Translation ไม่พร้อมใช้งาน' });
      }
      const { data, model } = await generateStructuredJson({
        contents: `Translate "${text}" to language code "${target}".`,
        systemInstruction: 'Return JSON {translatedText, detectedLanguageCode}.',
        responseSchema: {
          type: Type.OBJECT,
          properties: { translatedText: { type: Type.STRING }, detectedLanguageCode: { type: Type.STRING } },
          required: ['translatedText', 'detectedLanguageCode']
        }
      });
      return sendJson(res, 200, { ok: true, ...data, engine: model });
    }

    // ---- Vertex AI Imagen 3 (Flashcard & Story Illustration Generator + GCS Cache) ----
    if (p === '/api/ai/imagen') {
      const quota = await checkAiQuota(userId);
      if (!quota.ok) {
        return sendJson(res, 429, { ok: false, code: 'RATE_LIMITED', error: `ครบโควตา AI วันนี้แล้ว (${DAILY_AI_LIMIT} ครั้ง/วัน)` });
      }
      const topic = String(body.prompt || body.topic || body.vocab || '').trim().slice(0, 240);
      const style = String(body.style || 'warm modern Chinese children book illustration, clean flat vector art, vibrant colors, no text').slice(0, 140);
      const aspectRatio = ['1:1', '16:9', '4:3', '3:4'].includes(body.aspectRatio) ? body.aspectRatio : '16:9';
      if (!topic) return sendJson(res, 400, { ok: false, error: 'Missing prompt/topic' });
      const fullPrompt = `${topic}. Style: ${style}. Strictly no written letters or watermarks.`;
      const imgRes = await generateVertexImagen(fullPrompt, aspectRatio);
      if (!imgRes) {
        return sendJson(res, 503, { ok: false, error: 'Vertex AI Imagen 3 ไม่พร้อมใช้งานในสภาพแวดล้อมนี้' });
      }
      return sendJson(res, 200, {
        ok: true,
        ...imgRes,
        usage: { used: quota.used, limit: quota.limit, remaining: quota.remaining }
      });
    }

    if (!isAiConfigured()) {
      return sendJson(res, 503, { ok: false, error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือ Vertex AI บน Cloud Run' });
    }
    const quota = await checkAiQuota(userId);
    if (!quota.ok) {
      return sendJson(res, 429, { ok: false, code: 'RATE_LIMITED', error: `ครบโควตา AI วันนี้แล้ว (${DAILY_AI_LIMIT} ครั้ง/วัน)` });
    }
    const uiLang = String(req.headers['x-nihao-lang'] || body.lang || 'th').toLowerCase() === 'en' ? 'English' : 'Thai';
    const targetCourse = getLanguageAdapter(req.headers['x-nihao-course'] || body.course || body.targetLang || 'zh');
    const tProfile = targetCourse.aiProfile;
    const usage = { used: quota.used, limit: quota.limit, remaining: quota.remaining };

    // ---- Chinese Name Generator (3 Styles + Lucky Meaning) ----
    if (p === '/api/ai/chinese-name') {
      const thaiName = String(body.thaiName || 'สมชาย').trim().slice(0, 60);
      const vibe = String(body.vibe || 'มงคลและทันสมัย').trim().slice(0, 80);
      const { data, model } = await generateStructuredJson({
        contents: `Create 3 authentic, auspicious Mandarin Chinese names for a Thai person named "${thaiName}" with vibe "${vibe}".`,
        systemInstruction: `Return JSON {options:[{hz (2-3 Chinese chars), py, style ("มงคล" | "เท่" | "น่ารัก"), meaning (${uiLang}), luckyNote (${uiLang})}]}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hz: { type: Type.STRING },
                  py: { type: Type.STRING },
                  style: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                  luckyNote: { type: Type.STRING }
                },
                required: ['hz', 'py', 'style', 'meaning', 'luckyNote']
              }
            }
          },
          required: ['options']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, result: data });
    }

    // ---- WeChat Chat Simulator ----
    if (p === '/api/ai/wechat') {
      const persona = String(body.persona || 'เพื่อนจีนสายกิน').trim().slice(0, 80);
      const msg = String(body.message || '你好！').trim().slice(0, 300);
      const history = JSON.stringify((body.history || []).slice(-6)).slice(0, 1200);
      const { data, model } = await generateStructuredJson({
        contents: `Persona: ${persona}\nRecent chat: ${history}\nUser sent: "${msg}"`,
        systemInstruction: `You are chatting on WeChat in casual, authentic Mandarin (HSK 1-3). Reply in 1-2 short natural messages. Return JSON {hz, py, th (${uiLang}), stickerEmoji, replyHint (suggested next reply in Chinese + Pinyin)}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hz: { type: Type.STRING },
            py: { type: Type.STRING },
            th: { type: Type.STRING },
            stickerEmoji: { type: Type.STRING },
            replyHint: { type: Type.STRING }
          },
          required: ['hz', 'py', 'th', 'stickerEmoji', 'replyHint']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, reply: data });
    }

    // ---- Chinese Lyrics & Drama Breakdown ----
    if (p === '/api/ai/lyrics') {
      const text = String(body.text || '').trim().slice(0, 600);
      if (!text) return sendJson(res, 400, { ok: false, error: 'Missing text' });
      const { data, model } = await generateStructuredJson({
        contents: `Break down these Chinese lyrics or drama lines for a ${uiLang} learner:\n${text}`,
        systemInstruction: `Return JSON {mood (${uiLang}), lines:[{hz, py, th (${uiLang}), grammarNote (${uiLang})}]}. Keep each line concise and insightful.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mood: { type: Type.STRING },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hz: { type: Type.STRING },
                  py: { type: Type.STRING },
                  th: { type: Type.STRING },
                  grammarNote: { type: Type.STRING }
                },
                required: ['hz', 'py', 'th', 'grammarNote']
              }
            }
          },
          required: ['mood', 'lines']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, breakdown: data });
    }

    // ---- China News & Trends Today (Gemini + Google Search Grounding) ----
    if (p === '/api/ai/china-news') {
      const topic = String(body.topic || 'เทรนด์และข่าวสนุกๆ ในจีนวันนี้').trim().slice(0, 100);
      const level = String(body.level || 'HSK 1-3').trim().slice(0, 20);
      const ai = createGenAiClient(MODEL_CANDIDATES[0]);
      let groundingText = '';
      try {
        const gRes = await ai.models.generateContent({
          model: MODEL_CANDIDATES[0],
          contents: `Search for 1 interesting, positive current news or cultural trend in China right now about "${topic}" and summarize the key facts in 3 bullet points.`,
          config: { tools: [{ googleSearch: {} }] }
        });
        groundingText = String(gRes.text || '').trim().slice(0, 1200);
      } catch {
        groundingText = '';
      }
      const { data, model } = await generateStructuredJson({
        contents: `Turn this current China trend into a fun ${level} Mandarin mini-news article:\n${groundingText || `Current lifestyle & tech trend in China about ${topic}`}`,
        systemInstruction: `Return JSON {headline (${uiLang}), summaryTh (${uiLang}), lines:[{hz, py, th (${uiLang})}], slangSpotlight:[{hz, py, th (${uiLang}), usage (${uiLang})}]}. Keep 4 short Mandarin lines and 2 modern Chinese slang/keywords.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            summaryTh: { type: Type.STRING },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING } },
                required: ['hz', 'py', 'th']
              }
            },
            slangSpotlight: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING }, usage: { type: Type.STRING } },
                required: ['hz', 'py', 'th', 'usage']
              }
            }
          },
          required: ['headline', 'summaryTh', 'lines', 'slangSpotlight']
        }
      });
      return sendJson(res, 200, { ok: true, model, grounded: Boolean(groundingText), usage, news: data });
    }

    // ---- AI Mnemonic Rap / Jingle Generator ----
    if (p === '/api/ai/vocab-rap') {
      const topic = String(body.topic || 'อาหารและเครื่องดื่มจีน').trim().slice(0, 100);
      const { data, model } = await generateStructuredJson({
        contents: `Write a catchy, rhythmic 4-bar Mandarin Chinese mnemonic rap/chant for beginners about "${topic}" so learners remember the words effortlessly.`,
        systemInstruction: `Return JSON {title (${uiLang}), bpm (integer 85-110), bars:[{hz, py, th (${uiLang}), beatCue}]}. Make the Chinese lines rhyme and rhythmically fun!`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            bpm: { type: Type.INTEGER },
            bars: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING }, beatCue: { type: Type.STRING } },
                required: ['hz', 'py', 'th', 'beatCue']
              }
            }
          },
          required: ['title', 'bpm', 'bars']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, rap: data });
    }

    // ---- Vertex AI Veo Short Video Scene (with Imagen 3 fallback) ----
    if (p === '/api/ai/video-scene') {
      const prompt = String(body.prompt || 'Cozy neon night market in Shanghai with steaming dumplings and bubble tea').trim().slice(0, 260);
      const veo = await startVertexVeoScene(prompt);
      if (veo?.operationName) {
        return sendJson(res, 200, { ok: true, mode: 'veo-lro', ...veo, usage });
      }
      const fallbackImg = await generateVertexImagen(`${prompt}. Cinematic 16:9 film still, warm lighting, no text`, '16:9');
      if (fallbackImg?.imageUrl) {
        return sendJson(res, 200, { ok: true, mode: 'imagen-still', ...fallbackImg, usage });
      }
      return sendJson(res, 503, { ok: false, error: 'Veo / Imagen 3 ไม่พร้อมใช้งานในสภาพแวดล้อมนี้' });
    }

    // ---- AI Personal Podcast Generator (2-host Chirp 3 HD Dialogue) ----
    if (p === '/api/ai/podcast') {
      const words = Array.isArray(body.words) ? body.words.slice(0, 10) : [];
      const topic = String(body.topic || 'ชีวิตประจำวันในจีน').trim().slice(0, 100);
      const level = String(body.level || 'HSK 1-2').trim().slice(0, 20);
      const vocabStr = words.map(w => `${w.hz || w.hanzi || w} (${w.py || ''}: ${w.th || ''})`).join(', ');
      const { data, model } = await generateStructuredJson({
        contents: `Create a lively 6-line Mandarin Chinese mini-podcast dialogue between Host A (小美, female) and Host B (大明, male) at ${level} level about "${topic}". Naturally weave in these vocabulary words if provided: ${vocabStr || '你好, 谢谢, 喜欢, 咖啡, 朋友'}.`,
        systemInstruction: `Return JSON {title, topicSummary (${uiLang}), lines:[{speaker ("A" or "B"), hz, py, th (${uiLang}), highlightWord}]}. Keep each line short, natural, and fun to listen to.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            topicSummary: { type: Type.STRING },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  hz: { type: Type.STRING },
                  py: { type: Type.STRING },
                  th: { type: Type.STRING },
                  highlightWord: { type: Type.STRING }
                },
                required: ['speaker', 'hz', 'py', 'th', 'highlightWord']
              }
            }
          },
          required: ['title', 'topicSummary', 'lines']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, podcast: data });
    }

    // ---- Visual Mnemonic Flashcard (Gemini Story + Vertex AI Imagen 3) ----
    if (p === '/api/ai/mnemonic') {
      const hz = String(body.hz || '').trim().slice(0, 20);
      const py = String(body.py || '').trim().slice(0, 60);
      const th = String(body.th || '').trim().slice(0, 100);
      if (!hz) return sendJson(res, 400, { ok: false, error: 'Missing hz' });
      const { data, model } = await generateStructuredJson({
        contents: `Create a vivid, unforgettable visual mnemonic for the Chinese word "${hz}" (${py} = ${th}).`,
        systemInstruction: `You are a creative Chinese character memory coach for ${uiLang} learners. Return JSON {hz, py, th, radicalBreakdown (${uiLang}), memoryStory (fun 2-sentence visual story in ${uiLang}), imagePrompt (vivid English scene description for an illustrator, no text)}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hz: { type: Type.STRING },
            py: { type: Type.STRING },
            th: { type: Type.STRING },
            radicalBreakdown: { type: Type.STRING },
            memoryStory: { type: Type.STRING },
            imagePrompt: { type: Type.STRING }
          },
          required: ['hz', 'py', 'th', 'radicalBreakdown', 'memoryStory', 'imagePrompt']
        }
      });
      const img = await generateVertexImagen(
        `${data.imagePrompt}. Warm playful flat vector illustration, vibrant colors, strictly no text or letters`,
        '1:1'
      );
      if (img?.imageUrl) data.imageUrl = img.imageUrl;
      return sendJson(res, 200, { ok: true, model, usage, mnemonic: data });
    }

    // ---- AI Weakness Auto-Drill (3-Minute Targeted Repair Session) ----
    if (p === '/api/ai/weakness-drill') {
      const mistakes = Array.isArray(body.mistakes) ? body.mistakes.slice(0, 12) : [];
      const weakTones = Array.isArray(body.weakTones) ? body.weakTones.slice(0, 4) : [];
      const { data, model } = await generateStructuredJson({
        contents: `Learner's frequent mistakes: ${JSON.stringify(mistakes)}. Weak tones: ${JSON.stringify(weakTones)}. Build a targeted 5-item 3-minute Mandarin repair drill.`,
        systemInstruction: `You are a precision Mandarin coach for ${uiLang} learners. Return JSON {focusTitle (${uiLang}), coachTip (${uiLang}), drills:[{hz, py, th (${uiLang}), trapNote (why learners mix this up in ${uiLang})}]}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            focusTitle: { type: Type.STRING },
            coachTip: { type: Type.STRING },
            drills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hz: { type: Type.STRING },
                  py: { type: Type.STRING },
                  th: { type: Type.STRING },
                  trapNote: { type: Type.STRING }
                },
                required: ['hz', 'py', 'th', 'trapNote']
              }
            }
          },
          required: ['focusTitle', 'coachTip', 'drills']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, drill: data });
    }

    // ---- Gemini Multimodal Audio Speaking Coach & Semantic Exam Grader ----
    if (p === '/api/ai/speak-audio') {
      const rawAudio = String(body.audio || '').trim();
      const m = rawAudio.match(/^data:(audio\/[a-z0-9.+-]+)(?:;[^,]*)?;base64,([A-Za-z0-9+/=\s]+)$/i);
      const mimeType = m ? m[1].toLowerCase() : 'audio/webm';
      const audioData = m ? m[2].replace(/\s+/g, '') : rawAudio.replace(/\s+/g, '');
      if (!audioData || audioData.length < 32) {
        return sendJson(res, 400, { ok: false, error: 'Missing or invalid audio payload' });
      }
      const targetHz = String(body.targetHz || body.targetScript || '').trim().slice(0, 200);
      const targetPy = String(body.targetPy || body.targetReading || '').trim().slice(0, 200);
      const targetTh = String(body.targetTh || body.targetMeaning || '').trim().slice(0, 200);
      const context = String(body.context || '').trim().slice(0, 240);
      const examMode = body.mode === 'exam';

      const { data, model } = await generateStructuredJson({
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType, data: audioData } },
              {
                text:
                  `Listen carefully to this learner's ${tProfile.languageName} speech.\n` +
                  `Target Script: "${targetHz || '(free speech)'}"\n` +
                  `Target Reading (${tProfile.readingName}): "${targetPy}"\n` +
                  `Target Meaning: "${targetTh}"\n` +
                  `Context: "${context || (examMode ? 'Speaking Exam' : 'Speaking Practice')}"\n` +
                  `IMPORTANT: Grade semantically and naturally like a real native ${tProfile.languageName} teacher. ` +
                  `If the learner uses a natural synonym or polite phrasing that conveys the same meaning clearly, ACCEPT IT (passed=true, high semanticScore) instead of penalizing for not matching word-for-word. ` +
                  `Focus on ${tProfile.pronunciationFocus}.`
              }
            ]
          }
        ],
        systemInstruction:
          `You are a warm, perceptive native ${tProfile.languageName} speaking examiner & pronunciation coach for ${uiLang} learners. ` +
          `Listen directly to the audio and return JSON: ` +
          `{heardHz (transcribed ${tProfile.languageName} script), heardPy (${tProfile.readingName}), passed (boolean, true if overallScore >= 70), overallScore (0-100), tonesScore (0-100 pitch/stress/tone accuracy), fluencyScore (0-100), naturalnessScore (0-100), semanticScore (0-100), naturalAlternative (a natural native way to say it in ${tProfile.languageName} + ${tProfile.readingName}), toneFeedback (specific pronunciation/stress/pitch/tone advice in ${uiLang}), tip (warm, actionable coaching in ${uiLang})}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            heardHz: { type: Type.STRING },
            heardPy: { type: Type.STRING },
            passed: { type: Type.BOOLEAN },
            overallScore: { type: Type.INTEGER },
            tonesScore: { type: Type.INTEGER },
            fluencyScore: { type: Type.INTEGER },
            naturalnessScore: { type: Type.INTEGER },
            semanticScore: { type: Type.INTEGER },
            naturalAlternative: { type: Type.STRING },
            toneFeedback: { type: Type.STRING },
            tip: { type: Type.STRING }
          },
          required: ['heardHz', 'heardPy', 'passed', 'overallScore', 'tonesScore', 'fluencyScore', 'naturalnessScore', 'semanticScore', 'naturalAlternative', 'toneFeedback', 'tip']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, evaluation: data });
    }

    // ---- Zero-Setup Live AI Voice Call Endpoint (Multimodal Audio Turn + Dynamic Hints + Summary) ----
    if (p === '/api/ai/voice-call') {
      const callMode = String(body.mode || 'turn');
      const roleTitle = String(body.roleTitle || 'ครูใจดี').slice(0, 80);
      const roleSystem = String(body.roleSystem || `You are a warm ${tProfile.languageName} tutor for ${uiLang} beginners.`).slice(0, 600);
      const noThaiMode = Boolean(body.noThaiMode);
      const history = Array.isArray(body.history)
        ? body.history.slice(-10).map((h) => ({
            speaker: h?.speaker === 'user' ? 'Learner' : 'Partner',
            text: String(h?.hz || h?.text || '').slice(0, 220)
          }))
        : [];

      if (callMode === 'summary') {
        const transcriptStr = history.map((h) => `${h.speaker}: ${h.text}`).join('\n') || '(short call)';
        const { data, model } = await generateStructuredJson({
          contents: `Roleplay scenario: "${roleTitle}"\nCall transcript:\n${transcriptStr}\nSummarize the learner's ${tProfile.languageName} speaking performance warmly in ${uiLang}.`,
          systemInstruction:
            `You are an encouraging ${tProfile.languageName} speaking coach for ${uiLang} learners. Return JSON: ` +
            `{overallScore (0-100), fluencyScore (0-100), vocabScore (0-100), summary (${uiLang}), keyTakeaways (array of 2-3 useful ${tProfile.languageName} phrases {hz, py, th})}.`,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.INTEGER },
              fluencyScore: { type: Type.INTEGER },
              vocabScore: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              keyTakeaways: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING } },
                  required: ['hz', 'py', 'th']
                }
              }
            },
            required: ['overallScore', 'fluencyScore', 'vocabScore', 'summary', 'keyTakeaways']
          }
        });
        return sendJson(res, 200, { ok: true, model, usage, summary: data });
      }

      const rawAudio = String(body.audio || '').trim();
      const m = rawAudio.match(/^data:(audio\/[a-z0-9.+-]+)(?:;[^,]*)?;base64,([A-Za-z0-9+/=\s]+)$/i);
      const mimeType = m ? m[1].toLowerCase() : 'audio/webm';
      const audioData = m ? m[2].replace(/\s+/g, '') : '';
      const userText = String(body.userText || '').trim().slice(0, 300);

      if (!audioData && !userText) {
        return sendJson(res, 400, { ok: false, error: 'Missing voice audio or text' });
      }

      const historyStr = history.map((h) => `${h.speaker}: ${h.text}`).join('\n');
      const weakWords = Array.isArray(body.weakWords)
        ? body.weakWords.slice(0, 5).map((w) => ({
            hz: String(w?.hz || '').slice(0, 32),
            py: String(w?.py || '').slice(0, 64),
            th: String(w?.th || '').slice(0, 80)
          })).filter((w) => w.hz)
        : [];
      const weakWordsPrompt = weakWords.length
        ? `Learner's Closed-Loop Memory (words/phrases they struggled with recently: ${weakWords.map((w) => `${w.hz}${w.py ? ` (${w.py})` : ''}`).join(', ')}). Naturally weave ONE of these into the conversation or hints when contextually appropriate so they get organic review, and praise them warmly in coachTip if they say one!\n`
        : '';
      const parts = [];
      if (audioData && audioData.length >= 32) {
        parts.push({ inlineData: { mimeType, data: audioData } });
      }
      parts.push({
        text:
          `Roleplay persona: ${roleTitle}\n` +
          `Persona instructions: ${roleSystem}\n` +
          weakWordsPrompt +
          (noThaiMode
            ? `STRICT IMMERSION: Reply 100% in natural HSK 1-3 Mandarin Chinese in replyHz (keep replyTh in ${uiLang} only for optional subtitle).\n`
            : `If the learner asks a question in ${uiLang} or struggles, answer warmly in simple Mandarin in replyHz and explain helpfully in coachTip (${uiLang}).\n`) +
          (historyStr ? `Conversation so far:\n${historyStr}\n` : '') +
          (userText ? `Speech recognition hint (may have homophone errors, trust audio if attached): "${userText}"\n` : '') +
          `Respond naturally in character in 1-2 short spoken Mandarin sentences (replyHz) with accurate tone-marked Pinyin (replyPy) and ${uiLang} translation (replyTh). ` +
          `Also transcribe what the learner actually said (heardHz, heardPy), give a pronunciation/tone score (toneScore 0-100) and a brief 1-sentence coaching tip in ${uiLang} (coachTip), ` +
          `and provide 2 natural Mandarin reply suggestions (hints) the learner could say next.`
      });

      const { data, model } = await generateStructuredJson({
        contents: [{ role: 'user', parts }],
        systemInstruction:
          `You are a live voice conversation partner & Mandarin coach for ${uiLang} learners. Keep spoken replies natural, concise (12-35 Chinese characters), and engaging so the phone call flows smoothly.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            heardHz: { type: Type.STRING },
            heardPy: { type: Type.STRING },
            replyHz: { type: Type.STRING },
            replyPy: { type: Type.STRING },
            replyTh: { type: Type.STRING },
            coachTip: { type: Type.STRING },
            toneScore: { type: Type.INTEGER },
            hints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  level: { type: Type.STRING },
                  hz: { type: Type.STRING },
                  py: { type: Type.STRING },
                  th: { type: Type.STRING }
                },
                required: ['level', 'hz', 'py', 'th']
              }
            }
          },
          required: ['heardHz', 'heardPy', 'replyHz', 'replyPy', 'replyTh', 'coachTip', 'toneScore', 'hints']
        }
      });

      return sendJson(res, 200, { ok: true, model, usage, turn: data });
    }

    // ---- Xiaohongshu (小红书) Creator Comment Reply Endpoint ----
    if (p === '/api/ai/xhs-reply') {
      const authorName = String(body.authorName || '上海小鹿').slice(0, 40);
      const postTitle = String(body.postTitle || '').slice(0, 120);
      const postBody = String(body.postBody || '').slice(0, 320);
      const commentText = String(body.commentText || '').trim().slice(0, 220);
      if (!commentText) {
        return sendJson(res, 400, { ok: false, error: 'กรุณาพิมพ์หรือพูดคอมเมนต์ก่อนส่ง' });
      }

      const { data, model } = await generateStructuredJson({
        contents:
          `Xiaohongshu (小红书) post by "${authorName}":\nTitle: ${postTitle}\nContent: ${postBody}\n\n` +
          `A Thai learner commented: "${commentText}"\n` +
          `Reply warmly in character as "${authorName}" in authentic, friendly Xiaohongshu Mandarin style (1-2 short sentences, using natural emojis), ` +
          `provide tone-marked Pinyin (replyPy), ${uiLang} translation (replyTh), and a 1-sentence ${uiLang} coaching tip/praise about their comment (coachNote).`,
        systemInstruction:
          `You are a friendly Chinese Xiaohongshu lifestyle creator replying to a follower's comment. Keep Mandarin natural, HSK 1-3 friendly with light trendy flair.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyHz: { type: Type.STRING },
            replyPy: { type: Type.STRING },
            replyTh: { type: Type.STRING },
            coachNote: { type: Type.STRING }
          },
          required: ['replyHz', 'replyPy', 'replyTh', 'coachNote']
        }
      });

      return sendJson(res, 200, { ok: true, model, usage, reply: data });
    }

    // ---- Gemini Vision Endpoint: Handwriting Grader, Snap & Learn Camera, Handwriting Lookup ----
    if (p === '/api/ai/vision') {
      const mode = String(body.mode || 'handwriting');
      const img = parseDataUrlImage(body.image);
      if (!img) {
        return sendJson(res, 400, { ok: false, error: 'รูปภาพไม่ถูกต้อง (รองรับ PNG/JPEG/WebP)' });
      }

      if (mode === 'handwriting') {
        const expectedChars = String(body.chars || '').trim().slice(0, 24);
        const { data, model } = await generateStructuredJson({
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: img },
                { text: `Target ${tProfile.languageName} writing targets on this copybook sheet: "${expectedChars || 'detect written characters/words'}". Grade the learner's handwriting proportions, stroke balance, and legibility.` }
              ]
            }
          ],
          systemInstruction:
            `You are an encouraging ${tProfile.handwritingTeacherTitle} for ${uiLang} learners. ` +
            `Analyze the handwritten ${tProfile.languageName} characters/words in the grid image. ` +
            `Assign overallGrade ("S", "A", "B", or "C"), overallScore (0-100), a warm ${uiLang} summary, and per-item feedback items with {char, score, balance, tip} in ${uiLang}.`,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallGrade: { type: Type.STRING },
              overallScore: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    char: { type: Type.STRING },
                    score: { type: Type.INTEGER },
                    balance: { type: Type.STRING },
                    tip: { type: Type.STRING }
                  },
                  required: ['char', 'score', 'balance', 'tip']
                }
              }
            },
            required: ['overallGrade', 'overallScore', 'summary', 'items']
          }
        });
        return sendJson(res, 200, { ok: true, model, usage, report: data });
      }

      if (mode === 'snap') {
        const ocrHint = await detectCloudVisionText(img.data);
        const snapPrompt = ocrHint
          ? `Extract all useful ${tProfile.languageName} words/menu items/signs from this photo and teach the learner how to read and use them in real life.\nCloud Vision OCR detected text:\n${ocrHint.slice(0, 1200)}`
          : `Extract all useful ${tProfile.languageName} words/menu items/signs from this photo and teach the learner how to read and use them in real life.`;
        const { data, model } = await generateStructuredJson({
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: img },
                { text: snapPrompt }
              ]
            }
          ],
          systemInstruction:
            `You are a practical ${tProfile.languageName} travel & menu assistant for ${uiLang} learners. ` +
            `Read ${tProfile.languageName} signs, menus, labels, or objects in the photo. Return sceneTitle (${uiLang}), contextTip (${uiLang}), ` +
            `items (up to 10 extracted ${tProfile.languageName} words/dishes with {hz (${tProfile.languageName} script), py (${tProfile.readingName}), th (${uiLang} meaning), note}), and ` +
            `orderPhrases (2-3 natural spoken ${tProfile.languageName} sentences the learner can say right now, e.g. ordering or asking, with {hz, py, th}).`,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sceneTitle: { type: Type.STRING },
              contextTip: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hz: { type: Type.STRING },
                    py: { type: Type.STRING },
                    th: { type: Type.STRING },
                    note: { type: Type.STRING }
                  },
                  required: ['hz', 'py', 'th', 'note']
                }
              },
              orderPhrases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hz: { type: Type.STRING },
                    py: { type: Type.STRING },
                    th: { type: Type.STRING }
                  },
                  required: ['hz', 'py', 'th']
                }
              }
            },
            required: ['sceneTitle', 'contextTip', 'items', 'orderPhrases']
          }
        });
        return sendJson(res, 200, { ok: true, model, usage, snap: data });
      }

      if (mode === 'recognize') {
        const strokeHint = Number(body.strokeCount || 0);
        const { data, model } = await generateStructuredJson({
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: img },
                { text: `Recognize the single handwritten Simplified Chinese character drawn on this canvas (user drew ${strokeHint || 'several'} strokes). Return the top 6 most likely Simplified Chinese characters.` }
              ]
            }
          ],
          systemInstruction:
            `You are an optical Chinese handwriting recognizer (OCRIME). Return JSON {candidates: [{hz, py, th}]} with the 6 most likely Simplified Chinese characters matching the drawing, with tone-marked Pinyin and concise ${uiLang} meaning.`,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              candidates: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hz: { type: Type.STRING },
                    py: { type: Type.STRING },
                    th: { type: Type.STRING }
                  },
                  required: ['hz', 'py', 'th']
                }
              }
            },
            required: ['candidates']
          }
        });
        return sendJson(res, 200, { ok: true, model, usage, candidates: data.candidates || [] });
      }

      return sendJson(res, 400, { ok: false, error: 'Unsupported vision mode' });
    }

    if (p === '/api/ai/speak') {
      const mode = String(body.mode || 'roleplay');
      if (mode === 'writing') {
        const promptTask = String(body.prompt || body.topic || 'Everyday English writing').trim().slice(0, 240);
        const userWriting = String(body.text || body.message || '').trim().slice(0, 1200);
        if (!userWriting) {
          return sendJson(res, 400, { ok: false, error: 'Missing written text' });
        }
        const { data, model } = await generateStructuredJson({
          contents: `Writing prompt/context: "${promptTask}"\nLearner's ${tProfile.languageName} writing:\n"${userWriting}"`,
          systemInstruction:
            `You are an expert ${tProfile.languageName} Writing, Grammar & Phrase coach for ${uiLang} learners (${tProfile.levelRange}). ` +
            `Evaluate the writing across Grammar, Vocabulary, and Natural Phrases. Return JSON: ` +
            `{overallScore (0-100), grammarScore (0-100), vocabPhraseScore (0-100), correctedText (grammatically accurate ${tProfile.languageName}), naturalUpgrade (more idiomatic/native version using strong phrases), summary (${uiLang}), fixes (array of up to 4 {original, fixed, rule (${uiLang} grammar/vocab explanation)})}.`,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.INTEGER },
              grammarScore: { type: Type.INTEGER },
              vocabPhraseScore: { type: Type.INTEGER },
              correctedText: { type: Type.STRING },
              naturalUpgrade: { type: Type.STRING },
              summary: { type: Type.STRING },
              fixes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    fixed: { type: Type.STRING },
                    rule: { type: Type.STRING }
                  },
                  required: ['original', 'fixed', 'rule']
                }
              }
            },
            required: ['overallScore', 'grammarScore', 'vocabPhraseScore', 'correctedText', 'naturalUpgrade', 'summary', 'fixes']
          }
        });
        return sendJson(res, 200, { ok: true, model, usage, report: data });
      }
      if (mode === 'translate') {
        const thai = String(body.thai || body.text || '').trim().slice(0, 240);
        const { data, model } = await generateStructuredJson({
          contents: `Translate this ${uiLang} intent to natural beginner ${tProfile.languageName} (${tProfile.levelRange}): "${thai}"`,
          systemInstruction: `You are a ${tProfile.languageName} teacher for ${uiLang}-speaking beginners. Return JSON {hz (${tProfile.languageName} script), py (${tProfile.readingName}), th (translation in ${uiLang}), note (explanation in ${uiLang})}.`,
          responseSchema: {
            type: Type.OBJECT,
            properties: { hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING }, note: { type: Type.STRING } },
            required: ['hz', 'py', 'th', 'note']
          }
        });
        return sendJson(res, 200, { ok: true, model, usage, result: data });
      }
      if (mode === 'feedback') {
        const transcript = JSON.stringify(body.transcript || []).slice(0, 3000);
        const { data, model } = await generateStructuredJson({
          contents: `Evaluate this learner ${tProfile.languageName} conversation transcript: ${transcript}`,
          systemInstruction: `Return JSON {fluency:0-100, accuracy:0-100, vocab:0-100, summary:${uiLang}, items:[{said, corrected (${tProfile.languageName}), py (${tProfile.readingName}), th (${uiLang}), betterChoice, note}]}.`,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fluency: { type: Type.INTEGER }, accuracy: { type: Type.INTEGER }, vocab: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    said: { type: Type.STRING },
                    corrected: { type: Type.STRING },
                    py: { type: Type.STRING },
                    th: { type: Type.STRING },
                    betterChoice: { type: Type.STRING },
                    note: { type: Type.STRING }
                  },
                  required: ['said', 'corrected', 'py', 'th', 'betterChoice', 'note']
                }
              }
            },
            required: ['fluency', 'accuracy', 'vocab', 'summary', 'items']
          }
        });
        return sendJson(res, 200, { ok: true, model, usage, report: data });
      }
      const msg = String(body.message || '').trim().slice(0, 500);
      const rpArgs = {
        contents: `Scenario: ${JSON.stringify(body.scenario || {}).slice(0, 600)}\nLearner said: "${msg}"`,
        systemInstruction: `You are a ${tProfile.languageName} roleplay partner for ${uiLang} beginners (${tProfile.levelRange}). Stay in character, reply in 1-2 simple ${tProfile.languageName} sentences (in hz, with ${tProfile.readingName} in py and ${uiLang} translation in th), check completed goal indices, and provide a 3-level hint.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING },
            correction: { type: Type.STRING },
            goalsCompleted: { type: Type.ARRAY, items: { type: Type.INTEGER } },
            hint: {
              type: Type.OBJECT,
              properties: { keywords: { type: Type.STRING }, py: { type: Type.STRING }, hz: { type: Type.STRING } },
              required: ['keywords', 'py', 'hz']
            }
          },
          required: ['hz', 'py', 'th', 'correction', 'goalsCompleted', 'hint']
        }
      };
      if (body.stream) {
        return await streamStructuredJsonSse(res, { ...rpArgs, usage, resultField: 'reply' });
      }
      const { data, model } = await generateStructuredJson(rpArgs);
      return sendJson(res, 200, { ok: true, model, usage, reply: data });
    }

    if (p === '/api/ai/story') {
      const topic = String(body.topic || 'ชานมไข่มุก').trim().slice(0, 120);
      const { data, model } = await generateStructuredJson({
        contents: `Create a 4-sentence ${tProfile.levelRange} ${tProfile.languageName} mini-story on "${topic}" with 3 comprehension questions in ${uiLang}.`,
        systemInstruction: `Segment each sentence into tokens {hz (${tProfile.languageName} token), py (${tProfile.readingName}), th (${uiLang} meaning; empty py/th for punctuation)}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            level: { type: Type.STRING },
            sentences: {
              type: Type.ARRAY,
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING } },
                  required: ['hz', 'py', 'th']
                }
              }
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  q: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  answer: { type: Type.INTEGER }
                },
                required: ['q', 'options', 'answer']
              }
            }
          },
          required: ['title', 'level', 'sentences', 'questions']
        }
      });
      data.id = 'ai_' + Date.now();
      if (body.includeImage !== false) {
        const cover = await generateVertexImagen(
          `Cozy illustrated scene representing "${topic}" in China, warm modern storybook art, vibrant colors, no text`,
          '16:9'
        );
        if (cover?.imageUrl) data.coverImage = cover.imageUrl;
      }
      return sendJson(res, 200, { ok: true, model, usage, story: data });
    }

    if (p === '/api/ai/vocab-story') {
      const words = Array.isArray(body.words) ? body.words.slice(0, 15) : [];
      const listStr = words.map(w => `${w.hanzi || w.hz} (${w.pinyin || w.py}: ${w.meaning || w.th})`).join(', ');
      const { data, model } = await generateStructuredJson({
        contents: `Write a 5-sentence Chinese story using: ${listStr}`,
        systemInstruction: `Return JSON {title, lines:[{hz, py, th (${uiLang}), usedWords:[]}]}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hz: { type: Type.STRING },
                  py: { type: Type.STRING },
                  th: { type: Type.STRING },
                  usedWords: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['hz', 'py', 'th', 'usedWords']
              }
            }
          },
          required: ['title', 'lines']
        }
      });
      return sendJson(res, 200, { ok: true, model, usage, story: data });
    }

    // Default /api/ai/tutor
    const msg = String(body.message || body.sentence || '').trim().slice(0, 500);
    const historyArr = Array.isArray(body.history)
      ? body.history.slice(-8).map((h) => `${h?.role === 'model' ? 'Tutor' : 'Learner'}: ${String(h?.text || '').slice(0, 300)}`).join('\n')
      : '';
    const scenarioNote = body.scenario ? `\nScenario context: ${String(body.scenario).slice(0, 80)}` : '';
    const tutorArgs = {
      contents: `${historyArr ? `Recent conversation:\n${historyArr}\n` : ''}Learner message: "${msg}"${scenarioNote}`,
      systemInstruction: `Warm ${tProfile.languageName} tutor for ${uiLang}-speaking beginners (${tProfile.levelRange}). Reply in 1-2 short ${tProfile.languageName} sentences (field hz) with ${tProfile.readingName} (field py), ${uiLang} translation (field th), ${uiLang} tip, and gentle ${uiLang} correction.`,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          hz: { type: Type.STRING }, py: { type: Type.STRING }, th: { type: Type.STRING },
          tip: { type: Type.STRING }, correction: { type: Type.STRING }
        },
        required: ['hz', 'py', 'th', 'tip', 'correction']
      }
    };
    if (body.stream) {
      return await streamStructuredJsonSse(res, { ...tutorArgs, usage, resultField: 'reply' });
    }
    const { data, model } = await generateStructuredJson(tutorArgs);
    return sendJson(res, 200, { ok: true, model, usage, reply: data });
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (urlObj.pathname.startsWith('/api/')) {
      return await handleApi(req, res, urlObj);
    }
    serveStatic(req, res, urlObj.pathname);
  } catch (err) {
    console.error('[gcp-server]', err);
    if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'Internal server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[nihao-gcp] Listening on http://0.0.0.0:${PORT} (AI configured: ${isAiConfigured()})`);
});
