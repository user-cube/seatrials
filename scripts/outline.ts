// What a page says, as plain HTML for its <noscript>: search engines and other readers that do not run JavaScript get the text and the links.
import { nameOf } from '../src/lib/address.ts';
import { NEWS } from '../src/lib/news.ts';
import { PARTS, PATHS } from '../src/lib/map.ts';
import { menuOf } from '../src/lib/plan.ts';
import type { Exam, ExamEntry, Lab, Notes, Page, Reference, Text } from '../src/lib/types.ts';
import { topicName } from '../src/lib/util.ts';
import type { InterfaceText } from '../src/lib/text.ts';

export const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Text of the site, where `code` is between backticks. */
const rich = (s: string) => safe(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const p = (s: string) => `<p>${rich(s)}</p>`;
const h = (level: number, s: string) => `<h${level}>${rich(s)}</h${level}>`;
const code = (s: string) => `<code>${safe(s)}</code>`;
const link = (to: string, s: string) => `<a href="${safe(to)}">${safe(s)}</a>`;
const list = (items: string[]) => (items.length ? `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>` : '');
const wrap = (title: string, text: string, body: string, nav: string[]) =>
  `<main class="banner"><div class="wrap"><h1>${safe(title)}</h1>${p(text)}</div></main>\n<div class="wrap page"><p>This site needs JavaScript to run the exams.</p>\n${body}\n<nav>${list(nav)}</nav></div>`;

const examLinks = (exams: ExamEntry[]) => exams.filter(e => !e.soon).map(e => link(`./${e.id}`, `${e.name}: ${e.title}`));

/** The pages of the site itself, outside any exam. */
export function siteOutline(page: 'exams' | 'path' | 'kubestronaut' | 'map' | 'labs' | 'news' | 'about', t: InterfaceText, exams: ExamEntry[]): string {
  const pages = [link('./', t.nexams), link('./path', t.npath), link('./kubestronaut', t.nkube), link('./map', t.nmap), link('./labs', t.nlabs), link('./news', t.nnews), link('./about', t.nabout)];
  const pairs = (items: readonly (readonly string[])[]) => items.map(([name, text]) => h(3, name) + p(text)).join('');
  const [title, text, body] = {
    exams: () => ['Prepare on shore. Prove it at sea.', 'Practice for Kubernetes and CNCF certifications. Find out what you know, work on your weak spots, and approach your exam with more confidence.', h(2, 'Choose your next challenge') + list(examLinks(exams))],
    path: () => [t.pathh, t.pathp, h(2, t.pathadd) + list(examLinks(exams))],
    kubestronaut: () => [t.kubeh, t.kubep, h(2, t.steph) + pairs(t.steps) + h(2, t.lasth) + pairs(t.last)],
    map: () => [t.maph, t.mapp, Object.values(PARTS).map(x => h(3, x.name) + p(x.text.en)).join('') + PATHS.map(x => h(2, x.name.en) + `<ol>${x.steps.map(s => `<li>${rich(s.text.en)}</li>`).join('')}</ol>` + p(x.end.en)).join('')],
    labs: () => [t.olh, t.olp, list(t.oldo.map(([name, run]) => `${safe(name)}: ${code(run)}`))],
    news: () => [t.newsh, t.newsp, NEWS.map(({ date, text: { en } }) => `<h2>${safe(en[0])}</h2><p><time>${date}</time> ${rich(en[1])}</p>`).join('')],
    about: () => [t.whyh, t.whyp, p(t.whyshare) + h(2, t.makeh) + pairs(t.make) + p(t.disc)],
  }[page]();
  return wrap(title, text, body, page === 'exams' ? pages : [...pages, ...examLinks(exams)]);
}

export interface ExamFiles { exam: Exam; notes: Notes; reference: Reference; lab?: Lab }

/** The pages of one exam, or one topic of its notes. "t" has the texts of the exam over the ones of the site. */
export function examOutline(page: Page, t: Text, { exam, notes, reference, lab }: ExamFiles, topic?: string): string {
  const names: Partial<Record<Page, string>> = { home: exam.name, mocks: t.mockh, topics: t.topich, tasks: t.handsh, notes: t.notesh, reference: t.refh, exam: t.examh };
  const menu = menuOf(lab ? { ...exam, tasks: lab.tasks } : exam, notes, reference);
  const nav = [link('./', t.nexams), ...menu.map(x => link(`./${exam.id}${x === 'home' ? '' : `-${x}`}`, x === 'home' ? `${exam.name}: ${exam.title}` : `${exam.name}: ${names[x]}`))];
  const toTopic = (x: string) => link(`./${nameOf({ page: 'notes', exam: exam.id, topic: x })}`, topicName(x));
  const domains = exam.domains.map(d => h(3, `${d.name} (${d.weight}%)`) + list(d.topics.map(x => safe(topicName(x))))).join('');
  if (topic) {
    const n = notes[topic], domain = exam.domains.find(d => d.topics.includes(topic))!, others = domain.topics.filter(x => x !== topic && notes[x]);
    return wrap(`${exam.name}: ${topicName(topic)}`, n?.summary.en ?? t.nonotes, (n ? h(2, t.noteexam) + list(n.exam.map(x => rich(x.en))) + h(2, t.noteconcepts) + n.concepts.map(c => h(3, c.term.en) + p(c.text.en)).join('') : '')
      + h(2, t.linksh) + list((exam.study?.[topic] ?? []).map(([name, url]) => link(url, name))) + (others.length ? h(2, domain.name) + list(others.map(toTopic)) : ''), nav);
  }
  const parts: Partial<Record<Page, () => [text: string, body: string]>> = {
    home: () => [t.intro, h(2, t.domh) + domains],
    mocks: () => [t.mockp, Object.values(t.mocks).map(([name, text]) => h(2, name) + p(text)).join('')],
    topics: () => [t.topicp, domains],
    // The solutions stay out: on the page they are closed until the person asks for them.
    tasks: () => [t.handsp, (lab?.tasks ?? []).map(x => h(2, x.title) + p(`${x.domain}. ${t.labmeta(x.minutes, x.points)}`) + x.statement).join('\n')],
    // Each topic has a page of its own with the whole text.
    notes: () => [t.notesp, exam.domains.map(d => h(2, `${d.name} (${d.weight}%)`) + d.topics.filter(x => notes[x]).map(x => `<h3>${toTopic(x)}</h3>` + p(notes[x].summary.en)).join('')).join('\n')],
    reference: () => [t.refp,
      h(2, t.failh) + list(reference.failures.map(x => `<b>${safe(x.sign)}</b>: ${rich(x.text.en)} ${code(x.run)}`))
      + h(2, t.cmdh) + reference.commands.map(x => h(3, x.title.en) + list(x.items.map(y => `${code(y.run)}: ${rich(y.text.en)}`))).join('')
      + h(2, t.numh) + list(reference.numbers.map(x => `<b>${safe(x.value)}</b>: ${rich(x.text.en)}`))
      + (t.conf.length ? h(2, t.confh) + list(t.conf.map(([name, text]) => `<b>${safe(name)}</b>: ${rich(text)}`)) : '')],
    exam: () => [t.examp(exam.name), list(t.facts.map(([value, text]) => `<b>${safe(value)}</b> ${safe(text)}`)) + h(2, t.domh) + domains + h(2, t.rulesh) + t.rules.map(([name, items]) => h(3, name) + list(items.map(rich))).join('') + h(2, t.linksh) + list(t.links.map(([name, url]) => link(url, name)))],
  };
  const [text, body] = parts[page]!();
  return wrap(page === 'home' ? t.ttl(exam.name) : `${exam.name}: ${names[page]}`, text, body, nav);
}
