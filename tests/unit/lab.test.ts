import { expect, test } from 'vitest';
import { addResults, labText, pointsOf, practiceNext } from '../../src/lib/lab';
import { exportText, importText } from '../../src/lib/transfer';
import type { Exam, Task } from '../../src/lib/types';
import { emptyProgress, exam as quiz } from './data';

const task = (id: string, domain: string): Task => ({ id, domain, title: id, minutes: 10, points: 10, checks: [], statement: '', solution: '' });
const exam: Exam = {
  ...quiz, id: 'cka', domains: [{ id: 'A', name: 'Big', weight: 70, topics: ['x'] }, { id: 'B', name: 'Small', weight: 30, topics: ['y'] }],
  tasks: [task('a1', 'Big'), task('a2', 'Big'), task('b1', 'Small'), task('b2', 'Small'), task('b3', 'Small')],
};
const file = (tasks: unknown, more = {}) => JSON.stringify({ app: 'seatrials-lab', version: 1, tasks, ...more });
const result = (points: number, seconds = 60) => ({ points, total: 10, seconds });

test('reads the results of this exam and drops the rest', () => {
  expect(labText(exam, file({ a1: { ...result(10), at: '2026-12-25T10:00:00Z' }, other: result(1), a2: { points: 11, total: 10, seconds: 1 }, b1: 'x', b2: { points: 1, total: 0, seconds: 1 }, b3: { points: 1, total: 2, seconds: -1 } }))).toEqual({ a1: result(10) });
  expect(labText(exam, file({}))).toEqual({});
});
test('refuses what is not a file of the tool', () => {
  for (const text of ['', 'nope', '[]', '{}', file([]), file({}, { version: 2 }), exportText(exam, { progress: emptyProgress(), run: null })]) expect(labText(exam, text)).toBeNull();
});
test('marks what is solved and keeps what the person marked', () => {
  const progress = addResults({ ...emptyProgress(), steps: { b1: true } }, { a1: result(10), a2: result(4), b1: result(2) });
  expect(progress.steps).toEqual({ a1: true, b1: true });
  expect(exam.tasks!.map(t => pointsOf(progress, t))).toEqual([10, 4, 10, 0, 0]);
  expect(importText(exam, {}, exportText(exam, { progress, run: null }), [])).toEqual({ ok: true, saved: { progress, run: null } });
});
test('says what to practice next: missing points, then slow ones, then new ones', () => {
  const next = (lab: Parameters<typeof addResults>[1]) => practiceNext(exam, addResults(emptyProgress(), lab)).map(p => `${p.task.id} ${p.why}`);
  expect(next({ b1: result(5), a1: result(5), b2: result(10, 1200) })).toEqual(['a1 points', 'b1 points', 'b2 slow']);
  expect(next({ a1: result(10) })).toEqual(['a2 new', 'b1 new', 'b2 new']);
  expect(next(Object.fromEntries(exam.tasks!.map(t => [t.id, result(10)])))).toEqual([]);
});
