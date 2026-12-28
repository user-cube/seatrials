import { expect, test } from '@playwright/test';

test('notes and reference offer a clear empty state and restore the current section', async ({ page }) => {
  for (const address of ['kcna-notes', 'cka-notes', 'kcna-reference', 'cka-reference']) {
    await page.goto('/' + address);
    await expect(page.locator('.reading-index-title')).toBeVisible();
    await page.getByLabel('Search', { exact: true }).fill('no-such-term-987654');
    await expect(page.locator('.reading-empty')).toBeVisible();
    await page.locator('.reading-empty button').click();
    await expect(page.locator('.reading-empty')).toHaveCount(0);
    await expect(page.locator('#shown .note').first()).toBeVisible();
  }
});
