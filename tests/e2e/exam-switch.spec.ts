import { expect, test } from '@playwright/test';

test('change exam opens the catalogue in the relevant group, while the logo opens the top', async ({ page }) => {
  for (const [id, group] of [['kcna', 'Kubestronaut'], ['pca', 'Golden Kubestronaut'], ['cka', 'Kubestronaut']]) {
    await page.goto('/' + id);
    await page.locator('#switch').click();
    await expect(page.locator('#catalogue-heading')).toBeFocused();
    await expect(page.locator('#catalogue-heading')).toBeInViewport();
    await expect(page.locator('.group-tabs [aria-pressed=true]')).toHaveText(group);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(100);
  }
  await page.goto('/kcna');
  await page.locator('#head .logo').click();
  await expect(page.locator('#exams')).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});
