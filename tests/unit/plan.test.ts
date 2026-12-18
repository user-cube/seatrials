import { expect, test } from 'vitest';
import { adviceFor, daysLeft, stageOf, stepsOf } from '../../src/lib/plan';
import { isoDay } from '../../src/lib/util';
import { emptyProgress, exam } from './data';

test('a few days are for review, never for learning the subject', () => {
  expect([0, 1, 2, 3, 13, 14].map(d => adviceFor('test', d))).toEqual(['today', 'light', 'light', 'first', 'first', 'early']);
  expect([2, 5, 20].map(d => adviceFor('test', d, 55))).toEqual(['low', 'low', 'early']);
  expect([2, 5].map(d => adviceFor('test', d, 80))).toEqual(['light', 'review']);
  expect([0, 1, 13, 14, 60].map(d => adviceFor('study', d))).toEqual(['today', 'studyShort', 'studyShort', 'studyLong', 'studyLong']);
  expect(adviceFor('test', -1)).toBeNull();
});
test('counts whole local days', () => {
  const d = new Date(); d.setDate(d.getDate() + 5);
  expect(daysLeft(isoDay(d))).toBe(5);
  expect(daysLeft('2020-01-01')).toBe(-1);
  expect(daysLeft('')).toBe(-1);
});
test('someone with a finished mock is testing, unless they say they are studying', () => {
  const tries = [{ kind: 'mock1', right: 30, of: 60, at: 1 }];
  expect(stageOf(emptyProgress())).toBe('');
  expect(stageOf({ ...emptyProgress(), tries })).toBe('test');
  expect(stageOf({ ...emptyProgress(), tries, stage: 'study' })).toBe('study');
});
test('the plan has every mock of the exam, each followed by a review', () => {
  expect(stepsOf(exam)).toEqual(['mock1', 'review1', 'mock2', 'review2', 'mock3', 'review3', 'mock4', 'review4', 'mock5', 'review5', 'mix', 'last']);
});
