import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { parse } from 'yaml';

const exams = (parse(readFileSync('content/index.yaml', 'utf8')) as { id: string; name: string; lab?: boolean; soon?: boolean }[]).filter(exam => !exam.lab && !exam.soon);
const parts = ['', '-mocks', '-topics', '-notes', '-reference', '-exam'];

test('all multiple-choice exams use the approved layout and their own identity', async ({ page }) => {
  for (const exam of exams) {
    for (const part of parts) {
      await page.goto('/' + exam.id + part);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('.exam-pages')).toHaveCount(1);
      if (part) {
        await expect(page.locator('.exam-page-context > span')).toHaveText(exam.name);
      } else {
        await expect(page.locator('.exam-container')).toHaveText(exam.name);
        await expect(page.locator('.ship-framed')).toBeVisible();
      }
    }
  }
  await page.goto('/ckad-notes');
  await expect(page.locator('.exam-page-context > span')).toHaveText('CKAD');
});

test('multiple-choice pages fit small screens in English and Portuguese', async ({ page }) => {
  for (const lang of ['en', 'pt']) {
    await page.addInitScript(value => localStorage.setItem('cm.settings', JSON.stringify({ lang: value })), lang);
    await page.setViewportSize({ width: 320, height: 900 });
    for (const exam of exams) {
      for (const part of parts) {
        await page.goto('/' + exam.id + part);
        await expect(page.locator('main h1')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${exam.id}${part} ${lang}`).toBe(320);
      }
    }
  }
});
