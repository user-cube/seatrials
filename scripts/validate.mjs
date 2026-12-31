// Checks every exam and its questions, in the files made from content/. Run: npm run questions
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { LANGS, questionProblems, text } from './rules.mjs';
const errors = [], site = new URL('../public/', import.meta.url);
const read = p => JSON.parse(readFileSync(new URL(p, site), 'utf8'));
const index = read('exams/index.json');
for (const dir of readdirSync(new URL('../content/', import.meta.url), { withFileTypes: true })) if (dir.isDirectory() && !index.some(e => e.id === dir.name)) errors.push(`${dir.name}: not listed in content/index.yaml`);

for (const entry of index) {
  // "soon" exams only show a card, so they have no files yet.
  if (entry.soon) { if (!text(entry.name) || !text(entry.title)) errors.push(`${entry.id}: needs a name and a title`); continue; }
  if ('maturity' in entry && !['alpha', 'beta'].includes(entry.maturity)) errors.push(`${entry.id}: "maturity" must be alpha or beta, or left out`);
  if ('review' in entry && entry.review !== true) errors.push(`${entry.id}: "review" must be true, or left out`);
  const exam = read(`exams/${entry.id}/exam.json`), fail = m => errors.push(`${entry.id}: ${m}`);
  if (!/^[a-z0-9]+$/.test(entry.id) || ['exams', 'kubestronaut', 'map', 'labs', 'news', 'about', 'home', 'mocks', 'topics', 'tasks', 'notes', 'reference', 'exam'].includes(entry.id)) fail('id must be lowercase letters and digits, and not a page name');
  for (const k of ['id', 'name', 'title']) if (exam[k] !== entry[k]) fail(`"${k}" differs between index.yaml and exam.yaml`);
  if (!(exam.price > 0)) fail('"price" must be the price in dollars of the exam alone');
  const mocks = Object.keys(exam.text.en.mocks).filter(m => m !== 'mix' && m !== 'all');
  if (exam.domains.reduce((n, d) => n + d.weight, 0) !== 100) fail('domain weights must add up to 100');
  // A hands-on exam in alpha can start with only its topics, and get its tasks and its notes later. What it has is still checked.
  if ('fullNotes' in exam && !/^https:/.test(exam.fullNotes)) fail('"fullNotes" must be an https address');
  const early = entry.lab && entry.maturity === 'alpha' && (!read(`exams/${entry.id}/lab.json`).tasks.length || !Object.keys(read(`exams/${entry.id}/notes.json`)).length);
  if (entry.lab) {
    // Hands-on exams: the tasks come from lab.json, which the seatrials tool exports. "practice" says which tasks go with each topic.
    const { tasks } = read(`exams/${entry.id}/lab.json`), names = exam.domains.map(d => d.name), topics = exam.domains.flatMap(d => d.topics);
    if ((!tasks.length && !early) || new Set(tasks.map(t => t.id)).size !== tasks.length) fail('lab.json needs tasks with different ids');
    for (const t of tasks) if (![t.id, t.title, t.statement, t.solution].every(text) || !names.includes(t.domain) || !(t.minutes > 0) || t.checks.reduce((n, c) => n + c.points, 0) !== t.points) fail(`the task "${t.id}" is not complete, or its domain is not in exam.yaml`);
    for (const [topic, ids] of Object.entries(exam.practice ?? {})) { if (!topics.includes(topic)) fail(`practice: unknown topic "${topic}", in the topics of a task in lab.json`); for (const id of ids) if (!tasks.some(t => t.id === id)) fail(`practice.${topic}: unknown task "${id}"`); }
    for (const t of tasks) if (!Object.values(exam.practice ?? {}).flat().includes(t.id)) fail(`practice: the task "${t.id}" has no topics in lab.json`);
    if (exam.offline ? exam.docs : !exam.docs?.length || exam.docs.some(([name, url]) => !text(name) || !/^https:/.test(url))) fail('"docs" needs the sites that the exam can open, each with a name and an https address, or only "offline: true"');
    if ('questions' in exam || exam.domains.some(d => 'perMock' in d || 'file' in d)) fail('a hands-on exam has no "questions", "perMock" or "file"');
  } else {
    if (exam.domains.reduce((n, d) => n + d.perMock, 0) !== exam.questions) fail(`"perMock" must add up to ${exam.questions}`);
    for (const m of ['mock1', 'mock2', 'mix']) if (!exam.text.en.mocks[m]) fail(`the review plan needs "${m}"`);
  }
  for (const l of LANGS) {
    const t = exam.text[l] || {};
    for (const [k, v] of Object.entries(exam.text.en)) if (!t[k] || (Array.isArray(v) && v.length !== t[k].length)) fail(`text.${l}.${k} is missing or has a different length`);
    if (!t.facts?.some(([value]) => /\$|USD/.test(value) && value.replace(/\D/g, '') === String(exam.price))) fail(`text.${l}.facts must show the price in exam.yaml, $${exam.price}`);
    for (const [name, url] of t.courses || []) if (!text(name) || !/^https:/.test(url)) fail(`text.${l}.courses needs a name and an https address`);
  }
  for (const topic of exam.domains.flatMap(d => d.topics)) if (!exam.study?.[topic]?.length || exam.study[topic].some(([title, url]) => !text(title) || !/^https:/.test(url))) fail(`study.${topic} needs at least one official page, with a title and an https address`);
  if (!existsSync(new URL(`og-${entry.id}.png`, site))) fail(`needs an image for shared links: public/og-${entry.id}.png, 1200 by 630`);
  const ref = read(`exams/${entry.id}/reference.json`), both = (o, where) => { for (const l of LANGS) if (!text(o?.[l])) fail(`reference: ${where} is missing in "${l}"`); };
  const notes = read(`exams/${entry.id}/notes.json`), say = (o, where) => { for (const l of LANGS) if (!text(o?.[l])) fail(`notes: ${where} is missing in "${l}"`); };
  for (const topic of exam.domains.flatMap(d => d.topics)) {
    const n = notes[topic];
    if (!n && early) continue;
    if (!n?.concepts?.length || !n.exam?.length) { fail(`notes: ${topic} needs a summary, concepts and exam points`); continue; }
    say(n.summary, `${topic}, summary`);
    n.concepts.forEach((c, i) => { say(c.term, `${topic}, the name of concept ${i + 1}`); say(c.text, `${topic}, ${c.term?.en}`); });
    n.exam.forEach((p, i) => say(p, `${topic}, exam point ${i + 1}`));
  }
  for (const topic of Object.keys(notes)) if (!exam.domains.some(d => d.topics.includes(topic))) fail(`notes: unknown topic "${topic}"`);
  for (const f of ref.failures) { if (!text(f.sign) || !text(f.run)) fail('reference/failures.yaml: each failure needs "sign" and "run"'); both(f.text, f.sign); }
  for (const g of ref.commands) { both(g.title, 'the title of a group of commands'); for (const c of g.items) { if (!text(c.run)) fail('reference/commands.yaml: a command has no "run"'); both(c.text, c.run); } }
  for (const n of ref.numbers) { if (!text(n.value)) fail('reference/numbers.yaml: a number has no "value"'); both(n.text, n.value); }
  for (const part of ['failures', 'commands', 'numbers']) if (!(early && !ref[part].length) && (!ref.sources?.[part]?.length || ref.sources[part].some(([title, url]) => !text(title) || !/^https:/.test(url)))) fail(`reference/${part}.yaml: sources needs at least one official page`);
  for (const [part, list] of [['failures', ref.failures.map(f => f.sign)], ['commands', ref.commands.flatMap(g => g.items.map(c => c.run))], ['numbers', ref.numbers.map(n => n.value)]]) if (new Set(list).size !== list.length) fail(`reference/${part}.yaml has a repeated entry`);
  if (exam.labs.length !== exam.text.en.labs.length) fail('"labs" and text.en.labs must have the same length');
  if (entry.lab) { console.log(`${exam.name}: ${read(`exams/${entry.id}/lab.json`).tasks.length} tasks, ${exam.domains.flatMap(d => d.topics).length} topics, ${Object.keys(notes).length} with notes.`); continue; }
  const ids = new Set(), texts = new Set(); let total = 0, longest = 0, reviewed = 0, ai = 0;
  for (const d of exam.domains) {
    if (!/^[A-Za-z]+$/.test(d.id)) fail(`domain id "${d.id}" must use letters only`);
      const count = {};
    for (const q of read(`exams/${entry.id}/${d.file}.json`)) {
      const bad = m => fail(`${q.id}: ${m}`);
      total++; count[q.set] = (count[q.set] || 0) + 1;
      if (![...mocks, 'practice'].includes(q.set) || !new RegExp(`^${q.set}-\\d+$`).test(q.id)) bad('the file name must be "<set>-<number>.yaml", with a known set');
      if (ids.has(q.id)) bad('duplicate id'); ids.add(q.id);
      if (text(q.question)) { if (texts.has(q.question.toLowerCase())) bad('duplicate question'); texts.add(q.question.toLowerCase()); }
      if (!d.topics.includes(q.topic)) bad(`unknown topic "${q.topic}"`);
      for (const problem of questionProblems(q)) bad(problem);
      if (Array.isArray(q.wrong) && q.correct?.length > Math.max(...q.wrong.map(w => w.length))) longest++;
      if (q.reviewedBy?.length) reviewed++;
      if (q.aiReviewedBy) ai++;
    }
    for (const m of mocks) if (count[m] !== d.perMock) fail(`${d.file}: ${m} has ${count[m] || 0} questions, expected ${d.perMock}`);
  }
  // If the correct answer is usually the longest one, people learn to guess instead of learning the topic.
  if (longest / total > .4) fail(`the correct answer is the longest in ${longest} of ${total} questions; keep it under 40%`);
  console.log(`${exam.name}: ${total} questions. Correct answer is the longest in ${Math.round(longest / total * 100)}%. Reviewed by people: ${reviewed}, by AI: ${ai}.`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('OK');
