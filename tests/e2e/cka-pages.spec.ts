import { expect, test } from '@playwright/test';
import { openTaskPicker } from './site-menu';

test('CKA pages share the approved practical exam frame', async ({ page }) => {
  for (const part of ['', '-tasks', '-notes', '-reference', '-exam']) {
    await page.goto('/cka' + part);
    await expect(page.locator('main h1')).toBeVisible();
    if (part) await expect(page.locator('.kcna-page-context>span')).toHaveText('CKA');
    else await expect(page.locator('.ship-framed')).toBeVisible();
  }
  await page.goto('/ckad-notes');
  await expect(page.locator('.kcna-page-context>span')).toHaveText('CKAD');
});

test('CKA pages fit small screens in both languages', async ({ page }) => {
  for (const lang of ['en', 'pt']) {
    await page.addInitScript(value => localStorage.setItem('cm.settings', JSON.stringify({ lang: value })), lang);
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const part of ['', '-tasks', '-notes', '-reference', '-exam']) {
        await page.goto('/cka' + part);
        await expect(page.locator('main h1')).toBeVisible();
        if (part === '-tasks') {
          await openTaskPicker(page);
          await page.locator('[data-t=node-not-ready]').click();
          await expect(page.locator('.task h2')).toBeVisible();
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${part} ${width} ${lang}`).toBe(width);
      }
    }
  }
});

test('CKA task picker searches by title and domain and opens a task', async ({ page }) => {
  await page.goto('/cka-tasks');
  await openTaskPicker(page);
  await page.locator('.task-picker-search input').fill('node NotReady');
  await expect(page.locator('#picker [data-t]:not([data-t=start])')).toHaveCount(1);
  await page.locator('[data-t=node-not-ready]').click();
  await expect(page.locator('.task h2')).toHaveText('Repair a node that is NotReady');
  await expect(page.locator('.task-run-note')).toContainText('terminal');
  await page.getByLabel('I solved this task').check();
  await openTaskPicker(page);
  await expect(page.locator('[data-t=node-not-ready] .tick')).toBeAttached();
  await page.locator('.task-picker-search input').fill('no-such-task');
  await expect(page.locator('#picker')).toContainText('No tasks found.');
});
