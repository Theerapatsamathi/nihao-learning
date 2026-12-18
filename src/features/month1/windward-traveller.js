const clamp = (value, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));

// A small cutout rig: hips, articulated knees/elbows, torso, head and loose
// accessories have independent transforms. All shapes remain crisp at any zoom.
export function paintWindwardTraveller(ctx, rig = {}, reduced = false) {
  const time = reduced ? 0 : rig.elapsed || 0;
  const blend = reduced ? 0 : clamp(rig.blend || 0);
  const phase = rig.phase || 0, running = rig.runBlend || 0;
  const heading = rig.heading || 0, side = Math.sin(heading), profile = Math.abs(side), front = Math.cos(heading);
  const breathing = Math.sin(time * 2.15) * .65;
  const gait = Math.sin(phase), bounce = (1 - Math.cos(phase * 2)) * blend * (.65 + running * .6);
  const actionAge = rig.actionAge ?? 10;
  const interact = rig.action === 'interact' ? Math.sin(clamp(actionAge / .55) * Math.PI) : 0;
  const attack = rig.action === 'attack' ? Math.sin(clamp(actionAge / .5) * Math.PI) : 0;
  const victory = rig.action === 'victory' ? Math.sin(clamp(actionAge / .95) * Math.PI) : 0;
  const lift = -bounce - victory * 4;
  const round = (x, y, width, height, radius, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x,y,width,height,radius); ctx.fill(); };
  const oval = (x,y,rx,ry,color) => { ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill(); };
  const limb = (x, y, angle, bend, upper, lower, color, width, shoe = false) => {
    ctx.save(); ctx.translate(x,y);ctx.rotate(angle);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,upper);ctx.stroke();
    ctx.translate(0,upper);ctx.rotate(bend);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,lower);ctx.stroke();
    if(shoe) { round(-width*.6,lower-1,width*1.3+2,5.5,2.5,'#5d6867');round(-width*.6,lower+2,width*1.3+2,2,1,'#c7bc98'); }
    else oval(0,lower+1,3.4,4,'#f0d2a9');
    ctx.restore();
  };
  ctx.save();
  oval(0,5,17+blend*1.5,5.3-bounce*.3,'#375c3f29');
  const spacing = 6 - profile * 3.3;
  for (const sign of front < 0 ? [1,-1] : [-1,1]) {
    const stride = Math.sin(phase + (sign > 0 ? Math.PI : 0));
    const angle = stride * blend * (.18 + profile * .35 + running * .15);
    const bend = Math.max(0,-stride) * blend * (.5 + running * .3);
    limb(sign*spacing,-18+stride*blend*front*2+lift,angle,bend,9,10,'#71827b',6.5,true);
  }
  ctx.save();ctx.translate(0,lift);ctx.rotate(reduced ? 0 : (rig.lean || 0));
  const width = 24 - profile * 7;
  const armSwing = gait * blend * (.33 + running * .18);
  // The far arm and backpack sit behind the jacket.
  const far = side >= 0 ? -1 : 1;
  limb(far*(width/2+1),-38+breathing,-far*.08-armSwing*.65,Math.max(0,-armSwing)*.4,9,8,'#d4a97b',5.5);
  if(front>.05) { round(-side*10-9,-37,18,21,6,'#899b81');round(-side*10-6,-34,12,12,4,'#aabb96'); }
  const coat=ctx.createLinearGradient(-10,-43,12,-18);coat.addColorStop(0,'#ecc895');coat.addColorStop(1,'#cba06f');
  round(-width/2,-43+breathing,width,28,8,coat);
  round(-width/2,-20,width,5,2,'#e8d4aa');
  if(front>0) { ctx.strokeStyle='#b9986d';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(side*3,-35);ctx.lineTo(side*3,-20);ctx.stroke(); }
  if(front<.15) { round(-side*5-9,-37,18,21,6,'#8d9f85');round(-side*5-6,-34,12,12,4,'#b4c49d');round(-side*5-4,-19,8,2,1,'#dbca9c'); }
  const near = -far;
  let nearAngle = near*.08 + armSwing;
  let nearBend = Math.max(0,armSwing)*.35;
  nearAngle += near * (interact * -.9 + attack * -1.4 + victory * -1.9);
  nearBend += interact*.3 + attack*.45;
  limb(near*(width/2+1),-38+breathing,nearAngle,nearBend,9,8,'#dcb584',5.8);
  if(victory>.01)limb(far*(width/2+1),-38,far*(.1-victory*1.9),.1,9,8,'#dcb584',5.8);
  // A loose scarf settles a little after the jacket stops.
  round(-width/2-1,-43+breathing,width+2,5,2,'#e9d2a1');
  ctx.save();ctx.translate(-side*8,-39);ctx.rotate(reduced?0:rig.accessory||0);
  ctx.fillStyle='#dcbf87';ctx.beginPath();ctx.moveTo(-3,0);ctx.quadraticCurveTo(-9,9,-5,17);ctx.lineTo(1,15);ctx.quadraticCurveTo(-3,7,3,0);ctx.fill();ctx.restore();
  // Head rotation is gradual, including a real profile and a rear silhouette.
  ctx.save();ctx.translate(side*1.5,-51+breathing);ctx.rotate((reduced?0:(rig.lean||0))*.35);
  const headWidth=13-profile*2.5;
  oval(0,-1,headWidth,14,'#efd3ae');
  oval(-side*headWidth*.9,1,3,4,'#e7bd94');
  ctx.fillStyle='#746354';ctx.beginPath();ctx.moveTo(-headWidth,-2);ctx.bezierCurveTo(-headWidth-2,-25,headWidth+3,-24,headWidth,-2);ctx.quadraticCurveTo(side*5,-9,-headWidth,-2);ctx.fill();
  const faceAlpha=clamp((front+.35)*2);
  if(faceAlpha>0){
    ctx.save();ctx.globalAlpha=faceAlpha;
    const cycle=time%4.8,blink=cycle>4.57&&cycle<4.72?.25:1;
    const center=side*4,spread=4.6-profile*2.2;
    oval(center-spread,1,1.4,2.1*blink,'#5e5b50');oval(center+spread,1,1.4,2.1*blink,'#5e5b50');
    oval(center,6,2.1,victory>.2?1.4:.65,'#b68c73');
    oval(center-7,5,2.6,1.3,'#e7b89d');oval(center+7,5,2.6,1.3,'#e7b89d');ctx.restore();
  }
  // Rounded felt hat, with brim and band on separate layers.
  oval(0,-12,20-profile*3,5,'#748e75');
  ctx.fillStyle='#9cb293';ctx.beginPath();ctx.moveTo(-12,-12);ctx.lineTo(-11,-24);ctx.quadraticCurveTo(0,-35,11,-24);ctx.lineTo(12,-12);ctx.quadraticCurveTo(0,-8,-12,-12);ctx.fill();
  ctx.strokeStyle='#cfd3ab';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-11,-14);ctx.quadraticCurveTo(0,-10,11,-14);ctx.stroke();
  oval(-5,-24,4,1.5,'#b4c5a4');
  ctx.restore();ctx.restore();ctx.restore();
}
