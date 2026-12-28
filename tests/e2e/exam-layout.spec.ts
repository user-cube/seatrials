import { expect, test } from '@playwright/test';

test('exam home has its own identity and a compact progress ship', async ({ page }) => {
  for (const id of ['kcna', 'cka', 'lfcs']) {
    await page.goto('/' + id);
    await expect(page.locator('.exam-container')).toHaveText(id.toUpperCase());
    await expect(page.locator('.exam-voyage #ship')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Choose how to prepare' })).toBeVisible();
    await page.getByLabel('I have studied').check();
    await expect(page.locator('#cta .go')).toBeVisible();
    await expect(page.locator('#plan')).toBeVisible();
  }
});

test('study topics stack inside each domain rather than sharing a horizontal row', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const id of ['kcna', 'cka']) {
      await page.goto('/' + id);
      await page.getByLabel('Still studying').check();
      const domains = await page.locator('#study .group').evaluateAll(groups => groups.map(group => ({
        width: group.clientWidth,
        scroll: group.scrollWidth,
        rows: [...group.querySelectorAll(':scope > .item')].map(item => item.getBoundingClientRect().toJSON()),
      })));
      for (const domain of domains) {
        expect(domain.scroll, `${id} at ${width}px`).toBeLessThanOrEqual(domain.width + 1);
        for (let i = 1; i < domain.rows.length; i++) {
          expect(domain.rows[i].top).toBeGreaterThanOrEqual(domain.rows[i - 1].bottom - 1);
        }
      }
    }
  }
});

test('exam layouts reflow on small phones in both languages', async ({ page }) => {
  for (const lang of ['en', 'pt']) {
  await page.addInitScript(value => localStorage.setItem('cm.settings', JSON.stringify({ lang: value })), lang);
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const address of ['kcna', 'cka', 'kcna-notes', 'cka-tasks', 'kcna-mocks']) {
      await page.goto('/' + address);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${address} ${width}`).toBe(width);
    }
  }
  }
});
