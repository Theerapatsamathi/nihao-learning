import test from 'node:test';
import assert from 'node:assert/strict';
import {findWindwardPath,followWindwardPath,clearWindwardSegment,windwardScreenPoint,windwardWorldPoint} from '../src/features/month1/windward-navigation.js';
import {createWindwardMotion,stepWindwardMotion} from '../src/features/month1/windward-motion.js';
import {canStandWindward} from '../src/features/month1/windward-world.js';

test('Map clicks use the current camera, zoom and CSS coordinates in every camera mode',()=>{
 for(const mode of ['near','high','overview'])for(const width of [390,1280]){
  const view={width,height:560,zoom:.54,cameraX:1.247,cameraZ:3.9,mode};
  const point={x:7.234,z:2.345},screen=windwardScreenPoint(point,view),world=windwardWorldPoint(...screen,view);
  assert.ok(Math.abs(point.x-world.x)<1e-10&&Math.abs(point.z-world.z)<1e-10);
 }
});

test('Click routes cross a bridge, avoid trees, accept fractional endpoints and reject outside the map',()=>{
 for(const [start,goal] of [[{x:0,z:-1},{x:7.2,z:.23}],[{x:-7,z:1},{x:-7,z:3}],[{x:3,z:4},{x:5,z:4}]]){
  const path=findWindwardPath(start,goal);assert.ok(path.length);let previous=start;
  for(const waypoint of path){assert.ok(clearWindwardSegment(previous,waypoint));previous=waypoint;}
  assert.deepEqual(path.at(-1),goal);
 }
 assert.deepEqual(findWindwardPath({x:0,z:0},{x:100,z:0}),[]);
 const path=findWindwardPath({x:0,z:0},{x:4,z:0});assert.ok(path.length);assert.ok(canStandWindward(path.at(-1).x,path.at(-1).z));
 assert.ok(findWindwardPath({x:3.305,z:0},{x:0,z:0}).length,'can leave a wall reached using keyboard movement');
});

test('Actual locomotion follows click routes without getting stuck or entering blocked terrain at 30/60/120Hz',()=>{
 for(const hz of [30,60,120])for(const running of [false,true])for(const [start,goal] of [[{x:0,z:-1},{x:7.2,z:.23}],[{x:-7,z:1},{x:-7,z:3}],[{x:3,z:4},{x:5,z:4}],[{x:.31,z:1.8},{x:-4.25,z:8.2}]]){
  const mover=createWindwardMotion(start.x,start.z),path=findWindwardPath(start,goal);
  for(let frame=0;frame<hz*20&&path.length;frame++){
   stepWindwardMotion(mover,followWindwardPath(mover,path,running),1/hz,{running});
   assert.ok(canStandWindward(mover.x,mover.z));
  }
  assert.equal(path.length,0,`stuck at ${mover.x},${mover.z} towards ${JSON.stringify(goal)} at ${hz}Hz running=${running}`);
  assert.ok(Math.hypot(mover.x-goal.x,mover.z-goal.z)<.04);
 }
});
