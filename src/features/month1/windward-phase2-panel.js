import {WINDWARD_ADVANCED_WORDS,WINDWARD_WORD_BY_ID} from './windward-content.js';
import {LEARNING_SKILLS,LANGUAGE_NODES,languageDashboard,languageNodeStatus,unlockLanguageNode} from './windward-learning.js';
import {getPhase2,acceptPhase2,phase2Progress,studyPhase2Word,startPhase2Practice,phase2PracticeHint,answerPhase2Practice,finishPhase2Practice,ROOT_LIBRARY_CLUES,answerRootLibrary,phase2QuestReward} from './windward-phase2.js';
import {getWindwardRpg,rpgStats,RPG_GEAR,rpgUpgradeCost,upgradeRpgItem,equipRpgItem} from './windward-rpg.js';
import {wwEscape as esc} from './windward-panels.js';

export function createWindwardPhase2({state,body,showPanel,save,refresh,listen,encounter,travel,close,camp,resumeBattle,openExpansion,openOnline}) {
  let active='story',notice='';
  const persist=reward=>{save(reward||{xp:0,coins:0});refresh();};
  const tabs=[['story','คืนคำให้โคมไฟ'],['practice','ฝึกเฉพาะตัว'],['tree','เส้นทางทักษะ'],['gear','อุปกรณ์'],['dashboard','บันทึกภาษา'],['expansion','โลกและคู่หู'],['online','ตัวละครออนไลน์']];
  const button=(id,label,disabled=false)=>`<button type="button" data-p2-action="${id}" ${disabled?'disabled':''}>${label}</button>`;
  function open(tab=active){
    active=tab;
    const p=phase2Progress(state),dashboard=languageDashboard(state),busy=Boolean(state.run||state.rpg?.battle);
    let content='';
    if(active==='story') {
      const milestones=[['คำใหม่ที่พบ',p.found,6],['เข้าใจคำใหม่',p.meaning,4],['เอาชนะเงาคำ',Number(p.nemesisWon),1],['ประตูห้องสมุด',p.secretStep,3],['นึกคำใหม่เอง',p.recall,p.quiet?6:3],[p.quiet?'ใช้ประโยคแบบมีคำช่วย':'ฟังคำใหม่',p.quiet?p.use:p.listening,3]];
      content=`<div class="ww-p2-story"><span class="ww-p2-eyebrow">WINDWARD · บทที่สอง</span><h4>คืนคำให้โคมไฟ</h4><p>ลินส่งข่าวจากตลาด: โคมไฟทุกดวงดับลงเมื่อชาวเมืองลืมคำสำคัญ ลูมิพบเงาที่เก็บคำที่คุณเคยพลาดไว้ เอาชนะเงานั้น แล้วตามรากไม้ไปยังห้องสมุด ก่อนคืนแสงให้เทศกาล</p>${!p.accepted?`<p>จบบทผู้พิทักษ์ป่าก่อน เพื่อเดินทางต่อกับลูมิ</p>${button('accept','รับภารกิจคืนคำให้โคมไฟ',!state.rpg?.chapter?.completed||busy)}`:`<div class="ww-p2-milestones">${milestones.map(([label,value,target])=>`<article><span>${label}</span><strong>${Math.min(value,target)} / ${target}</strong><progress max="${target}" value="${Math.min(value,target)}" aria-label="${label}"></progress></article>`).join('')}</div><p class="ww-p2-guidance">${p.completed?'แสงกลับสู่ตลาดแล้ว ลินแขวนโคมดวงแรกไว้เพื่อขอบคุณคุณและลูมิ':!p.nemesisReady?'เริ่มเก็บคำจากสมุดภาคสนาม แล้วฝึกความหมาย 4 คำเพื่อเรียกเงาคำออกมา':!p.nemesisWon?'เดินทางไปตลาดแล้วท้าเงาคำ มันจะนำคำที่คุณเคยพลาดหรือยังจำไม่ได้กลับมาให้แก้ตัว':p.secretStep<3?'กลับเข้าป่ากระซิบ เปิดประตูรากไม้ด้วยคำ 3 คำที่เรียนมา':!p.bossReady?(p.quiet?'โหมดเงียบ: ฝึกนึกคำใหม่ 6 คำ และเรียงประโยค 3 คำแทนเกณฑ์ฟัง แล้วท้าบอสที่ตลาด':'ฝึกนึกคำใหม่เองและฟังคำใหม่อย่างละ 3 คำ แล้วท้าผู้กลืนแสงที่ตลาด'):'พร้อมแล้ว! ไปตลาดเพื่อท้าผู้กลืนแสงโคมไฟ เกราะช่วงท้ายต้องใช้การนึกคำเอง'}</p><div class="ww-p2-actions">${button('fieldbook','เปิดสมุดภาคสนาม')}${button('market','เดินทางไปตลาด',busy)}${button('nemesis','ท้าเงาคำที่หลงลืม',busy||!p.nemesisReady||state.region!=='market')}${button('forest','เดินทางเข้าป่า',busy)}${button('library','เข้าประตูรากไม้',busy||!p.secretReady||state.region!=='forest')}${button('boss','ท้าผู้กลืนแสง',busy||!p.bossReady||state.region!=='market')}${p.completed?button('quest-reward',p.claimedAt?'รับรางวัลบทแล้ว':'รับรางวัลจบบท',Boolean(p.claimedAt)):''}</div>`}</div>`;
    }else if(active==='practice') {
      const weak=dashboard.weaknesses;
      content=`<h4>เสริมคำที่ยังไม่มั่นใจ</h4>${button('silent',p.quiet?'โหมดเงียบ: เปิด · เปลี่ยนเป็นโหมดเสียง':'เล่นแบบเงียบ',busy||Boolean(p.practice))}${p.quiet?'<p>อ่านแทนฟังในฉากต่อสู้ ผ่านบทได้ด้วยนึกคำ 6 คำและประโยค 3 คำ โดยไม่เพิ่มหลักฐานฟังหรือพูด</p>':''}<p>เกมให้ความสำคัญกับคำที่เคยพลาด คำถึงเวลาทวน และทักษะที่ยังไม่มีหลักฐาน พร้อมสลับคำเพื่อลดการท่องคำเดิมซ้ำ</p><div class="ww-p2-focus">${weak.length?weak.map(w=>`<span>${esc(WINDWARD_WORD_BY_ID.get(w.wordId).script)} · รอแก้ตัว ${w.failures}</span>`).join(''):'ยังไม่มีคำที่ตอบพลาด คำถึงเวลาทวนจะได้รับความสำคัญก่อน'}</div><p data-p2-count>เลือกฝึกจากคำภาคสนามที่เก็บแล้ว ${p.found}/24 คำ · ใช้แป้นพิมพ์เล่นได้ครบโดยไม่ต้องเปิดไมค์</p><div class="ww-p2-actions">${[['meaning','ฝึกความหมาย'],['recall','นึกคำจากภาษาไทย'],['listening','ฟังแล้วเลือก'],['sentence','เรียงประโยค']].map(([id,label])=>button(`practice:${id}`,label,!p.accepted||!p.found||busy||(p.quiet&&id==='listening'))).join('')}${getPhase2(state).practice?button('resume','ต่อคำถามที่พักไว้',busy):''}</div>${fieldbook()}`;
    }else if(active==='tree') {
      content=`<h4>เส้นทางทักษะภาษา</h4><p>ทุก 4 หลักฐานทักษะจากคำต่างกันได้รับ 1 แต้ม · ใช้ได้ ${languageNodeStatus(state,'wordcraft',dashboard).points} แต้ม · EXP ตัวละครไม่เพิ่มแต้มภาษา</p><div class="ww-p2-tree">${LANGUAGE_NODES.map(node=>{const s=languageNodeStatus(state,node.id,dashboard);return `<article class="${s.owned?'is-earned':''}"><small>${LEARNING_SKILLS[node.skill]}${node.parent?` · ต้องมี ${LANGUAGE_NODES.find(n=>n.id===node.parent).name}`:''}</small><h4>${node.name}</h4><p>${node.description}</p><progress max="${node.required}" value="${Math.min(s.progress,node.required)}" aria-label="${node.name}"></progress><p>${s.progress}/${node.required} คำ · ${node.cost} แต้ม</p><button type="button" data-p2-node="${node.id}" ${s.eligible?'':'disabled'}>${s.owned?'เรียนรู้แล้ว':'เรียนรู้ทักษะ'}</button></article>`;}).join('')}</div>${busy?'<p>จบการต่อสู้ก่อนเพื่อเปลี่ยนทักษะ</p>':''}`;
    }else if(active==='gear') {
      const rpg=getWindwardRpg(state),stats=rpgStats(state);
      content=`<h4>กระเป๋านักเดินทาง · Lv.${stats.level}</h4><p>HP ${stats.maxHp} · MP ${stats.maxMp} · โจมตี ${stats.attack} · ป้องกัน ${stats.defense}</p><p>ใบแสง ${rpg.materials} · เหรียญ ${state.coins}</p><p>เสริมพลังอุปกรณ์ได้สูงสุด +2 อาวุธเพิ่มโจมตีขั้นละ 2 เครื่องรางเพิ่มป้องกันขั้นละ 1</p><div class="ww-p2-tree">${RPG_GEAR.filter(g=>rpg.owned.includes(g.id)).map(g=>{const c=rpgUpgradeCost(state,g.id),equipped=Object.values(rpg.equipped).includes(g.id);return `<article><small>${g.slot==='weapon'?'อาวุธ':'เครื่องราง'}${equipped?' · สวมอยู่':''}</small><h4>${esc(g.name)} +${c.rank}</h4><p>${esc(g.description)}</p><button type="button" data-p2-equip="${g.id}" ${busy||equipped?'disabled':''}>สวมใส่</button>${g.id!=='traveller-stick'?`<p>${c.rank===2?'เสริมพลังสูงสุดแล้ว':`ขั้นถัดไปใช้ใบแสง ${c.materials} และ ${c.coins} เหรียญ`}</p><button type="button" data-p2-upgrade="${g.id}" ${!p.accepted||busy||c.rank===2||rpg.materials<c.materials||state.coins<c.coins?'disabled':''}>เสริมพลัง</button>`:''}</article>`;}).join('')}</div>`;
    }else {
      const max=Math.max(1,...dashboard.days.map(d=>d.total));
      content=`<h4>บันทึกภาษาในโลก Windward</h4><p>พบ ${dashboard.found} รายการ · ถึงเวลาทวน ${dashboard.due} รายการ · 7 วันล่าสุดตอบตรง ${dashboard.correct}/${dashboard.attempts} ครั้ง</p><p class="ww-p2-guidance">แยกผลภาษาจากเลเวลตัวละคร หลักฐานจากเสียงยืนยันข้อความที่ระบบได้ยิน ไม่ใช่คะแนนสำเนียงหรือผลสอบมาตรฐาน</p><div class="ww-p2-milestones">${Object.entries(LEARNING_SKILLS).map(([id,label])=>`<article><span>${label}</span><strong>${dashboard.skills[id]} คำ</strong><progress max="${Math.max(1,dashboard.found)}" value="${dashboard.skills[id]}" aria-label="${label}"></progress></article>`).join('')}</div><h4>ร่องรอยการฝึก 7 วัน</h4><div class="ww-p2-history" aria-label="ประวัติการฝึก 7 วัน">${dashboard.days.map(d=>`<div title="${d.date}: ผ่าน ${d.correct}/${d.total}"><strong>${d.total}</strong><i style="--bar:${Math.max(3,d.total/max*100)}%"></i><small>${d.date.slice(5)}</small></div>`).join('')}</div><small>แสดงจากประวัติล่าสุดสูงสุด 20 ครั้งต่อคำที่บันทึกไว้</small><h4>คำที่ควรกลับไปหา</h4><div class="ww-p2-focus">${dashboard.weaknesses.map(w=>`<span>${esc(WINDWARD_WORD_BY_ID.get(w.wordId).script)} · ${w.failures} ครั้ง</span>`).join('')||'ยังไม่มีคำค้างแก้ตัว'}</div>${button('review','เริ่มทวนตามจุดอ่อน',!p.accepted||!dashboard.found||busy)}`;
    }
    showPanel('แคมป์นักเดินทาง · Windward',`<div class="ww-phase2"><nav class="ww-tab-row" aria-label="แคมป์นักเดินทาง">${tabs.map(([id,label])=>`<button type="button" data-p2-tab="${id}" aria-pressed="${active===id}">${label}</button>`).join('')}</nav>${notice?`<p class="ww-p2-notice" role="status">${esc(notice)}</p>`:''}${content}<footer>${busy?button('resume-battle','ต่อการต่อสู้ที่ค้าง'):''}${button('camp','กลับบทป่ากระซิบ')}${button('close','กลับไปสำรวจ')}</footer></div>`,'phase2');
    bind();
  }
  function fieldbook(){
    const p=getPhase2(state);
    return `<h4>สมุดภาคสนาม · 24 คำใหม่</h4><p>อ่านตัวอย่างและกดเก็บคำก่อนนำไปฝึก การเก็บคำยังไม่ถือว่าจำได้</p><div class="ww-p2-fieldbook">${WINDWARD_ADVANCED_WORDS.map(w=>`<article><small>${w.region==='forest'?'บันทึกใต้รากไม้':'บันทึกตลาดโคมไฟ'} · ${w.level}</small><h4 lang="en">${esc(w.script)}</h4><p>${esc(w.th)}</p><p lang="en">${esc(w.example)}</p><button type="button" data-p2-listen="${esc(w.id)}">ฟังตัวอย่าง</button><button type="button" data-p2-collect="${w.id}" ${!p.accepted||state.run||state.rpg?.battle||state.collection[w.id]?'disabled':''}>${state.collection[w.id]?'เก็บแล้ว':'เก็บคำ'}</button></article>`).join('')}</div>`;
  }
  function practice(){
    const run=getPhase2(state).practice;if(!run){open('practice');return;}
    if(state.run||state.rpg?.battle){notice='จบการต่อสู้ที่ค้างก่อน คำถามที่พักยังเก็บไว้';open('practice');return;}
    const q=run.questions[0],word=WINDWARD_WORD_BY_ID.get(q.wordId),choice=['meaning','listening'].includes(run.kind),feedback=run.feedback;
    const labels={meaning:'คำนี้หมายความว่าอะไร?',recall:'นึกคำภาษาอังกฤษจากความหมาย',listening:'ฟังแล้วเลือกความหมาย',sentence:'เรียงคำเป็นประโยค'};
    const tokens=q.target.split(' '),scrambled=tokens.map((text,index)=>({text,index})).reverse();
    showPanel('ฝึกภาษา · ลูมิเลือกคำให้',`<div class="ww-phase2 ww-p2-practice"><small>คำถึงเวลาทวนและจุดอ่อนมาก่อน · ${run.kind==='listening'?'ผลการฟัง':run.kind==='recall'?'ผลการนึกคำเอง':run.kind==='sentence'?'ฝึกประโยคแบบมีคำช่วย':'ผลความหมาย'}</small><h4>${labels[run.kind]}</h4>${run.kind==='meaning'?`<p class="ww-target" lang="en">${esc(word.script)}</p>`:run.kind==='listening'?button('practice-listen','ฟังคำนี้'):`<p class="ww-target">${esc(word.th)}</p>`}${feedback?`<div class="ww-answer-feedback ${feedback.passed?'is-correct':''}" role="status"><h4>${feedback.passed?'ผ่านแล้ว':'คำนี้ยังต้องกลับมาฝึก'}</h4><p lang="en">${esc(q.target)}</p><p>${esc(word.th)}</p><p>${feedback.hinted?'มีคำช่วย จึงไม่นับเป็นการนึกเอง':run.kind==='recall'&&feedback.passed?'บันทึกหลักฐานนึกคำเองและรอบทบทวนแล้ว':'บันทึกผลตามทักษะแล้ว'}</p>${button('practice-next','ฝึกคำถัดไป')}${button('practice-done','กลับแคมป์')}</div>`:choice?`<div class="ww-choice-grid">${q.choices.map(c=>`<button type="button" data-p2-answer="${c.id}">${esc(c.label)}</button>`).join('')}</div>`:`${run.kind==='sentence'?`<p>แตะคำตามลำดับ หรือพิมพ์ประโยคด้านล่าง · มีคำช่วย จึงไม่เพิ่มหลักฐานนึกคำเอง</p><div class="ww-p2-tokens">${scrambled.map(t=>`<button type="button" data-p2-token="${t.index}">${esc(t.text)}</button>`).join('')}</div>`:''}<form data-p2-form><label>คำตอบภาษาอังกฤษ<input name="answer" required autocomplete="off" aria-label="คำตอบฝึกภาษา"></label><button type="submit">ตรวจคำตอบ</button></form>${button('hint','เปิดคำช่วย')}${run.revealed?`<p class="ww-p2-notice" lang="en">${esc(q.target)}</p>`:''}`}${!feedback?button('practice-pause','พักคำถามนี้'):''}</div>`,'phase2-practice');
    const token={id:run.id,revision:run.revision};
    const answer=value=>{const result=answerPhase2Practice(state,value,token);if(result){persist(result.reward);practice();}};
    body.querySelectorAll('[data-p2-answer]').forEach(b=>b.onclick=()=>answer(b.dataset.p2Answer));
    body.querySelector('[data-p2-form]')?.addEventListener('submit',event=>{event.preventDefault();answer(new FormData(event.currentTarget).get('answer'));});
    body.querySelectorAll('[data-p2-token]').forEach(b=>b.onclick=()=>{const input=body.querySelector('input');input.value+=(input.value?' ':'')+tokens[Number(b.dataset.p2Token)];b.disabled=true;});
    bind();
  }
  function library(message='') {
    const p=phase2Progress(state),clue=ROOT_LIBRARY_CLUES[p.secretStep];
    if(!p.secretReady||state.region!=='forest'||state.run||state.rpg?.battle||p.practice){notice=p.practice?'พักคำถามที่ค้างอยู่ให้เสร็จก่อนเข้าห้องสมุด':'ต้องชนะเงาคำก่อน แล้วเดินทางเข้าป่า';open('story');return;}
    showPanel('ห้องสมุดรากไม้',`<div class="ww-phase2"><div class="ww-p2-library"><span aria-hidden="true">✦</span><h4>${clue?'ประตูความทรงจำ':'ห้องสมุดที่ตื่นขึ้น'}</h4><p>ลูมิวางปีกบนรากไม้ แสงอักษรส่องไปยังชั้นหนังสือที่รอผู้จดจำ</p></div>${message?`<p role="status" class="ww-p2-notice">${esc(message)}</p>`:''}${clue?`<p>ประตู ${p.secretStep+1}/3 · คำใบ้ศึกษาได้จากสมุดภาคสนาม</p><h4>${clue.prompt}</h4><form data-p2-library-form><label>คำภาษาอังกฤษ<input name="answer" required autocomplete="off"></label><button type="submit">เปิดประตูด้วยคำ</button></form>`:'<p>ได้เครื่องรางรากความจำแล้ว ที่นี่เก็บเรื่องเล่าว่าความทรงจำไม่ได้เกิดจากชัยชนะ แต่เกิดจากการกลับมาใช้คำที่เคยลืม</p><p>ลิน: “ถ้าเธอจำคำและฟังเสียงผู้คนได้ แสงโคมไฟก็จะกลับมา”</p>'}${button('fieldbook','อ่านสมุดภาคสนาม')}${button('story','กลับเส้นทางภารกิจ')}</div>`,'phase2-secret');
    const revision=p.secretRevision;
    body.querySelector('[data-p2-library-form]')?.addEventListener('submit',event=>{event.preventDefault();const result=answerRootLibrary(state,new FormData(event.currentTarget).get('answer'),{revision});if(!result)return;persist(result.reward);library(result.opened?'รากไม้เปิดแล้ว! ได้เครื่องรางรากความจำ':result.passed?'คำถูกต้อง ประตูชั้นถัดไปสว่างขึ้น':'ยังไม่ตรง ลองนึกคำจากสมุดภาคสนามอีกครั้ง');});
    bind();
  }
  function bind(){
    body.querySelectorAll('[data-p2-tab]').forEach(b=>b.onclick=()=>{notice='';if(b.dataset.p2Tab==='online')openOnline();else if(b.dataset.p2Tab==='expansion')openExpansion();else open(b.dataset.p2Tab);});
    body.querySelectorAll('[data-p2-node]').forEach(b=>b.onclick=()=>{if(unlockLanguageNode(state,b.dataset.p2Node)){persist();notice='เรียนรู้ทักษะแล้ว ค่าสถานะใหม่พร้อมใช้ในการต่อสู้ครั้งถัดไป';open('tree');}});
    body.querySelectorAll('[data-p2-collect]').forEach(b=>b.onclick=()=>{if(studyPhase2Word(state,b.dataset.p2Collect)){persist();const article=b.closest('article');b.disabled=true;b.textContent='เก็บแล้ว';article.classList.add('is-earned');const count=body.querySelector('[data-p2-count]');if(count)count.textContent=`เลือกฝึกจากคำภาคสนามที่เก็บแล้ว ${phase2Progress(state).found}/24 คำ · ใช้แป้นพิมพ์เล่นได้ครบโดยไม่ต้องเปิดไมค์`;body.querySelectorAll('[data-p2-action^="practice:"]').forEach(control=>control.disabled=state.mode==='quiet'&&control.dataset.p2Action==='practice:listening');}});
    body.querySelectorAll('[data-p2-listen]').forEach(b=>b.onclick=()=>listen(WINDWARD_WORD_BY_ID.get(b.dataset.p2Listen).example));
    body.querySelectorAll('[data-p2-equip]').forEach(b=>b.onclick=()=>{if(equipRpgItem(state,b.dataset.p2Equip)){persist();open('gear');}});
    body.querySelectorAll('[data-p2-upgrade]').forEach(b=>b.onclick=()=>{if(upgradeRpgItem(state,b.dataset.p2Upgrade)){persist();notice='เสริมพลังอุปกรณ์แล้ว';open('gear');}});
    body.querySelectorAll('[data-p2-action]').forEach(b=>b.onclick=()=>action(b.dataset.p2Action));
  }
  function action(id){
    notice='';
    if(id==='close'){close();return;}
    if(id==='camp'){camp();return;}
    if(id==='resume-battle'){resumeBattle();return;}
    if(id==='silent'){if(!state.run&&!state.rpg?.battle&&!getPhase2(state).practice){state.mode=state.mode==='quiet'?'story':'quiet';persist();open('practice');}return;}
    if(id==='accept'){if(acceptPhase2(state)){persist();open('story');}return;}
    if(id==='story'){open('story');return;}
    if(id==='fieldbook'){open('practice');return;}
    if(id==='market'||id==='forest'){travel(id);open('story');return;}
    if(id==='nemesis'||id==='boss'){encounter(id==='nemesis'?'rpg-nemesis':'rpg-lantern');return;}
    if(id==='library'){library();return;}
    if(id==='resume'){practice();return;}
    if(id==='practice-pause'){persist();open('practice');return;}
    if(id==='practice-listen'){listen(getPhase2(state).practice.questions[0].target);return;}
    if(id==='hint'){if(phase2PracticeHint(state)){persist();practice();}return;}
    if(id==='practice-next'||id==='practice-done'){const {kind,scope}=getPhase2(state).practice||{};if(finishPhase2Practice(state)){persist();if(id==='practice-next'){startPhase2Practice(state,kind,Date.now(),{scope});persist();practice();}else open('practice');}return;}
    if(id==='review'){if(!getPhase2(state).practice)startPhase2Practice(state,'recall',Date.now(),{scope:'all'});persist();practice();return;}
    if(id.startsWith('practice:')){if(!getPhase2(state).practice)startPhase2Practice(state,id.split(':')[1]);persist();practice();return;}
    if(id==='quest-reward'){const reward=phase2QuestReward(state);if(reward){persist(reward);notice='ได้รับรางวัลจบบทแล้ว';open('story');}}
  }
  return {open,library,practice};
}
