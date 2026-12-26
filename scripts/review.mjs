// A page on your own computer to review questions. Run: npm run review
// It reads and writes the questions in content/. Nothing here is published with the site.
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { CONTENT, questionPath, readExam, readYaml, setOf, stored, tidy, writeYaml } from './content.mjs';
import { isUser, LANGS, questionProblems } from './rules.mjs';

const root = process.env.CONTENT_DIR ? process.env.CONTENT_DIR.replace(/\/?$/, '/') : CONTENT;
const port = Number(process.env.PORT ?? 4180);
const exams = () => readYaml(`${root}index.yaml`).filter(e => !e.soon && !e.lab);

function all() {
  return exams().flatMap(({ id }) => {
    const { exam, questions } = readExam(root, id);
    return exam.domains.flatMap(d => questions[d.file].map(q => ({ ...q, exam: exam.name, examId: id, domain: d.name })));
  });
}

// What a reviewer can change. Anything else in the request is ignored.
const FIELDS = ['question', 'correct', 'wrong', 'explanation', 'whyNot', 'source'];

/** action: "save" keeps the changes, "verify" also adds the reviewer, "unverify" takes the reviewer out. */
function save({ examId, id, action, user, changes }) {
  if (!exams().some(e => e.id === examId)) return { problems: ['unknown exam'] };
  if (!['save', 'verify', 'unverify'].includes(action)) return { problems: ['unknown action'] };
  if (action !== 'save' && !isUser(user ?? '')) return { problems: ['needs a GitHub user name'] };
  const { exam, questions } = readExam(root, examId);
  // Each question is one file, named after its id.
  for (const { file } of exam.domains) {
    const path = questionPath(root, examId, file, String(id));
    if (!/^[a-z0-9]+-\d+$/.test(String(id)) || !existsSync(path)) continue;
    const before = tidy({ ...readYaml(path), id, set: setOf(id) }), next = { ...before };
    for (const f of FIELDS) if (changes && f in changes) next[f] = changes[f];
    if (!Object.keys(next.whyNot ?? {}).length) delete next.whyNot;
    // A changed question is no longer the one that people and AI models checked.
    const content = q => JSON.stringify(FIELDS.map(f => q[f] ?? null));
    const same = content(next) === content(before);
    let by = same ? before.reviewedBy : [];
    if (!same) delete next.aiReviewedBy;
    if (action !== 'save') by = by.filter(u => u.toLowerCase() !== user.toLowerCase());
    next.reviewedBy = action === 'verify' ? [...by, user] : by;
    const problems = questionProblems(next);
    if (questions[file].some(q => q.id !== id && q.question.toLowerCase() === String(next.question).toLowerCase())) problems.push('another question has the same text');
    if (problems.length) return { problems };
    writeYaml(path, stored(next));
    return { question: tidy(next) };
  }
  return { problems: ['unknown question'] };
}

const server = createServer(async (req, res) => {
  const send = (status, type, body) => { res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-frame-options': 'DENY' }); res.end(body); };
  const json = (status, body) => send(status, 'application/json', JSON.stringify(body));
  // Other web pages open in the same browser must not reach this server.
  const own = [`localhost:${port}`, `127.0.0.1:${port}`];
  if (!own.includes(req.headers.host) || (req.headers.origin && !own.includes(req.headers.origin.replace('http://', '')))) return json(403, { problems: ['not allowed'] });
  try {
    if (req.method === 'GET' && req.url === '/') return send(200, 'text/html; charset=utf-8', readFileSync(new URL('./review.html', import.meta.url)));
    if (req.method === 'GET' && req.url === '/questions') return json(200, { langs: LANGS, questions: all() });
    if (req.method === 'POST' && req.url === '/save' && req.headers['content-type'] === 'application/json') {
      let body = ''; for await (const chunk of req) if ((body += chunk).length > 1e5) return json(413, { problems: ['too long'] });
      const result = save(JSON.parse(body));
      return json(result.problems ? 400 : 200, result);
    }
    json(404, { problems: ['not found'] });
  } catch (e) { json(500, { problems: [e.message] }); }
});
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use. Try: PORT=4181 npm run review` : e.message); process.exit(1); });
server.listen(port, '127.0.0.1', () => console.log(`Review the questions at http://localhost:${port}\nChanges go straight to the files in content. Press Ctrl+C to stop.`));
