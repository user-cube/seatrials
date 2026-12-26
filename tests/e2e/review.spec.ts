import { spawn, type ChildProcess } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { parse } from 'yaml';
import type { QuestionFile } from '../../src/lib/types';

// The review page, on a copy of the questions.
const PORT = 4190, URL = `http://localhost:${PORT}/`;
let folder: string, server: ChildProcess;
// Each question is one file, named after its id.
const path = (id: string) => join(folder, `kcna/questions/fundamentals/${id.replace(/-\d+$/, '')}/${id}.yaml`);
const file = (id = 'mock1-01') => readFileSync(path(id), 'utf8');
const question = (id: string) => ({ ...parse(file(id)), id }) as QuestionFile;

test.beforeEach(async ({ isMobile }) => {
  test.skip(isMobile, 'runs once');
  folder = mkdtempSync(join(tmpdir(), 'content-'));
  cpSync('content', folder, { recursive: true });
  // The tests start from a question that an AI model reviewed and no person verified, whatever the real one says.
  writeFileSync(path('mock1-01'), file().replace(/^(aiReviewedBy|reviewedBy):[^]*/m, 'aiReviewedBy:\n  - Some model 1\nreviewedBy: []\n'));
  server = spawn(process.execPath, ['scripts/review.mjs'], { env: { ...process.env, CONTENT_DIR: folder, PORT: String(PORT) } });
  await new Promise(ready => server.stdout!.once('data', ready));
});
test.afterEach(async ({ isMobile }) => { if (isMobile) return; const gone = new Promise(end => server.once('exit', end)); server.kill(); await gone; rmSync(folder, { recursive: true }); });

test('verifies, corrects and takes back', async ({ page, context }) => {
  await context.route(/^https:/, route => route.fulfill({ body: 'An official page' }));
  const original = file(), id = question('mock1-01').id;
  await page.goto(URL);
  await page.getByLabel('Where').selectOption('KCNA: mock1');
  await page.getByLabel('Search').fill(id);
  await expect(page.locator('#meta')).toContainText('kcna/mock1-01');
  await expect(page.locator('#meta')).toContainText('AI review: ');
  // Only after a name and the source
  const verify = page.locator('#verify');
  await expect(verify).toBeDisabled();
  await page.getByLabel('Your GitHub user name').fill('octocat');
  await expect(verify).toBeDisabled();
  await page.locator('#open').click();
  await expect(verify).toBeEnabled();
  await page.bringToFront();
  await verify.click();
  await expect(page.locator('#none')).toBeVisible();
  expect(question(id).reviewedBy).toEqual(['octocat']);

  await page.getByLabel('Show').selectOption('Verified by me');
  await page.locator('#verify', { hasText: 'Remove my verification' }).click();
  await expect(page.locator('#none')).toBeVisible();
  expect(file()).toBe(original); // the file keeps its format

  // Verified, then changed: the verification goes
  await page.getByLabel('Show').selectOption('All');
  await verify.click();
  await expect(page.locator('#msg')).toHaveText('kcna/mock1-01 verified.'); // the page draws the form again before this, which would undo what we write
  expect(question(id).reviewedBy).toEqual(['octocat']);
  await page.locator('#expen').fill('A better explanation.');
  await page.locator('#save').click();
  await expect(page.locator('#msg')).toHaveText('kcna/mock1-01 saved.');
  expect(question(id).explanation.en).toBe('A better explanation.');
  expect(question(id).reviewedBy).toEqual([]);
  expect(question(id).aiReviewedBy).toBeUndefined();
  await expect(page.locator('#meta')).not.toContainText('AI review');

  // The rules of the questions apply
  await page.locator('#exppt').fill('');
  await page.locator('#save').click();
  await expect(page.locator('#msg')).toContainText('missing explanation in "pt"');
});

test('the page is accessible', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto(URL);
    await expect(page.locator('#question')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
  }
});

test('other web pages cannot use the server', async ({ request }) => {
  const data = { examId: 'kcna', id: 'mock1-01', action: 'verify', user: 'octocat' };
  expect((await request.post(URL + 'save', { data, headers: { origin: 'https://example.com' } })).status()).toBe(403);
  expect((await request.get(URL + 'questions', { headers: { host: 'example.com' } })).status()).toBe(403);
  expect((await request.post(URL + 'save', { data: { ...data, examId: '../kcna' } })).status()).toBe(400);
  expect(question('mock1-01').reviewedBy).toEqual([]);
});
