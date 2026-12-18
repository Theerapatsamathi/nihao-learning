export const WINDWARD_DISCOVERIES = [
  { id: 'bloom', x: -3, z: 0, label: 'สวนดอกไม้', word: 'bloom', meaning: 'ผลิบาน', example: 'The flowers bloom in spring.', thai: 'ดอกไม้ผลิบานในฤดูใบไม้ผลิ', color: '#e7aac0' },
  { id: 'breeze', x: -1, z: 4, label: 'กังหันสายลม', word: 'breeze', meaning: 'สายลมอ่อน ๆ', example: 'Feel the gentle breeze.', thai: 'สัมผัสสายลมอ่อน ๆ', color: '#b3cfa4' },
  { id: 'bridge', x: 3, z: 6, label: 'จุดชมลำธาร', word: 'bridge', meaning: 'สะพาน', example: 'Let’s cross the bridge.', thai: 'ข้ามสะพานกันเถอะ', color: '#9cc8d0' },
  { id: 'wander', x: 6, z: 5, label: 'ม้านั่งนักเดินทาง', word: 'wander', meaning: 'เดินเล่นอย่างผ่อนคลาย', example: 'We wander through the village.', thai: 'เราเดินเล่นผ่านหมู่บ้าน', color: '#e6c48a' },
  { id: 'shelter', x: -4, z: 8, label: 'กระท่อมในป่า', word: 'shelter', meaning: 'ที่พักพิง', example: 'Find shelter before it rains.', thai: 'หาที่พักพิงก่อนฝนจะตก', color: '#c2b2d3' }
];

export function normalizeWindwardDiscoveries(value) {
  const known = new Set(WINDWARD_DISCOVERIES.map(spot => spot.id));
  return [...new Set(Array.isArray(value) ? value.filter(id => known.has(id)) : [])];
}

// Record before awarding XP: reopening or clicking again cannot repeat a reward.
export function discoverWindwardWord(state, id) {
  const spot = WINDWARD_DISCOVERIES.find(item => item.id === id);
  state.discoveries = normalizeWindwardDiscoveries(state.discoveries);
  if (!spot || state.discoveries.includes(id)) return null;
  state.discoveries.push(id);
  const completed = state.discoveries.length === WINDWARD_DISCOVERIES.length;
  const reward = completed && !state.explorationRewarded ? 20 : 0;
  if (reward) state.explorationRewarded = true;
  return { spot, completed, reward };
}
