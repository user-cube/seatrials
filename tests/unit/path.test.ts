import { expect, test } from 'vitest';
import { overview } from '../../src/lib/engine';
import { addTo, emptyPath, markPassed, missingBefore, moveIn, nextOn, readPath, removeFrom } from '../../src/lib/path';
import type { ExamEntry } from '../../src/lib/types';
import { emptyProgress } from './data';

const path = { exams: ['kcna', 'cka', 'ckad'], passed: ['kcna'] };

test('adds at the end without repeating, and removes an exam with its mark', () => {
  expect(addTo(path, ['cka', 'cks'])).toEqual({ exams: ['kcna', 'cka', 'ckad', 'cks'], passed: ['kcna'] });
  expect(removeFrom(path, 'kcna')).toEqual({ exams: ['cka', 'ckad'], passed: [] });
});
test('moves one place, and stays the same at the ends', () => {
  expect(moveIn(path, 'ckad', -1).exams).toEqual(['kcna', 'ckad', 'cka']);
  expect(moveIn(path, 'kcna', 1).exams).toEqual(['cka', 'kcna', 'ckad']);
  for (const [id, by] of [['kcna', -1], ['ckad', 1], ['nope', 1]] as const) expect(moveIn(path, id, by)).toEqual(path);
});
test('the next exam is the first one not passed, in the order of the person', () => {
  expect(nextOn(path)).toBe('cka');
  expect(nextOn(markPassed(path, 'ckad', true))).toBe('cka');
  expect(nextOn(markPassed(path, 'kcna', false))).toBe('kcna');
  expect(nextOn({ exams: ['cka'], passed: ['cka'] })).toBeUndefined();
  expect(nextOn(emptyPath())).toBeUndefined();
});
test('the CKS asks for the CKA, until it is before it or passed', () => {
  expect(missingBefore({ exams: ['cks', 'cka'], passed: [] }, 'cks')).toBe('cka');
  expect(missingBefore({ exams: ['cks'], passed: [] }, 'cks')).toBe('cka');
  expect(missingBefore({ exams: ['cka', 'cks'], passed: [] }, 'cks')).toBeUndefined();
  expect(missingBefore({ exams: ['cks', 'cka'], passed: ['cka'] }, 'cks')).toBeUndefined();
  expect(missingBefore({ exams: ['cks'], passed: ['cks'] }, 'cks')).toBeUndefined();
  expect(missingBefore(path, 'cka')).toBeUndefined();
});
test('reads a saved path, and drops what it does not know', () => {
  const known = ['kcna', 'cka'];
  expect(readPath({ exams: ['cka', 'cka', 'x', 1, 'kcna'], passed: ['x', 'kcna'] }, known)).toEqual({ exams: ['cka', 'kcna'], passed: ['kcna'] });
  for (const saved of [null, undefined, 'x', 1, [], {}, { exams: {}, passed: 1 }]) expect(readPath(saved, known)).toEqual(emptyPath());
});
test('the progress of an exam counts answers, or tasks without the last read', () => {
  const quiz = { id: 'a', bank: 10 } as ExamEntry, lab = { id: 'b', lab: true, tasks: 4 } as ExamEntry;
  expect(overview(quiz, { ...emptyProgress(), answers: { x: true, y: false } })).toEqual({ count: 2, of: 10, right: 50, last: undefined });
  expect(overview(lab, { ...emptyProgress(), steps: { t1: true, t2: false, last: true } })).toMatchObject({ count: 1, of: 4 });
});
