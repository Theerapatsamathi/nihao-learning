import test from 'node:test';
import assert from 'node:assert/strict';
import { createTabRouter } from '../src/core/tab-router.js';

test('Repeated startup navigation coalesces pending transitions and newer destinations win', () => {
  const previousDocument=globalThis.document,previousWindow=globalThis.window;
  const pending=[],rendered=[];
  globalThis.document={visibilityState:'visible',querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>({}),startViewTransition(callback){pending.push(callback);return{ready:Promise.reject(new Error('skipped')),finished:Promise.resolve(),skipTransition(){}};}};
  globalThis.window={matchMedia:()=>({matches:false})};
  try {
    const state={activeTab:'plan',progress:{activeCourse:'en'}};
    const noop=()=>{};
    const switchTab=createTabRouter({state,featureTabs:new Map([['today',{render:()=>rendered.push('today')}]]),emit:noop,closeMobileSidebar:noop,stopVocabAutoPlay:noop,stopVocabGameTimers:noop,stopVocabPodcast:noop,stopSpeedTimer:noop,stopHanziRain:noop,renderVocab:()=>rendered.push('vocab')});
    switchTab('today');switchTab('today');switchTab('plan');assert.equal(pending.length,1);
    switchTab('vocab');assert.equal(pending.length,2);
    pending[0]();assert.equal(state.activeTab,'plan');assert.deepEqual(rendered,[]);
    pending[1]();assert.equal(state.activeTab,'vocab');assert.deepEqual(rendered,['vocab']);
  } finally {globalThis.document=previousDocument;globalThis.window=previousWindow;}
});
