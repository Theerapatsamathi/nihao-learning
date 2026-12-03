/** Course-neutral adaptive study planner. */
const DEFAULT_SKILLS = ['vocabulary', 'listening', 'speaking', 'grammar', 'writing'];

export function summarizeSkillAttempts(attempts = [], skills = DEFAULT_SKILLS) {
  const buckets = Object.fromEntries(skills.map((skill) => [skill, { total: 0, correct: 0, recent: 0 }]));
  for (const item of Array.isArray(attempts) ? attempts : []) {
    const skill = String(item?.skill || '').toLowerCase();
    if (!buckets[skill]) continue;
    buckets[skill].total++;
    if (item.correct || Number(item.score) >= 70) buckets[skill].correct++;
    if (item.recent !== false) buckets[skill].recent++;
  }
  return Object.fromEntries(Object.entries(buckets).map(([skill, b]) => [skill, {
    ...b, score: b.total ? Math.round((b.correct / b.total) * 100) : 0,
    confidence: b.total ? Math.min(1, b.total / 8) : 0
  }]));
}

export function buildAdaptivePlan({ attempts = [], dueItems = [], course = 'zh', limit = 5, skills = DEFAULT_SKILLS } = {}) {
  const summary = summarizeSkillAttempts(attempts, skills);
  const ranked = skills.map((skill) => ({ skill, ...summary[skill] }))
    .sort((a, b) => (a.score - b.score) || (b.recent - a.recent) || a.skill.localeCompare(b.skill));
  const weakSkills = ranked.filter((x) => x.total > 0 && x.score < 80).map((x) => x.skill);
  const fallbackSkill = ranked[0]?.skill || skills[0] || 'vocabulary';
  const items = (Array.isArray(dueItems) ? dueItems : []).map((item, index) => ({
    ...item,
    skill: skills.includes(item?.skill) ? item.skill : (weakSkills[index % Math.max(1, weakSkills.length)] || fallbackSkill),
    priority: (weakSkills.includes(item?.skill) ? 30 : 0) + (Number(item?.priority) || 0) + (index === 0 ? 5 : 0)
  })).sort((a, b) => b.priority - a.priority).slice(0, Math.max(1, limit));
  return { course, weakSkills: weakSkills.length ? weakSkills : [fallbackSkill], summary, items };
}

export { DEFAULT_SKILLS };
