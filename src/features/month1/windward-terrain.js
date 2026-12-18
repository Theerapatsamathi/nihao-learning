import { WINDWARD_BRIDGES as bridges, WINDWARD_TILE as TILE } from './windward-world.js';

const terrainCache = new WeakMap();
function buildTerrain(canvas, state, palette, scale, builds) {
  const surface = canvas.ownerDocument.createElement('canvas');
  const width = 20 * TILE, height = 18 * TILE, zoom = 1;
  surface.width = width * scale; surface.height = height * scale;
  const ctx = surface.getContext('2d');
  ctx.setTransform(scale,0,0,scale,0,0);
  const project = (x,z) => [(x+9.5)*TILE,(13.5-z)*TILE];
  const round=(x,y,w,h,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();};
  const oval=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
  const line=(points,color,size=2)=>{ctx.strokeStyle=color;ctx.lineWidth=size;ctx.lineCap='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();};
  const meadow=ctx.createLinearGradient(0,0,0,height);meadow.addColorStop(0,palette[0]);meadow.addColorStop(1,palette[1]);ctx.fillStyle=meadow;ctx.fillRect(0,0,width,height);
  // Deterministic decoration avoids flicker while moving.
  for (let z = -4; z <= 13; z++) for (let x = -9; x <= 10; x++) {
    const [cx, cy] = project(x, z), size = TILE * zoom;
    if (cx < -size || cx > width + size || cy < -size || cy > height + size) continue;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom);
    const seed = Math.abs(x * 37 + z * 71);
    const path = (x === 0 && z <= 9) || bridges.has(z);
    const soil = x >= -3 && x <= -2 && z >= 2 && z <= 3;
    if (x === 4) {
      round(-32, -33, 64, 66, 0, '#72b9b7'); round(-28, -33, 56, 66, 0, '#86c9c5');
      if (bridges.has(z)) {
        round(-39, -26, 78, 56, 6, '#715943');
        for (let i = 0; i < 7; i++) round(-37 + i * 11, -25, 9, 51, 2, i % 2 ? '#d7b37a' : '#e4c28c');
        line([[-38, -24], [38, -24]], '#f4dbab', 4); line([[-38, 25], [38, 25]], '#9b7851', 4);
      }
    } else if (soil) {
      round(-31, -31, 62, 62, 7, '#947156');
      for (let i = -20; i <= 20; i += 13) line([[-25, i], [25, i]], '#b18b66', 4);
    } else if (path) {
      // Narrow lanes leave a soft grassy verge rather than a grid of full tiles.
      if (x === 0 && z <= 9) round(-23, -33, 46, 66, 0, '#ddcea6');
      if (bridges.has(z)) round(-33, -23, 66, 46, 0, '#ddcea6');
      oval(-14, 13, 8, 3, '#cdbd93'); oval(17, -18, 5, 2, '#f3e5bf');
    } else {
      for (let i = 0; i < 4; i++) {
        const gx = ((seed + i * 29) % 58) - 29, gy = ((seed * 7 + i * 17) % 58) - 29;
        line([[gx - 3, gy], [gx, gy - 4], [gx + 3, gy]], '#7fa477', 1.4);
        if ((seed + i) % 13 === 0) {
          oval(gx, gy - 5, 3, 3, '#fff2d3'); oval(gx, gy - 5, 1.2, 1.2, '#dda95b');
        }
      }
    }
    if (x === 3 || x === 5) {
      const bank = x === 3 ? 25 : -25;
      if (!bridges.has(z)) {
        oval(bank, 14, 9, 5, '#8cac80');
        oval(bank + 2, 10, 8, 5, '#c2d09c');
        if (seed % 3 === 0) { oval(bank, -13, 6, 4, '#bcc2a8'); oval(bank - 1, -15, 4, 2, '#d7d9bc'); }
      }
    }
    if (state.region === 'market' && x === -1 && z % 3 === 0) {
      round(-23,-15,46,26,3,'#b28a68');
      for(let i=0;i<5;i++)round(-25+i*10,-22,10,14,2,i%2?'#f2dcab':'#b97e7e');
      oval(-10,-5,5,5,'#d79b73');oval(5,-5,6,5,'#b5c68a');
    }
    if (state.region === 'tower' && (x === -3 || x === 3) && z % 4 === 0) {
      round(-9,-23,18,30,3,'#a09aa9');round(-12,-27,24,7,2,'#d6ced1');round(-13,6,26,5,2,'#b5adbb');
    }
    if (state.region === 'city' && x === -5 && z % 3 === 0) {
      round(-23,-49,46,56,3,'#cec3aa');round(-25,-54,50,8,2,'#9b9f9b');
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)round(-16+i*12,-43+j*18,7,11,1,'#ebdfb5');
    }
    if(state.region==='sanctuary'&&x!==4&&!path&&!soil){
      if(seed%5===0){oval(-8,5,22,11,'#76a9a3');oval(-11,2,10,5,'#b2cfa5');oval(4,0,8,4,'#c0d4a0');}
      if(x===-4&&z%3===0){round(-16,-31,32,40,6,'#d1d5ba');round(-20,-34,40,7,3,'#e1e1c8');line([[-7,-29],[-7,4]],'#a4bba5',3);}
      if(seed%7===0){oval(10,-10,6,6,'#efdf9e88');oval(10,-10,2,2,'#fff4c3');}
    }
    ctx.restore();
  }
  return { surface, builds, bytes: surface.width*surface.height*4 };
}

export function paintWindwardTerrain(canvas, ctx, state, view, project, zoom) {
  const palette=view.colors||['#96b58b','#b6ca91'];
  const scale=(view.ratio||1)>1.25?2:1;
  const key=`${state.region||'village'}:${palette.join(':')}:${scale}`;
  let cached=terrainCache.get(canvas);
  if(!cached||cached.key!==key){cached={...buildTerrain(canvas,state,palette,scale,(cached?.builds||0)+1),key};terrainCache.set(canvas,cached);}
  const [left,top]=project(-9.5,13.5);
  ctx.drawImage(cached.surface,left,top,20*TILE*zoom,18*TILE*zoom);
  const time=view.reduced?0:(view.time||0)/1000;
  for(let z=-4;z<=13;z++){
    if(bridges.has(z))continue;
    const [x,y]=project(4,z);
    if(x < -64 || x > view.width+64 || y < -64 || y > view.height+64)continue;
    ctx.save();ctx.translate(x,y);ctx.scale(zoom,zoom);ctx.strokeStyle='#bfe7da';ctx.lineWidth=2;ctx.lineCap='round';
    for(let i=0;i<3;i++){const ripple=Math.sin(time*1.3+z+i)*5;ctx.beginPath();ctx.moveTo(-19+ripple,-21+i*22);ctx.quadraticCurveTo(-8+ripple,-25+i*22,4+ripple,-21+i*22);ctx.stroke();}
    ctx.restore();
  }
}

export function getWindwardTerrainStats(canvas) {
  const cached=terrainCache.get(canvas);
  return cached ? { builds:cached.builds,bytes:cached.bytes } : { builds:0,bytes:0 };
}
