import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { parse } from 'yaml';
import { openTaskPicker } from './site-menu';

const exams = (parse(readFileSync('content/index.yaml', 'utf8')) as { id: string; name: string; lab?: boolean; soon?: boolean }[]).filter(exam => exam.lab && !exam.soon);

test('all practical exams share the approved layout and task search', async ({ page }) => {
  for (const exam of exams) {
    for (const part of ['', '-tasks', '-notes', '-reference', '-exam']) {
      await page.goto('/' + exam.id + part);
      await expect(page.locator('main h1')).toBeVisible();
      if (!part) await expect(page.locator('.ship-framed')).toBeVisible();
      else await expect(page.locator('.kcna-page-context>span')).toHaveText(exam.name);
      if (part === '-tasks') {
        await openTaskPicker(page);
        const first = page.locator('#picker [data-t]:not([data-t=start])').first();
        const title = (await first.innerText()).trim();
        await page.locator('.task-picker-search input').fill(title);
        await first.click();
        await expect(page.locator('.task h2')).toHaveText(title);
        await expect(page.locator('.task-run-note')).toBeVisible();
      }
    }
  }
});

test('practical exams fit small phones in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  for (const lang of ['en', 'pt']) {
    await page.addInitScript(value => localStorage.setItem('cm.settings', JSON.stringify({ lang: value })), lang);
    for (const exam of exams) {
      for (const part of ['', '-tasks', '-notes', '-reference', '-exam']) {
        await page.goto('/' + exam.id + part);
        await expect(page.locator('main h1')).toBeVisible();
        if (part === '-tasks') {
          await openTaskPicker(page);
          await page.locator('#picker [data-t]:not([data-t=start])').first().click();
          await expect(page.locator('.task h2')).toBeVisible();
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${exam.id}${part} ${lang}`).toBe(320);
      }
    }
  }
});
