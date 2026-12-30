import { expect, test } from '@playwright/test';
import { openSiteMenu } from './site-menu';

test('the whole certification card opens its exam', async ({ page, isMobile }) => {
  for (const target of ['.container-face', 'h3', '.cert-details', '.cert-bottom a']) {
    await page.goto('/');
    const card = page.locator('.cert-card').first();
    await expect(card.locator('a')).toHaveCount(1);
    const area = card.locator(target);
    // The card's link covers its face, text and otherwise empty space.
    const box = await area.boundingBox();
    await card.scrollIntoViewIfNeeded();
    const visibleBox = await area.boundingBox();
    expect(box).not.toBeNull();
    const point = { x: visibleBox!.x + visibleBox!.width - 8, y: visibleBox!.y + 8 };
    if (isMobile) await page.touchscreen.tap(point.x, point.y);
    else await page.mouse.click(point.x, point.y);
    await expect(page).toHaveURL(/\/kcna$/);
  }
  await page.goto('/');
  await page.locator('.cert-card a').first().focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/kcna$/);
});

test('the home filters real exams and opens their pages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cert-card')).toHaveCount(6);
  await expect(page.locator('.container-face')).toHaveCount(6);
  const kcnaColour = await page.locator('.cert-card').first().evaluate(element => getComputedStyle(element).getPropertyValue('--container'));
  await page.getByRole('button', { name: 'Hands-on', exact: true }).click();
  await expect(page.locator('.cert-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'Golden Kubestronaut', exact: true }).click();
  await expect(page.locator('.cert-card')).toHaveCount(3);
  await page.getByRole('searchbox').fill('no-such-certification');
  await expect(page.getByText('No certifications found.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.cert-card')).toHaveCount(11);
  await page.getByRole('button', { name: 'Kubestronaut', exact: true }).click();
  await page.getByRole('searchbox').fill('KCNA');
  await expect(page.locator('.cert-card')).toHaveCount(1);
  expect(await page.locator('.cert-card').evaluate(element => getComputedStyle(element).getPropertyValue('--container'))).toBe(kcnaColour);
  await openSiteMenu(page);
  await page.getByRole('button', { name: 'PT, Português', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Prepara-te em terra.');
  await page.getByRole('button', { name: 'Mudar entre claro e escuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/);
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', await page.evaluate(() => innerWidth));
  await page.getByRole('link', { name: 'Explorar KCNA', exact: true }).last().click();
  await expect(page).toHaveURL(/\/kcna$/);
  await expect(page.locator('#lang [data-l=pt]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#switch').click();
  await expect(page.locator('#exams')).toBeVisible();
  await expect(page.locator('header')).toHaveCount(1);
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.locator('footer')).toHaveCount(1);
});

test('the home reads existing progress without changing it', async ({ page }) => {
  const progress = { answers: { 'example-question': true } };
  await page.addInitScript(value => localStorage.setItem('cm.state.kcna', JSON.stringify(value)), progress);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Pick up where you left off.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Continue KCNA' })).toHaveAttribute('href', './kcna');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cm.state.kcna')!))).toEqual(progress);
});

test('every exam has its own colour across both certification groups', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cert-card')).toHaveCount(6);
  const colours = () => page.locator('.cert-card').evaluateAll(cards => cards.map(card => getComputedStyle(card).getPropertyValue('--container').trim()));
  const kubestronaut = await colours();
  await page.getByRole('button', { name: 'Golden Kubestronaut', exact: true }).click();
  await expect(page.locator('.cert-card')).toHaveCount(11);
  const golden = await colours();
  expect(new Set([...kubestronaut, ...golden]).size).toBe(17);
  await page.getByRole('searchbox').fill('ICA');
  const ica = page.locator('.cert-card').filter({ has: page.locator('.cert-id', { hasText: /^ICA$/ }) });
  await expect(ica).toHaveCount(1);
  expect(await ica.evaluate(card => getComputedStyle(card).getPropertyValue('--container').trim())).toBe(golden[0]);
});

test('home shortcuts scroll without changing the route', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Choose a certification', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#certifications')).toBeInViewport();
  await page.locator('header .site-brand').click();
  await page.getByRole('link', { name: 'Where do I start?', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#start')).toBeInViewport();
});

test('the home navigation keeps every site page accessible on small screens', async ({ page }) => {
  for (const width of [320, 390, 852, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await openSiteMenu(page);
    const links = page.locator('.site-header nav a');
    await expect(links).toHaveText(['Certifications', 'My path', 'Kubestronaut', 'Map', 'Open labs', 'News', 'About']);
    await expect(page.locator('.site-header nav [aria-current=page]')).toHaveText('Certifications');
    for (const link of await links.all()) await expect(link).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  for (const [name, path] of [['Map', 'map'], ['News', 'news'], ['About', 'about']]) {
    await page.goto('/');
    await openSiteMenu(page);
    await page.locator('.site-header nav').getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${path}$`));
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('#nav-main [aria-current=page]')).toHaveText(name);
  }
});

test('a search looks in every group, and coming back keeps the group', async ({ page }) => {
  await page.goto('/');
  const golden = page.getByRole('button', { name: 'Golden Kubestronaut' }), cards = page.locator('.cert-card');
  await page.getByRole('searchbox').fill('pca');
  await expect(cards.locator('.cert-id')).toHaveText(['PCA']);
  await expect(page.locator('.result-count')).toHaveText('1 certification');
  await expect(page.locator('.group-tabs [aria-pressed=true]')).toHaveCount(0);
  // A group closes the search.
  await golden.click();
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(cards).toHaveCount(11);
  await cards.getByRole('link').first().click();
  await expect(page.locator('#ttl')).toBeVisible();
  await page.goBack();
  await expect(golden).toHaveAttribute('aria-pressed', 'true');
});

test('the home page shows the right answers and the last mock of an exam in progress', async ({ page }) => {
  await page.goto('/kcna-topics');
  await page.locator('#topiclist button').first().click();
  await page.keyboard.press('a');
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('cm.state.kcna') ?? '{}').answers ?? {}).length === 1);
  await page.goto('/');
  await expect(page.locator('.saved-list a[href$=kcna] small')).toHaveText(/^1 answered, (0|100)% correct$/);
});
