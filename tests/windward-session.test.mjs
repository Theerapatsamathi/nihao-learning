import test from 'node:test';
import assert from 'node:assert/strict';
import {hasActiveWindward} from '../src/features/month1/windward-session.js';

test('Background Today refresh preserves a live English adventure but permits explicit exit and course changes',()=>{
 let active=true;
 const host={querySelector(selector){assert.equal(selector,'.windward-game[data-session-active="true"]');return active?{}:null;}};
 assert.equal(hasActiveWindward({activeCourse:'en'},host),true);
 active=false;assert.equal(hasActiveWindward({activeCourse:'en'},host),false);
 active=true;assert.equal(hasActiveWindward({activeCourse:'zh'},host),false);
 assert.equal(hasActiveWindward({activeCourse:'ja'},host),false);
 assert.equal(hasActiveWindward({activeCourse:'en'},null),false);
});
