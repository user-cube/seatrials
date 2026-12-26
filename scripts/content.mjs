// The exams are written in content/, as YAML, and the site reads them as JSON from public/exams/.
// This file turns one into the other. Run: npm run content. The build and the dev server run it too.
//
// content/
//   index.yaml                      the list of exams
//   <exam>/exam.yaml                domains, sources and plan
//   <exam>/text/<lang>.yaml         the texts of the exam pages, one file per language
//   <exam>/notes/<topic>.yaml       the notes of one topic
//   <exam>/reference/<part>.yaml    the quick reference: failures, commands and numbers, each with its sources
//   <exam>/questions/<file>/<set>/<id>.yaml   one question: its domain, its set (a mock or practice) and its id,
//                                   such as questions/fundamentals/mock1/mock1-03.yaml
//   <exam>/lab.json                 hands-on exams: exported by seatrials-lab, copied as it is. The topics of its
//                                   tasks make the practice of exam.json: topic -> the tasks that practise it
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse, stringify } from 'yaml';

export const CONTENT = fileURLToPath(new URL('../content/', import.meta.url));
const SITE = fileURLToPath(new URL('../public/exams/', import.meta.url));

/** The order of the fields of a question, in the files of the site and in content/. */
export const ORDER = ['id', 'set', 'topic', 'question', 'correct', 'wrong', 'explanation', 'whyNot', 'source', 'aiReviewedBy', 'reviewedBy'];

export const readYaml = path => parse(readFileSync(path, 'utf8'));
/** Long texts stay on one line, so a change shows as one changed line. */
export const writeYaml = (path, data) => writeFileSync(path, stringify(data, { lineWidth: 0 }));
const names = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(ext)).map(f => f.slice(0, -ext.length)).sort() : []);

export const setOf = id => id.replace(/-\d+$/, '');
export const questionPath = (root, examId, file, id) => `${root}${examId}/questions/${file}/${setOf(id)}/${id}.yaml`;

/** The ids of the questions of one domain: mocks in the order of the plan, practice last, and by number inside each. */
export function questionIds(root, examId, file, exam) {
  const order = [...Object.keys(exam.text?.en?.mocks ?? {}), 'practice'];
  const rank = s => (order.includes(s) ? order.indexOf(s) : order.length), num = id => Number(id.match(/\d+$/)?.[0] ?? 0);
  const dir = `${root}${examId}/questions/${file}/`;
  const sets = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name) : [];
  return sets.flatMap(s => names(`${dir}${s}/`, '.yaml').map(id => {
    if (setOf(id) !== s) throw new Error(`${dir}${s}/${id}.yaml: the name says ${setOf(id)}, the folder says ${s}`);
    return id;
  })).sort((a, b) => rank(setOf(a)) - rank(setOf(b)) || setOf(a).localeCompare(setOf(b)) || num(a) - num(b));
}

/** The questions of one domain, with their id and set, as the site reads them. */
export function readQuestions(root, examId, file, exam) {
  return questionIds(root, examId, file, exam).map(id => tidy({ ...readYaml(questionPath(root, examId, file, id)), id, set: setOf(id) }));
}

/** A question as it is kept in content/: without the id and the set, which come from the name of the file. */
export const stored = ({ id, set, ...q }) => tidy(q);

/** An exam at an early stage can be without its quick reference and its tasks: the site then says that they are still to come. */
const NOTHING = { sources: [], items: [] };
const PARTS = ['failures', 'commands', 'numbers'];

export const tidy = q => Object.fromEntries(ORDER.filter(k => k in q).map(k => [k, q[k]]).concat(Object.entries(q).filter(([k]) => !ORDER.includes(k))));

/** Reads one exam from content/, in the shape of the files of the site. */
export function readExam(root, id) {
  const dir = `${root}${id}/`, exam = readYaml(`${dir}exam.yaml`);
  exam.text = Object.fromEntries(names(`${dir}text/`, '.yaml').sort((a, b) => (a === 'en' ? -1 : b === 'en' ? 1 : a.localeCompare(b))).map(l => [l, readYaml(`${dir}text/${l}.yaml`)]));
  const topics = exam.domains.flatMap(d => d.topics), found = names(`${dir}notes/`, '.yaml');
  // Notes in the order of the topics, and any other file after them, so the checks can report it.
  const notes = Object.fromEntries([...topics.filter(t => found.includes(t)), ...found.filter(t => !topics.includes(t))].map(t => [t, readYaml(`${dir}notes/${t}.yaml`)]));
  const parts = Object.fromEntries(PARTS.map(p => [p, existsSync(`${dir}reference/`) ? readYaml(`${dir}reference/${p}.yaml`) : NOTHING]));
  const reference = { ...Object.fromEntries(PARTS.map(p => [p, parts[p].items])), sources: Object.fromEntries(PARTS.map(p => [p, parts[p].sources])) };
  const questions = Object.fromEntries(exam.domains.filter(d => d.file).map(d => [d.file, readQuestions(root, id, d.file, exam)]));
  const lab = existsSync(`${dir}lab.json`) ? `${dir}lab.json` : null;
  if (lab) {
    if (exam.practice) throw new Error(`${dir}exam.yaml: practice comes from the topics of the tasks in lab.json`);
    const tasks = JSON.parse(readFileSync(lab, 'utf8')).tasks;
    // Topics in the order of the domains, then any unknown one, so the checks can report it.
    const used = [...new Set(tasks.flatMap(t => t.topics ?? []))];
    exam.practice = Object.fromEntries([...topics.filter(t => used.includes(t)), ...used.filter(t => !topics.includes(t))].map(topic => [topic, tasks.filter(t => t.topics?.includes(topic)).map(t => t.id)]));
  }
  return { exam, notes, reference, questions, lab };
}

/** Writes public/exams/ from content/. It reads everything first, so a mistake in a file leaves the old files in place. */
export function build(root = CONTENT, out = SITE) {
  const index = readYaml(`${root}index.yaml`), files = [['index.json', index]], copies = [];
  for (const entry of index) {
    const { id, soon, lab: handsOn } = entry;
    if (soon || !existsSync(`${root}${id}/exam.yaml`)) continue;
    const { exam, notes, reference, questions, lab } = readExam(root, id);
    files.push([`${id}/exam.json`, exam], [`${id}/notes.json`, notes], [`${id}/reference.json`, reference]);
    for (const [file, list] of Object.entries(questions)) files.push([`${id}/${file}.json`, list]);
    for (const k of ['questions', 'minutes', 'pass', 'price']) if (k in exam) entry[k] = exam[k]; // to compare the exams
    if (!handsOn) {
      entry.bank = Object.values(questions).flat().length;
      entry.mocks = Object.keys(exam.text.en.mocks).filter(m => m !== 'mix' && m !== 'all').length;
    }
    if (handsOn) entry.tasks = lab ? JSON.parse(readFileSync(lab, 'utf8')).tasks.length : 0;
    if (lab) copies.push([lab, `${id}/lab.json`]);
    else if (handsOn) files.push([`${id}/lab.json`, { domains: [], tasks: [] }]);
  }
  rmSync(out, { recursive: true, force: true });
  for (const [path, data] of files) {
    mkdirSync(`${out}${path}`.replace(/[^/]+$/, ''), { recursive: true });
    writeFileSync(`${out}${path}`, JSON.stringify(data, null, 2) + '\n');
  }
  for (const [from, to] of copies) copyFileSync(from, `${out}${to}`);
  return files.length + copies.length;
}

/** Vite: write the files before the build, and again in the dev server when content/ changes. */
export function content() {
  return {
    name: 'content',
    buildStart() { build(); },
    configureServer(server) {
      server.watcher.add(CONTENT);
      server.watcher.on('all', (_, path) => {
        if (!path.startsWith(CONTENT)) return;
        try { build(); server.ws.send({ type: 'full-reload' }); } catch (e) { server.config.logger.error(`content: ${e.message}`); }
      });
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`Wrote ${build()} files to public/exams from content.`);
