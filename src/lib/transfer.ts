// Export and import of the progress in one exam. The path of the person goes with it, when they have one.
import { isMock, mockNames } from './engine';
import { readResults } from './lab';
import { readPath } from './path';
import { stepsOf } from './plan';
import type { Bank, Before, Exam, Path, Progress, Run } from './types';
import { complete } from './storage';
import { parseDay } from './util';

const VERSION = 2; // version 1 had no "exam": it was always the KCNA

/** Without a "path", the one in the browser stays as it is. */
export interface Saved { progress: Progress; run: Run | null; path?: Path }
export type Import = { ok: true; saved: Saved } | { ok: false; from?: string };

// The second name is the old one of this site: its exports still work.
const APPS = ['sea-trials', 'cluster-mocks'];
export const exportText = (exam: Exam, { progress, run, path }: Saved) =>
  JSON.stringify({ app: 'sea-trials', version: VERSION, exam: exam.id, saved: new Date().toISOString(), ...progress, run, ...(path?.exams.length ? { path } : {}) });

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isInt = (x: unknown, min: number, max: number): x is number => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;

const isMistake = (x: unknown): x is string => typeof x === 'string' && /^(\d{4}-\d{2}-\d{2})?$/.test(x);

/** Imported data comes from outside: keep only known ids and values of the expected type. "exams" are the ids that a path can have. */
export function importText(exam: Exam, bank: Bank, text: string, exams: string[]): Import {
  let d: unknown;
  try { d = JSON.parse(text.trim()); } catch { return { ok: false }; }
  if (!isObject(d) || !APPS.includes(d.app as string) || !isInt(d.version, 1, VERSION) || !isObject(d.answers) || !isObject(d.steps) || !Array.isArray(d.tries)) return { ok: false };
  const from = d.version === 1 ? 'kcna' : String(d.exam);
  if (from !== exam.id) return { ok: false, from };
  const lab = readResults(exam, d.lab), path = readPath(d.path, exams);
  const steps = d.steps, studied = isObject(d.studied) ? d.studied : {}, topics = exam.domains.flatMap(x => x.topics);
  return {
    ok: true,
    saved: {
      progress: complete({
        stage: d.stage === 'study' || d.stage === 'test' ? d.stage : '',
        studied: Object.fromEntries(topics.filter(t => typeof studied[t] === 'boolean').map(t => [t, studied[t] as boolean])),
        answers: Object.fromEntries(Object.entries(d.answers).filter((e): e is [string, boolean] => Object.hasOwn(bank, e[0]) && typeof e[1] === 'boolean')),
        steps: Object.fromEntries(stepsOf(exam).filter(s => steps[s] === true).map(s => [s, true])),
        ...(Object.keys(lab).length ? { lab } : {}),
        tries: d.tries.filter(t => isObject(t) && typeof t.kind === 'string' && isMock(exam, t.kind) && isInt(t.of, 1, 2000) && isInt(t.right, 0, t.of) && isInt(t.at, 0, 8e15))
          .slice(-200).map(({ kind, right, of, at, fresh, freshRight }) => ({ kind, right, of, at, ...(isInt(fresh, 0, of) && isInt(freshRight, 0, fresh) ? { fresh, freshRight } : {}) })),
        ...(isObject(d.mistakes) ? { mistakes: Object.fromEntries(Object.entries(d.mistakes).filter((e): e is [string, string] => Object.hasOwn(bank, e[0]) && isMistake(e[1]))) } : {}),
        date: typeof d.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date) && !isNaN(parseDay(d.date).getTime()) ? d.date : '',
      }),
      run: readRun(exam, bank, d.run),
      ...(path.exams.length ? { path } : {}),
    },
  };
}

/** A saved run, or null when anything in it is not what we expect. Also used for what is in the browser's storage. */
export function readRun(exam: Exam, bank: Bank, r: unknown): Run | null {
  if (!isObject(r) || !Array.isArray(r.ids) || !r.ids.length || r.ids.length > 2000) return null;
  const n = r.ids.length, list = (x: unknown, ok: (item: unknown) => boolean): boolean => Array.isArray(x) && x.length === n && x.every(ok);
  const kinds = [...mockNames(exam), ...exam.domains.map(d => d.id), 'err', ...Object.values(bank).map(q => q.topic)];
  const ok = typeof r.kind === 'string' && kinds.includes(r.kind)
    && list(r.ids, id => typeof id === 'string' && Object.hasOwn(bank, id))
    && list(r.order, o => Array.isArray(o) && [...o].sort().join() === '0,1,2,3')
    && list(r.picked, p => p === null || isInt(p, 0, 3))
    && list(r.flags, f => typeof f === 'boolean')
    && isInt(r.at, 0, n - 1) && typeof r.ms === 'number' && r.ms <= exam.minutes * 6e4;
  if (!ok) return null;
  const { kind, ids, order, picked, flags, at, ms } = r as unknown as Run;
  const spent = list(r.spent, t => typeof t === 'number' && t >= 0 && t < 1e8) ? (r.spent as number[]) : undefined;
  // Only the questions of this run, and only values that the progress can have.
  const before = isObject(r.before) ? Object.fromEntries(Object.entries(r.before).filter((e): e is [string, Before] => ids.includes(e[0]) && isObject(e[1])
    && ['undefined', 'boolean'].includes(typeof e[1].answer) && (e[1].mistake === undefined || isMistake(e[1].mistake))).map(([id, { answer, mistake }]) => [id, { answer, mistake }])) : undefined;
  return { kind, exam: isMock(exam, kind), ids, order, picked, flags, at, ms, spent, ...(before ? { before } : {}) };
}
