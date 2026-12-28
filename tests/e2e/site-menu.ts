import type { Page } from '@playwright/test';

export async function openSiteMenu(page: Page) {
  const toggle = page.locator('.site-menu-toggle');
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
}

export async function openTaskPicker(page: Page) {
  const toggle = page.locator('.task-picker-toggle');
  if (new URL(page.url()).pathname.endsWith('-tasks')) await toggle.waitFor({ state: 'attached' });
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
}
