import { expect, test } from 'vitest';
import { applyResult, isNew, isTimed, isStudied, lastNew, mistakes, newRun, pick, record, resetMocks, topicScore, weakTopics } from '../../src/lib/engine';
import { bank, emptyProgress, exam } from './data';

const DAY = '2026-12-16';
const perDomain = (ids: string[]) => exam.domains.map(d => ids.filter(id => bank[id].domain === d.id).length);

test('every mock follows the weights of the exam', () => {
  for (const kind of ['mock1', 'mock2', 'mock3', 'mock4', 'mock5', 'mix']) expect(perDomain(pick(exam, bank, emptyProgress(), kind, DAY))).toEqual(exam.domains.map(d => d.perMock));
});
test('the final mock starts with mistakes and does not spoil mocks not taken yet', () => {
  const progress = emptyProgress();
  for (const id of pick(exam, bank, progress, 'mock1', DAY)) record(progress, id, id !== 'mock1-05', DAY);
  const ids = pick(exam, bank, progress, 'mix', DAY);
  expect(ids).toContain('mock1-05');
  expect(ids.filter(id => /^mock[2-5]/.test(id))).toEqual([]);
});
test('practice uses only practice questions', () => {
  for (const kind of ['F', 'A', 'security']) expect(pick(exam, bank, emptyProgress(), kind, DAY).every(id => bank[id].set === 'practice')).toBe(true);
  expect(pick(exam, bank, emptyProgress(), 'security', DAY).every(id => bank[id].topic === 'security')).toBe(true);
});
test('finishing a mock saves answers, the score and the review step', () => {
  const run = newRun(exam, bank, emptyProgress(), 'mock1', DAY);
  run.picked = run.ids.map((_, i) => (i < 45 ? 0 : 2));
  const after = applyResult(emptyProgress(), run, 1, DAY);
  expect(after.tries).toEqual([{ kind: 'mock1', right: 45, of: 60, at: 1, fresh: 60, freshRight: 45 }]);
  expect(Object.values(after.answers).filter(Boolean)).toHaveLength(45);
  expect(after.steps.mock1).toBe(true);
});
test('an unfinished mock does not complete the review step', () => {
  const run = newRun(exam, bank, emptyProgress(), 'mock1', DAY);
  run.picked[0] = 0;
  expect(applyResult(emptyProgress(), run, 1, DAY).steps.mock1).toBeUndefined();
});
test('weak topics count the share of wrong answers and the weight in the exam', () => {
  const of = (topic: string) => Object.values(bank).filter(q => q.set === 'mock1' && q.topic === topic);
  const answers = [...of('core-concepts').map((q): [typeof q, boolean] => [q, false]), ...of('storage').map((q): [typeof q, boolean] => [q, false]), ...of('security').map((q): [typeof q, boolean] => [q, true])];
  expect(weakTopics(exam, bank, answers).map(t => t.topic)).toEqual(['core-concepts', 'storage']);
});
test('a mistake needs two right answers on different days', () => {
  const p = emptyProgress(), id = 'mock1-01', due = (day: string) => mistakes(bank, p, day).due.length;
  record(p, id, false, '2026-12-16');
  record(p, id, true, '2026-12-16');
  record(p, id, true, '2026-12-16'); // the same day does not count twice
  expect([due('2026-12-16'), mistakes(bank, p, '2026-12-16').waiting, due('2026-12-17')]).toEqual([0, [id], 1]);
  record(p, id, false, '2026-12-17'); // wrong again: starts over
  record(p, id, true, '2026-12-18');
  expect(p.mistakes[id]).toBe('2026-12-18');
  record(p, id, true, '2026-12-20');
  expect(p.mistakes).toEqual({});
});
test('a question never missed does not become a mistake', () => {
  const p = emptyProgress();
  record(p, 'mock1-01', true, DAY);
  expect(p.mistakes).toEqual({});
});
test('a repeated mock is not a measure', () => {
  const take = (p: ReturnType<typeof emptyProgress>, kind: string, right: number) => { const run = newRun(exam, bank, p, kind, DAY); run.picked = run.ids.map((_, i) => (i < right ? 0 : 1)); return applyResult(p, run, 1, DAY); };
  let p = take(emptyProgress(), 'mock1', 30);
  p = take(p, 'mock1', 58);
  expect(p.tries.map(isNew)).toEqual([true, false]);
  expect(lastNew(p.tries)).toMatchObject({ right: 30 });
  p = take(p, 'mock2', 50);
  expect(lastNew(p.tries)).toMatchObject({ kind: 'mock2', right: 50 });
});
test('older scores: only the first time in each mock was new', () => {
  const t = (kind: string, right: number) => ({ kind, right, of: 60, at: 1 });
  expect(lastNew([t('mock1', 40), t('mock1', 59), t('mix', 60)])).toMatchObject({ right: 40 });
  expect(lastNew([t('mix', 60)])).toBeUndefined();
});
test('a topic is studied once all its practice questions are answered, unless it was unchecked by hand', () => {
  const p = emptyProgress(), ids = pick(exam, bank, p, 'storage', DAY);
  expect(topicScore(bank, p, 'storage')).toEqual({ total: ids.length, answered: 0, right: 0 });
  ids.slice(1).forEach((id, i) => record(p, id, i > 0, DAY));
  expect(isStudied(bank, p, 'storage')).toBe(false);
  record(p, ids[0], true, DAY);
  expect(topicScore(bank, p, 'storage')).toEqual({ total: ids.length, answered: ids.length, right: ids.length - 1 });
  expect(isStudied(bank, p, 'storage')).toBe(true);
  p.studied.storage = false;
  expect(isStudied(bank, p, 'storage')).toBe(false);
  p.studied.security = true;
  expect(isStudied(bank, p, 'security')).toBe(true);
});
test('the final boss has every question and no clock', () => {
  const run = newRun(exam, bank, emptyProgress(), 'all', DAY);
  expect(run.ids).toHaveLength(Object.keys(bank).length);
  expect(run.exam).toBe(true);
  expect(run.ms).toBe(0);
  expect([isTimed(exam, 'all'), isTimed(exam, 'mock1'), isTimed(exam, 'storage')]).toEqual([false, true, false]);
});
test('finishing any mock checks its step, even one added later', () => {
  const run = newRun(exam, bank, emptyProgress(), 'mock4', DAY);
  run.picked = run.ids.map(() => 0);
  expect(applyResult(emptyProgress(), run, 1, DAY).steps.mock4).toBe(true);
});

test('resetting a mock makes it new again and leaves the rest', () => {
  let progress = emptyProgress();
  record(progress, 'practice-01', false, DAY);
  for (const kind of ['mock1', 'mock2']) { const run = newRun(exam, bank, progress, kind, DAY); run.picked = run.ids.map(() => 2); progress = applyResult(progress, run, 1, DAY); }
  progress.steps.review1 = true;
  const one = resetMocks(exam, bank, progress, 'mock1');
  expect(one.tries.map(t => t.kind)).toEqual(['mock2']);
  expect(one.steps).toEqual({ mock2: true });
  expect([one.answers, one.mistakes].map(x => Object.keys(x).length)).toEqual([61, 61]);
  const all = resetMocks(exam, bank, progress);
  expect(all).toEqual({ ...emptyProgress(), answers: { 'practice-01': false }, mistakes: { 'practice-01': '' } });
  expect(progress.tries).toHaveLength(2); // the old one stays, for the Undo
});
