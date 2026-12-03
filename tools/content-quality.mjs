import { COURSE_PACK as EN } from '../src/languages/en/pack.js';
import { COURSE_PACK as JA } from '../src/languages/ja/pack.js';
import { validateCourseStudioPack } from '../src/core/learning-os-v3.js';

const failures = [];
for (const pack of [EN, JA]) {
  const studio = validateCourseStudioPack(pack);
  if (!studio.ok) failures.push(`${pack.course}: Course Studio contract failed: ${studio.issues.join(', ')}`);
  if (!pack.course || !Array.isArray(pack.units) || pack.units.length < 3) failures.push(`${pack.course}: missing curriculum units`);
  const dayPlan = Array.isArray(pack.dayPlan30) ? pack.dayPlan30 : pack.units.flatMap((unit) => Array.isArray(unit.lessons) ? unit.lessons : []);
  if (dayPlan.length < 10) failures.push(`${pack.course}: day plan is too short for the 30/90-day progression`);
  if (!Array.isArray(pack.roleplays) || pack.roleplays.length < 3) failures.push(`${pack.course}: missing real-world mission cards`);
  for (const [name, list] of [['vocab', pack.vocab], ['phrases', pack.phrases], ['grammar', pack.grammar]]) {
    if (!Array.isArray(list) || list.length === 0) failures.push(`${pack.course}: empty ${name}`);
    const ids = new Set();
    for (const item of list || []) {
      if (!item?.id && !item?.script) failures.push(`${pack.course}: ${name} item missing id/script`);
      if (item?.id && ids.has(item.id)) failures.push(`${pack.course}: duplicate ${name} id ${item.id}`);
      if (item?.id) ids.add(item.id);
    }
  }
}
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(JSON.stringify({ ok: true, courses: [EN.course, JA.course] }));
