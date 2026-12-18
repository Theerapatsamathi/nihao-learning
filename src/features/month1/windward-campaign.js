import {inkGarden} from './windward-ink.js';
import {createWindwardOnlinePanel} from './windward-online-panel.js';
import {getExpansion,expansionPlaces,gatherExpansionResource,worldWeather} from './windward-expansion.js';
import {RESOURCE_NAMES,CREATURES} from './windward-expansion-content.js';
import {createWindwardExpansion} from './windward-expansion-panel.js';
import {getWindwardRpg,forestChapterProgress,RPG_PLACES} from './windward-rpg.js';
import {createWindwardRpg} from './windward-rpg-panel.js';
import {createWindwardPhase2} from './windward-phase2-panel.js';
import {getPhase2,PHASE2_PLACES} from './windward-phase2.js';
import {WORD_FISHING_SPOTS,getWordFishing} from './windward-fishing.js';
import {createWordFishing} from './windward-fishing-panel.js';
import {createWordHuntMap} from './windward-hunt-map.js';
import {MAIL_CHAPTER,getMailQuest,mailPlaces} from './windward-mail.js';
import {createMailStory} from './windward-mail-panel.js';
import { paintWindwardMap, getWindwardCamera } from './windward-map.js';
import { restoreWindwardPosition, findWindwardNearby } from './windward-world.js';
import { createWindwardMotion, resetWindwardMotion, stepWindwardMotion, updateWindwardCamera, triggerWindwardAction } from './windward-motion.js';
import { WINDWARD_REGIONS, WINDWARD_WORDS, WINDWARD_LEXICON, WINDWARD_WORD_BY_ID, WINDWARD_MONSTERS, WINDWARD_MODES, getWindwardNodes, getWindwardPlaces } from './windward-content.js';
import { normalizeWindward, collectWindwardWord, getWindwardProgress, isWindwardRegionOpen, startWindwardBattle, submitWindwardAnswer, advanceWindwardBattle, windwardDue, awardWindward, getWindwardDaily, claimWindwardDaily, purchaseWindwardDecor, buildWindwardSharedVocabulary, windwardDay } from './windward-engine.js';
import { wwEscape as esc, windwardWorldHtml, windwardJournalHtml, windwardRoomHtml } from './windward-panels.js';
import { startWindwardVoice, windwardVoiceSupported } from './windward-voice.js';
import { windwardMonsterArt } from './windward-monster-art.js';
import { findWindwardPath, followWindwardPath, windwardWorldPoint } from './windward-navigation.js';
import { evaluateSpeakingAudio } from '../../modules/gcp-ai.js';

export function openWindwardAdventure(core, host, back, options = {}) {
  const clone = value => JSON.parse(JSON.stringify(value || {}));
  const legacy = clone(core.getExt('month1', 'en')?.windwardAdventure);
  const state = normalizeWindward(clone(core.getExt('windward', 'en')), legacy);
  getWindwardRpg(state);
  getPhase2(state);
  getExpansion(state);
  if (!state.run && ['story','voice','dungeon','quiet'].includes(options.mode)) state.mode = options.mode;
  Object.assign(state, restoreWindwardPosition(state.x, state.z));
  if (!isWindwardRegionOpen(state, state.region)) { state.region = 'village'; state.x = 0; state.z = -1; }
  const pack = core.getActiveCourseData?.('en') || {};
  const packWords = [...(pack.vocab || []), ...(pack.phrases || [])];
  const shared = core.getExt('english-vocab', 'en') || {};
  for (const [id, entry] of Object.entries(shared.reviewState || {})) {
    if (entry.windwardId && WINDWARD_WORD_BY_ID.has(entry.windwardId) && (entry.updatedAt || 0) > (state.collection[entry.windwardId]?.updatedAt || 0)) state.collection[entry.windwardId] = clone(entry);
  }
  const learnedScripts = new Set(packWords.filter(word => (shared.learned || []).includes(word.id)).map(word => word.script.toLowerCase()));
  for (const word of WINDWARD_WORDS) if (learnedScripts.has(word.script) && !state.collection[word.id]) state.collection[word.id] = { seen: true, meaning: 1, imported: true, attempts: [], nextDue: windwardDay() };
  let disposed = false, facing = [0, -1], animationId = 0, lastFrame = 0, lastPaint = 0, nearby, message = '', voiceSession = null, voiceEpoch = 0, growthTimer;
  getMailQuest(state);
  getWordFishing(state);
  let mailStory,wordFishing,wordHunt,tacticalRpg,phase2,expansion,online;
  state.randomEncounters = false;
  const mover = createWindwardMotion(state.x, state.z), heldKeys = new Set();
  
  let clickRoute = [], clickAction = null;
  const cancelRoute = () => { const active=clickRoute.length>0;clickRoute = [];clickAction=null; view.destination = null;if(active){message='หยุดเดินแล้ว · คลิกแผนที่เพื่อเลือกจุดใหม่';q('[data-status]').textContent=message;} };
  let motionDirty = false, lastPersistAt = 0, lastNearbyAt = 0, travelledRemainder = 0;
  let sceneRegion = '', scenePlaces = [], sceneNodes = [];
  const stopInput = () => { heldKeys.clear(); cancelRoute(); };
  let panelKind = '', journalTab = 'words', journalQuery = '', pausedRun = Boolean(state.run), detailedCoach = false;
  const events = new AbortController(), motion = matchMedia('(prefers-reduced-motion: reduce)');
  const view = { x: state.x, z: state.z, cameraX: state.x, cameraZ: state.z, zoom: .68, width: 960, height: 560, ratio: 1, effects: [], time: 0 };
  view.rig = mover;
  const teleport = (x,z) => { stopInput(); resetWindwardMotion(mover,x,z);state.x=mover.x;state.z=mover.z;view.x=mover.x;view.z=mover.z;view.cameraX=mover.x;view.cameraZ=mover.z;motionDirty=true; };
  const region = () => WINDWARD_REGIONS.find(item => item.id === state.region);
  const commit = (syncWords = false) => {
    if (disposed) return;
    core.setExt('windward', clone(state), { course: 'en', save: false, reason: 'windward-campaign' });
    const old = { x: state.x, z: state.z, quest: state.quest, plantedAt: state.plantedAt || 0, carrots: state.carrots || 0, slime: state.slime || 0, room: Boolean(state.room), postcard: Boolean(state.postcard), discoveries: legacy.discoveries || [], cameraMode: state.cameraMode, muted: state.muted, evening: state.evening, effectsOff: state.effectsOff };
    core.setExt('month1', { windwardAdventure: old }, { course: 'en', save: false, reason: 'windward-legacy' });
    if (syncWords) {
      const current = core.getExt('english-vocab', 'en') || {};
      core.setExt('english-vocab', buildWindwardSharedVocabulary(state, packWords, current), { course: 'en', save: false, reason: 'windward-vocabulary' });
    }
    motionDirty = false; lastPersistAt = performance.now();
  };
  const grant = reward => { commit(true); if (reward?.xp) core.addXp?.(reward.xp, 'windward-campaign'); };
  host.innerHTML = `<section class="windward-game ww-campaign is-expanded ww-immersive" data-session-active="true" aria-label="Windward นักผจญภัยล่าคำศัพท์" tabindex="-1">
    <button type="button" class="ww-exit" data-exit aria-label="ออกจากเกม" title="ออกจากเกม">✕</button>
    <button type="button" class="ww-camp-toggle" data-phase2>แคมป์และทักษะ</button>
    <header><div><small>WINDWARD · WORD HUNTERS</small><h2 data-region-title></h2><p data-region-subtitle></p></div>
      <div class="windward-toolbar"><button type="button" data-world>แผนที่โลก</button><button type="button" data-journal>สมุดนักเดินทาง</button><button type="button" data-room>ห้องพัก</button><button type="button" data-expand aria-pressed="false">เต็มจอ</button><details class="ww-options"><summary>ภารกิจ</summary><div class="ww-options-panel"><strong data-objective></strong><p data-story-progress></p><button type="button" data-ink>หอหมึก · รับรางวัลจีน</button><button type="button" data-boss>ท้าผู้พิทักษ์</button><button type="button" data-weekly>บอสรายสัปดาห์</button><button type="button" data-resume hidden>ต่อการต่อสู้ที่ค้าง</button></div></details><details class="ww-options"><summary>ตั้งค่า</summary><div class="ww-options-panel"><div class="ww-settings"><button type="button" data-train>เข้าสนามฝึก</button><button type="button" data-sound aria-pressed="false">เสียง: เปิด</button><button type="button" data-effects aria-pressed="false">ลดเอฟเฟกต์</button><button type="button" data-evening aria-pressed="false">ยามเย็น</button><button type="button" data-run aria-pressed="false">วิ่ง: ปิด</button></div></div></details><button type="button" data-leave>${esc(options.returnLabel || 'กลับ Today')}</button></div></header>
    <div class="ww-modebar"><label>โหมดเล่น<select data-mode aria-label="โหมดเล่น">${WINDWARD_MODES.map(mode => `<option value="${mode.id}">${mode.name}</option>`).join('')}</select></label><p data-mode-description></p><span class="windward-bag" data-bag></span></div>
    <div class="windward-viewport"><canvas width="960" height="560" aria-label="แผนที่ผจญภัย จุดเก็บคำศัพท์ NPC มอน และหีบสมบัติ"></canvas>
      <div class="windward-map-caption" aria-hidden="true"><span data-map-name></span><span>✦ คำศัพท์ · ● NPC · ◆ มอน</span></div>
      <div class="windward-camera" role="group" aria-label="มุมกล้อง">${[['near','ใกล้'],['high','มุมสูง'],['overview','ทั้งแผนที่']].map(([id,label]) => `<button type="button" data-camera="${id}" aria-pressed="false">${label}</button>`).join('')}</div>
      <div class="ww-map-status"><span data-status role="status">คลิกพื้นเพื่อเดิน · คลิกสถานที่หรือมอนเพื่อโต้ตอบ</span><button type="button" data-interact hidden></button></div><div class="ww-world-feedback" data-world-feedback role="status"></div></div>
    <dialog class="windward-journal ww-panel" aria-labelledby="ww-panel-title"><div class="windward-journal-head"><h3 id="ww-panel-title"></h3><button type="button" data-close-panel aria-label="ปิดหน้าต่างเกม">✕</button></div><div data-panel-body></div></dialog>
  </section>`;
  const screen = host.querySelector('.windward-game'), canvas = screen.querySelector('canvas'), dialog = screen.querySelector('dialog'), body = screen.querySelector('[data-panel-body]');
  // The top layer also escapes transformed Today containers and app headers.
  if (typeof screen.showPopover === 'function') { screen.setAttribute('popover','manual');screen.showPopover(); }
  const ownerPanel = host.closest('.tab-panel');
  const q = selector => screen.querySelector(selector);
  const stopVoice = () => { expansion?.cancel();tacticalRpg?.cancelVoice();wordFishing?.cancel();mailStory?.cancelVoice();voiceEpoch++; voiceSession?.cancel(); voiceSession = null; };
  const draw = () => {
    view.mode = state.cameraMode; view.evening = Boolean(state.evening); view.reduced = motion.matches || Boolean(state.effectsOff);
    if(sceneRegion!==`${state.region}:${state.mailQuest.stage}:${Boolean(state.rpg.chapter.accepted)}:${state.phase2.accepted}:${state.phase3.accepted}`){sceneRegion=`${state.region}:${state.mailQuest.stage}:${Boolean(state.rpg.chapter.accepted)}:${state.phase2.accepted}:${state.phase3.accepted}`;scenePlaces=[...getWindwardPlaces(state.region),...mailPlaces(state),...WORD_FISHING_SPOTS,...(state.region==='forest'&&state.rpg.chapter.accepted?RPG_PLACES:[]),...(state.region==='market'&&state.phase2.accepted?[PHASE2_PLACES[0]]:[]),...expansionPlaces(state)];sceneNodes=getWindwardNodes(state.region);view.spots=sceneNodes;}
    paintWindwardMap(canvas, state, scenePlaces, facing, 0, nearby, view);
  };
  const celebrate = (text, color = '#e6bd72') => { view.effects.push({ x: state.x, z: state.z, text, color, at: performance.now() }); view.effects = view.effects.slice(-8); };
  const listen = (text, rate = 1) => {
    if (state.muted) { state.muted = false; commit(); refresh(); }
    core.stopSpeech?.(); core.speak?.(text, undefined, 'en-US', rate);
  };
  const showPanel = (title, html, kind) => {
    stopVoice(); stopInput(); panelKind = kind;
    q('#ww-panel-title').textContent = title; body.innerHTML = html;
    screen.querySelectorAll('details[open]').forEach(item=>item.open=false);
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
    dialog.scrollTop = 0;
    dialog.querySelector('[data-close-panel]').focus({preventScroll:true});
    bindPanel();
  };
  const showJournal = () => showPanel('สมุดนักเดินทาง', windwardJournalHtml(state, journalTab, journalQuery), 'journal');
  const showWorld = () => showPanel(`แผนที่โลก · ${WINDWARD_REGIONS.length} พื้นที่`, windwardWorldHtml(state), 'world');
  const showRoom = () => showPanel('ห้องพักและของตกแต่ง', windwardRoomHtml(state, Boolean(core.getExt('month1', 'en')?.dialogueDone?.market)), 'room');
  const closePanel = () => dialog.close();
  mailStory=createMailStory({state,showPanel,body,listen,stopSpeech:()=>core.stopSpeech?.(),save:reward=>{message='';grant(reward);},close:closePanel,refresh,celebrate});
  wordFishing=createWordFishing({state,body,showPanel,close:closePanel,save:reward=>grant(reward),listen,refresh,celebrate});
  wordHunt=createWordHuntMap({state,body,showPanel,close:closePanel,walk:entity=>walkTo(entity,entity),travel:id=>{if(!isWindwardRegionOpen(state,id)||state.run||state.rpg.battle)return;state.region=id;teleport(0,-1);message='';commit();refresh();}});
  tacticalRpg=createWindwardRpg({state,body,showPanel,close:closePanel,save:reward=>grant(reward),refresh,listen,stopSpeech:()=>core.stopSpeech?.(),travelForest:()=>{if(!isWindwardRegionOpen(state,'forest')||state.run||state.rpg.battle)return;state.region='forest';teleport(0,-1);message='';commit();refresh();},openMap:()=>wordHunt.open(),openMail:()=>mailStory.openNpc(),resumeLegacy:()=>renderBattle(),openPhase2:()=>phase2.open(),celebrate});
  phase2=createWindwardPhase2({state,body,showPanel,save:grant,refresh,listen,encounter:id=>tacticalRpg.encounter(id),travel:id=>{if(!isWindwardRegionOpen(state,id)||state.run||state.rpg.battle)return;state.region=id;teleport(0,-1);commit();refresh();},close:closePanel,camp:()=>tacticalRpg.camp(),resumeBattle:()=>{if(state.rpg.battle)tacticalRpg.render();else renderBattle();},openExpansion:()=>expansion.open(),openOnline:()=>online.open()});
  expansion=createWindwardExpansion({state,body,showPanel,save:grant,refresh,listen,close:closePanel,back:()=>phase2.open(),resumePrevious:()=>{if(state.rpg.battle)tacticalRpg.render();else if(state.run)renderBattle();else phase2.practice();},walk:node=>walkTo(node,node),travel:id=>{if(!isWindwardRegionOpen(state,id)||state.run||state.rpg.battle||state.phase2.practice||state.phase3.challenge)return false;state.region=id;teleport(0,-1);commit();refresh();return true;},npcProvider:options.npcProvider});
  online=createWindwardOnlinePanel({body,showPanel,core,listen,close:closePanel,back:()=>phase2.open(),login:()=>{q('[data-exit]').click();document.querySelector('#header-auth-btn')?.click();}});
  const startBattle = (kind = region().monster, scope = 'monster') => {
    if(state.phase3.challenge){expansion.challenge();return;}
    if(state.rpg.battle){tacticalRpg.render();return;}
    if (state.run) { pausedRun = false; renderBattle(); return; }
    if (!Object.keys(state.collection).length) {
      const word = WINDWARD_WORDS.find(item => item.region === state.region);
      showPanel('เตรียมพร้อมก่อนออกผจญภัย', `<p>เรียนรู้คำแรก แล้วนำไปใช้ต่อสู้กับมอน</p>${wordCard(word)}<button type="button" data-first-word="${word.id}" data-kind="${kind}" data-scope="${scope}">เก็บคำนี้แล้วเริ่ม</button>`, 'first'); return;
    }
    const run = startWindwardBattle(state, kind, { scope });
    if (!run) { message = 'ผู้พิทักษ์รอให้พบ 8 คำ ชนะมอน 3 ครั้ง และช่วย NPC ก่อน'; refresh(); return; }
    pausedRun = false; commit(); renderBattle();
  };
  const wordCard = word => `<article class="ww-study-card"><small>เรียนรู้ก่อนทดสอบ</small><h4 lang="en">${esc(word.script)}</h4><p>${esc(word.th)}</p><p lang="en">${esc(word.example)}</p><button type="button" data-listen="${esc(word.script)}">ฟังคำ</button><button type="button" data-listen="${esc(word.example)}">ฟังประโยค</button></article>`;
  const renderBattle = () => {
    const run = state.run; if (!run) return;
    const question = run.questions[run.index], word = WINDWARD_WORD_BY_ID.get(question.wordId), monster = WINDWARD_MONSTERS.find(item => item.id === run.kind) || WINDWARD_MONSTERS[0];
    const intro = !state.collection[word.id];
    const reveal = question.skill === 'echo' || question.skill === 'sentence' || run.hinted;
    const choices = question.quiet || question.skill === 'listen';
    const title = run.scope === 'npc' ? `ช่วย${region().npc} · ${region().name}` : run.scope === 'event' ? run.eventTitle || 'เหตุการณ์ระหว่างทาง' : run.scope === 'secret' ? 'ประตูรากไม้กับทางลัด' : run.scope === 'chest' ? 'หีบสมบัติกับคำใบ้' : run.scope === 'weekly' ? 'ผู้พิทักษ์ประจำสัปดาห์' : monster.name;
    const feedback = run.feedback;
    const html = `<div class="ww-battle-scene ${feedback?.passed ? 'is-hit' : ''}"><span class="ww-battle-monster" aria-hidden="true">${windwardMonsterArt(run.scope === 'npc' ? 'npc' : run.scope === 'chest' ? 'chest' : monster.id)}</span><div><small>${run.mode === 'quiet' ? 'โหมดเงียบ · แยกผลจากการพูด' : 'การต่อสู้ด้วยภาษา'} · ช่วง ${run.index + 1}/${run.questions.length}</small><progress max="${run.questions.length}" value="${run.index}" aria-label="โล่ของมอนที่ทำลายแล้ว"></progress><p>${esc(run.scope === 'npc' ? region().mission : monster.description)}</p></div></div>
      ${intro ? `${wordCard(word)}<button type="button" data-study="${word.id}">เก็บคำนี้แล้วเริ่มทดสอบ</button>` : `
      <div class="ww-challenge"><strong>${esc(question.prompt)}</strong>${reveal ? `<p class="ww-target" lang="en">${esc(question.target)}</p>` : '<p class="ww-hidden-answer">ลองนึกคำเองก่อน เปิดคำใบ้ได้เมื่อพร้อม</p>'}
        ${question.skill !== 'recall' || run.hinted ? `<div class="ww-tab-row"><button type="button" data-listen="${esc(question.target)}">ฟังต้นแบบ</button><button type="button" data-listen="${esc(question.target)}" data-rate="0.75">ฟังช้า</button></div>` : ''}</div>
      ${feedback ? `<div class="ww-answer-feedback ${feedback.passed ? 'is-correct' : ''}" role="status"><strong>${feedback.passed ? 'สำเร็จ! โล่ของมอนแตกแล้ว ✦' : 'ยังไม่ตรง ลองใหม่ได้'}</strong>
        ${feedback.source !== 'choice' ? `<p>ได้ยิน/ได้รับว่า: ${esc(feedback.heard)}</p>` : ''}<p>${feedback.source === 'voice' ? 'ตรวจจากข้อความที่ระบบได้ยิน · ยังไม่ใช่คะแนนสำเนียง' : 'บันทึกผลฝึกอ่าน/พิมพ์/ฟัง โดยไม่เพิ่มหลักฐานการพูด'}</p>${feedback.hinted ? '<p>รอบนี้ใช้คำใบ้ จึงไม่เพิ่มหลักฐานว่านึกคำเองได้</p>' : ''}
        ${feedback.reward.xp ? `<span>+${feedback.reward.xp} XP · +${feedback.reward.coins} เหรียญ</span>` : ''}<p data-audio-coach></p><button type="button" data-next>${feedback.passed ? run.index + 1 === run.questions.length ? 'รับผลการผจญภัย' : 'โจมตีช่วงถัดไป' : 'ลองอีกครั้ง'}</button></div>` : choices ? `<div class="ww-choice-grid">${question.choices.map(choice => `<button type="button" data-answer="${esc(choice.id)}">${esc(choice.label)}</button>`).join('')}</div>` : `
        <div class="ww-speaking-controls"><button type="button" class="ww-mic-button" data-mic ${windwardVoiceSupported() ? '' : 'disabled'}>🎙 กดเพื่อพูด${question.skill === 'recall' ? 'คำที่นึกได้' : 'คำตอบ'}</button><p data-mic-status role="status">${windwardVoiceSupported() ? 'เมื่อกดไมค์ เวลาจะหยุดให้คุณคิดและพูดได้เต็มที่' : 'อุปกรณ์นี้ยังไม่รองรับไมค์ ใช้ฝึกพิมพ์ด้านล่างก่อนได้'}</p>
        <label class="ww-coach-option"><input type="checkbox" data-coach ${detailedCoach ? 'checked' : ''}> ขอคำแนะนำจากโค้ชเสียงเพิ่มเติม (ใช้บริการออนไลน์)</label>
        <form data-typed-form><label>ฝึกพิมพ์คำตอบ <input name="answer" autocomplete="off" placeholder="ผลพิมพ์จะไม่เพิ่มป้ายพูดได้" required></label><button type="submit">ตรวจคำตอบที่พิมพ์</button></form></div>`}
      ${!feedback ? '<button type="button" data-hint>ให้ลูมิช่วยใบ้</button>' : ''}`}
      <button type="button" data-pause-battle>พักและเก็บการต่อสู้ไว้</button><button type="button" data-abandon-battle>ยุติรอบนี้ · เก็บผลที่ฝึกแล้ว</button>`;
    showPanel(title, html, 'battle');
  };
  const answer = (value, source, token = {}) => {
    if (disposed || core.activeCourse !== 'en') return;
    const result = submitWindwardAnswer(state, value, source, token);
    if (!result || result.ignored) return;
    stopVoice(); grant(result.reward);
    if (result.passed) { triggerWindwardAction(mover,'attack');celebrate('✦ โจมตีสำเร็จ'); if (!state.muted) core.playChime?.('ok'); }
    renderBattle(); refresh();
  };
  const explore = node => {
    const remaining = node.wordIds.filter(id => !state.collection[id]);
    if (!remaining.length) { message = 'จุดนี้สำรวจครบแล้ว ไปพบจุดแสงดาวใหม่ได้เลย'; refresh(); return; }
    const word = WINDWARD_WORD_BY_ID.get(remaining[0]);
    showPanel(`ค้นพบคำศัพท์ · ${node.label}`, `${wordCard(word)}<p>จุดนี้ยังมีคำให้เก็บ ${remaining.length} คำ</p><button type="button" data-collect="${word.id}" data-node="${node.id}">เก็บลงสมุดนักเดินทาง</button>`, 'discovery');
  };
  function bindPanel() {
    body.querySelectorAll('[data-listen]').forEach(button => button.onclick = () => listen(button.dataset.listen, Number(button.dataset.rate) || 1));
    body.querySelectorAll('[data-jtab]').forEach(button => button.onclick = () => { journalTab = button.dataset.jtab; journalQuery = ''; showJournal(); });
    body.querySelector('[data-word-search]')?.addEventListener('input', event => {
      journalQuery = event.target.value;
      const pos = event.target.selectionStart;
      showJournal(); const input = body.querySelector('[data-word-search]'); input.focus(); input.setSelectionRange(pos, pos);
    });
    body.querySelectorAll('[data-travel]').forEach(button => button.onclick = () => {
      if (!isWindwardRegionOpen(state, button.dataset.travel)) return;
      if (state.run||state.rpg.battle) { core.showToast?.('พักการเดินทางไว้ก่อน แล้วจบการต่อสู้ที่ค้างเพื่อเปลี่ยนพื้นที่', '⚔'); return; }
      state.region = button.dataset.travel; teleport(0,-1);
      message = region().mission; commit(); closePanel(); refresh();
    });
    body.querySelectorAll('[data-daily]').forEach(button => button.onclick = () => { grant(claimWindwardDaily(state, button.dataset.daily)); showJournal(); refresh(); });
    body.querySelectorAll('[data-weekly]').forEach(button => button.onclick = () => startBattle('boss', 'weekly'));
    body.querySelectorAll('[data-train]').forEach(button => button.onclick = () => startBattle(button.dataset.train, button.dataset.train === 'boss' ? 'training' : 'monster'));
    body.querySelectorAll('[data-buy]').forEach(button => button.onclick = () => { if (purchaseWindwardDecor(state, button.dataset.buy)) { commit(); showRoom(); refresh(); } });
    body.querySelectorAll('[data-equip]').forEach(button => button.onclick = () => { const id = button.dataset.equip; if (!state.decor.includes(id)) return; state.equipped = state.equipped.includes(id) ? state.equipped.filter(item => item !== id) : [...state.equipped, id]; commit(); showRoom(); });
    body.querySelector('[data-postcard]')?.addEventListener('click', () => { state.postcard = !state.postcard; commit(); showRoom(); });
    body.querySelector('[data-first-word]')?.addEventListener('click', event => { const button = event.currentTarget; collectWindwardWord(state, button.dataset.firstWord); commit(true); startBattle(button.dataset.kind, button.dataset.scope); });
    body.querySelector('[data-study]')?.addEventListener('click', event => { collectWindwardWord(state, event.currentTarget.dataset.study); commit(true); renderBattle(); refresh(); });
    body.querySelector('[data-collect]')?.addEventListener('click', event => {
      const button = event.currentTarget, word = WINDWARD_WORD_BY_ID.get(button.dataset.collect);
      if (collectWindwardWord(state, word.id)) { commit(true); celebrate(`✦ ${word.script}`); message = `ค้นพบ ${word.script} · ${word.th}`; }
      const node = getWindwardNodes(state.region).find(item => item.id === button.dataset.node);
      if (node.wordIds.some(id => !state.collection[id])) explore(node); else { closePanel(); refresh(); }
    });
    body.querySelectorAll('[data-answer]').forEach(button => button.onclick = () => answer(button.dataset.answer, 'choice'));
    body.querySelector('[data-typed-form]')?.addEventListener('submit', event => { event.preventDefault(); answer(new FormData(event.currentTarget).get('answer'), 'typed'); });
    body.querySelector('[data-hint]')?.addEventListener('click', () => { if (state.run) { state.run.hinted = true; commit(); renderBattle(); } });
    body.querySelector('[data-coach]')?.addEventListener('change', event => { detailedCoach = event.target.checked; });
    body.querySelector('[data-mic]')?.addEventListener('click', () => {
      if (voiceSession) { voiceSession.stop(); return; }
      core.stopSpeech?.();
      const run = state.run, token = { expectedRun: run.id, expectedIndex: run.index, expectedRevision: run.revision }, epoch = ++voiceEpoch;
      const question = run.questions[run.index], word = WINDWARD_WORD_BY_ID.get(question.wordId), coachEnabled = detailedCoach;
      const mic = body.querySelector('[data-mic]'); mic.textContent = '⏹ หยุดและตรวจคำตอบ';
      voiceSession = startWindwardVoice({ captureAudio: coachEnabled,
        onStatus(text) { if (!disposed && epoch === voiceEpoch) { const status = body.querySelector('[data-mic-status]'); if (status) status.textContent = text; } },
        onError(text) { if (disposed || epoch !== voiceEpoch) return; voiceSession = null; mic.textContent = '🎙 ลองพูดอีกครั้ง'; const status = body.querySelector('[data-mic-status]'); if (status) status.textContent = text; },
        async onResult({ transcript, audioBlob }) {
          if (disposed || epoch !== voiceEpoch) return;
          voiceSession = null; answer(transcript, 'voice', token);
          const feedbackEpoch = voiceEpoch;
          if (coachEnabled && audioBlob) {
            const tipBox = body.querySelector('[data-audio-coach]'); if (tipBox) tipBox.textContent = 'กำลังขอคำแนะนำจากโค้ชเสียง…';
            try {
              const result = await evaluateSpeakingAudio({ audioBlob, targetHz: question.target, targetTh: word.th, course: 'en', lang: 'th', context: 'Windward speaking practice. Give one brief Thai tip about the recorded English pronunciation.' });
              if (!disposed && feedbackEpoch === voiceEpoch && tipBox?.isConnected) tipBox.textContent = result?.evaluation?.tip ? `โค้ชเสียง: ${result.evaluation.tip}` : 'โค้ชเสียงยังไม่มีคำแนะนำเพิ่มเติม';
            } catch { if (!disposed && feedbackEpoch === voiceEpoch && tipBox?.isConnected) tipBox.textContent = 'โค้ชเสียงยังไม่พร้อม ผลตรวจข้อความที่ได้ยินยังเก็บไว้ตามปกติ'; }
          }
        }
      });
    });
    body.querySelector('[data-next]')?.addEventListener('click', () => {
      const result = advanceWindwardBattle(state); if (!result) return;
      grant(result.reward);
      if (result.completed) {
        pausedRun = false; triggerWindwardAction(mover,'victory');celebrate('✦ ผ่านการผจญภัยแล้ว');
        showPanel('ผจญภัยสำเร็จ', `<div class="ww-victory"><span>✦</span><h4>${result.scope === 'boss' ? 'เปิดเส้นทางใหม่แล้ว!' : 'ความทรงจำแข็งแรงขึ้นอีกนิด'}</h4><p>${result.reward.xp ? `รับ ${result.reward.xp} XP และ ${result.reward.coins} เหรียญ` : 'บันทึกผลฝึกและพัฒนาคู่หูแล้ว'}</p>${result.decoration ? '<p>ได้รับของตกแต่งห้องพักชิ้นใหม่</p>' : ''}<button type="button" data-victory-close>กลับไปสำรวจ</button><button type="button" data-victory-world>เปิดแผนที่โลก</button></div>`, 'victory');
      } else renderBattle();
      refresh();
    });
    body.querySelector('[data-pause-battle]')?.addEventListener('click', () => { pausedRun = true; commit(); closePanel(); refresh(); });
    body.querySelector('[data-abandon-battle]')?.addEventListener('click', () => { stopVoice(); state.run = null; pausedRun = false; commit(); closePanel(); message = 'เก็บคำและผลฝึกไว้แล้ว เลือกโหมดใหม่หรือออกสำรวจต่อได้'; refresh(); });
    body.querySelector('[data-victory-close]')?.addEventListener('click', closePanel);
    body.querySelector('[data-victory-world]')?.addEventListener('click', showWorld);
    body.querySelector('[data-npc-start]')?.addEventListener('click', () => startBattle('fox', 'npc'));
    body.querySelector('[data-inn-quest]')?.addEventListener('click', () => {
      state.quest = 'active';
      if ((state.carrots || 0) >= 1 && (state.slime || 0) >= 3 && !state.room) { state.room = true; state.quest = 'done'; state.carrots--; grant(awardWindward(state, 'legacy-inn', 30, 10)); }
      else commit();
      closePanel(); message = state.room ? 'ได้รับกุญแจห้องพักแล้ว' : 'ปลูกแครอต 1 หัวและผ่านมอน 3 ครั้ง แล้วกลับมาที่โรงแรม'; refresh();
    });
  }

  function refresh() {
    if (disposed) return;
    if(sceneRegion!==`${state.region}:${state.mailQuest.stage}:${Boolean(state.rpg.chapter.accepted)}:${state.phase2.accepted}:${state.phase3.accepted}`){sceneRegion=`${state.region}:${state.mailQuest.stage}:${Boolean(state.rpg.chapter.accepted)}:${state.phase2.accepted}:${state.phase3.accepted}`;scenePlaces=[...getWindwardPlaces(state.region),...mailPlaces(state),...WORD_FISHING_SPOTS,...(state.region==='forest'&&state.rpg.chapter.accepted?RPG_PLACES:[]),...(state.region==='market'&&state.phase2.accepted?[PHASE2_PLACES[0]]:[]),...expansionPlaces(state)];sceneNodes=getWindwardNodes(state.region);view.spots=sceneNodes;}
    view.discovered=sceneNodes.filter(node=>node.wordIds.every(id=>state.collection[id])).map(node=>node.id);
    view.activeCreature=state.phase3.activeCreature?CREATURES.find(c=>c.id===state.phase3.activeCreature):null;view.creatureEvolved=Boolean(state.phase3.creatures[state.phase3.activeCreature]?.evolved);
    view.colors=region().colors;view.lumi=state.mailQuest.companion==='lumi';view.companion=view.lumi||Object.keys(state.collection).length>=7;view.companionEvolved=Object.values(state.collection).filter(entry=>entry.spoken).length>=15;
    const entities = [...scenePlaces, ...sceneNodes.filter(node => node.wordIds.some(id => !state.collection[id]))];
    nearby = findWindwardNearby(entities, state, nearby);
    const progress = getWindwardProgress(state);
    q('[data-region-title]').textContent = region().name; q('[data-region-subtitle]').textContent = region().subtitle; q('[data-map-name]').textContent = region().name;
    q('[data-mode]').value = state.mode; q('[data-mode-description]').textContent = WINDWARD_MODES.find(mode => mode.id === state.mode).description;
    q('[data-bag]').textContent = `✦ ${Object.keys(state.collection).length}/${WINDWARD_LEXICON.length} · ◉ ${state.coins} · 🥕 ${state.carrots || 0}`;
    q('[data-story-progress]').textContent = `คำ ${Math.min(8,progress.found)}/8 · มอน ${Math.min(3,progress.wins)}/3 · ช่วย${region().npc} ${progress.npc ? '✓' : '○'}`;
    q('[data-boss]').disabled = !progress.bossReady || Boolean(state.run); q('[data-resume]').hidden = !state.run&&!state.rpg.battle;
    q('[data-objective]').textContent = progress.cleared ? 'เปิดเส้นทางถัดไปแล้ว · ไปที่แผนที่โลก' : region().mission;
    const forestQuest=forestChapterProgress(state);
    const rpgObjective=forestQuest.accepted?(forestQuest.completed?'✦ ช่วยลูมิคืนเสียงป่าแล้ว · เปิดแผนที่ไปตลาดโคมไฟได้':state.region==='forest'?`ลูมิกับเสียงจากป่า · คำ ${Math.min(3,forestQuest.found)}/3 · ผู้เฝ้าทาง ${forestQuest.scouts}/2 · ${forestQuest.bossReady?'ไปหาผู้พิทักษ์ทางเหนือ':'คลิกดาวและมอนในแผนที่ย่อ'}`:state.region==='village'?'คุยกับมีราเพื่อเดินทางเข้าป่ากระซิบ':null):null;
    q('[data-status]').textContent = message || (state.phase3.accepted?`${state.phase3.completed?'✦ ฟื้นบ้านคู่หูแล้ว':'บ้านของเพื่อนตัวน้อย'} · ${worldWeather().period} · ${worldWeather().weather} · เปิดแคมป์ แล้วเลือกโลกและคู่หู`:null) || (state.phase2.accepted?(state.phase2.completed?'✦ คืนแสงให้ตลาดแล้ว · แวะรับรางวัลบทที่แคมป์':'คืนคำให้โคมไฟ · เปิดแคมป์เพื่อตามเควสต์และฝึกตามจุดอ่อน'):null) || rpgObjective || (state.region==='village'?`✉ ${MAIL_CHAPTER.objectives[state.mailQuest.stage]}`:null) || `คำถึงเวลาทวน ${windwardDue(state).length} รายการ · คลิกแสงดาว NPC หรือมอนเพื่อโต้ตอบ`;
    q('[data-interact]').hidden = !nearby;
    const remaining = Math.max(0, Math.ceil(((state.plantedAt || 0) + 12000 - Date.now())/1000));
    q('[data-interact]').textContent = !nearby ? 'เดินเข้าใกล้จุดหมาย' : nearby.kind === 'discovery' ? 'สำรวจเก็บคำศัพท์' : nearby.id === 'farm' ? !state.plantedAt ? 'ปลูกแครอต' : remaining ? `กำลังโต · ${remaining} วิ` : 'เก็บแครอต' : nearby.id === 'npc' ? `คุยกับ${region().npc}` : nearby.id === 'woods' ? 'เจอมอน · เริ่มทดสอบ' : nearby.id === 'guardian' ? 'ท้าผู้พิทักษ์' : nearby.id === 'chest' ? 'อ่านคำใบ้เปิดหีบ' : nearby.id === 'secret' ? state.rewards[`secret:${state.region}`] ? 'ใช้ทางลัดไปหีบ' : 'ไขปริศนาประตูรากไม้' : nearby.id === 'portal' ? 'เลือกพื้นที่เดินทาง' : nearby.id === 'event' ? 'ดูเหตุการณ์ระหว่างทาง' : 'เข้าโรงแรม';
    q('[data-sound]').textContent = state.muted ? 'เสียง: ปิด' : 'เสียง: เปิด';
    q('[data-run]').setAttribute('aria-pressed',String(Boolean(state.running)));q('[data-run]').textContent=state.running?'วิ่ง: เปิด':'วิ่ง: ปิด';
    for (const [key,value] of [['sound',state.muted],['effects',state.effectsOff],['evening',state.evening]]) q(`[data-${key}]`).setAttribute('aria-pressed',String(Boolean(value)));
    screen.querySelectorAll('[data-camera]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.camera === state.cameraMode)));
    clearTimeout(growthTimer); if (state.plantedAt && remaining) growthTimer = setTimeout(refresh, 1000);
    draw();
  }
  const interact = (target = null) => {
    stopInput();refresh();if(target&&Math.hypot(target.x-state.x,target.z-state.z)<=1.1)nearby=target;
    if (!nearby || dialog.open) return;
    if(nearby.id.startsWith('p3-')){
      if(nearby.id.startsWith('p3-creature:')){expansion.open('creatures');return;}
      if(nearby.id==='p3-garden'||nearby.id==='p3-event'){expansion.open('garden');return;}
      const result=gatherExpansionResource(state,nearby.id);message=result?`เก็บ ${RESOURCE_NAMES[result.resource]} +1`:'จุดนี้เก็บแล้ววันนี้ หรือยังมีกิจกรรมค้างอยู่';commit();refresh();return;
    }
    if(nearby.id==='npc'&&state.phase3.accepted&&['lake','sanctuary','market'].includes(state.region)){expansion.chat(({lake:'kai',sanctuary:'sage',market:'lin'})[state.region]);return;}
    triggerWindwardAction(mover,'interact');
    if(['rpg-scout-a','rpg-scout-b','rpg-nemesis'].includes(nearby.id)){tacticalRpg.encounter(nearby.id);return;}
    if(nearby.id==='guardian'&&state.region==='market'&&state.phase2.accepted){tacticalRpg.encounter('rpg-lantern');return;}
    if(nearby.id==='npc'&&state.region==='market'&&state.rpg.chapter.completed){phase2.open('story');return;}
    if(nearby.id==='secret'&&state.region==='forest'&&state.phase2.accepted){phase2.library();return;}
    if(nearby.id==='woods'){tacticalRpg.encounter('training');return;}
    if(nearby.id==='guardian'&&state.region==='forest'&&state.rpg.chapter.accepted){tacticalRpg.encounter('rpg-warden');return;}
    if(nearby.id==='npc'&&((state.region==='village'&&state.mailQuest.stage===5)||(state.region==='forest'&&state.rpg.chapter.accepted))){tacticalRpg.camp();return;}
    if(nearby.kind==='fishing'){wordFishing.open(nearby.id);return;}
    if(nearby.kind==='mail'){if(nearby.stage===state.mailQuest.stage)mailStory.open();else{message='พบเบาะแสนี้แล้ว · '+MAIL_CHAPTER.objectives[state.mailQuest.stage];refresh();}return;}
    if(state.region==='village'&&nearby.id==='npc'){mailStory.openNpc();return;}
    if (nearby.kind === 'discovery') { explore(nearby); return; }
    if (nearby.id === 'portal') { wordHunt.open(); return; }
    if (nearby.id === 'guardian') { startBattle('boss', 'boss'); return; }
        if (nearby.id === 'chest') { if (state.rewards[`chest:${state.region}`]) { message = 'หีบนี้เปิดแล้ว เหรียญและรางวัลเก็บไว้เรียบร้อย'; refresh(); } else startBattle('bat', 'chest'); return; }
    if (nearby.id === 'secret') {
      if (!state.rewards[`secret:${state.region}`]) startBattle('bat','secret');
      else { teleport(7,8);message='ทางลับพามาถึงฝั่งตะวันออก ใกล้หีบคำใบ้แล้ว';commit();refresh(); }
      return;
    }
    if (nearby.id === 'event') { if (state.rewards[`event:${windwardDay()}:${state.region}`]) { message = 'ช่วยเหตุการณ์วันนี้แล้ว กลับมาเจอเรื่องใหม่พรุ่งนี้ได้'; refresh(); } else startBattle('fox', 'event'); return; }
    if (nearby.id === 'npc') { showPanel(`พบ${region().npc}`, `<p>${region().mission}</p><p>ช่วยตอบสถานการณ์ 3 ช่วง เพื่อรับ 15 XP และเปิดทางสู่ผู้พิทักษ์</p><button type="button" data-npc-start>${state.npcDone[state.region] ? 'กลับมาซ้อมบทสนทนา' : 'เริ่มช่วยชาวบ้าน'}</button>`, 'npc'); return; }
    if (nearby.id === 'inn') { if (state.room) showRoom(); else showPanel('โรงแรมกับเสบียงนักเดินทาง', `<p>ช่วยปลูกแครอต 1 หัวและผ่านมอน 3 ครั้ง เพื่อรับกุญแจห้องพักและ 30 XP</p><p>แครอต ${Math.min(1,state.carrots||0)}/1 · มอน ${Math.min(3,state.slime||0)}/3</p><button type="button" data-inn-quest>รับงาน / ส่งเสบียง</button>`, 'inn'); return; }
    if (nearby.id === 'farm') {
      if (!state.plantedAt) { state.plantedAt = Date.now(); message = 'ปลูกแล้ว! กลับมาเก็บใน 12 วินาที'; celebrate('เมล็ดน้อยเริ่มโต'); }
      else if (Date.now()-state.plantedAt >=12000) { state.carrots = (state.carrots||0)+1; state.plantedAt=0; message='เก็บแครอตแล้ว'; celebrate('+1 แครอต'); }
      commit(); refresh();
    }
  };
  const directions={ArrowUp:[0,1],w:[0,1],ArrowDown:[0,-1],s:[0,-1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
  const inputVector=now=>{
    const right=heldKeys.has('d')||heldKeys.has('ArrowRight'),left=heldKeys.has('a')||heldKeys.has('ArrowLeft');
    const up=heldKeys.has('w')||heldKeys.has('ArrowUp'),down=heldKeys.has('s')||heldKeys.has('ArrowDown');
    if(right||left||up||down)return {x:Number(right)-Number(left),z:Number(up)-Number(down)};
    const following=clickRoute.length>0;
    const input=followWindwardPath(mover,clickRoute,Boolean(state.running||heldKeys.has('Shift')));
    if(!clickRoute.length){view.destination=null;if(following){const action=clickAction;clickAction=null;message='ถึงจุดหมายแล้ว · คลิกสถานที่หรือมอนเพื่อโต้ตอบ';refresh();if(action)interact(action);}}
    return input;
  };
  function walkTo(target,entity=null){
    stopInput();mover.vx=0;mover.vz=0;
    clickRoute=findWindwardPath(mover,target);
    clickAction=clickRoute.length?entity:null;
    view.destination=clickRoute.length?clickRoute.at(-1):null;
    message=clickRoute.length?'กำลังเดินไปยังจุดที่เลือก · คลิกพื้นเพื่อเปลี่ยนจุดหมาย':'จุดนี้เดินไปไม่ถึง ลองเลือกพื้นดินใกล้ ๆ';
    refresh();draw();screen.focus({preventScroll:true});
  }
  let mapPress = null;
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||dialog.open)return;
    mapPress={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  canvas.addEventListener('pointercancel',()=>{mapPress=null;});
  canvas.addEventListener('pointerup',event=>{
    const press=mapPress;mapPress=null;
    if(!press||press.id!==event.pointerId||dialog.open||Math.hypot(event.clientX-press.x,event.clientY-press.y)>10)return;
    const rect=canvas.getBoundingClientRect();
    const px=(event.clientX-rect.left)*view.width/rect.width,py=(event.clientY-rect.top)*view.height/rect.height;
    const hit=[...(view.hitTargets||[])].reverse().find(hit=>px>=hit.left&&px<=hit.right&&py>=hit.top&&py<=hit.bottom);
    if(hit?.id==='word-atlas'){wordHunt.open();return;}
    const entity=hit&&[...scenePlaces,...sceneNodes].find(item=>item.id===hit.id);
    const target=entity||windwardWorldPoint(px,py,view);
    walkTo(target,entity);
  });
  q('[data-run]').onclick=()=>{state.running=!state.running;commit();refresh();};
  screen.addEventListener('keydown',event=>{
    if(dialog.open||event.target.matches('input,select,textarea'))return;
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(directions[key]||key==='Shift'){event.preventDefault();if(directions[key])cancelRoute();heldKeys.add(key);}
    else if(key==='e'&&!event.repeat)interact();
    else if(key==='Escape'){stopInput();}
  });
  window.addEventListener('keyup',event=>{const key=event.key.length===1?event.key.toLowerCase():event.key;heldKeys.delete(key);if(motionDirty&&!heldKeys.size)commit();},{signal:events.signal});
  window.addEventListener('blur',()=>{stopInput();mover.vx=0;mover.vz=0;if(motionDirty)commit();},{signal:events.signal});
  screen.addEventListener('focusout',event=>{if(!screen.contains(event.relatedTarget))stopInput();});
  dialog.addEventListener('close',()=>{if(disposed)return;stopVoice();core.stopSpeech?.();if(state.run){pausedRun=true;commit();}panelKind='';refresh();screen.focus({preventScroll:true});});
  q('[data-ink]').onclick=()=>inkGarden(body,state,core.getExt('hanziMaster','zh')||{},awardWindward,showPanel,commit,refresh);
  q('[data-close-panel]').onclick=closePanel; q('[data-interact]').onclick=()=>interact(); q('[data-world]').onclick=showWorld; q('[data-journal]').onclick=showJournal; q('[data-phase2]').onclick=()=>phase2.open(); q('[data-room]').onclick=()=>{if(state.room)showRoom();else{message='รับกุญแจจากโรงแรมก่อนเพื่อเปิดห้องพัก';refresh();}};
  q('[data-train]').onclick=()=>{if(state.mode==='dungeon')startBattle('shadow');else{journalTab='monsters';showJournal();}};
  q('[data-boss]').onclick=()=>startBattle('boss','boss'); q('[data-weekly]').onclick=()=>startBattle('boss','weekly'); q('[data-resume]').onclick=()=>{if(state.rpg.battle)tacticalRpg.render();else{pausedRun=false;renderBattle();}};
  q('[data-expand]').onclick=()=>{screen.classList.toggle('is-expanded');q('[data-expand]').setAttribute('aria-pressed',String(screen.classList.contains('is-expanded')));};
  q('[data-mode]').onchange=event=>{if(state.run){event.target.value=state.mode;message='จบการต่อสู้ที่ค้างก่อนเปลี่ยนโหมด เพื่อเก็บหลักฐานทักษะให้ถูกต้อง';refresh();return;}state.mode=event.target.value;commit();refresh();if(state.mode==='voice')startBattle('echo');if(state.mode==='dungeon')startBattle('shadow');};
  for(const [key,field] of [['sound','muted'],['effects','effectsOff'],['evening','evening']])q(`[data-${key}]`).onclick=()=>{state[field]=!state[field];commit();refresh();};
  screen.querySelectorAll('[data-camera]').forEach(button=>button.onclick=()=>{state.cameraMode=button.dataset.camera;commit();refresh();});
  const resize=()=>{const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;view.width=r.width;view.height=r.height;view.ratio=Math.min(window.devicePixelRatio||1,2);const w=Math.round(r.width*view.ratio),h=Math.round(r.height*view.ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}draw();};
  const ro=new ResizeObserver(resize);ro.observe(canvas);window.addEventListener('resize',resize,{signal:events.signal});motion.addEventListener('change',refresh,{signal:events.signal});
  const animate=now=>{
    animationId=0;
    if(disposed||!screen.isConnected||(ownerPanel&&!ownerPanel.classList.contains('active'))){dispose();return;}
    const dt=Math.min(.05,Math.max(0,(now-(lastFrame||now))/1000));lastFrame=now;
    const wasMoving=view.moving;
    const moved=stepWindwardMotion(mover,inputVector(now),dt,{running:Boolean(state.running||heldKeys.has('Shift')),paused:dialog.open});
    state.x=mover.x;state.z=mover.z;view.x=mover.x;view.z=mover.z;view.moving=mover.speed>.025;
    if(mover.speed>.04)facing=[Math.sin(mover.heading),-Math.cos(mover.heading)];
    if(moved>.00001){motionDirty=true;travelledRemainder+=moved;message='';}
    while(travelledRemainder>=1){travelledRemainder--;state.steps++;}
    const camera=getWindwardCamera(state.cameraMode,view.width,view.height),reduced=motion.matches||state.effectsOff;
    const beforeX=view.cameraX,beforeZ=view.cameraZ,beforeZoom=view.zoom;
    updateWindwardCamera(view,mover,dt,camera,reduced);
    view.zoom+=(camera.zoom-view.zoom)*(reduced?1:1-Math.exp(-dt/.16));
    view.time=now;view.effects=view.effects.filter(effect=>now-effect.at<1400);
    if(now-lastNearbyAt>80&&!dialog.open){
      const entities=[...scenePlaces,...sceneNodes.filter(node=>node.wordIds.some(id=>!state.collection[id]))];
      const candidate=findWindwardNearby(entities,state,nearby);
      if(candidate?.id!==nearby?.id)refresh();
      lastNearbyAt=now;
    }
    if(motionDirty&&((wasMoving&&!view.moving)||now-lastPersistAt>700))commit();
    const cameraMoved=Math.abs(view.cameraX-beforeX)+Math.abs(view.cameraZ-beforeZ)>.00001||Math.abs(view.zoom-beforeZoom)>.00001;
    // Cached terrain makes full-rate articulated animation inexpensive. Pause
    // ambient work in reduced-effects mode, while retaining smooth locomotion.
    if(!reduced||view.moving||wasMoving||mover.blend>.002||cameraMoved||view.effects.length){draw();lastPaint=now;}
    animationId=requestAnimationFrame(animate);
  };
  const resume=()=>{if(!document.hidden&&!disposed&&!animationId){lastFrame=0;animationId=requestAnimationFrame(animate);}};
  document.addEventListener('visibilitychange',()=>{stopInput();stopVoice();mover.vx=0;mover.vz=0;if(motionDirty)commit();if(document.hidden){cancelAnimationFrame(animationId);animationId=0;}else resume();},{signal:events.signal});
  // Capture before the core's pagehide flush so the latest fractional position
  // is part of the snapshot even when the player closes a tab mid-stride.
  window.addEventListener('pagehide',()=>{if(!disposed&&motionDirty)commit();},{signal:events.signal,capture:true});
  const dispose=()=>{if(disposed)return;stopVoice();online?.destroy();commit(true);disposed=true;screen.dataset.sessionActive='false';if(screen.hidePopover&&screen.matches(':popover-open'))screen.hidePopover();core.stopSpeech?.();if(dialog.open)dialog.close();cancelAnimationFrame(animationId);clearTimeout(growthTimer);ro.disconnect();observer.disconnect();events.abort();};
  const observer=new MutationObserver(()=>{if(!screen.isConnected)dispose();});observer.observe(host,{childList:true});
  q('[data-leave]').onclick=q('[data-exit]').onclick=()=>{dispose();back();};
  commit(true);refresh();resize();resume();document.fonts?.ready.then(()=>{if(!disposed)draw();});screen.focus({preventScroll:true});
  return { destroy:dispose };
}
