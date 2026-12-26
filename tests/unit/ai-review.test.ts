import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { parse } from 'yaml';

// The script that AI models use to record a review, on a copy of the questions.
let folder: string;
const run = (...args: string[]) => spawnSync(process.execPath, ['scripts/ai-review.mjs', ...args], { encoding: 'utf8', env: { ...process.env, CONTENT_DIR: folder } });
const question = () => parse(readFileSync(join(folder, 'kcna/questions/fundamentals/mock1/mock1-01.yaml'), 'utf8'));
beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'content-')); cpSync('content', folder, { recursive: true }); });
afterEach(() => rmSync(folder, { recursive: true, force: true }));

test('records a model on the version that it read, and never as a person', () => {
  const before = question(), ref = run('list', 'kcna', 'mock1-01', '--ids').stdout.trim();
  expect(run('record', 'kcna', 'Some model 1', ref).status).toBe(0);
  expect(question()).toEqual({ ...before, aiReviewedBy: [...(before.aiReviewedBy ?? []), 'Some model 1'] });
  expect(run('list', 'kcna', 'mock1', '--without', 'Some model 1', '--ids').stdout).not.toContain('mock1-01@');
});
test('records nothing when one of the questions is another by now', () => {
  const before = question(), ref = run('list', 'kcna', 'mock1-01', '--ids').stdout.trim();
  expect(run('record', 'kcna', 'Some model 1', ref, 'mock1-02@00000000').status).toBe(1);
  expect(question()).toEqual(before);
});
test('shows a question without its right answer, to answer it first', () => {
  const { correct, wrong } = question(), shown = run('list', 'kcna', 'mock1-01', '--blind').stdout;
  const { answers, ...rest } = parse(shown.replace(/^---.*$/m, ''));
  expect(answers).toEqual([correct, ...wrong].sort());
  expect(Object.keys(rest)).toEqual(['question']);
});
test('does not show who reviewed a question before', () => {
  expect(run('list', 'kcna', 'mock1-01').stdout).not.toMatch(/reviewedBy/i);
});
