const base = String(process.argv[2] || 'https://nihao-chinese.web.app').replace(/\/$/, '');
const checks = [];
async function check(path, predicate) {
  const url = `${base}${path}`;
  const res = await fetch(url, { redirect: 'follow' });
  const text = await res.text();
  const ok = res.ok && predicate(text, res);
  checks.push({ path, status: res.status, ok });
  if (!ok) throw new Error(`${path} failed with HTTP ${res.status}`);
  return text;
}

const html = await check('/', (body) => /<title>.*Nihao/i.test(body) && /<script[^>]+type="module"/i.test(body));
const moduleSrc = html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/i)?.[1];
if (!moduleSrc) throw new Error('No module entry found in homepage');
await check(moduleSrc.startsWith('http') ? new URL(moduleSrc).pathname : moduleSrc, (body) => body.length > 1000);
await check('/sw.js', (body) => /CACHE_NAME\s*=\s*['"]nihao-cache-v\d+['"]/.test(body));
await check('/__/firebase/init.json', (body) => {
  const parsed = JSON.parse(body);
  return Boolean(parsed.apiKey && parsed.authDomain && parsed.projectId);
});
await check('/api/gcp/capabilities', (body) => {
  const parsed = JSON.parse(body);
  return parsed.ok === true && Array.isArray(parsed.supportedCourses) && parsed.supportedCourses.length === 3;
});
console.log(JSON.stringify({ base, checks }, null, 2));
