import type { Progress, Stage } from './types';
import { parseDay, today } from './util';

/** The review steps, in order. The site tests and reviews: it gives no days, because how long studying takes depends on the person. */
export const STEPS = ['mock1', 'review1', 'mock2', 'review2', 'mix', 'last'] as const;
export type Step = (typeof STEPS)[number];
export const isReview = (step: Step) => step === 'review1' || step === 'review2';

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
