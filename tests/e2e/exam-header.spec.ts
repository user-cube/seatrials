import { expect, test } from '@playwright/test';

test('exam headers share the illustrated layout with waves below the ship', async ({ page }) => {
  for (const id of ['kcna', 'cka', 'lfcs']) {
    await page.goto('/' + id);
    await expect(page.locator('.exam-voyage #ship')).toBeVisible();
    await expect(page.locator('.ship-waves')).toBeVisible();
    await expect(page.locator('.exam-header-wave')).toBeVisible();
    await expect(page.locator('.ship-waves')).toHaveAttribute('aria-hidden', 'true');
    await page.getByLabel('Still studying').check();
    await expect(page.locator('#study')).toBeVisible();
  }
});

test('ship and waves respect reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/kcna');
  await expect(page.locator('.ship-waves')).toBeVisible();
  for (const selector of ['#ship', '.ship-wave-back', '.ship-wave-front']) {
    await expect(page.locator(selector)).toHaveCSS('animation-name', 'none');
  }
});

test('the approved ship frame is applied to both exam formats', async ({ page }) => {
  for (const id of ['kcna', 'kcsa', 'pca', 'cnpa', 'cka']) {
    await page.goto('/' + id);
    await expect(page.locator('#home.ship-framed')).toBeVisible();
    await expect(page.locator('.exam-voyage .scene')).toHaveCSS('border-top-width', '1px');
    await expect(page.locator('#ship')).toBeVisible();
    await expect(page.locator('.ship-waves')).toBeVisible();
  }
  await page.goto('/ckad');
  await expect(page.locator('#home')).toBeVisible();
  await expect(page.locator('.ship-framed')).toBeVisible();
});
