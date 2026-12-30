import { expect, test } from 'vitest';
import { newRun } from '../../src/lib/engine';
import { exportText, importText } from '../../src/lib/transfer';
import type { Progress } from '../../src/lib/types';
import { bank, emptyProgress, exam } from './data';

const progress: Progress = { stage: 'test', studied: { storage: true, security: false }, answers: { 'mock1-01': true, 'practice-05': false }, mistakes: { 'practice-05': '', 'mock1-02': '2026-12-15' }, steps: { mock1: true }, tries: [{ kind: 'mock1', right: 50, of: 60, at: 1797400000000, fresh: 60, freshRight: 50 }], date: '2026-12-21' };
const ids = ['kcna', 'cka', 'cks'];

test('an import gives back what was exported, with the mock in progress', () => {
  const saved = { progress, run: newRun(exam, bank, emptyProgress(), 'mock2', '2026-12-16') };
  expect(importText(exam, bank, exportText(exam, saved), ids)).toEqual({ ok: true, saved });
});
test('refuses anything that is not an export', () => {
  for (const text of ['', 'nope', '[]', '{}', exportText(exam, { progress, run: null }).slice(0, 60)]) expect(importText(exam, bank, text, ids)).toEqual({ ok: false });
});
test('refuses an export from another exam and says which one', () => {
  expect(importText(exam, bank, exportText({ ...exam, id: 'other' }, { progress, run: null }), ids)).toEqual({ ok: false, from: 'other' });
});
test('reads old exports, from one exam and with the old study plan', () => {
  const { stage: _, studied: __, mistakes: ___, ...old } = progress;
  const result = importText(exam, bank, JSON.stringify({ app: 'cluster-mocks', version: 1, ...old, steps: { mock1: true, DA: true }, run: null }), ids);
  expect(result).toEqual({ ok: true, saved: { progress: { ...progress, stage: '', studied: {}, mistakes: { 'practice-05': '' } }, run: null } });
});
test('drops unknown ids and values of the wrong type', () => {
  const run = { ...newRun(exam, bank, emptyProgress(), 'mock1', '2026-12-16'), order: [[9, 9, 9, 9]] };
  const text = JSON.stringify({ app: 'sea-trials', version: 2, exam: 'kcna', answers: { '<img>': true, constructor: true, 'mock1-01': 'yes', 'mock1-02': true }, steps: { nope: true }, mistakes: { '<img>': '', 'mock1-03': 'x', 'mock1-04': '' }, stage: 'x', studied: { storage: 1, nope: true }, tries: [{ kind: 'constructor', right: 1, of: 2, at: 1 }], date: '"><b>', run });
  expect(importText(exam, bank, text, ids)).toEqual({ ok: true, saved: { progress: { ...emptyProgress(), answers: { 'mock1-02': true }, mistakes: { 'mock1-04': '' } }, run: null } });
});
test('the path goes with an export, without exams that the site does not have', () => {
  const path = { exams: ['cka', 'gone', 'kcna'], passed: ['kcna', 'gone'] };
  expect(importText(exam, bank, exportText(exam, { progress, run: null, path }), ids)).toEqual({ ok: true, saved: { progress, run: null, path: { exams: ['cka', 'kcna'], passed: ['kcna'] } } });
});
test('an export without a path, or with an empty one, says nothing about it', () => {
  expect(exportText(exam, { progress, run: null, path: { exams: [], passed: [] } })).not.toContain('"path"');
  for (const path of [undefined, 'x', [], { exams: 'kcna' }, { exams: ['nope'] }]) {
    const result = importText(exam, bank, JSON.stringify({ ...JSON.parse(exportText(exam, { progress, run: null })), path }), ids);
    expect(result.ok && 'path' in result.saved).toBe(false);
  }
});
