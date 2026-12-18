import {MAIL_CHAPTER,getMailQuest,acceptMailQuest,rehearseMailQuest,answerMailQuest,mailQuestionWord} from './windward-mail.js';
import {wwEscape as esc} from './windward-panels.js';
import {startWindwardVoice,windwardVoiceSupported} from './windward-voice.js';

export function createMailStory({state,showPanel,body,listen,stopSpeech,save,close,refresh,celebrate}){
  let voice=null,epoch=0;
  const cancelVoice=()=>{epoch++;voice?.cancel();voice=null;};
  function open(){
    const quest=getMailQuest(state),stage=quest.stage,turn=quest.turn;
    if(stage===0){
      showPanel(MAIL_CHAPTER.title,`<div class="ww-mail-story"><small>บทผจญภัย · ประมาณ 10–15 นาที</small><h4>ลมวันนี้พัดบางอย่างหายไป…</h4><p>มีรา: “จดหมายจากเพื่อนของฉันหายระหว่างทางกลับหมู่บ้าน บนซองผูกริบบิ้นสีฟ้าไว้ ช่วยตามหามันก่อนพระอาทิตย์ตกได้ไหม?”</p><p>สำรวจ 3 จุด · เรียนและทวน 6 คำ · ฝึกพูด 3 ประโยค · พบคู่หูใหม่</p><p>คลิกเบาะแสบนแผนที่เพื่อเดินไปสำรวจ กลับมาเล่นต่อได้ทุกช่วง</p><button type="button" data-mail-accept>รับภารกิจตามหาจดหมาย</button></div>`,'mail');
      body.querySelector('[data-mail-accept]').onclick=()=>{acceptMailQuest(state);save({xp:0,coins:0});close();refresh();};return;
    }
    if(stage===5){
      showPanel('จดหมายถึงบ้านแล้ว',`<div class="ww-mail-story ww-victory"><span>✉</span><h4>มีราจำสิ่งที่คุณทำได้</h4><p>“ขอบคุณที่พาเพื่อนเก่าของฉันกลับมานะ คืนงานโคมไฟเราไปด้วยกัน!”</p><p>ลูมิ · ผู้เฝ้าจดหมาย จะเดินทางไปกับคุณตั้งแต่นี้</p><p>รับรางวัลจบบท 50 XP และ 25 เหรียญแล้ว · ผ่านการพูดจากเสียงจริง ${quest.spokenTurns.length}/3 ประโยค</p><button type="button" data-mail-close>ออกผจญภัยกับลูมิ</button><button type="button" data-mail-rehearse>ซ้อมบทส่งจดหมายอีกครั้ง</button></div>`,'mail');body.querySelector('[data-mail-close]').onclick=close;body.querySelector('[data-mail-rehearse]').onclick=()=>{rehearseMailQuest(state);save({xp:0,coins:0});open();};return;
    }
    const scene=MAIL_CHAPTER.scenes[stage],question=scene.questions[turn],word=mailQuestionWord(question);
    const options=question.options||[],offset=(stage+turn)%Math.max(1,options.length),choices=[...options.slice(offset),...options.slice(0,offset)];
    showPanel(scene.title,`<div class="ww-mail-story"><small>จดหมายหาย · ช่วง ${stage}/4 · ข้อ ${turn+1}/3</small><p>${esc(scene.text)}</p><div class="ww-mail-word"><strong>${esc(word.script)}</strong><span>${esc(word.th)}</span><button type="button" data-mail-listen-word>ฟังคำศัพท์</button></div><h4>${esc(question.prompt)}</h4>${question.voice?`<p class="ww-mail-example">${esc(question.answer)}</p><button type="button" data-mail-listen>ฟังตัวอย่าง</button><button type="button" data-mail-mic ${windwardVoiceSupported()?'':'disabled'}>🎙 เริ่มพูด</button><p>ตรวจจากข้อความที่ได้ยิน · พิมพ์ฝึกแทนได้ แต่จะไม่นับว่าผ่านการพูด</p><form data-mail-form><label>คำตอบภาษาอังกฤษ<input name="answer" autocomplete="off" required aria-label="คำตอบจดหมายหาย"></label><button type="submit">ส่งคำตอบแบบพิมพ์</button></form>`:`<div class="ww-mail-choices">${choices.map(option=>`<button type="button" data-mail-answer="${esc(option)}">${esc(option)}</button>`).join('')}</div>`}<div data-mail-feedback role="status" aria-live="polite"></div><button type="button" data-mail-close>พักไว้แล้วกลับไปสำรวจ</button></div>`,'mail');
    const feedback=body.querySelector('[data-mail-feedback]');
    const submit=(answer,source)=>{
      cancelVoice();
      const result=answerMailQuest(state,answer,source,{stage,turn});if(!result)return;
      save(result.reward);refresh();
      if(!result.passed){feedback.textContent=`ยังไม่ตรง ลองใหม่ได้ · ${question.hint}`;return;}
      body.querySelectorAll('[data-mail-answer], [data-mail-mic], [data-mail-form] button').forEach(button=>button.disabled=true);
      feedback.innerHTML=`<strong>${question.voice?(source==='voice'?'ได้ยินข้อความตรงกับบทสนทนา ✓':'ผ่านการฝึกพิมพ์ ✓ · ผลพูดยังรอทดสอบ'):'ถูกต้อง ✓ เก็บคำนี้ลงสมุดแล้ว'}</strong><p>${esc(word.script)} · ${esc(word.th)}</p><button type="button" data-mail-next>${result.completed?'รับลูมิเป็นคู่หู':result.advanced?'ไปตามเบาะแสต่อ':'อ่านเรื่องต่อ'}</button>`;
      feedback.querySelector('[data-mail-next]').onclick=()=>{
        if(result.completed){celebrate('✉ ส่งจดหมายแล้ว · ลูมิร่วมเดินทาง');open();}
        else if(result.advanced){close();refresh();}
        else open();
      };
    };
    body.querySelector('[data-mail-close]').onclick=close;
    body.querySelector('[data-mail-listen-word]').onclick=()=>{cancelVoice();listen(word.script);};
    body.querySelector('[data-mail-listen]')?.addEventListener('click',()=>{cancelVoice();listen(question.answer,.85);});
    body.querySelectorAll('[data-mail-answer]').forEach(button=>button.onclick=()=>submit(button.dataset.mailAnswer,'choice'));
    body.querySelector('[data-mail-form]')?.addEventListener('submit',event=>{event.preventDefault();submit(new FormData(event.currentTarget).get('answer'),'typed');});
    body.querySelector('[data-mail-mic]')?.addEventListener('click',()=>{
      if(voice){voice.stop();return;}cancelVoice();stopSpeech?.();const token=epoch;
      voice=startWindwardVoice({onStatus(text){if(token===epoch)feedback.textContent=text;},onError(text){if(token!==epoch)return;voice=null;feedback.textContent=text;},onResult({transcript}){if(token!==epoch||!feedback.isConnected)return;voice=null;submit(transcript,'voice');}});
    });
  }
  function openNpc(){
    const quest=getMailQuest(state);
    if(quest.stage<1||quest.stage>3){open();return;}
    showPanel('มีรารอข่าวจดหมาย',`<div class="ww-mail-story"><p>“ฉันจะรออยู่หน้าโรงแรมนะ ถ้าเจอริบบิ้นสีฟ้า นั่นน่าจะเป็นรอยทางของจดหมายฉัน”</p><h4>${esc(MAIL_CHAPTER.objectives[quest.stage])}</h4><p>คลิกเบาะแสรูปซองจดหมายบนแผนที่ แล้วเดินไปสำรวจต่อได้เลย</p><button type="button" data-mail-close>ออกตามหาเบาะแสต่อ</button></div>`,'mail');
    body.querySelector('[data-mail-close]').onclick=close;
  }
  return {open,openNpc,cancelVoice};
}
