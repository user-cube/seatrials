// The results of the hands-on tasks, from the file that "seatrials results" saves.
import type { Domain, Exam, Progress, Task, TaskResult } from './types';
import { sum } from './util';

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isInt = (x: unknown, min: number, max: number): x is number => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;

/** Comes from outside: keep only the tasks of this exam, and results that make sense. */
export function readResults(exam: Exam, from: unknown): Record<string, TaskResult> {
  if (!isObject(from)) return {};
  return Object.fromEntries((exam.tasks ?? []).flatMap(({ id }) => {
    const r = Object.hasOwn(from, id) ? from[id] : null;
    if (!isObject(r) || !isInt(r.total, 1, 1000) || !isInt(r.points, 0, r.total) || typeof r.seconds !== 'number' || !(r.seconds >= 0 && r.seconds < 1e8)) return [];
    return [[id, { points: r.points, total: r.total, seconds: Math.round(r.seconds) }]];
  }));
}

/** The results for this exam in the text of a file, or null when it is not a file of the tool. It can have none. */
export function labText(exam: Exam, text: string): Record<string, TaskResult> | null {
  let d: unknown;
  try { d = JSON.parse(text.trim()); } catch { return null; }
  return isObject(d) && d.app === 'seatrials-lab' && d.version === 1 && isObject(d.tasks) ? readResults(exam, d.tasks) : null;
}

export const isSolved = (r: TaskResult) => r.points === r.total;

/** Adds the results to the progress. What the person marked as solved stays. */
export const addResults = (progress: Progress, lab: Record<string, TaskResult>): Progress => ({
  ...progress, lab: { ...progress.lab, ...lab },
  steps: { ...progress.steps, ...Object.fromEntries(Object.entries(lab).filter(([, r]) => isSolved(r)).map(([id]) => [id, true])) },
});

/** The points of a task that the person has. The total in the file can be from another version of the task. */
export const pointsOf = (progress: Progress, task: Task): number => {
  const r = progress.lab?.[task.id];
  return progress.steps[task.id] ? task.points : r ? Math.min(task.points, Math.round((r.points / r.total) * task.points)) : 0;
};

export interface Practice { task: Task; why: 'points' | 'slow' | 'new'; result?: TaskResult }

/**
 * What to practice next, at most three tasks: the ones that lack points, then the ones that took longer than they should,
 * then new ones. In each group, what costs the most in the exam comes first.
 */
export function practiceNext(exam: Exam, progress: Progress): Practice[] {
  const tasks = exam.tasks ?? [], of = (d: Domain) => tasks.filter(t => t.domain === d.name);
  const weight = (t: Task) => exam.domains.find(d => d.name === t.domain)?.weight ?? 0;
  const missing = Object.fromEntries(exam.domains.map(d => [d.name, d.weight * (1 - sum(of(d).map(t => pointsOf(progress, t))) / (sum(of(d).map(t => t.points)) || 1))]));
  const result = (t: Task) => progress.lab?.[t.id];
  const sorted = (why: Practice['why'], ok: (t: Task, r?: TaskResult) => boolean, cost: (t: Task) => number): Practice[] =>
    tasks.filter(t => ok(t, result(t))).sort((a, b) => cost(b) - cost(a)).map(task => ({ task, why, result: result(task) }));
  return [
    ...sorted('points', (t, r) => !!r && !progress.steps[t.id], t => weight(t) * (1 - result(t)!.points / result(t)!.total)),
    ...sorted('slow', (t, r) => !!r && isSolved(r) && r.seconds > t.minutes * 60, t => result(t)!.seconds / t.minutes),
    ...sorted('new', (t, r) => !r && !progress.steps[t.id], t => missing[t.domain]),
  ].slice(0, 3);
}
