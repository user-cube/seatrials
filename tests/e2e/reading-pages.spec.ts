import { expect, test } from '@playwright/test';
import { openIndex } from './site-menu';

test('notes and reference offer a clear empty state and restore the current section', async ({ page }) => {
  for (const address of ['kcna-notes', 'cka-notes', 'kcna-reference', 'cka-reference']) {
    await page.goto('/' + address);
    await page.getByLabel('Search', { exact: true }).fill('no-such-term-987654');
    await expect(page.locator('.reading-empty')).toBeVisible();
    await page.locator('.reading-empty button').click();
    await expect(page.locator('.reading-empty')).toHaveCount(0);
    await expect(page.locator('#shown .note').first()).toBeVisible();
  }
});

test('on phones the index is closed, opens whole, and closes when a topic is chosen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const [address, first, id, name] of [['cks-notes', 'Choose a topic', 'secrets', 'Secrets'], ['cka-reference', 'Go to', 'commands', 'Useful commands']]) {
    await page.goto('/' + address);
    const toggle = page.locator('.index-toggle'), picker = page.locator('#picker'), search = page.getByLabel('Search', { exact: true });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toContainText(first);
    await expect(picker).toBeHidden();
    // The search is over the index and needs no opening, and the text to read is on the first screen.
    expect((await search.boundingBox())!.y).toBeLessThan((await toggle.boundingBox())!.y);
    await expect(page.locator('#shown h2').first()).toBeInViewport();
    await toggle.click();
    // The page scrolls, and not a small box inside it.
    expect(await picker.evaluate(el => el.scrollHeight - el.clientHeight), address).toBeLessThan(2);
    // One on each line.
    expect(new Set(await picker.locator('[data-go]').evaluateAll(all => all.map(el => Math.round(el.getBoundingClientRect().left)))).size, address).toBe(1);
    await picker.locator(`[data-go=${id}]`).click();
    await expect(picker).toBeHidden();
    await expect(toggle).toContainText(name);
    await expect(page.locator('#shown h2').first()).toContainText(name);
    await expect(page.locator('#shown h2').first()).toBeInViewport();
    // The open one can be chosen again.
    await toggle.click();
    await picker.locator(`[data-go=${id}]`).click();
    await expect(picker).toBeHidden();
    await expect(page.locator('#shown')).toBeFocused();
    // The results are right under the search.
    await search.fill('etcd');
    await expect(picker).toBeHidden();
    await expect(toggle).toHaveCount(0);
    await expect(page.locator('#shown .note').first()).toBeInViewport();
  }
});

test('on phones a search opens the list of the tasks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/cka-tasks');
  await expect(page.locator('#picker')).toBeHidden();
  await page.getByLabel('Find a task').fill('helm');
  await expect(page.locator('#picker [data-t]:not([data-t=start])')).toHaveCount(1);
  await page.locator('#picker [data-t=helm-upgrade]').click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('.index-toggle')).toContainText('Helm');
});
