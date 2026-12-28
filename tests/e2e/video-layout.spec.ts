import { expect, test } from '@playwright/test';
import { openTaskPicker } from './site-menu';

test('video tasks are marked and solutions stay hidden until opened', async ({ page }) => {
  await page.goto('/cka-tasks');
  await openTaskPicker(page);
  await expect(page.locator('[data-t=node-not-ready] .task-video-marker')).toBeAttached();
  await page.locator('[data-t=node-not-ready]').click();
  await expect(page.locator('.task video')).toBeHidden();
  await page.locator('.task summary').click();
  await expect(page.locator('.video-heading')).toContainText('Repair a node that is NotReady');
  await expect(page.locator('.task video')).toBeVisible();
  await expect(page.locator('.task video')).not.toHaveAttribute('autoplay');
  await expect(page.locator('.caption-label')).toHaveText('Captions · EN');
  await expect(page.locator('.task video')).toHaveAttribute('preload', 'none');
});

test('the message of a video that fails goes away when it plays, and only a task speaks of a written solution', async ({ page }) => {
  await page.goto('/cka-tasks');
  const tour = page.locator('#shown figcaption');
  await page.locator('#shown video').dispatchEvent('error');
  await expect(tour).toContainText('The video could not be loaded.');
  await expect(tour).not.toContainText('written solution');
  await page.locator('#shown video').dispatchEvent('playing');
  await expect(tour).not.toContainText('could not be loaded');
  await openTaskPicker(page);
  await page.locator('[data-t=node-not-ready]').click();
  await page.locator('.task summary').click();
  await page.locator('.task video').dispatchEvent('error');
  await expect(page.locator('.task figcaption')).toContainText('You can still use the written solution.');
});
