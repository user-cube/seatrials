import { expect, test } from '@playwright/test';
import { openIndex } from './site-menu';

test('KCNA study pages share the common exam header', async ({ page }) => {
  for (const part of ['mocks', 'topics', 'notes', 'reference', 'exam']) {
    await page.goto('/kcna-' + part);
    await expect(page.locator('.exam-banner h1')).toBeVisible();
    await expect(page.locator('.exam-page-context')).toContainText('KCNA');
    await expect(page.locator('.exam-header-wave')).toBeVisible();
  }
  await page.goto('/ckad-notes');
  await expect(page.locator('.exam-page-context > span')).toHaveText('CKAD');
});

test('KCNA indexes show readable topic choices on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kcna-notes');
  const picker = page.locator('#picker');
  expect(await picker.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  await openIndex(page);
  await page.locator('#picker [data-go=storage]').click();
  await expect(page.locator('#shown h2').first()).toHaveText('Storage');
  await page.goto('/kcna-reference');
  await openIndex(page);
  await page.locator('#picker [data-go=commands]').click();
  await expect(page.locator('#commands')).toBeVisible();
});
