// Lets an AI model read questions to review them, and record the ones it found right. People use "npm run review".
//   node scripts/ai-review.mjs list <exam> [mock, topic or ids...] [--without "<model>"] [--ids | --blind]
//   node scripts/ai-review.mjs record <exam> "<model>" <id@version...>
// "--blind" shows only the question and its answers, in alphabetical order, to answer it before seeing which one is right.
// "list" gives each question a version, made from its content. "record" refuses a question whose content is another by now,
// so a model is never named on something it did not read. Nothing here touches "reviewedBy": only people verify.
import { createHash } from 'node:crypto';
import { stringify } from 'yaml';
import { CONTENT, questionPath, readExam, readYaml, stored, writeYaml } from './content.mjs';
import { questionProblems } from './rules.mjs';

const root = process.env.CONTENT_DIR ? process.env.CONTENT_DIR.replace(/\/?$/, '/') : CONTENT;
const stop = message => { console.error(message); process.exit(1); };
const FIELDS = ['topic', 'question', 'correct', 'wrong', 'explanation', 'whyNot', 'source'];
const content = q => Object.fromEntries(FIELDS.filter(f => q[f] !== undefined).map(f => [f, q[f]]));
const version = q => createHash('sha256').update(JSON.stringify(FIELDS.map(f => q[f] ?? null))).digest('hex').slice(0, 8);

const [action, examId, ...rest] = process.argv.slice(2);
const exams = readYaml(`${root}index.yaml`).filter(e => !e.soon && !e.lab).map(e => e.id);
if (!['list', 'record'].includes(action)) stop('Use "list" or "record". The first lines of this file show how.');
if (!exams.includes(examId)) stop(`Unknown exam "${examId ?? ''}". Exams with questions: ${exams.join(', ')}`);
const { exam, questions } = readExam(root, examId);
const all = exam.domains.flatMap(d => questions[d.file].map(q => ({ ...q, file: d.file })));

if (action === 'list') {
  const at = rest.indexOf('--without'), model = at < 0 ? '' : rest.splice(at, 2)[1];
  if (at >= 0 && !model) stop('--without needs the name of a model');
  const short = rest.includes('--ids'), blind = rest.includes('--blind'), wanted = rest.filter(r => !['--ids', '--blind'].includes(r));
  for (const w of wanted) if (!all.some(q => [q.id, q.set, q.topic].includes(w))) stop(`Nothing in ${examId} is called "${w}"`);
  const list = all.filter(q => (!wanted.length || wanted.some(w => [q.id, q.set, q.topic].includes(w))) && !(model && q.aiReviewedBy?.includes(model)));
  // Who reviewed a question before is left out, so it does not influence the next review.
  for (const q of list) console.log(short ? `${q.id}@${version(q)}` : `--- ${q.id}@${version(q)}\n${stringify(blind ? { question: q.question, answers: [q.correct, ...q.wrong].sort() } : content(q), { lineWidth: 0 })}`);
  console.error(`${list.length} questions`);
} else {
  const [model, ...refs] = rest;
  if (!model?.trim() || /@/.test(model) || !refs.length) stop('Needs the name of the model, then the questions as id@version');
  // Checks everything before it writes anything.
  const next = refs.map(ref => {
    const [id, seen] = ref.split('@'), q = all.find(x => x.id === id);
    if (!q) stop(`Unknown question "${id}". Nothing was recorded.`);
    if (seen !== version(q)) stop(`${id} is not the version you read. Read it again. Nothing was recorded.`);
    const { file, ...rest } = q, changed = { ...rest, aiReviewedBy: [...new Set([...(q.aiReviewedBy ?? []), model.trim()])] };
    const problems = questionProblems(changed);
    if (problems.length) stop(`${id}: ${problems.join('. ')}. Nothing was recorded.`);
    return [questionPath(root, examId, file, id), changed];
  });
  for (const [path, q] of next) writeYaml(path, stored(q));
  console.log(`${next.length} questions recorded as reviewed by ${model.trim()}.`);
}
