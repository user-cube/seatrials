import { expect, test } from '@playwright/test';

test('only completed certifications have full colour in the author journey', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('.voyage .box.done')).toHaveCount(1);
  await expect(page.locator('.voyage .box.now')).toContainText('Studying now');
  const colours = await page.locator('.voyage .box').evaluateAll(boxes => boxes.map(box => ({
    done: box.classList.contains('done'),
    background: getComputedStyle(box).backgroundColor,
    colour: getComputedStyle(box).getPropertyValue('--c').trim(),
  })));
  expect(colours[0].background).toBe('rgb(255, 112, 100)');
  for (const box of colours.filter(box => !box.done)) expect(box.background).toContain('color(srgb');
});
