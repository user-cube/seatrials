// The path of a person: the certifications they want, in their order. Nothing here touches the page or the storage.
import type { Path } from './types';

export const emptyPath = (): Path => ({ exams: [], passed: [] });

/** A saved or imported path comes from outside: keep each known exam once, and only passed exams that are on the path. */
export function readPath(saved: unknown, known: string[]): Path {
  const { exams, passed } = (saved && typeof saved === 'object' ? saved : {}) as Record<string, unknown>;
  const kept = Array.isArray(exams) ? [...new Set(exams)].filter((id): id is string => known.includes(id as string)) : [];
  return { exams: kept, passed: Array.isArray(passed) ? kept.filter(id => passed.includes(id)) : [] };
}

/** Adds exams at the end, without the ones already there. */
export const addTo = (path: Path, ids: string[]): Path => ({ ...path, exams: [...new Set([...path.exams, ...ids])] });
export const removeFrom = (path: Path, id: string): Path => ({ exams: path.exams.filter(x => x !== id), passed: path.passed.filter(x => x !== id) });
/** Moves an exam one place up (-1) or down (1). At the ends nothing changes. */
export function moveIn(path: Path, id: string, by: -1 | 1): Path {
  const from = path.exams.indexOf(id), to = from + by, exams = [...path.exams];
  if (from < 0 || to < 0 || to >= exams.length) return path;
  [exams[from], exams[to]] = [exams[to], exams[from]];
  return { ...path, exams };
}
export const markPassed = (path: Path, id: string, done: boolean): Path => ({ ...path, passed: path.exams.filter(x => (x === id ? done : path.passed.includes(x))) });
/** The first exam not passed yet, or undefined when there is none. */
export const nextOn = (path: Path) => path.exams.find(id => !path.passed.includes(id));

/** The Linux Foundation asks for the first exam before the second one. */
const BEFORE: Record<string, string> = { cks: 'cka' };
/** The exam that this one still needs, when the path does not have it before. */
export function missingBefore(path: Path, id: string): string | undefined {
  const needs = BEFORE[id];
  if (!needs || path.passed.includes(id) || path.passed.includes(needs)) return;
  const at = path.exams.indexOf(needs);
  return at < 0 || at > path.exams.indexOf(id) ? needs : undefined;
}
