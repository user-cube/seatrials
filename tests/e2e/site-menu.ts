import type { Page } from '@playwright/test';

export async function openSiteMenu(page: Page) {
  await page.locator('#nav-main').waitFor({ state: 'attached' }); // before the page loads, the button would look hidden
  const toggle = page.locator('.site-menu-toggle');
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
}

/** On phones the index of the tasks, the notes and the reference is closed behind a button. */
export async function openIndex(page: Page) {
  const toggle = page.locator('.index-toggle');
  if (/-(tasks|notes|reference)/.test(new URL(page.url()).pathname)) await toggle.waitFor({ state: 'attached' });
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
}
