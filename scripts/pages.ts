import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { SITE } from '../src/config.ts';
import { TEXT, type InterfaceText } from '../src/lib/text.ts';
import { titleOf } from '../src/lib/title.ts';
import { pagesOf } from '../src/lib/plan.ts';
import type { Exam, ExamEntry, Page, SitePage } from '../src/lib/types.ts';

const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The page for addresses that do not exist. It can appear at any depth, so its links start at the root of the site. Only English shows until public/404.js runs. */
function notFound(html: string): string {
  const base = new URL(SITE).pathname.replace(/\/?$/, '/'), css = html.match(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"/)![1];
  const each = (write: (t: InterfaceText) => string) => Object.entries(TEXT).map(([l, t]) => `<div data-l="${l}" lang="${l}"${l === 'en' ? '' : ' hidden'}>${write(t)}</div>`).join('\n');
  const parts: Record<string, string> = {
    TITLE: `${safe(TEXT.en.losth)} · Sea Trials`, BASE: base, CSS: base + css,
    TEXTS: `<div class="wrap pitch">${each(t => `<h1>${safe(t.losth)}</h1><p>${safe(t.lostp)}</p><a class="btn" href="${base}">${safe(t.exams)}</a>`)}</div>`,
    NOTES: each(t => `<p>${safe(t.disc)}</p>`),
    WAVE: readFileSync(new URL('../src/components/Wave.svelte', import.meta.url), 'utf8').match(/<svg[\s\S]*<\/svg>/)![0],
  };
  return readFileSync(new URL('./404.template.html', import.meta.url), 'utf8').replace(/__([A-Z]+)__/g, (_, name) => parts[name]);
}

/** Writes one HTML file for each page of each exam: the same app, with its own title, description and image for shared links and search engines. */
export function pages(): Plugin {
  let out = 'dist', on = true;
  return {
    name: 'pages',
    apply: 'build',
    configResolved(config) { out = config.build.outDir; on = config.mode !== 'hash'; },
    closeBundle: {
      order: 'pre', // before the list of files for offline use
      sequential: true,
      handler() {
        if (!on) return;
        const read = <T>(path: string): T => JSON.parse(readFileSync(join(out, 'exams', path), 'utf8')), t = TEXT.en;
        const base = readFileSync(join(out, 'index.html'), 'utf8'), addresses: string[] = [];
        const write = (name: string, title: string, description: string, image: string) => {
          const address = `${SITE}/${name}`, meta = (kind: string, key: string, value: string) => `<meta ${kind}="${key}" content="${safe(value)}">\n`;
          addresses.push(address);
          writeFileSync(join(out, `${name || 'index'}.html`), base
            .replace(/<title>.*<\/title>/, () => `<title>${safe(title)}</title>`)
            .replace(/<meta name="description".*>/, () => meta('name', 'description', description).trim())
            .replace('</head>', () => `<link rel="canonical" href="${address}">\n` + meta('property', 'og:site_name', 'Sea Trials') + meta('property', 'og:type', 'website') + meta('property', 'og:title', title) + meta('property', 'og:description', description) + meta('property', 'og:url', address) + meta('property', 'og:image', `${SITE}/${image}`) + meta('name', 'twitter:card', 'summary_large_image') + '</head>'));
        };
        const own = (x: RegExp) => base.match(x)![1];
        write('', own(/<title>(.*)<\/title>/), own(/<meta name="description" content="(.*)">/), 'og.png');
        write('kubestronaut', titleOf('kubestronaut', t), t.kubep, 'og.png');
        write('map', titleOf('map', t), t.mapp, 'og.png');
        write('labs', titleOf('labs', t), t.olp, 'og.png');
        write('news', titleOf('news', t), t.newsp, 'og.png');
        write('about', titleOf('about', t), t.whyp, 'og.png');
        for (const { id, soon, lab } of read<ExamEntry[]>('index.json')) if (!soon) {
          const exam = read<Exam>(`${id}/exam.json`), text = exam.text.en;
          const about: Record<Exclude<Page, SitePage>, string> = { home: text.intro, mocks: text.mockp, topics: text.topicp, tasks: t.handsp, notes: t.notesp, reference: t.refp, exam: t.examp(exam.name) };
          for (const page of pagesOf(!!lab)) write(page === 'home' ? id : `${id}-${page}`, titleOf(page, t, exam.name), about[page as keyof typeof about], `og-${id}.png`);
        }
        writeFileSync(join(out, '404.html'), notFound(base));
        writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.map(a => `<url><loc>${a}</loc></url>`).join('\n')}\n</urlset>\n`);
        writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
      },
    },
  };
}
