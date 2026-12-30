import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { SITE } from '../src/config.ts';
import { nameOf } from '../src/lib/address.ts';
import { TEXT, type InterfaceText } from '../src/lib/text.ts';
import { titleOf } from '../src/lib/title.ts';
import { pagesOf } from '../src/lib/plan.ts';
import type { Exam, ExamEntry, Lab, Notes, Page, Reference, SitePage, Text } from '../src/lib/types.ts';
import { topicName } from '../src/lib/util.ts';
import { examOutline, safe, siteOutline, type ExamFiles } from './outline.ts';

/** What search engines show under the title. Each page has its own, with the name of the exam and what the page has. */
function describe(page: Exclude<Page, SitePage>, { bank, mocks, tasks }: ExamEntry, { exam, notes }: ExamFiles): string {
  const { name, title } = exam, has = tasks ? `${tasks} hands-on tasks` : bank ? `${bank} questions with explanations and ${mocks} mock exams` : '';
  const topics = Object.keys(notes).length;
  return {
    home: `Free, unofficial practice for the ${name} (${title}): ${has ? `${has}, ` : ''}notes and a quick reference. No account.`,
    mocks: `${mocks} free ${name} mock exams, timed like the real one: ${exam.questions} questions in ${exam.minutes} minutes, with an explanation for each answer.`,
    topics: `Free ${name} practice questions for each topic of the curriculum, with an explanation after each answer and links to the official pages.`,
    tasks: `${tasks || 'Free'} hands-on ${name} tasks to solve in virtual machines on your computer, with automatic checks and solutions. Free and open source.`,
    notes: `${name} study notes on ${topics} topics of the ${title} curriculum: a short summary, the base concepts and what helps most in the exam.`,
    reference: `${name} quick reference: what to check when something fails, useful commands, and the numbers and default values to know.`,
    exam: `The ${name} exam explained: domains and weights, time, passing score, price, and the rules before, during and after the exam.`,
  }[page as 'home'];
}

/** The same for one topic of the notes: its summary, cut at a word when it is too long to show. */
function describeTopic(topic: string, { exam, notes }: ExamFiles): string {
  const text = `${exam.name} notes on ${topicName(topic)}: ${notes[topic]?.summary.en ?? 'the official pages to read.'}`, more = `${text} With the base concepts and tips for the exam.`;
  return more.length <= 160 ? more : text.length <= 160 ? text : `${text.slice(0, 159).replace(/[\s,;:.]+\S*$/, '')}…`;
}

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
        const base = readFileSync(join(out, 'index.html'), 'utf8'), addresses: string[] = [], exams = read<ExamEntry[]>('index.json');
        const write = (name: string, title: string, description: string, image: string, outline: string, data: object, index = true) => {
          const address = `${SITE}/${name}`, meta = (kind: string, key: string, value: string) => `<meta ${kind}="${key}" content="${safe(value)}">\n`;
          if (index) addresses.push(address);
          writeFileSync(join(out, `${name || 'index'}.html`), base
            .replace(/<title>.*<\/title>/, () => `<title>${safe(title)}</title>`)
            .replace(/<meta name="description".*>/, () => meta('name', 'description', description).trim())
            .replace(/<noscript>[\s\S]*<\/noscript>/, () => `<noscript>${outline}</noscript>`)
            .replace('</head>', () => (index ? `<link rel="canonical" href="${address}">\n` : meta('name', 'robots', 'noindex')) + meta('property', 'og:site_name', 'Sea Trials') + meta('property', 'og:type', 'website') + meta('property', 'og:title', title) + meta('property', 'og:description', description) + meta('property', 'og:url', address) + meta('property', 'og:image', `${SITE}/${image}`) + meta('property', 'og:image:width', '1200') + meta('property', 'og:image:height', '630') + meta('property', 'og:image:alt', title) + meta('name', 'twitter:card', 'summary_large_image') + `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>\n</head>`));
        };
        const own = (x: RegExp) => base.match(x)![1];
        /** The way from the first page to this one, which search engines can show in place of the address. */
        const trail = (...steps: [name: string, path: string][]) => ({ '@type': 'BreadcrumbList', itemListElement: [['Sea Trials', ''], ...steps].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}/${path}` })) });
        write('', titleOf('exams', t), own(/<meta name="description" content="(.*)">/), 'og.png', siteOutline('exams', t, exams), { '@type': 'WebSite', name: 'Sea Trials', url: `${SITE}/` });
        const site = {
          path: 'Build your own path of Kubernetes and CNCF certifications. Choose the exams, put them in order, and see which one is next. Free, with no account.',
          kubestronaut: t.kubep,
          map: 'An interactive map of a Kubernetes cluster. Follow what happens when you create a Deployment or a node fails, and stop a part to see what no longer works.',
          labs: 'Free Kubernetes labs on your own computer, without a task. Choose how many machines you want, break the cluster, and go back to a saved copy.',
          news: 'What changed on Sea Trials: new exams, questions, hands-on tasks and notes for the Kubernetes and CNCF certifications, the newest first.',
          about: t.whyp,
        }, heading = { path: t.pathh, kubestronaut: t.kubeh, map: t.maph, labs: t.olh, news: t.newsh, about: t.whyh };
        for (const page of Object.keys(site) as (keyof typeof site)[]) write(page, titleOf(page, t), site[page], 'og.png', siteOutline(page, t, exams), trail([heading[page], page]));
        for (const entry of exams) if (!entry.soon) {
          const { id } = entry, exam = read<Exam>(`${id}/exam.json`);
          const files: ExamFiles = { exam, notes: read<Notes>(`${id}/notes.json`), reference: read<Reference>(`${id}/reference.json`), lab: entry.lab ? read<Lab>(`${id}/lab.json`) : undefined };
          const text = { ...t, ...(entry.lab && t.lab), ...exam.text.en } as Text;
          for (const page of pagesOf(!!entry.lab)) {
            const name = page === 'home' ? id : `${id}-${page}`, title = titleOf(page, text, exam.name), home: [string, string] = [exam.name, id];
            write(name, title, describe(page as Exclude<Page, SitePage>, entry, files), `og-${id}.png`, examOutline(page, text, files),
              page === 'home' ? trail(home) : trail(home, [title.replace(/^.*?: | · .*$/g, ''), name]));
          }
          // A topic without notes has a page, so its link opens, but nothing for a search engine to show.
          for (const topic of exam.domains.flatMap(d => d.topics)) {
            const name = nameOf({ page: 'notes', exam: id, topic });
            write(name, titleOf('notes', text, exam.name, topic), describeTopic(topic, files), `og-${id}.png`, examOutline('notes', text, files, topic),
              trail([exam.name, id], [text.notesh, `${id}-notes`], [topicName(topic), name]), !!files.notes[topic]);
          }
        }
        writeFileSync(join(out, '404.html'), notFound(base));
        writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.map(a => `<url><loc>${a}</loc></url>`).join('\n')}\n</urlset>\n`);
        writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
      },
    },
  };
}
