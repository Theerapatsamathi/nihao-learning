import test from 'node:test';
import assert from 'node:assert/strict';
import { createWindwardMotion, stepWindwardMotion, updateWindwardCamera, resetWindwardMotion } from '../src/features/month1/windward-motion.js';
import { canStandWindward, restoreWindwardPosition, findWindwardNearby } from '../src/features/month1/windward-world.js';
import { paintWindwardTerrain, getWindwardTerrainStats } from '../src/features/month1/windward-terrain.js';
import { paintWindwardTraveller } from '../src/features/month1/windward-traveller.js';

function simulate(position, input, seconds, fps = 60, options = {}) {
  const mover = createWindwardMotion(position.x, position.z);
  for(let i=0;i<Math.round(seconds*fps);i++)stepWindwardMotion(mover,input,1/fps,options);
  return mover;
}
test('Continuous walking and stopping cover the same distance at 30, 60 and 120Hz',()=>{
  const outcomes=[30,60,120].map(fps=>{
    const mover=simulate({x:0,z:-2},{x:1,z:0},.7,fps);
    for(let i=0;i<fps;i++)stepWindwardMotion(mover,{x:0,z:0},1/fps);
    assert.ok(mover.blend<.002);assert.ok(mover.speed<.002);return mover.x;
  });
  assert.ok(Math.max(...outcomes)-Math.min(...outcomes)<.005);
  assert.ok(outcomes[0]>2&&outcomes[0]<2.5);
});
test('Eight-way movement normalizes diagonal speed and running increases travelled distance',()=>{
  const start={x:0,z:-1};
  const cardinal=simulate(start,{x:1,z:0},.5);
  const diagonal=simulate(start,{x:1,z:1},.5);
  assert.ok(Math.abs(cardinal.distance-diagonal.distance)<.001);
  assert.ok(diagonal.x>0&&diagonal.z>-1);
  assert.ok(simulate(start,{x:1,z:0},.5,60,{running:true}).distance>cardinal.distance*1.4);
});
test('Circular feet cannot cross river, trees, corners or world edges; bridges remain traversable',()=>{
  const river=simulate({x:3,z:0},{x:1,z:0},3,30,{running:true});assert.ok(river.x<3.32);assert.ok(canStandWindward(river.x,river.z));
  const bridge=simulate({x:3,z:2},{x:1,z:0},.65);assert.ok(bridge.x>4.7);
  const tree=simulate({x:-3,z:6},{x:1,z:0},2);assert.ok(tree.x< -2.68);
  const edge=simulate({x:9,z:0},{x:1,z:-1},2);assert.ok(edge.x<=9.31);assert.ok(edge.z>=-3.31);
  assert.equal(canStandWindward(3.4,1.6),false,'diagonal river corner must block the feet');
  const frozen=createWindwardMotion(3.2,0);stepWindwardMotion(frozen,{x:1,z:0},20,{running:true});assert.ok(frozen.x<3.32);
});
test('Releasing keys blends gait down without a phase reset, and paused dialogs stop spatial motion',()=>{
  const mover=simulate({x:0,z:-1},{x:1,z:1},.4);
  const phase=mover.phase,blend=mover.blend,x=mover.x,z=mover.z;
  stepWindwardMotion(mover,{x:0,z:0},1/60);
  assert.ok(mover.phase>=phase);assert.ok(mover.blend>blend*.7);
  const before={x:mover.x,z:mover.z};stepWindwardMotion(mover,{x:1,z:0},.05,{paused:true});
  assert.equal(mover.x,before.x);assert.equal(mover.z,before.z);assert.ok(x!==0&&z!==-1);
});
test('Old integer saves and fractional saves restore safely, including previously blocked positions',()=>{
  assert.deepEqual(restoreWindwardPosition(0,1),{x:0,z:1});
  assert.deepEqual(restoreWindwardPosition(.245,-1.182),{x:.245,z:-1.182});
  for(const position of [[4,0],[-2,6],[NaN,Infinity],[100,-100]]){
    const safe=restoreWindwardPosition(...position);assert.ok(canStandWindward(safe.x,safe.z));
  }
  const mover=createWindwardMotion(0,0);resetWindwardMotion(mover,7,8);assert.equal(mover.x,7);assert.equal(mover.vx,0);
});
test('Camera stays still inside its dead zone and converges without overshoot outside it',()=>{
  const view={cameraX:0,cameraZ:0};const mover=createWindwardMotion(.3,.2);
  updateWindwardCamera(view,mover,1/60,{});assert.deepEqual(view,{cameraX:0,cameraZ:0});
  mover.x=2;
  for(let i=0;i<120;i++){const previous=view.cameraX;updateWindwardCamera(view,mover,1/60,{});assert.ok(view.cameraX>=previous&&view.cameraX<2);}
  assert.ok(Math.abs(view.cameraX-1.28)<.001);
});
test('Interaction targeting works at fractional positions and retains an active nearby target at its edge',()=>{
  const entity={id:'npc',x:0,z:0};assert.equal(findWindwardNearby([entity],{x:.7,z:.65}).id,'npc');
  assert.equal(findWindwardNearby([entity],{x:1.12,z:0}),undefined);
  assert.equal(findWindwardNearby([entity],{x:1.12,z:0},entity).id,'npc');
  assert.equal(findWindwardNearby([entity],{x:1.3,z:0},entity),undefined);
});

function mockContext(){
  const calls=[];const context=new Proxy({calls,createLinearGradient:()=>({addColorStop(){}})}, {get(target,key){if(key in target)return target[key];return (...args)=>{for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),`${String(key)} must have finite coordinates`);calls.push([key,...args]);};}});
  return context;
}
test('Terrain cache is reused while the camera and zoom move, rebuilding only for a new region or pixel ratio',()=>{
  const groundContext=mockContext(),target=mockContext();
  const canvas={ownerDocument:{createElement:()=>({getContext:()=>groundContext})}};
  const view={width:900,height:600,ratio:1,time:0,colors:['#96b58b','#b6ca91']};
  paintWindwardTerrain(canvas,target,{region:'village'},view,(x,z)=>[x*64,z*64],.68);
  const count=groundContext.calls.length;
  for(let i=0;i<20;i++)paintWindwardTerrain(canvas,target,{region:'village'},{...view,time:i*16},(x,z)=>[x*64-i*.37,z*64],.68+i*.001);
  assert.equal(groundContext.calls.length,count);assert.equal(getWindwardTerrainStats(canvas).builds,1);
  paintWindwardTerrain(canvas,target,{region:'forest'},view,(x,z)=>[x*64,z*64],.68);assert.equal(getWindwardTerrainStats(canvas).builds,2);
});
test('Articulated traveller draws finite poses in eight directions, at idle, running and interaction states',()=>{
  const traces=[];
  for(let direction=0;direction<8;direction++){
    const ctx=mockContext();
    paintWindwardTraveller(ctx,{heading:direction*Math.PI/4,blend:1,runBlend:.6,phase:direction*.6,elapsed:5,action:'victory',actionAge:.3});
    traces.push(JSON.stringify(ctx.calls));
  }
  assert.equal(new Set(traces).size,8);
  paintWindwardTraveller(mockContext(),{},true);
});
