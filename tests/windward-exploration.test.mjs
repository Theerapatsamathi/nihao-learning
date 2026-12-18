import test from 'node:test';
import assert from 'node:assert/strict';
import { WINDWARD_DISCOVERIES, discoverWindwardWord, normalizeWindwardDiscoveries } from '../src/features/month1/windward-exploration.js';
import { canWalkWindward, getWindwardCamera } from '../src/features/month1/windward-map.js';

test('Windward upgrades legacy discovery saves and ignores unknown or duplicate entries', () => {
  assert.deepEqual(normalizeWindwardDiscoveries(undefined), []);
  assert.deepEqual(normalizeWindwardDiscoveries('bloom'), []);
  assert.deepEqual(normalizeWindwardDiscoveries(['bloom', 'bloom', 'unknown', null, 'breeze']), ['bloom', 'breeze']);
  const state = { quest: 'active', plantedAt: 123, carrots: 2 };
  assert.equal(discoverWindwardWord(state, 'bloom').spot.word, 'bloom');
  assert.equal(state.quest, 'active');
  assert.equal(state.plantedAt, 123);
  assert.equal(state.carrots, 2);
});

test('Windward awards exploration XP once, including after a save/reload and repeated clicks', () => {
  let state = {};
  let xp = 0;
  for (const spot of WINDWARD_DISCOVERIES) {
    const found = discoverWindwardWord(state, spot.id);
    xp += found.reward;
    assert.equal(discoverWindwardWord(state, spot.id), null);
    state = JSON.parse(JSON.stringify(state));
  }
  assert.equal(xp, 20);
  assert.equal(state.explorationRewarded, true);
  assert.equal(state.discoveries.length, 5);
  assert.equal(discoverWindwardWord(state, 'shelter'), null);
  assert.equal(discoverWindwardWord(state, 'fake'), null);
  // A merged save with an existing reward cannot award a second completion.
  state.discoveries.pop();
  assert.equal(discoverWindwardWord(state, 'shelter').reward, 0);
});

test('All five Windward discovery sites are reachable from a legacy starting position', () => {
  const queue = [[0, 0]], seen = new Set(['0,0']);
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, key = `${nx},${nz}`;
      if (!seen.has(key) && canWalkWindward(nx, nz)) { seen.add(key); queue.push([nx, nz]); }
    }
  }
  for (const spot of WINDWARD_DISCOVERIES) assert.ok(seen.has(`${spot.x},${spot.z}`), `${spot.id} must be reachable`);
  assert.equal(canWalkWindward(4, 6), false, 'river remains blocked away from bridges');
  assert.equal(canWalkWindward(4, 5), true, 'bridge remains crossable');
});

test('High camera reveals more world and overview fits the whole village on phone and desktop', () => {
  for (const [width, height] of [[338, 420], [1017, 600]]) {
    const high = getWindwardCamera('high', width, height);
    assert.ok(high.zoom < getWindwardCamera('near', width, height).zoom);
    const overview = getWindwardCamera('overview', width, height);
    assert.ok(overview.zoom * 20 * 64 <= width - 32 + 1e-6);
    assert.ok(overview.zoom * 19 * 64 <= height - 32 + 1e-6);
    assert.equal(overview.x, .5);
    assert.equal(overview.z, 4.5);
  }
});
