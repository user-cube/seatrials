import type { Exam, Notes, Page, Progress, Reference, SitePage, Stage, Task } from './types';
import { parseDay, today } from './util';

/** The pages outside the exams, in the order of the menu. */
export const SITE_PAGES: SitePage[] = ['exams', 'path', 'kubestronaut', 'map', 'labs', 'news', 'about'];
export const isSitePage = (page: string): page is SitePage => (SITE_PAGES as string[]).includes(page);
/** The pages of an exam, in the order of the menu. Each one has an address, also while it is empty. */
export const pagesOf = (handsOn: boolean): Page[] => (handsOn ? ['home', 'tasks', 'notes', 'reference', 'exam'] : ['home', 'mocks', 'topics', 'notes', 'reference', 'exam']);

/** The pages of an exam that have something to show. An exam at an early stage can have no tasks, notes or reference yet. */
export const menuOf = (exam: Exam, notes: Notes, ref: Reference): Page[] => pagesOf(!!exam.tasks).filter(page =>
  page === 'tasks' ? exam.tasks!.length : page === 'notes' ? Object.keys(notes).length : page === 'reference' ? exam.text.en.conf.length + ref.failures.length + ref.commands.length + ref.numbers.length + exam.labs.length : true);

/** The tasks of a hands-on exam as a plan, in the order of the Tasks page: by domain, as the exam lists them. */
export const planOf = (exam: Exam): Task[] => exam.domains.flatMap(d => (exam.tasks ?? []).filter(t => t.domain === d.name));

/** Mocks that are not a step of the plan: the mixed one comes last, and "all" is extra. */
export const EXTRA = ['mix', 'all'];
/**
 * The review steps, in order: each mock of the exam and a review after it, then the mixed mock and a last read.
 * In a hands-on exam, each task and then the last read.
 * The site tests and reviews: it gives no days, because how long studying takes depends on the person.
 */
export const stepsOf = (exam: Exam) => exam.tasks ? [...planOf(exam).map(t => t.id), 'last'] : [
  ...Object.keys(exam.text.en.mocks).filter(m => !EXTRA.includes(m)).flatMap(m => [m, m.replace('mock', 'review')]),
  'mix', 'last',
];
export const isReview = (step: string) => step.startsWith('review');

/** People who already took a mock before the site asked are testing. */
export const stageOf = (p: Progress): Stage | '' => p.stage || (p.tries.length ? 'test' : '');

/** Days until the exam, or -1 when there is no date or it has passed. */
export const daysLeft = (date: string) => (date ? Math.max(-1, Math.round((parseDay(date).getTime() - today().getTime()) / 864e5)) : -1);

export type Advice = 'today' | 'light' | 'first' | 'review' | 'low' | 'early' | 'studyShort' | 'studyLong';
/** What the days left are good for. A few days are enough to review, not to learn everything. */
export function adviceFor(stage: Stage, days: number, lastMock?: number): Advice | null {
  if (days < 0) return null;
  if (days === 0) return 'today';
  if (stage === 'study') return days < 14 ? 'studyShort' : 'studyLong';
  if (days >= 14) return 'early';
  if (lastMock !== undefined && lastMock < 60) return 'low';
  return days < 3 ? 'light' : lastMock === undefined ? 'first' : 'review';
}
