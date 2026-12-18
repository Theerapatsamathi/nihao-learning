import { canStandWindward, canWalkWindward, restoreWindwardPosition, WINDWARD_TILE } from './windward-world.js';

export function windwardScreenPoint(point, view) {
  return [view.width / 2 + (point.x - view.cameraX) * WINDWARD_TILE * view.zoom,
    view.height * (view.mode === 'overview' ? .52 : .6) - (point.z - view.cameraZ) * WINDWARD_TILE * view.zoom];
}

export function windwardWorldPoint(x, y, view) {
  return { x: view.cameraX + (x - view.width / 2) / (WINDWARD_TILE * view.zoom),
    z: view.cameraZ - (y - view.height * (view.mode === 'overview' ? .52 : .6)) / (WINDWARD_TILE * view.zoom) };
}

export function clearWindwardSegment(a, b) {
  const length = Math.hypot(b.x-a.x,b.z-a.z);
  const steps = Math.max(1, Math.ceil(length / .04));
  // Permit moving away from a wall reached with keyboard controls, then leave
  // extra clearance for a curved turn at the following waypoint.
  for (let i=0;i<=steps;i++) if (!canStandWindward(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,.19+.04*Math.min(1,length*i/steps/.25))) return false;
  return true;
}

// A small eight-way graph is sufficient for this world. Every edge is checked
// with the traveller's footprint, including diagonals beside trees and bridges.
export function findWindwardPath(start, requested) {
  if (!Number.isFinite(requested.x)||!Number.isFinite(requested.z)||requested.x < -8.5||requested.x > 9.5||requested.z < -3.5||requested.z > 12.5) return [];
  const goal=canStandWindward(requested.x,requested.z,.23)?requested:restoreWindwardPosition(requested.x,requested.z);
  if (clearWindwardSegment(start,goal)) return [{...goal}];
  const nodes=[];
  for(let z=-3;z<=12;z++)for(let x=-8;x<=9;x++)if(canWalkWindward(x,z))nodes.push({x,z});
  nodes.push({...goal});
  const finish=nodes.length-1, distance=new Map(), previous=new Map(), open=new Set();
  for(let i=0;i<nodes.length;i++)if(Math.hypot(nodes[i].x-start.x,nodes[i].z-start.z)<=1.5&&clearWindwardSegment(start,nodes[i])){distance.set(i,Math.hypot(nodes[i].x-start.x,nodes[i].z-start.z));open.add(i);}
  const closed=new Set();
  while(open.size){
    let current=-1,best=Infinity;
    for(const i of open){const score=distance.get(i)+Math.hypot(nodes[i].x-goal.x,nodes[i].z-goal.z);if(score<best){best=score;current=i;}}
    if(current===finish){
      const path=[];let cursor=current;while(cursor!==undefined){path.unshift(nodes[cursor]);cursor=previous.get(cursor);}
      const smooth=[];let anchor=start,index=0;
      while(index<path.length){let next=path.length-1;while(next>index&&!clearWindwardSegment(anchor,path[next]))next--;smooth.push({...path[next]});anchor=path[next];index=next+1;}
      return smooth;
    }
    open.delete(current);closed.add(current);
    for(let i=0;i<nodes.length;i++){
      if(closed.has(i)||i===current)continue;
      const step=Math.hypot(nodes[i].x-nodes[current].x,nodes[i].z-nodes[current].z);
      if(step>1.5||!clearWindwardSegment(nodes[current],nodes[i]))continue;
      const cost=distance.get(current)+step;
      if(cost<(distance.get(i)??Infinity)){distance.set(i,cost);previous.set(i,current);open.add(i);}
    }
  }
  return [];
}

export function followWindwardPath(motion, path, running=false) {
  while(path.length){
    const target=path[0],dx=target.x-motion.x,dz=target.z-motion.z,distance=Math.hypot(dx,dz);
    if(distance < (path.length===1?.035:.075)){
      path.shift();if(!path.length){motion.vx=0;motion.vz=0;return {x:0,z:0};}continue;
    }
    const amount=path.length===1?Math.min(1,distance*7/(running?5.05:3.25)):1;
    return {x:dx/distance*amount,z:dz/distance*amount};
  }
  return {x:0,z:0};
}
