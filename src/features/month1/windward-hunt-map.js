import {expansionPlaces} from './windward-expansion.js';
import {PHASE2_PLACES} from './windward-phase2.js';
import {RPG_PLACES} from './windward-rpg.js';
import {WINDWARD_REGIONS,getWindwardNodes} from './windward-content.js';
import {isWindwardRegionOpen} from './windward-engine.js';
import {WORD_FISHING_SPOTS,wordHuntProgress} from './windward-fishing.js';
import {wwEscape as esc} from './windward-panels.js';

export function createWordHuntMap({state,body,showPanel,close,walk,travel}){
 function open(){
  const region=WINDWARD_REGIONS.find(r=>r.id===state.region),progress=wordHuntProgress(state,state.region),nodes=getWindwardNodes(state.region);
  const encounters=(state.region==='forest'&&state.rpg?.chapter?.accepted?[...RPG_PLACES,{id:'guardian',x:0,z:10,label:'ผู้พิทักษ์เสียงหลงทาง',kind:'monster',monster:'boss'}]:state.region==='market'&&state.phase2?.accepted?PHASE2_PLACES:[]).concat(expansionPlaces(state));
  const point=(entity,label,icon,small)=>`<button type="button" class="ww-hunt-point ${entity.kind==='fishing'?'is-fishing':''}" data-hunt-target="${entity.id}" style="left:${(entity.x+8.5)/18*100}%;top:${(12.5-entity.z)/16*100}%" aria-label="${esc(label)}" title="${esc(label)}"><b>${icon}</b><small>${small}</small></button>`;
  showPanel('แผนที่ล่าคำศัพท์',`<div class="ww-hunt-map"><p><strong>${esc(region.name)}</strong> · พบ ${progress.found}/${progress.total} คำและประโยค · ตกได้ ${progress.caught} ชนิด</p><p>คลิกดาวเพื่อเดินไปเก็บคำ หรือคลิกเบ็ดเพื่อลองตกคำศัพท์ · ดาว 35 คำ + บ่อสีทอง 10 ประโยค</p><div class="ww-hunt-board" role="group" aria-label="จุดล่าคำศัพท์ใน${esc(region.name)}"><div class="ww-hunt-river" aria-hidden="true"></div>${[2,5,9].map(z=>`<i class="ww-hunt-bridge" aria-hidden="true" style="top:${(12.5-z)/16*100}%"></i>`).join('')}${nodes.map(node=>{const found=node.wordIds.filter(id=>state.collection[id]).length;return point(node,`${node.label} · พบ ${found}/${node.wordIds.length} คำ`,found===node.wordIds.length?'✓':'✦',`${found}/${node.wordIds.length}`);}).join('')}${WORD_FISHING_SPOTS.map(spot=>point(spot,spot.label,'⚓',spot.golden?'ประโยค':'ตกคำ')).join('')}${encounters.map(item=>point(item,item.label,item.resource?'✦':item.kind==='farm'?'♧':item.kind==='event'?'?':'⚔',item.resource?'เก็บของ':item.id.startsWith('p3-creature:')?'ผูกมิตร':item.kind==='farm'?'เพาะปลูก':item.id==='guardian'?'บอส':'สำรวจ')).join('')}<span class="ww-hunt-you" style="left:${(state.x+8.5)/18*100}%;top:${(12.5-state.z)/16*100}%" aria-label="ตำแหน่งของคุณ">●</span></div><p class="ww-hunt-legend">✦ ยังมีคำให้เก็บ · ✓ เก็บครบแล้ว · ⚓ บ่อตกคำ · ● คุณอยู่ที่นี่</p><div class="ww-hunt-regions">${WINDWARD_REGIONS.map(item=>{const p=wordHuntProgress(state,item.id),unlocked=isWindwardRegionOpen(state,item.id);return `<button type="button" data-hunt-region="${item.id}" ${!unlocked||state.run||state.rpg?.battle?'disabled':''} aria-pressed="${state.region===item.id}"><strong>${unlocked?'':'🔒 '}${esc(item.name)}</strong><span>${p.found}/${p.total} · ${state.region===item.id?'พื้นที่ปัจจุบัน':unlocked?'คลิกเพื่อเดินทาง':'ผ่านผู้พิทักษ์พื้นที่ก่อนหน้า'}</span></button>`;}).join('')}</div><button type="button" data-hunt-close>กลับไปสำรวจ</button></div>`,'hunt-map');
  body.querySelectorAll('[data-hunt-target]').forEach(button=>button.onclick=()=>{
   const entity=[...nodes,...WORD_FISHING_SPOTS,...encounters].find(item=>item.id===button.dataset.huntTarget);
   if(!entity)return;close();walk(entity);
  });
  body.querySelectorAll('[data-hunt-region]').forEach(button=>button.onclick=()=>{if(button.dataset.huntRegion===state.region)return;travel(button.dataset.huntRegion);open();});
  body.querySelector('[data-hunt-close]').onclick=close;
 }
 return {open};
}
