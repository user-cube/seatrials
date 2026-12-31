// The rules of mocks and practice. Nothing here touches the page or the storage.
import type { Bank, Before, Exam, ExamEntry, Progress, Question, Run, Try } from './types';
import { pct, shuffle } from './util';

export const mockNames = (exam: Exam) => Object.keys(exam.text.en.mocks);
export const isMock = (exam: Exam, kind: string) => Object.hasOwn(exam.text.en.mocks, kind);

/** Saves one answer. "day" is today, as YYYY-MM-DD. */
export function record(progress: Progress, id: string, right: boolean, day: string) {
  progress.answers[id] = right;
  if (!right) progress.mistakes[id] = '';
  else if (progress.mistakes[id] === '') progress.mistakes[id] = day;
  else if (progress.mistakes[id] && progress.mistakes[id] !== day) delete progress.mistakes[id];
}
/** What is saved about a question now, and how to put it back. */
export const remember = (progress: Progress, id: string): Before => ({ ...(id in progress.answers ? { answer: progress.answers[id] } : {}), ...(id in progress.mistakes ? { mistake: progress.mistakes[id] } : {}) });
export function forget(progress: Progress, before: Record<string, Before> = {}) {
  for (const [id, { answer, mistake }] of Object.entries(before)) {
    if (answer === undefined) delete progress.answers[id]; else progress.answers[id] = answer;
    if (mistake === undefined) delete progress.mistakes[id]; else progress.mistakes[id] = mistake;
  }
}
/** The practice questions of a topic: how many there are, how many were answered, and how many of those were right. */
export function topicScore(bank: Bank, progress: Progress, topic: string) {
  const ids = Object.keys(bank).filter(id => bank[id].set === 'practice' && bank[id].topic === topic), seen = ids.filter(id => id in progress.answers);
  return { total: ids.length, answered: seen.length, right: seen.filter(id => progress.answers[id]).length };
}
/** A topic is studied when the person marks it, or when they have answered all its practice questions. A box they uncheck stays unchecked. */
export function isStudied(bank: Bank, progress: Progress, topic: string) {
  if (typeof progress.studied[topic] === 'boolean') return progress.studied[topic];
  const s = topicScore(bank, progress, topic);
  return s.total > 0 && s.answered === s.total;
}
/** Mistakes to practice now, and those already right today, which come back another day. */
export function mistakes(bank: Bank, progress: Progress, day: string) {
  const all = Object.keys(bank).filter(id => id in progress.mistakes);
  return { due: all.filter(id => progress.mistakes[id] !== day), waiting: all.filter(id => progress.mistakes[id] === day) };
}

/** A score measures what someone knows only when most of the questions are new to them. */
export const isNew = (t: Try) => (t.fresh ?? 0) >= t.of * 0.8;
/** Scores saved before we counted new questions: the first time in each mock was new, except in the final one. */
export function withFresh(tries: Try[]): Try[] {
  const seen = new Set<string>();
  return tries.map(t => {
    const first = !seen.has(t.kind) && t.kind !== 'mix' && t.kind !== 'all'; seen.add(t.kind);
    return t.fresh !== undefined ? t : { ...t, fresh: first ? t.of : 0, freshRight: first ? t.right : 0 };
  });
}
/** The last score that measures something, or undefined. */
export const lastNew = (tries: Try[]) => withFresh(tries).filter(isNew).at(-1);

/** The progress in one exam, without its files: the questions answered or the tasks solved, how many of them the exam has, and the share of right answers. */
export function overview(exam: ExamEntry, { answers, steps, tries }: Progress) {
  const count = exam.lab ? Object.entries(steps).filter(([id, done]) => done && id !== 'last').length : Object.keys(answers).length;
  return { count, of: (exam.lab ? exam.tasks : exam.bank) ?? 0, right: pct(Object.values(answers).filter(Boolean).length, count), last: lastNew(tries) };
}

/** The questions for a mock ("mock1", "mix", "all"), the mistakes ("err"), a domain or a topic. */
export function pick(exam: Exam, bank: Bank, progress: Progress, kind: string, day: string): string[] {
  const ids = Object.keys(bank);
  if (kind === 'mix') {
    // Missed, then unseen practice, then known. Questions from a mock not taken yet come last, so they are not spoiled.
    const rank = (id: string) => (id in progress.mistakes ? 0 : id in progress.answers ? 2 : bank[id].set === 'practice' ? 1 : 3);
    return exam.domains.flatMap(d => shuffle(ids.filter(id => bank[id].domain === d.id)).sort((a, b) => rank(a) - rank(b)).slice(0, d.perMock!));
  }
  if (kind === 'all') return ids;
  if (isMock(exam, kind)) return ids.filter(id => bank[id].set === kind);
  if (kind === 'err') return shuffle(mistakes(bank, progress, day).due).slice(0, 30);
  return ids.filter(id => bank[id].set === 'practice' && (bank[id].domain === kind || bank[id].topic === kind));
}

/** Every mock has the clock of the real exam, except "all", which has every question and no clock. */
export const isTimed = (exam: Exam, kind: string) => isMock(exam, kind) && kind !== 'all';

export function newRun(exam: Exam, bank: Bank, progress: Progress, kind: string, day: string): Run {
  const ids = shuffle(pick(exam, bank, progress, kind, day)), mock = isMock(exam, kind);
  return {
    kind, exam: mock, ids, order: ids.map(() => shuffle([0, 1, 2, 3])), picked: ids.map(() => null), flags: ids.map(() => false),
    at: 0, ms: isTimed(exam, kind) ? exam.minutes * 6e4 : 0, spent: mock ? ids.map(() => 0) : undefined,
  };
}

/** Progress after finishing a run. Practice answers were already saved one by one. */
export function applyResult(progress: Progress, run: Run, now: number, day: string): Progress {
  const next = structuredClone(progress);
  if (run.exam) {
    const fresh = run.picked.filter((_, i) => !(run.ids[i] in progress.answers));
    run.ids.forEach((id, i) => record(next, id, run.picked[i] === 0, day));
    next.tries.push({ kind: run.kind, right: run.picked.filter(p => p === 0).length, of: run.ids.length, at: now, fresh: fresh.length, freshRight: fresh.filter(p => p === 0).length });
  }
  if (run.exam && run.picked.every(p => p !== null)) next.steps[run.kind] = true;
  return next;
}

/** What is saved about one mock, or about all of them: its attempts, and the answers to its own questions. */
export function mockWork(exam: Exam, bank: Bank, progress: Progress, kind = '') {
  return {
    tries: progress.tries.filter(t => !kind || t.kind === kind).length,
    answers: Object.keys(progress.answers).filter(id => isMock(exam, bank[id]?.set) && (!kind || bank[id].set === kind)),
  };
}
/** Progress without one mock, or without any: it is new again. The practice questions stay, also those that a mixed mock asked. */
export function resetMocks(exam: Exam, bank: Bank, progress: Progress, kind = ''): Progress {
  const next = structuredClone(progress);
  next.tries = next.tries.filter(t => kind && t.kind !== kind);
  for (const id of mockWork(exam, bank, progress, kind).answers) { delete next.answers[id]; delete next.mistakes[id]; }
  for (const k of kind ? [kind] : mockNames(exam)) { delete next.steps[k]; delete next.steps[k.replace('mock', 'review')]; }
  return next;
}

export interface WeakTopic { topic: string; domain: string; total: number; wrong: number }

/** Up to three topics, ranked by the points they are likely to cost: share of wrong answers x questions about the topic in an exam. */
export function weakTopics(exam: Exam, bank: Bank, answers: [Question, boolean][]): WeakTopic[] {
  const first = mockNames(exam)[0], by: Record<string, WeakTopic> = {};
  for (const [q, ok] of answers) {
    const t = (by[q.topic] ??= { topic: q.topic, domain: q.domain, total: 0, wrong: 0 });
    t.total++; if (!ok) t.wrong++;
  }
  const inExam = (topic: string) => Object.values(bank).filter(q => q.set === first && q.topic === topic).length;
  const cost = (t: WeakTopic) => (t.wrong / t.total) * inExam(t.topic);
  return Object.values(by).filter(t => t.wrong).sort((a, b) => cost(b) - cost(a) || b.wrong - a.wrong).slice(0, 3);
}
