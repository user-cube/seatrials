import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Contrast, names for screen readers, headings, form labels and more, by the WCAG 2.2 AA rules that a program can check.
async function check(page: Page) {
  // Animations change the colours while they run.
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(violations.map(v => ({ rule: v.id, help: v.help, where: v.nodes.slice(0, 4).map(n => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`) }))).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) test.describe(colorScheme, () => {
  test.use({ colorScheme });

  test('pages', async ({ page }) => {
    for (const address of ['', 'kubestronaut', 'map', 'labs', 'news', 'about', 'kcna', 'kcna-mocks', 'kcna-topics', 'kcna-notes', 'kcna-reference', 'kcna-exam', 'kcsa', 'kcsa-topics', 'kcsa-notes', 'kcsa-reference', 'kcsa-exam', 'cka', 'cka-tasks', 'cka-notes', 'cka-reference', 'cka-exam', 'ckad', 'ckad-tasks', 'ckad-notes', 'ckad-reference', 'ckad-exam', 'cks', 'cks-notes', 'cks-exam', 'ckne', 'ckne-notes', 'ckne-exam', '404.html']) {
      await page.goto('/' + address);
      await expect(page.locator('h1:visible')).toBeVisible();
      await check(page);
    }
  });
  test('questions that do not load', async ({ page }) => {
    await page.route('**/exams/kcna/exam.json', route => route.abort());
    await page.goto('/kcna');
    await expect(page.locator('#failed')).toBeVisible();
    await check(page);
  });
  test('studying and reviewing', async ({ page }) => {
    await page.goto('/kcna');
    await page.getByLabel('Still studying').check();
    await page.locator('#studied-storage').check();
    await check(page);
    await page.getByLabel('I have studied').check();
    await page.locator('#step-mock1').check();
    await check(page);
  });
  test('a mock, its result and the history', async ({ page }) => {
    await page.goto('/kcna-mocks');
    await page.locator('[data-go=mock1]').click();
    for (let i = 0; i < 12; i++) { await page.locator('#opts button').nth(i % 4).click(); await page.locator('#next').click(); }
    await page.locator('#flag').click();
    await page.locator('#end').click();
    await check(page);
    await page.locator('#yes').click();
    await check(page);
    await page.locator('#back').click();
    await check(page);
    await page.goto('/kcna');
    await expect(page.locator('#focus')).toBeVisible();
    await check(page);
  });
  test('the map, with a stopped part', async ({ page }) => {
    await page.goto('/map');
    await page.locator('[data-path=node]').click();
    await page.locator('[data-place=sched]').click();
    await page.locator('#stop').click();
    for (let i = 0; i < 5; i++) await page.locator('#forward').click();
    await check(page);
  });
  test('the results of the lab', async ({ page }) => {
    await page.goto('/cka');
    await page.locator('[data-import]').click();
    await page.locator('#impc').fill('{"app":"seatrials-lab","version":1,"tasks":{"node-not-ready":{"points":2,"total":8,"seconds":300}}}');
    await check(page);
    await page.locator('#impgo').click();
    await expect(page.locator('#focus')).toBeVisible();
    await check(page);
  });
  test('the window that protects a paused mock', async ({ page }) => {
    await page.goto('/kcna-mocks');
    await page.locator('[data-go=mock1]').click();
    await page.locator('#opts button').first().click();
    await page.locator('#leave').click();
    await page.goto('/kcna-mocks');
    await page.locator('[data-go=mock2]').click();
    await expect(page.locator('#replace')).toBeVisible();
    await check(page);
  });
  test('practice and the windows', async ({ page }) => {
    await page.goto('/kcna-topics');
    await page.locator('[data-go=networking]').click();
    for (let i = 0; i < 3; i++) { await page.locator('#opts button').first().click(); await check(page); await page.locator('#next').click(); }
    await page.locator('#prev').click();
    await page.getByRole('button', { name: 'Report a problem' }).click();
    await check(page);
    await page.getByRole('button', { name: 'Close' }).click();
    await page.locator('#leave').click();
    await page.getByRole('button', { name: 'Import progress' }).click();
    await page.locator('#impc').fill('x');
    await check(page);
    await page.getByRole('button', { name: 'Close' }).click();
    await page.goto('/kcna-topics');
    await page.getByRole('button', { name: 'Questions as PDF' }).click();
    await check(page);
    await page.getByRole('button', { name: 'Close' }).click();
    await page.locator('#find-open').click();
    await page.getByRole('combobox', { name: 'Quick search' }).fill('service');
    await check(page);
  });
});
