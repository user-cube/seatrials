import { expect, test } from '@playwright/test';

test('map isolates the three locations and keeps internal components compact', async ({ page }) => {
  await page.goto('/map');
  const components = page.locator('.part');
  await expect(components).toHaveCount(11);
  const groups = page.locator('.cluster > .plane, .cluster > .node');
  await expect(groups).toHaveCount(3);
  for (const group of await groups.all()) {
    const border = await group.evaluate(element => getComputedStyle(element).borderTopWidth);
    expect(border).toBe('4px');
  }
  await expect(page.locator('.component-role')).toHaveCount(0);
  await page.locator('[data-place=runtime1]').click();
  await expect(page.locator('#partinfo h3')).toHaveText('container runtime');
  await expect(page.locator('[data-place^=runtime][aria-pressed=true]')).toHaveCount(2);
});
