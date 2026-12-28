import { expect, test } from '@playwright/test';

test('lab setup, configuration and generated command have separate places', async ({ page }) => {
  await page.goto('/labs');
  await expect(page.locator('.lab-setup-body')).toBeHidden();
  await page.locator('.lab-setup summary').click();
  await expect(page.locator('.lab-setup code')).toHaveText('brew install user-cube/tap/seatrials');
  await expect(page.locator('.lab-resources dd')).toHaveText(['2', '4 GB']);
  await page.getByRole('button', { name: '3', exact: true }).click();
  await expect(page.locator('.lab-resources dd')).toHaveText(['5', '9 GB']);
  await expect(page.locator('.lab-balance-note')).toBeVisible();
  await expect(page.locator('.lab-launch code')).toHaveText('seatrials open --masters 3 --workers 1');
  await page.getByRole('button', { name: 'CKS', exact: true }).click();
  await expect(page.locator('.lab-included .has li')).toHaveCount(5);
  await page.getByRole('button', { name: 'I create it', exact: true }).click();
  await expect(page.locator('.lab-included')).toContainText('not installed');
  await expect(page.locator('.lab-launch code')).toContainText('--empty');
});

test('lab diagram uses the full width below the configuration', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/labs');
  const options = await page.locator('.lab-options').boundingBox();
  const preview = await page.locator('.lab-preview').boundingBox();
  expect(preview!.y).toBeGreaterThanOrEqual(options!.y + options!.height);
  expect(preview!.width).toBeCloseTo(options!.width, 0);
  await page.getByRole('button', { name: '3', exact: true }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'One worker more' }).click();
  const masters = await page.locator('.dock .vm.cp').evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
  const workers = await page.locator('.dock .vm.w').evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
  expect(new Set(masters).size).toBe(1);
  expect(new Set(workers).size).toBe(1);
});
