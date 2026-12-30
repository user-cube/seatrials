import { expect, test, type Page } from '@playwright/test';

const stops = (page: Page) => page.locator('.stops li').evaluateAll(items => items.map(item => item.getAttribute('data-stop')));
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('cm.path') ?? 'null'));
const save = (page: Page, key: string, value: unknown) => page.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [key, JSON.stringify(value)]);

test('a ready-made start, the next exam and the way back', async ({ page }) => {
  await page.goto('/path');
  await page.locator('[data-start=kubestronaut]').click();
  expect(await stops(page)).toEqual(['kcna', 'kcsa', 'cka', 'ckad', 'cks', 'ckne']);
  await expect(page.locator('#path-next')).toHaveText('KCNA');
  await expect(page.locator('#path-next')).toBeFocused();
  await expect(page.locator('.study a')).toHaveText(['Study for the KCNA', 'Mocks', 'Practice', 'Notes']);
  await page.locator('#path-pass').click();
  await expect(page.locator('#toast')).toContainText('KCNA passed, congratulations. Next: KCSA.');
  await expect(page.locator('#path-next')).toHaveText('KCSA');
  await expect(page.locator('#path-list')).toHaveText('1 of 6 passed');
  await page.locator('#undo').click();
  await expect(page.locator('#path-next')).toHaveText('KCNA');
  expect(await saved(page)).toEqual({ exams: ['kcna', 'kcsa', 'cka', 'ckad', 'cks', 'ckne'], passed: [] });
});

test('choose, order and remove exams with the keyboard only', async ({ page }) => {
  await page.goto('/path');
  await page.locator('[data-start=own]').press('Enter');
  for (const id of ['kcna', 'cks', 'cka']) await page.locator(`[data-add=${id}]`).press('Enter');
  expect(await stops(page)).toEqual(['kcna', 'cks', 'cka']);
  await expect(page.locator('[data-stop=cks]')).toContainText('You need to pass the CKA first.');
  await page.locator('#up-cka').press('Enter');
  expect(await stops(page)).toEqual(['kcna', 'cka', 'cks']);
  await expect(page.locator('#path [role=status]')).toHaveText('CKA is now number 2 of 3.');
  await expect(page.locator('#up-cka')).toBeFocused();
  await expect(page.locator('.needs')).toHaveCount(0);
  // At the top there is no way up, so the focus goes to the button beside it.
  await page.keyboard.press('Enter');
  expect(await stops(page)).toEqual(['cka', 'kcna', 'cks']);
  await expect(page.locator('#down-cka')).toBeFocused();
  await page.locator('[data-stop=kcna] input').press('Space');
  await page.locator('[data-remove=cks]').press('Enter');
  await page.keyboard.press('Escape');
  expect(await stops(page)).toHaveLength(3);
  await expect(page.locator('[data-remove=cks]')).toBeFocused();
  await page.locator('[data-remove=cks]').press('Enter');
  await page.locator('#unpath-go').press('Enter');
  await expect(page.locator('.stops li')).toHaveCount(2);
  await expect(page.locator('#path-list')).toBeFocused();
  await page.reload();
  expect(await stops(page)).toEqual(['cka', 'kcna']);
  await expect(page.locator('#path-next')).toHaveText('CKA');
  await expect(page.locator('[data-stop=kcna]')).toHaveClass(/done/);
});

test('the path shows the progress and the labels of each exam', async ({ page }) => {
  await save(page, 'cm.path', { exams: ['kcna', 'cka', 'ckad'], passed: ['kcna'] });
  await save(page, 'cm.state.kcna', { answers: { a: true, b: false } });
  await save(page, 'cm.state.cka', { steps: { 'node-not-ready': true, last: true } });
  await page.goto('/path');
  await expect(page.locator('[data-stop=kcna]')).toContainText('Passed. 2 answered, 50% correct');
  await expect(page.locator('[data-stop=ckad]')).toContainText('Alpha');
  await expect(page.locator('[data-stop=ckad]')).toContainText('Not started');
  const next = page.locator('.next');
  await expect(next).toContainText('In review');
  await expect(next).toContainText('1 task solved');
  await expect(next.locator('.study a')).toHaveText(['Study for the CKA', 'Tasks', 'Notes']);
  await next.getByRole('link', { name: 'Tasks' }).click();
  await expect(page).toHaveURL(/\/cka-tasks$/);
  await page.goto('/');
  await expect(page.locator('.own-path')).toContainText('My path · Next: CKA');
});

test('deleting the path asks first, keeps the progress and can be undone', async ({ page }) => {
  const path = { exams: ['kcna', 'cka'], passed: ['kcna'] }, state = { answers: { a: true } };
  await save(page, 'cm.path', path); await save(page, 'cm.state.kcna', state);
  await page.goto('/path');
  await page.locator('#path-edit').click();
  await page.locator('#path-clear').click();
  await page.getByRole('button', { name: 'Keep my path' }).click();
  expect(await saved(page)).toEqual(path);
  await page.locator('#path-clear').click();
  await page.locator('#unpath-go').click();
  await expect(page.locator('#path-start')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cm.state.kcna')!))).toEqual(state);
  await page.locator('#undo').click();
  await expect(page.locator('.stops li')).toHaveCount(2);
  expect(await saved(page)).toEqual(path);
});

test('the path goes with an export, and an older export leaves it alone', async ({ page }) => {
  await save(page, 'cm.path', { exams: ['ckad'], passed: [] });
  await page.goto('/kcna');
  const file = (path?: object) => JSON.stringify({ app: 'sea-trials', version: 2, exam: 'kcna', answers: {}, steps: {}, tries: [], run: null, ...(path ? { path } : {}) });
  const load = async (text: string) => { await page.getByRole('button', { name: 'Import progress' }).click(); await page.locator('#impc').fill(text); };
  await load(file());
  await expect(page.locator('#impsum')).not.toContainText('path');
  await page.locator('#impgo').click();
  expect(await saved(page)).toEqual({ exams: ['ckad'], passed: [] });
  await load(file({ exams: ['cka', 'cks'], passed: ['cka'] }));
  await expect(page.locator('#impsum')).toContainText('My path: CKA, CKS');
  await page.locator('#impgo').click();
  expect(await saved(page)).toEqual({ exams: ['cka', 'cks'], passed: ['cka'] });
  await page.locator('#undo').click();
  expect(await saved(page)).toEqual({ exams: ['ckad'], passed: [] });
});

test('a long path fits small screens in both languages, with controls for touch', async ({ page }) => {
  for (const lang of ['en', 'pt']) for (const width of [320, 390, 852]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/path');
    await page.evaluate(value => { localStorage.clear(); localStorage.setItem('cm.settings', JSON.stringify({ lang: value })); }, lang);
    await page.reload();
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth), `${lang} ${width}`).toBe(width);
    await fits();
    await page.locator('[data-start=golden]').click();
    await fits();
    await page.locator('#path-edit').click();
    await fits();
    expect(await page.locator('#path button').evaluateAll(items => items.filter(x => { const { width: w, height: h } = x.getBoundingClientRect(); return w && (w < 44 || h < 44); }).length)).toBe(0);
  }
});
