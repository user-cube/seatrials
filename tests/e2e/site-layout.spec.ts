import { expect, test } from '@playwright/test';
import { openSiteMenu } from './site-menu';

const pages = ['', 'path', 'kubestronaut', 'map', 'labs', 'news', 'about'];

test('public pages share their frame, active navigation and preferences', async ({ page }) => {
  for (const [index, address] of pages.entries()) {
    await page.goto('/' + address);
    await expect(page.locator('.site-layout')).toBeVisible();
    await expect(page.locator('header')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('footer')).toHaveCount(1);
    await expect(page.locator('#nav-main a')).toHaveCount(7);
    await expect(page.locator('#nav-main [aria-current=page]')).toHaveAttribute('data-p', address || 'exams');
    await expect(page.locator('.site-footer nav a')).toHaveCount(8);
    await expect(page.locator('main h1')).toBeVisible();
    if (index) {
      await expect(page.locator('.site-banner')).toBeVisible();
      await expect(page.locator('.site-scene')).toHaveAttribute('data-scene', address);
      await expect(page.locator('.site-scene')).toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator('.site-banner-wave')).toBeVisible();
    }
  }
  await openSiteMenu(page);
  await page.getByRole('button', { name: 'PT, Português', exact: true }).click();
  await page.locator('#nav-main [data-p=labs]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt');
  await expect(page.locator('#lang [data-l=pt]')).toHaveAttribute('aria-pressed', 'true');
  await openSiteMenu(page);
  await page.getByRole('button', { name: 'Mudar entre claro e escuro' }).click();
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.locator('#nav-main [data-p=exams]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
  await page.getByRole('link', { name: 'Explorar CKA', exact: true }).click();
  await expect(page.locator('#head.inexam')).toBeVisible();
  await expect(page.locator('.site-layout')).toHaveCount(0);
});

test('public pages fit phone and desktop widths in both languages', async ({ page }) => {
  for (const width of [320, 390, 852, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ['en', 'pt']) {
      for (const address of pages) {
        await page.goto('/' + address);
        await openSiteMenu(page);
        await page.locator(`#lang [data-l=${lang}]`).click();
        await expect(page.locator('main h1')).toBeVisible();
        for (const link of await page.locator('#nav-main a').all()) await expect(link).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${address} ${width} ${lang}`).toBe(width);
      }
    }
  }
});

test('phone content reflows into readable columns and touch controls', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.cert-card')).toHaveCount(6);
  const cards = await page.locator('.cert-card').evaluateAll(items => items.slice(0, 2).map(item => item.getBoundingClientRect().toJSON()));
  expect(cards[1].top).toBeGreaterThanOrEqual(cards[0].bottom);
  await page.goto('/map');
  const nodes = await page.locator('.node').evaluateAll(items => items.map(item => item.getBoundingClientRect().toJSON()));
  expect(nodes[1].top).toBeGreaterThanOrEqual(nodes[0].bottom);
  await page.goto('/labs');
  const small = await page.locator('#shape button').evaluateAll(buttons => buttons.filter(button => button.getBoundingClientRect().height < 44).map(button => button.textContent));
  expect(small).toEqual([]);
  await page.locator('#shape .cmd button').first().click();
  await expect(page.locator('#shape .cmd button').first()).toHaveAccessibleName('Copied');
});

test('mobile hamburger opens, closes and every link responds to touch', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Uses touch input on the phone project');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page.locator('#lang')).toBeVisible();
    await expect(page.locator('#theme')).toBeVisible();
    await page.locator('#lang [data-l=pt]').tap();
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt');
    await page.locator('#theme').tap();
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page.locator('#site-menu #lang, #site-menu #theme')).toHaveCount(0);
    expect(await page.locator('.site-header').evaluate(header => header.getBoundingClientRect().height)).toBeLessThan(80);
    for (const lang of ['en', 'pt']) {
      await openSiteMenu(page);
      await page.locator(`#lang [data-l=${lang}]`).tap();
      const links = page.locator('#nav-main a');
      const boxes = await links.evaluateAll(items => items.map(item => {
        const rect = item.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(item);
        const text = range.getBoundingClientRect();
        return { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom, height: rect.height, textLeft: text.left, textRight: text.right };
      }));
      expect(new Set(boxes.map(box => box.top)).size).toBe(7);
      for (const box of boxes) {
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.textLeft).toBeGreaterThanOrEqual(box.left);
        expect(box.textRight).toBeLessThanOrEqual(box.right);
      }
      for (const address of ['path', 'kubestronaut', 'map', 'labs', 'news', 'about', 'exams']) {
        await openSiteMenu(page);
        await page.locator(`#nav-main [data-p=${address}]`).tap();
        await expect(page.locator(`#nav-main [data-p=${address}]`)).toHaveAttribute('aria-current', 'page');
        await expect(page).toHaveURL(new RegExp(address === 'exams' ? '/$' : `/${address}$`));
        await expect(page.locator('#site-menu')).toBeHidden();
      }
    }
    await openSiteMenu(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page.locator('.site-menu-toggle')).toBeFocused();
    await openSiteMenu(page);
    await page.locator('main h1').tap();
    await expect(page.locator('#site-menu')).toBeHidden();
    await openSiteMenu(page);
    await page.locator('.site-menu-toggle').tap();
    await expect(page.locator('#site-menu')).toBeHidden();
  }
});
