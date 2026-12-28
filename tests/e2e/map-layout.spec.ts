import { expect, test } from '@playwright/test';

test('map keeps scenario instructions and failure state together', async ({ page }) => {
  await page.goto('/map');
  await expect(page.locator('#step')).toContainText('Ready to start');
  await expect(page.locator('.map-legend li')).toHaveCount(3);
  await page.locator('#forward').click();
  await expect(page.locator('#step')).toContainText('Step 1 of 7');
  await page.locator('[data-place=sched]').click();
  await expect(page.locator('#partinfo h3')).toHaveText('scheduler');
  await page.locator('#stop').click();
  await expect(page.locator('.map-failure')).toContainText('scheduler');
  await expect(page.locator('#step')).toContainText('Ready to start');
  await page.locator('[data-path=service]').click();
  await expect(page.locator('.map-failure')).toContainText('scheduler');
  await page.locator('.map-failure button').click();
  await expect(page.locator('.map-failure')).toHaveCount(0);
  await expect(page.locator('.part.off')).toHaveCount(0);
});

test('on phones the step and its controls precede the diagram', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/map');
  await expect(page.locator('#forward')).toBeVisible();
  const step = await page.locator('#step').boundingBox(), diagram = await page.locator('.map-diagram').boundingBox();
  expect(step!.y + step!.height).toBeLessThanOrEqual(diagram!.y);
  await page.locator('#forward').click();
  await expect(page.locator('#said')).toContainText('kubectl create deployment');
  await page.locator('[data-place=api]').click();
  await expect(page.locator('#partinfo')).toBeInViewport();
  await expect(page.locator('#partinfo h3')).toHaveText('API server');
});
