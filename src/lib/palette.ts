// The quick search (⌘K / Ctrl+K): everything you can open, and the search over it. Nothing here touches the page.
import { finder } from './find';
import { menuOf } from './plan';
import type { ByLang, Exam, Notes, Page, Reference, SitePage, Text } from './types';
import { topicName } from './util';

/** Where an entry leads: a page, maybe one part of it (a topic, a section) and one item in it, or a mock or practice to start. */
export type Target = { page: Page; part?: string; item?: string } | { begin: string };
export type Group = 'page' | 'mock' | 'task' | 'practice' | 'topic' | 'concept' | 'ref';
export interface Entry { group: Group; title: string; text: string; to: Target }

const NAMES: Record<Exclude<Page, SitePage>, keyof Text> = { home: 'nhome', mocks: 'nmocks', topics: 'ntopics', tasks: 'ntasks', notes: 'nnotes', reference: 'nreference', exam: 'nexam' };

/** Every entry, in the order they are shown when nothing is typed. */
export function entries(exam: Exam, t: Text, notes: Notes, ref: Reference, say: (x: ByLang) => string): Entry[] {
  const list: Entry[] = [];
  for (const page of menuOf(exam, notes, ref)) list.push({ group: 'page', title: t[NAMES[page as keyof typeof NAMES]] as string, text: '', to: { page } });
  for (const task of exam.tasks ?? []) list.push({ group: 'task', title: task.title, text: task.domain, to: { page: 'tasks', part: task.id } });
  for (const [kind, [name, text]] of Object.entries(t.mocks)) list.push({ group: 'mock', title: name, text, to: { begin: kind } });
  if (!exam.tasks) list.push({ group: 'practice', title: t.err, text: '', to: { begin: 'err' } });
  const topics = exam.domains.flatMap(d => d.topics.map(topic => ({ topic, domain: d.name })));
  for (const { topic, domain } of topics) list.push({ group: 'topic', title: topicName(topic), text: notes[topic] ? `${domain}. ${say(notes[topic].summary)}` : domain, to: { page: 'notes', part: topic } });
  if (!exam.tasks) for (const { topic } of topics) list.push({ group: 'practice', title: `${t.practice}: ${topicName(topic)}`, text: '', to: { begin: topic } });
  for (const { topic } of topics) notes[topic]?.concepts.forEach((c, i) => list.push({ group: 'concept', title: say(c.term), text: `${topicName(topic)}. ${say(c.text)}`, to: { page: 'notes', part: topic, item: `c${i}` } }));
  t.conf.forEach(([terms, text], i) => list.push({ group: 'ref', title: terms, text, to: { page: 'reference', part: 'mixed', item: `${i}` } }));
  ref.failures.forEach((f, i) => list.push({ group: 'ref', title: f.sign, text: `${say(f.text)} ${f.run}`, to: { page: 'reference', part: 'failures', item: `${i}` } }));
  ref.commands.forEach((g, gi) => g.items.forEach((c, i) => list.push({ group: 'ref', title: c.run, text: say(c.text), to: { page: 'reference', part: 'commands', item: `${gi}-${i}` } })));
  ref.numbers.forEach((n, i) => list.push({ group: 'ref', title: n.value, text: say(n.text), to: { page: 'reference', part: 'numbers', item: `${i}` } }));
  t.labs.forEach((text, i) => list.push({ group: 'ref', title: text, text: exam.labs[i], to: { page: 'reference', part: 'labs', item: `${i}` } }));
  return list;
}

/** The entries that have every word, those with the words in the title first. With nothing typed: the pages, and the mocks or tasks. */
export function search(list: Entry[], words: string, max = 40): Entry[] {
  if (!words.trim()) return list.filter(e => e.group === 'page' || e.group === 'mock' || e.group === 'task');
  const found = finder(words), inTitle = (e: Entry) => (found(e.title) ? 0 : 1);
  return list.filter(e => found(e.title, e.text)).map((e, i) => ({ e, i, rank: inTitle(e) })).sort((a, b) => a.rank - b.rank || a.i - b.i).slice(0, max).map(x => x.e);
}
