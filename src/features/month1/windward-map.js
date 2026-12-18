import { WINDWARD_DISCOVERIES } from './windward-exploration.js';
import { WINDWARD_TREES as trees, canWalkWindward } from './windward-world.js';
import { paintWindwardTerrain } from './windward-terrain.js';
import { paintWindwardTraveller } from './windward-traveller.js';
import { windwardScreenPoint } from './windward-navigation.js';
export { canWalkWindward } from './windward-world.js';

// Draw vectors at CSS resolution with a Retina backing store.
const TILE = 64;
export function getWindwardCamera(mode, width, height) {
  if (mode === 'overview') return { zoom: Math.min((width - 32) / (20 * TILE), (height - 32) / (19 * TILE)), x: .5, z: 4.5 };
  return { zoom: mode === 'near' ? (width < 600 ? .85 : 1.1) : (width < 600 ? .54 : .68) };
}

export function paintWindwardMap(canvas, state, places, facing, frame, nearby, view = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = view.width || 960, height = view.height || 560, ratio = view.ratio || 1;
  const time = view.reduced ? 0 : (view.time || 0) / 1000;
  const playerX = view.x ?? state.x, playerZ = view.z ?? state.z;
  const cameraX = view.cameraX ?? playerX, cameraZ = view.cameraZ ?? playerZ;
  const zoom = view.zoom ?? getWindwardCamera('high', width, height).zoom;
  const discoveries = view.spots || WINDWARD_DISCOVERIES;
  const discovered = view.discovered || state.discoveries || [];
  const projection = { width, height, cameraX, cameraZ, zoom, mode: view.mode };
  const project = (x, z) => windwardScreenPoint({ x, z }, projection);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const round = (x, y, w, h, radius, color) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
  };
  const oval = (x, y, rx, ry, color) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  };
  const line = (points, color, size = 2) => {
    ctx.strokeStyle = color; ctx.lineWidth = size; ctx.lineCap = 'round'; ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  };
  const polygon = (points, color) => {
    ctx.fillStyle = color; ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
  };
  const star = (x, y, radius, color) => polygon(Array.from({ length: 8 }, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? radius * .35 : radius;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  }), color);
  const meadow = ctx.createLinearGradient(0, 0, 0, height);
  meadow.addColorStop(0, view.colors?.[0] || '#96b58b'); meadow.addColorStop(1, view.colors?.[1] || '#b6ca91');
  ctx.fillStyle = meadow; ctx.fillRect(0, 0, width, height);
  paintWindwardTerrain(canvas, ctx, state, view, project, zoom);
  if (view.destination) {
    const [tx, ty] = project(view.destination.x, view.destination.z);
    ctx.save();ctx.strokeStyle='#fff8dd';ctx.fillStyle='#42694c55';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(tx,ty,12,7,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(tx,ty-11);ctx.lineTo(tx,ty-27);ctx.lineTo(tx+12,ty-23);ctx.lineTo(tx,ty-19);ctx.stroke();ctx.restore();
  }
  const actors = [...trees.map(([x, z]) => ({ id: 'tree', x, z })), ...places,
    ...discoveries.map(spot => ({ ...spot, kind: 'discovery' })),
    { id: 'player', x: playerX, z: playerZ }].sort((a, b) => b.z - a.z);
  const labels = [];
  view.hitTargets = [];
  for (const actor of actors) {
    const [x, y] = project(actor.x, actor.z);
    if (x < -140 || x > width + 140 || y < -100 || y > height + 180) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(zoom, zoom);
    // Fade foreground scenery when it would hide the traveller.
    const behind = playerZ > actor.z && playerZ - actor.z < (actor.id === 'inn' ? 2.1 : 1.5);
    if ((actor.id === 'inn' || actor.id === 'tree') && behind && Math.abs(playerX - actor.x) < (actor.id === 'inn' ? 1 : .55)) ctx.globalAlpha = .48;
    if(actor.id !== 'player') oval(5, 9, actor.id === 'inn' ? 64 : 24, actor.id === 'inn' ? 16 : 9, '#385c462b');
    if (actor.id === 'tree') {
      round(-7, -37, 14, 46, 5, '#8e7253'); line([[0, -7], [1, -33], [-10, -43]], '#b09870', 3);
      const sway = Math.sin(time * .9 + actor.x) * 1.8;
      oval(sway, -49, 37, 32, '#5b8563'); oval(-15 + sway, -57, 27, 28, '#709977');
      oval(10 + sway, -71, 29, 28, '#87aa80'); oval(-4 + sway, -80, 19, 15, '#9ebd8c');
      oval(24 + sway, -52, 16, 19, '#648f6d'); line([[-21 + sway, -65], [-13 + sway, -70]], '#b1c99a', 3);
    } else if (actor.id === 'inn') {
      round(-58, -67, 116, 73, 5, '#b78c68'); round(-53, -66, 106, 65, 4, '#f4dfb5');
      round(-57, -10, 114, 13, 2, '#d9bc8e');
      polygon([[-70, -66], [0, -117], [70, -66]], '#77585a');
      polygon([[-66, -73], [0, -123], [66, -73]], state.region === 'tower' ? '#8d809f' : state.region === 'lake' ? '#6f9fa0' : '#ac7270');
      for (let i = 0; i < 4; i++) line([[-47 + i * 11, -87 - i * 8], [47 - i * 11, -87 - i * 8]], '#c88c80', 3);
      round(31, -119, 13, 32, 2, '#e2c29c'); round(-13, -39, 26, 42, [13, 13, 0, 0], '#806954');
      oval(6, -15, 2, 2, '#f5d59b');
      for (const wx of [-36, 36]) {
        round(wx - 11, -48, 22, 25, 5, '#ac8663'); round(wx - 8, -45, 16, 19, 3, '#f8d996');
        line([[wx, -44], [wx, -26]], '#be9a70', 2); line([[wx - 8, -35], [wx + 8, -35]], '#be9a70', 2);
        round(wx - 14, -23, 28, 5, 2, '#8c7657');
        oval(wx - 6, -25, 6, 5, '#7c9d70'); oval(wx + 5, -26, 7, 5, '#91aa75');
      }
      round(-67, -4, 14, 12, 3, '#b38a67'); oval(-60, -10, 12, 11, '#84a577');
      round(55, -1, 16, 10, 3, '#b38a67'); oval(63, -8, 12, 12, '#90ac79');
    } else if (actor.id === 'farm') {
      for (const cx of [-17, 8]) for (const cy of [-13, 9]) {
        if (state.plantedAt) {
          polygon([[cx - 5, cy], [cx + 5, cy], [cx, cy + 13]], '#edac6b');
          line([[cx, cy], [cx - 6, cy - 9]], '#b6ce83', 4); line([[cx, cy], [cx + 5, cy - 11]], '#83b477', 4);
        } else oval(cx, cy + 2, 5, 3, '#684f41');
      }
    } else if (actor.id === 'woods' || actor.kind === 'monster') {
      const bounce = 0;
      const breath = Math.sin(time * 2.7);
      ctx.translate(0,-Math.abs(Math.sin(time*1.35))*2);
      ctx.scale(1+breath*.025,1-breath*.035);
      const guardian=actor.monster==='boss';
      if(guardian)ctx.scale(1.4,1.4);
      const body = ctx.createLinearGradient(0, -34, 0, 7);
      const monsterColors={memory:['#e3bfaa','#b88d8d'],fox:['#f0ce9d','#cf9e77'],bat:['#c5b8dc','#928aa7'],golem:['#d6d0c9','#a39c9a'],shadow:['#c6cee3','#9aa8bc'],boss:['#dcc9a3','#aa9b86']};
      const palette=monsterColors[actor.monster]||['#c0e8ae','#76b391'];
      body.addColorStop(0,palette[0]);body.addColorStop(1,palette[1]);
      oval(0, -10 + bounce, 24, 21, body); oval(-9, -21 + bounce, 7, 4, '#e2f5c9');
      if(actor.monster==='bat'){const flap=Math.sin(time*5)*8;polygon([[-16,-15],[-45,-32+flap],[-33,-1+flap*.3],[-20,0]],'#9d91b7');polygon([[16,-15],[45,-32+flap],[33,-1+flap*.3],[20,0]],'#9d91b7');}
      if(actor.monster==='fox'){polygon([[-18,-22],[-16,-43],[-3,-27]],'#d3a179');polygon([[18,-22],[16,-43],[3,-27]],'#d3a179');}
      if(actor.monster==='memory')oval(0,-30,29,12,'#d6a8a4');
      if(guardian){polygon([[-18,-24],[-14,-41],[-5,-26]],'#e7d6aa');polygon([[18,-24],[14,-41],[5,-26]],'#e7d6aa');}
      oval(-8, -9 + bounce, 2, 3, '#3d6554'); oval(8, -9 + bounce, 2, 3, '#3d6554');
      line([[-3, -3 + bounce], [0, -1 + bounce], [3, -3 + bounce]], '#59876d', 1.5);
    } else if (actor.kind === 'npc') {
      round(-10,-25,20,28,6,'#96a9a2');oval(0,-38,12,13,'#edd2af');oval(0,-46,13,8,'#897768');
      round(-15,-49,30,5,2,'#dfc39d');round(-9,-61,18,13,5,'#ead3ad');
      if(actor.id===nearby?.id){oval(0,-77,12,12,'#fff3ce');ctx.fillStyle='#8c825b';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText('!',0,-72);}
    } else if (actor.kind === 'chest') {
      round(-19,-18,38,24,5,'#a98255');round(-20,-23,40,11,5,'#d1b079');round(-3,-18,6,14,2,'#f5d68e');
    } else if (actor.kind === 'portal' || actor.kind === 'event' || actor.kind === 'secret') {
      round(-3,-37,6,44,2,'#aa8d67');round(-25,-42,50,21,5,actor.kind==='event'?'#e1bd98':'#d4c79e');
      ctx.fillStyle='#6d755b';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText(actor.kind==='event'?'?':'↗',0,-27);
    } else if (actor.kind === 'discovery') {
      const visual = actor.visual || actor.id;
      if (visual === 'bloom') {
        oval(0, 1, 26, 13, '#8aaa79');
        for (let i = 0; i < 5; i++) {
          const fx = -20 + i * 10, fy = -8 - (i % 2) * 10;
          line([[fx, 2], [fx, fy]], '#618967', 2);
          for (let p = 0; p < 5; p++) oval(fx + Math.cos(p * 1.26) * 4, fy + Math.sin(p * 1.26) * 4, 4, 4, i % 2 ? '#f2c3d1' : '#fff1c4');
          oval(fx, fy, 2, 2, '#d6a459');
        }
      } else if (visual === 'breeze') {
        round(-4, -45, 8, 52, 3, '#b3916c');
        ctx.save(); ctx.translate(0, -43); ctx.rotate(time * .7);
        for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); polygon([[0, 0], [4, -25], [17, -14]], i % 2 ? '#fff4d5' : '#d6c7a1'); }
        oval(0, 0, 4, 4, '#967656'); ctx.restore();
      } else if (visual === 'bridge') {
        round(-25, -5, 50, 5, 2, '#bba37a');
        round(-24, -20, 5, 28, 2, '#947d61'); round(19, -20, 5, 28, 2, '#947d61');
        line([[-22, -16], [21, -16]], '#dfcd9f', 4);
        oval(0, -3, 12, 4, '#b3c9b1');
      } else if (visual === 'wander') {
        round(-25, -17, 50, 15, 4, '#a98a64'); round(-27, -5, 54, 8, 3, '#d7b687');
        round(-20, 3, 5, 9, 1, '#8a775e'); round(15, 3, 5, 9, 1, '#8a775e');
        round(3, -10, 13, 6, 1, '#829e9e');
      } else {
        polygon([[-28, 7], [0, -37], [28, 7]], '#b8a1b6');
        polygon([[0, -37], [38, -15], [44, 7], [28, 7]], '#95879d');
        polygon([[-13, 7], [0, -17], [13, 7]], '#716477');
        line([[-29, 8], [0, -39], [29, 8]], '#edddc3', 2);
      }
      if (!discovered.includes(actor.id)) {
        const lift = Math.sin(time * 2 + actor.x) * 3;
        oval(0, -65 + lift, 19 + Math.sin(time * 2) * 2, 19, '#fff4c73a');
        star(0, -65 + lift, 13, '#fff8d9'); star(0, -65 + lift, 9, '#eac479');
      }
    } else if (actor.kind === 'fishing') {
      round(-23,-5,46,25,5,'#ab8259');
      for(let i=0;i<4;i++)line([[-22,-2+i*6],[22,-2+i*6]],'#d8b780',2);
      line([[-12,-4],[11,-53],[35,-36]],'#775e49',4);
      line([[35,-36],[48,6]],'#f6efd4',1.5);
      oval(48,7,5,4,actor.golden?'#f5cb63':'#e99a83');
      oval(48,9,12+Math.sin(time*2)*2,4,'#fcf8dd33');
    } else if (actor.kind === 'mail') {
      const glow = view.reduced ? 0 : Math.sin(time * 2) * 3;
      oval(0,-25,31,25,'#fff3c33b');
      round(-21,-43+glow,42,30,5,'#fff7db');
      line([[-20,-41+glow],[0,-26+glow],[20,-41+glow]],'#c69561',2);
      oval(0,-25+glow,4,4,'#b77c65');
      if(actor.icon==='trail')for(let i=0;i<3;i++)oval(-22+i*17,9-i%2*5,4,2,'#b48f6499');
      if(actor.icon==='bridge')line([[-24,-49+glow],[25,-49+glow],[18,-41+glow]],'#79aebf',5);
      if(actor.icon==='bag')round(-26,-11,52,18,6,'#997756');
    } else {
      paintWindwardTraveller(ctx, view.rig || {}, view.reduced);
      if(view.activeCreature){
        const c=view.activeCreature,bob=view.reduced?0:Math.sin(time*3.1)*3;
        const color=c.id==='sprig'?'#b8cf91':c.id==='glimmer'?'#dfcf89':'#9acfc9',r=view.creatureEvolved?13:9;
        if(view.creatureEvolved)oval(-29,-10+bob,22,22,'#f5dd8b40');
        oval(-29,-9+bob,r,r+2,color);
        if(c.id==='sprig'){oval(-36,-23+bob,7,4,'#91b783');oval(-24,-24+bob,7,4,'#a6c08b');}
        if(c.id==='glimmer'){oval(-42,-12+bob,8,5,'#e9dfb0');oval(-17,-12+bob,8,5,'#e9dfb0');}
        oval(-33,-11+bob,1.5,2,'#426955');oval(-25,-11+bob,1.5,2,'#426955');
      }
      if(view.companion){
        const bob=Math.sin(time*3)*3;
        oval(27,-12+bob,view.companionEvolved?10:7,view.companionEvolved?12:8,view.lumi?'#f1cf83':view.companionEvolved?'#c3bfa2':'#e9d59c');
        if(view.lumi){oval(27,-12+bob,16,17,'#ffe2a330');round(21,-7+bob,12,8,2,'#fff9dd');line([[21,-7+bob],[27,-3+bob],[33,-7+bob]],'#c18e66',1);}
        oval(24,-15+bob,1.5,2,'#69745d');oval(30,-15+bob,1.5,2,'#69745d');polygon([[25,-10+bob],[29,-10+bob],[27,-7+bob]],'#c7a16a');
        if(view.lumi){ctx.fillStyle='#63724d';ctx.font='500 12px "Windward Anuphan", sans-serif';ctx.textAlign='center';ctx.fillText('ลูมิ',27,13+bob);}
      }
    }
    ctx.restore();
    if (actor.label) {
      const halfWidth = Math.max(18, (actor.id === 'inn' ? 72 : 30) * zoom);
      view.hitTargets.push({id:actor.id,left:x-halfWidth,right:x+halfWidth,top:y-(actor.kind==='discovery'?88:70)*zoom,bottom:y+18*zoom});
      if (actor.kind !== 'discovery' || actor.id === nearby?.id) labels.push({ id:actor.id, x, y: y + 30 * zoom, label: actor.label, active: actor.id === nearby?.id });
    }
  }
  if (view.moving && !view.reduced) {
    const [px, py] = project(playerX - facing[0] * .25, playerZ - facing[1] * .25);
    for (let i = 0; i < 3; i++) oval(px + Math.sin(time * 8 + i) * 7, py + i * 3, (3 - i * .6) * zoom, 2 * zoom, '#f1e1bc80');
  }
  // Butterflies and drifting leaves stay in world space as the camera moves.
  for (let i = 0; i < 7; i++) {
    const [bx, by] = project(-4 + (i * 3) % 10 + Math.sin(time * .45 + i) * .3, i * 1.4 + Math.cos(time * .6 + i) * .25);
    const wing = 2 + Math.abs(Math.sin(time * 6 + i)) * 3;
    oval(bx - 3, by - 30, wing, 3, i % 2 ? '#fff2c4' : '#e6bbcd');
    oval(bx + 3, by - 30, wing, 3, i % 2 ? '#fff2c4' : '#e6bbcd');
  }
  if (view.evening) {
    ctx.fillStyle = '#313e604d'; ctx.fillRect(0, 0, width, height);
    const [ix, iy] = project(0, 0);
    const lantern = ctx.createRadialGradient(ix, iy - 25 * zoom, 0, ix, iy - 25 * zoom, 145 * zoom);
    lantern.addColorStop(0, '#ffe1a051'); lantern.addColorStop(1, '#ffe1a000');
    ctx.fillStyle = lantern; ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 15; i++) {
      const [fx, fy] = project(-5 + (i * 7) % 13 + Math.sin(time * .5 + i) * .2, -1 + (i * 3) % 12 + Math.cos(time * .6 + i) * .2);
      oval(fx, fy - 20, 5, 5, '#fff2a223'); oval(fx, fy - 20, 1.8, 1.8, '#fff1ac');
    }
  }
  if (!view.reduced) for (const effect of view.effects || []) {
    const age = Math.max(0, ((view.time || 0) - effect.at) / 1400);
    const [ex, ey] = project(effect.x, effect.z);
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age);
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5;
      star(ex + Math.cos(angle) * age * 75, ey - 30 + Math.sin(angle) * age * 50 - age * 30, 4 * (1 - age), effect.color);
    }
    ctx.font = '600 16px "Windward Anuphan", sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = '#fff9eb'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.strokeText(effect.text, ex, ey - 75 - age * 35);
    ctx.fillStyle = '#57654a'; ctx.fillText(effect.text, ex, ey - 75 - age * 35); ctx.restore();
  }
  const [travellerX, travellerY] = project(playerX, playerZ);
  ctx.strokeStyle = '#fff4d8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(travellerX, travellerY + 8 * zoom, 19 * zoom, 8 * zoom, 0, 0, Math.PI * 2); ctx.stroke();
  // Labels remain legible screen-space text at every viewport size.
  ctx.font = '500 13px "Windward Anuphan", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const { id, x, y, label, active } of labels) {
    if (x < 12 || x > width - 12 || y < 14 || y > height - 14) continue;
    const w = ctx.measureText(label).width + 26;
    const labelX = Math.max(w / 2 + 6, Math.min(width - w / 2 - 6, x));
    round(labelX - w / 2, y - 13, w, 26, 13, active ? '#fff1cc' : '#fcf8edeb');
    ctx.fillStyle = active ? '#755b36' : '#496153'; ctx.fillText(label, labelX, y + 1);
    view.hitTargets.push({id,left:labelX-w/2,right:labelX+w/2,top:y-13,bottom:y+13});
  }
  const light = ctx.createRadialGradient(width * .22, 0, 10, width * .22, 0, width * .8);
  light.addColorStop(0, '#fff3c323'); light.addColorStop(1, '#fff3c300');
  ctx.fillStyle = light; ctx.fillRect(0, 0, width, height);
  // Compact minimap keeps the whole route visible while following the player.
  if (view.mode !== 'overview') {
    const size = width < 600 ? 82 : 110, mx = width - size - 14, my = 14;
    view.hitTargets.push({id:'word-atlas',left:mx,right:mx+size,top:my,bottom:my+size+20});
    round(mx, my, size, size + 20, 12, '#fcf8ebed');
    const mini = (x, z) => [mx + 8 + (x + 9) / 19 * (size - 16), my + 8 + (13 - z) / 17 * (size - 16)];
    const [riverX] = mini(4, 0);
    line([[riverX, my + 8], [riverX, my + size - 8]], '#a1ceca', 4);
    for (const spot of discoveries) {
      const [dx, dy] = mini(spot.x, spot.z); oval(dx, dy, 2, 2, discovered.includes(spot.id) ? '#93ae87' : '#dbb870');
    }
    for (const place of places) { const [dx, dy] = mini(place.x, place.z); round(dx - 2, dy - 2, 4, 4, 1, '#8b9f83'); }
    const [dx, dy] = mini(playerX, playerZ); oval(dx, dy, 4, 4, '#fff8ec'); oval(dx, dy, 2.5, 2.5, '#c48b73');
    ctx.font = '500 10px "Windward Anuphan", sans-serif'; ctx.fillStyle = '#6d8063'; ctx.fillText('แผนที่ล่าคำ ↗', mx + size / 2, my + size + 5);
  }
}

