import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

// Files nobody needs offline. The videos stay out too, because they are large.
const SKIP = new Set(['_headers', 'robots.txt', 'sitemap.xml', 'icon-512.png', 'font-license.txt', 'licenses.md', 'sw.js', '404.js']);

/** Writes the service worker at the end of the build, with the list of every published file. */
export function offline(): Plugin {
  let out = 'dist';
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) { out = config.build.outDir; },
    closeBundle() {
      const files = readdirSync(out, { recursive: true, withFileTypes: true })
        .filter(f => f.isFile()).map(f => relative(out, join(f.parentPath, f.name)).split(sep).join('/'))
        .filter(f => !SKIP.has(f) && !f.startsWith('og') && !f.endsWith('.mp4') && (f === 'index.html' || !f.endsWith('.html'))).sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(join(out, f)));
      const list = files.map(f => (f === 'index.html' ? './' : f));
      const worker = readFileSync(new URL('./sw.template.js', import.meta.url), 'utf8');
      writeFileSync(join(out, 'sw.js'), worker.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(list)));
    },
  };
}
