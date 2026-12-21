// Checks every official page the exams link to. Run: npm run links
// Broken links end with exit code 1. Sites that refuse robots or do not answer are listed, but are not an error.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../public/exams/', import.meta.url), where = new Map();
const collect = (x, name) => {
  if (typeof x === 'string') { if (/^https?:\/\//.test(x)) where.set(x, [...(where.get(x) ?? []), name]);
    // The tasks of the hands-on exams are HTML.
    else for (const [, url] of x.matchAll(/href="(https?:[^"]+)"/g)) where.set(url, [...(where.get(url) ?? []), name]); }
  else if (x && typeof x === 'object') for (const v of Object.values(x)) collect(v, x.id ?? name);
};
for (const f of readdirSync(root, { recursive: true })) if (f.endsWith('.json')) {
  const data = JSON.parse(readFileSync(new URL(f.replaceAll('\\', '/'), root), 'utf8'));
  for (const item of Array.isArray(data) ? data : [data]) collect(item, f);
}

const wait = ms => new Promise(r => setTimeout(r, ms));
async function check(url) {
  const { hash } = new URL(url);
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'sea-trials-link-check' } });
      if (r.status === 404 || r.status === 410) return { broken: `${r.status}` };
      if (!r.ok) throw new Error(`answered ${r.status}`);
      const body = await r.text();
      // A section that was renamed still opens the page, but at the top. GitHub and similar build the page later, so only plain ids count.
      if (hash && !new RegExp(`(id|name)=["']?${hash.slice(1).replace(/[^\w-]/g, '\\$&')}["'\\s>]`).test(body)) return { broken: `no section ${hash}` };
      const moved = r.redirected && new URL(r.url).pathname.replace(/\/$/, '') !== new URL(url).pathname.replace(/\/$/, '');
      return moved ? { moved: r.url } : {};
    } catch (e) {
      if (attempt === 3) return { unsure: e.name === 'TimeoutError' ? 'no answer in 20 seconds' : e.cause?.code ?? e.message };
      await wait(attempt * 3000);
    }
  }
}

const urls = [...where.keys()].sort(), results = { broken: [], moved: [], unsure: [] };
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let url; (url = urls.shift()); ) for (const [kind, detail] of Object.entries(await check(url))) results[kind].push(`- ${url}: ${detail}\n  Used in ${[...new Set(where.get(url))].join(', ')}`);
}));
const part = (title, list) => (list.length ? `## ${title}\n\n${list.sort().join('\n')}\n\n` : '');
const report = part('Broken links', results.broken) + part('Pages that moved', results.moved) + part('Could not check', results.unsure);
console.log(report || 'All links work.');
console.log(`${where.size} links, ${results.broken.length} broken, ${results.moved.length} moved, ${results.unsure.length} not checked.`);
if (process.env.REPORT) writeFileSync(process.env.REPORT, report);
if (results.broken.length) process.exitCode = 1;
