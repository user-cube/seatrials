import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { openSiteMenu, openIndex } from './site-menu';

// The right answer to each question, from the question files.
const right = new Map<string, string>();
for (const file of ['fundamentals', 'orchestration', 'delivery', 'architecture'])
  for (const q of JSON.parse(readFileSync(`public/exams/kcna/${file}.json`, 'utf8'))) right.set(q.question, q.correct);

async function letter(page: Page, correct = true) {
  const answer = right.get((await page.locator('#q').textContent())!)!, options = await page.locator('#opts button > span').allTextContents();
  return 'abcd'[options.findIndex(o => (o === answer) === correct)];
}

/** Opens a page from the menu. On phones some pages are under "More", at the bottom. */
async function openPage(page: Page, to: string) {
  const link = page.locator(`#nav-main [data-p=${to}]`);
  await page.locator('#nav-main:not(.site)').waitFor();
  if (await link.isVisible()) return link.click();
  await page.locator('#more-open').click();
  await page.locator(`#more [data-p=${to}]`).click();
}
/** Changes the language. On phones, inside an exam, it is under "More". */
async function setLang(page: Page, name: string) {
  await page.locator('#nav-main').waitFor();
  if (!(await page.locator('#lang').isVisible())) await page.locator('#more-open').click();
  await page.getByRole('button', { name }).click();
  if (await page.locator('#more').isVisible()) await page.keyboard.press('Escape');
}

test.beforeEach(({ page }) => { page.on('pageerror', e => { throw e; }); });

test('a whole mock with the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto('/kcna');
  await page.getByLabel('I have studied').check();
  await page.locator('#plan [data-go=mock1]').click();
  for (let i = 1; i <= 60; i++) {
    await expect(page.locator('#pos')).toHaveText(`${i} of 60`);
    await page.keyboard.press(await letter(page, i <= 48));
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('#check h1')).toBeFocused();
  await page.keyboard.press('Enter'); // a second Enter must not finish
  await expect(page.locator('#check')).toBeVisible();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await expect(page.locator('#finishing')).toContainText('You answered everything.');
  await expect(page.getByRole('button', { name: 'Keep going' })).toBeFocused();
  await page.getByRole('button', { name: 'Finish now' }).click();
  await expect(page.locator('#score')).toHaveText('80%');
  await expect(page.getByRole('heading', { name: 'What to review next' })).toBeVisible();
  await expect(page.locator('#rev article')).toHaveCount(12);
  await page.getByRole('link', { name: 'All mocks' }).click();
  await expect(page.locator('#hist .try')).toHaveCount(1);
});

test('those still studying get sources before mocks', async ({ page }) => {
  await page.goto('/kcna');
  await expect(page.locator('#plan, #study')).toHaveCount(0);
  await page.getByLabel('Still studying').check();
  await expect(page.locator('#study .sources a').first()).toHaveAttribute('href', /^https:/);
  await expect(page.locator('#plan')).toHaveCount(0);
  await expect(page.locator('#study .score').first()).toHaveText('0 of 8 questions answered');
  for (const box of await page.locator('#study input').all()) await box.check();
  await expect(page.locator('#study')).toContainText('13 of 13 topics studied');
  await page.reload();
  await page.getByRole('button', { name: 'All done, test what I know' }).click();
  await expect(page.locator('#plan .item')).toHaveCount(12);
  await expect(page.locator('#plan [data-go=mock5]')).toBeVisible();
});

test('a few days before the exam it advises review, not learning', async ({ page }) => {
  await page.goto('/kcna');
  await page.getByLabel('I have studied').check();
  const d = new Date(); d.setDate(d.getDate() + 5);
  await page.getByLabel('Exam date').fill(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  await page.getByLabel('Exam date').blur();
  await expect(page.locator('#advice')).toContainText('5 days left. That is enough to review what you know, not to learn the subject from zero.');
});

test('mistakes come back until they are right on two days', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 16, 10) });
  await page.goto('/kcna-topics');
  await page.locator('[data-go=storage]').click();
  await page.locator('#opts button').nth('abcd'.indexOf(await letter(page, false))).click();
  await expect(page.locator('.origin a')).toHaveAttribute('href', /^https:/);
  await expect(page.locator('.origin .tag').first()).toHaveText(/^(Verified by|Not verified yet)/);
  const review = async () => {
    await openPage(page, 'topics');
    await page.locator('[data-go=err]').click();
    await page.locator('#opts button').nth('abcd'.indexOf(await letter(page))).click();
    await page.locator('#leave').click();
    await openPage(page, 'topics');
  };
  await page.locator('#leave').click();
  await review();
  await expect(page.locator('#err')).toContainText('1 is right today and comes back another day.');
  await expect(page.locator('[data-go=err]')).toBeDisabled();
  await page.clock.setSystemTime(new Date(2026, 11, 17, 10));
  await openPage(page, 'home');
  await review();
  await expect(page.locator('#err')).toContainText('No mistakes saved yet.');
});

test('a repeated mock is marked and does not change the advice', async ({ page }) => {
  await page.goto('/kcna-mocks');
  for (let i = 0; i < 2; i++) {
    await page.locator('.card [data-go=mock1]').click();
    await page.locator('#end').click();
    await page.locator('#finish').click();
    await page.locator('#yes').click();
    if (!i) await page.locator('#back').click();
  }
  await expect(page.locator('#verd')).toContainText('You had already seen 60 of these 60 questions');
  await page.locator('#back').click();
  await expect(page.locator('#hist .try').first()).toContainText('repeat');
  await expect(page.locator('#hist .try').last()).not.toContainText('repeat');
});

test('leaving a mock stops the clock and keeps the answers', async ({ page }) => {
  await page.clock.install();
  await page.goto('/kcna-mocks');
  await page.locator('[data-go=mock1]').click();
  await page.locator('#opts button').first().click();
  await page.clock.runFor(60_000);
  await page.getByRole('button', { name: 'Save and exit' }).click();
  await page.clock.runFor(3_600_000);
  await page.getByRole('button', { name: 'Continue Mock 1' }).click();
  await expect(page.locator('#clock')).toHaveText(/^(89:00|88:5\d)$/);
  await expect(page.locator('#opts .sel')).toHaveCount(1);
});

test('the browser Back button leaves a mock without losing it', async ({ page }) => {
  await page.goto('/kcna');
  await openPage(page, 'mocks');
  await page.locator('[data-go=mock2]').click();
  await page.locator('#next').click();
  await page.goBack();
  await expect(page.locator('#cta')).toContainText('You stopped at question 2 of 60');
});

test('starting something else asks before it discards a paused mock', async ({ page }) => {
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('cm.run.kcna')!).kind);
  await page.goto('/kcna-mocks');
  await page.locator('[data-go=mock1]').click();
  await page.locator('#opts button').first().click();
  await page.locator('#leave').click();
  await openPage(page, 'topics');
  await page.locator('.topic[data-go=networking]').click();
  await expect(page.locator('#replace')).toContainText('You answered 1 of 60 questions');
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('#replace')).toHaveCount(0);
  expect(await saved()).toBe('mock1');
  await page.locator('.topic[data-go=networking]').click();
  await page.getByRole('button', { name: 'Continue Mock 1' }).click();
  await expect(page.locator('#opts .sel')).toHaveCount(1);
  await page.locator('#leave').click();
  await openPage(page, 'topics');
  await page.locator('.topic[data-go=networking]').click();
  await page.getByRole('button', { name: 'Discard it and start Networking' }).click();
  await expect(page.locator('#quiz')).toBeVisible();
  await expect(page.locator('#replace')).toHaveCount(0);
  expect(await saved()).toBe('networking');
});

test('a mock ends when the time is up', async ({ page }) => {
  await page.clock.install();
  await page.goto('/kcna-mocks');
  await page.locator('[data-go=mock1]').click();
  await page.clock.fastForward('01:31:00');
  await expect(page.locator('#score')).toHaveText('0%');
});

test('practice shows the answer and the report', async ({ page }) => {
  await page.goto('/kcna-topics');
  await page.locator('[data-go=networking]').click();
  await page.locator('#opts button').nth('abcd'.indexOf(await letter(page, false))).click();
  await expect(page.locator('#why')).toContainText('Wrong. The answer is');
  await page.getByRole('button', { name: 'Report a problem' }).click();
  await page.getByLabel('The explanation is wrong').check();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('mocks stay in English when the site is in Portuguese', async ({ page }) => {
  await page.goto('/kcna-mocks');
  await setLang(page, 'Português');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt');
  await page.locator('[data-go=mock1]').click();
  await expect(page.locator('#next')).toHaveText('Next');
});

test('export, import and undo', async ({ page, browser }) => {
  await page.goto('/kcna-topics');
  await page.locator('[data-go=storage]').click();
  await page.locator('#opts button').first().click();
  await page.getByRole('button', { name: 'Save and exit' }).click();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export file' }).click()]);
  const other = await (await browser.newContext({ locale: 'en-US' })).newPage();
  await other.goto('/kcna');
  await other.getByRole('button', { name: 'Import progress' }).click();
  await other.locator('#impf').setInputFiles(await file.path());
  await other.getByRole('button', { name: 'Replace my progress' }).click();
  await expect(other.locator('#stats')).toContainText('1/410');
  await other.getByRole('button', { name: 'Undo' }).click();
  await expect(other.locator('#prog0')).toBeVisible();
});

test('imports the results of the lab', async ({ page }) => {
  await page.goto('/cka');
  await page.locator('[data-import]').click();
  const tasks = { 'cluster-upgrade': { points: 10, total: 10, seconds: 3000 }, 'node-not-ready': { points: 2, total: 8, seconds: 300, at: '2026-12-25T10:00:00Z' }, 'not-here': { points: 1, total: 1, seconds: 1 } };
  await page.locator('#imp .cmd button').click();
  await expect(page.locator('#imp')).toBeVisible();
  await page.locator('#impc').fill(JSON.stringify({ app: 'seatrials-lab', version: 1, saved: '2026-12-25T10:00:00Z', tasks }));
  await expect(page.locator('#impsum')).toContainText('Results of 2 tasks, 1 solved.');
  await page.getByRole('button', { name: 'Add the results' }).click();
  await expect(page.locator('#imp')).toHaveCount(0);
  await expect(page.locator('#stats')).toContainText('1/');
  await expect(page.locator('#focus .item')).toHaveCount(3);
  await expect(page.locator('#focus .item').first()).toContainText('2 of 8 points');
  await expect(page.locator('#focus .item').nth(1)).toContainText('Solved in 50 min. Try to do it in 25');
  await page.locator('#focus button').first().click();
  await expect(page.locator('#best')).toHaveText('Your best result: 2 of 8 points, in 5 min');
  await page.goto('/cka');
  await page.getByRole('button', { name: 'Import lab results' }).click();
  await page.locator('#impc').fill('{"app":"seatrials-lab","version":1,"tasks":{}}');
  await expect(page.locator('#impgo')).toBeDisabled();
});

test('works offline, with the PDF', async ({ page, context }) => {
  await page.goto('/kcna');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto('/kcna-topics');
  await page.reload();
  await page.getByRole('button', { name: 'Questions as PDF' }).click();
  await page.getByLabel('Mock 1').check();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Create PDF' }).click()]);
  expect(readFileSync(await file.path()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('nothing is wider than the screen', async ({ page }) => {
  await page.setViewportSize({ width: 340, height: 700 });
  for (const address of ['map', 'kcna', 'kcna-mocks', 'kcna-topics', 'kcna-exam', 'kcsa', 'kcsa-topics', 'kcsa-notes', 'kcsa-reference', '', '404.html']) {
    await page.goto('/' + address);
    await expect(page.locator('h1:visible')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(340);
  }
});

test('explains the wrong answer that was chosen', async ({ page }) => {
  await page.goto('/kcna-topics');
  await page.locator('[data-go=networking]').click();
  const questions = new Map((await (await page.request.get('/exams/kcna/orchestration.json')).json()).map((q: { question: string }) => [q.question, q]));
  for (let seen = false; !seen;) {
    const q = questions.get(await page.locator('#q').innerText()) as { correct: string; wrong: string[]; whyNot?: Record<string, { en: string }> };
    const [option, note] = Object.entries(q.whyNot ?? {})[0] ?? [q.correct];
    await page.locator('#opts button', { has: page.getByText(option, { exact: true }) }).click();
    if (note) { await expect(page.locator('.whynot')).toContainText(note.en); seen = true; }
    else { await expect(page.locator('.whynot')).toHaveCount(0); await page.locator('#next').click(); }
  }
});

test('the quick search opens with the keyboard and goes straight to an item', async ({ page }) => {
  await page.goto('/kcna');
  await expect(page.locator('#find-open')).toBeVisible();
  await page.keyboard.press('ControlOrMeta+k');
  const box = page.getByRole('combobox', { name: 'Quick search' });
  await expect(box).toBeFocused();
  await box.fill('oomkilled');
  await expect(page.locator('#pal-0')).toHaveAttribute('aria-selected', 'true');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/kcna-reference$/);
  await expect(page.locator('#palette')).toHaveCount(0);
  await expect(page.locator('#failures [data-key].flash')).toBeFocused();
  await page.locator('#find-open').click();
  await page.getByRole('combobox', { name: 'Quick search' }).fill('topologySpreadConstraints');
  await page.getByRole('combobox', { name: 'Quick search' }).press('Enter');
  await expect(page).toHaveURL(/\/kcna-notes-scheduling$/);
  await expect(page.locator('#picker [data-go=scheduling]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.point.flash h3')).toHaveText('topologySpreadConstraints');
  await page.keyboard.press('ControlOrMeta+k');
  await page.keyboard.press('Escape');
  await expect(page.locator('#palette')).toHaveCount(0);
});

test('searches the quick reference', async ({ page }) => {
  await page.goto('/kcna');
  await openPage(page, 'reference');
  await expect(page.locator('#mixed')).toBeVisible();
  await expect(page.locator('#shown section')).toHaveCount(1);
  for (const id of ['failures', 'commands', 'numbers', 'labs']) {
    await openIndex(page);
    await page.locator(`.picker [data-go=${id}]`).click();
    await expect(page.locator('#' + id)).toBeVisible();
  }
  await openIndex(page);
  await page.locator('.picker [data-go=commands]').click();
  await expect(page.locator('#commands .group').first()).toBeVisible();
  await expect(page.locator('#commands .point').first().getByRole('button', { name: 'Copy' })).toBeVisible();
  await openIndex(page);
  await page.locator('.picker [data-go=numbers]').click();
  await page.getByRole('button', { name: 'Next: Half an hour on a cluster' }).click();
  await expect(page.locator('#labs')).toBeVisible();
  await page.getByLabel('Search', { exact: true }).fill('oomkilled');
  await expect(page.locator('#failures [data-key]')).toHaveCount(1);
  await expect(page.locator('#commands')).toHaveCount(0);
  await page.getByLabel('Search', { exact: true }).fill('zzz');
  await expect(page.locator('#found')).toContainText('Nothing found');
});

test('reads the notes of a topic, searches them and practices from them', async ({ page }) => {
  await page.goto('/kcna');
  await openPage(page, 'notes');
  await expect(page).toHaveURL(/\/kcna-notes$/);
  await expect(page).toHaveTitle('KCNA: Notes by topic · Sea Trials');
  await expect(page.locator('#notes .note')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Read the full KCNA notes' })).toHaveAttribute('href', 'https://notes.ruicoelho.dev/kcna/');
  await expect(page.locator('#note-core-concepts')).toBeVisible();
  await expect(page.locator('#notes .forexam')).toBeVisible();
  await expect(page.locator('#notes .point')).toHaveCount(0);
  await page.locator('[data-part=concepts]').click();
  await expect(page.locator('#notes .forexam')).toHaveCount(0);
  await expect(page.locator('#notes .point h3').first()).toHaveText('Pod');
  await page.getByRole('link', { name: 'Next: Administration' }).click();
  await expect(page).toHaveURL(/\/kcna-notes-administration$/);
  await expect(page.locator('#note-administration')).toBeVisible();
  await page.getByLabel('Search', { exact: true }).fill('kubelet');
  await expect(page.locator('#notes .note').nth(1)).toBeVisible();
  await page.getByLabel('Search', { exact: true }).fill('volumeClaimTemplates');
  await expect(page.locator('#found')).toHaveText('1 topic');
  await expect(page.locator('#notes .note h2')).toHaveText('Storage');
  await page.getByLabel('Search', { exact: true }).fill('');
  await openIndex(page);
  await page.locator('#picker [data-go=storage]').click();
  await expect(page.locator('#picker [data-go=storage]')).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Practice: Storage' }).click();
  await expect(page.locator('#pos')).toHaveText('1 of 8');
});

test('each topic of the notes has its own address, title and text', async ({ page, request }) => {
  const html = await (await request.get('/cka-notes-network-policies')).text();
  expect(html).toContain('<title>CKA notes: Network policies · Sea Trials</title>');
  expect(html).toMatch(/<meta name="description" content="CKA notes on Network policies: [^"]+">/);
  expect(html).toMatch(/rel="canonical" href="https:[^"]*\/cka-notes-network-policies"/);
  const trail = JSON.parse(html.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1]).itemListElement as { name: string }[];
  expect(trail.map(x => x.name)).toEqual(['Sea Trials', 'CKA', 'Notes by topic', 'Network policies']);
  const text = html.match(/<noscript>([\s\S]*)<\/noscript>/)![1];
  expect(text).toContain('<h1>CKA: Network policies</h1>');
  expect(text).toContain('<h3>podSelector</h3>');

  // It opens directly, and the links, Back and Forward go from one topic to another without loading the site again.
  const open = (name: string) => expect(page.locator('#shown h2').first()).toHaveText(name);
  await page.goto('/cka-notes-network-policies');
  await open('Network policies');
  await expect(page.locator('#picker [aria-current]')).toHaveText('Network policies');
  await page.evaluate(() => { (window as unknown as { same: boolean }).same = true; });
  await openIndex(page);
  await page.locator('#picker [data-go=services]').click();
  await open('Services');
  await expect(page).toHaveURL(/\/cka-notes-services$/);
  await expect(page).toHaveTitle('CKA notes: Services · Sea Trials');
  await expect(page.locator('#shown')).toBeFocused();
  await page.goBack();
  await open('Network policies');
  await expect(page).toHaveTitle('CKA notes: Network policies · Sea Trials');
  await page.goForward();
  await open('Services');
  // The link of the open topic ends a search.
  await page.getByLabel('Search', { exact: true }).fill('zzz');
  await expect(page.locator('#shown .note')).toHaveCount(0);
  // On phones the results take the place of the index until the search is cleared.
  if (await page.locator('#picker').isHidden()) {
    await page.locator('#index').getByRole('button', { name: 'Clear search' }).click();
    await openIndex(page);
  }
  await page.locator('#picker [data-go=services]').click();
  await open('Services');
  // The menu goes to the start of the notes, and Back returns to a topic, also of another exam.
  await openPage(page, 'notes');
  await expect(page).toHaveURL(/\/cka-notes$/);
  await expect(page).toHaveTitle('CKA: Notes by topic · Sea Trials');
  expect(await page.evaluate(() => (window as unknown as { same?: boolean }).same)).toBe(true);
  await page.goto('/ckad-notes-secrets');
  await open('Secrets');
  // A topic that does not exist shows the start of the notes.
  await page.goto('/cka-notes-not-a-topic');
  await expect(page).toHaveTitle('CKA: Notes by topic · Sea Trials');
  await expect(page.locator('#shown .note')).toHaveCount(1);
});

test('the address of a topic works in Portuguese and under a folder', async ({ page }) => {
  // GitHub Pages serves the site under the name of the repository.
  await page.route('**/seatrials/**', async route => route.fulfill({ response: await route.fetch({ url: route.request().url().replace('/seatrials/', '/') }) }));
  await page.goto('/seatrials/cka-notes-network-policies');
  await setLang(page, 'Português');
  await expect(page).toHaveTitle('Notas do CKA: Network policies · Sea Trials');
  await expect(page.locator('#shown')).toContainText('Para o exame');
  await page.locator('#shown [data-next]').click();
  await expect(page).toHaveURL(/\/seatrials\/cka-notes-[a-z-]+$/);
  await expect(page).not.toHaveURL(/network-policies/);
  await page.reload();
  await expect(page).toHaveTitle(/^Notas do CKA: /);
});

test('the menu fits on small phones, and More opens the other pages', async ({ page }) => {
  for (const width of [320, 360, 412, 479, 760]) for (const lang of ['en', 'pt']) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/kcna-reference');
    await setLang(page, lang === 'en' ? 'English' : 'Português');
    const cut = await page.locator('#head a, #head button, #nav-main span').evaluateAll(all => all.filter(a => a.checkVisibility() && (a.scrollWidth > a.clientWidth || a.getBoundingClientRect().right > innerWidth)).map(a => a.textContent));
    expect(cut, `${width} ${lang}`).toEqual([]);
  }
  await page.setViewportSize({ width: 360, height: 700 });
  await openPage(page, 'exam');
  await expect(page).toHaveURL(/\/kcna-exam$/);
  await expect(page.locator('#more')).toBeHidden();
  await expect(page.locator('#more-open')).toHaveClass(/here/);
});

test('deleting the progress asks first, and can be undone', async ({ page }) => {
  await page.goto('/cka');
  await page.getByLabel('I have studied').check();
  await page.locator('#plan input').first().check();
  await expect(page.locator('#stats b').first()).toContainText('1/');
  await page.getByRole('button', { name: 'Delete progress' }).click();
  await expect(page.locator('#stats b').first()).toContainText('1/');
  await expect(page.locator('#wiping')).toContainText('1 task solved');
  await page.getByRole('button', { name: 'Keep my progress' }).click();
  await expect(page.locator('#wiping')).toHaveCount(0);
  await expect(page.locator('#stats b').first()).toContainText('1/');
  await page.getByRole('button', { name: 'Delete progress' }).click();
  await page.locator('#wipe2').click();
  await expect(page.locator('#prog0')).toBeVisible();
  await expect(page.locator('#toast')).toContainText('Your CKA progress was deleted.');
  await page.locator('#undo').click();
  await expect(page.locator('#stats b').first()).toContainText('1/');
  // Something new was saved after deleting: going back would lose it
  await page.getByRole('button', { name: 'Delete progress' }).click();
  await page.locator('#wipe2').click();
  await expect(page.locator('#undo')).toBeVisible();
  await page.getByLabel('I have studied').check();
  await expect(page.locator('#undo')).toHaveCount(0);
  await page.goto('/about');
  await expect(page.locator('#legal')).toContainText('trademarks of The Linux Foundation');
});

test('every page leads to the pages of the site, and the phone menu has no empty places', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  for (const address of ['/kcna', '/cka', '/ckad', '/cks', '/news']) {
    await page.goto(address);
    await openSiteMenu(page);
    await expect(page.locator('#foot nav a').first()).toHaveText('Certifications');
    const gap = await page.locator('#nav-main').evaluate(nav => innerWidth - Math.max(...[...nav.children].map(x => x.getBoundingClientRect().right)));
    expect(gap, address).toBeLessThan(address === '/news' ? 22 : 10);
  }
  await page.goto('/kcna-notes');
  await page.locator('#foot').getByRole('link', { name: 'Kubestronaut' }).click();
  await expect(page).toHaveURL(/\/kubestronaut$/);
});

test('search engines get a title, a description, the text and the links of each page without JavaScript', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text(), paths = [...sitemap.matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map(x => x[1]);
  expect(paths).toContain('/cka-notes');
  expect(paths).toContain('/cka-notes-network-policies');
  expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: https:.*\/sitemap\.xml/);
  const titles = new Set<string>(), descriptions = new Set<string>();
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    titles.add(html.match(/<title>(.*)<\/title>/)![1]); descriptions.add(html.match(/<meta name="description" content="(.*)">/)![1]);
    expect(html.match(/<h1/g), path).toHaveLength(1);
    expect(JSON.parse(html.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1])['@context'], path).toBe('https://schema.org');
    for (const [, to] of html.matchAll(/<a href="\.(\/[a-z0-9-]*)"/g)) expect(paths, path).toContain(to);
  }
  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
  expect(await (await request.get('/cka-notes')).text()).toContain('<h3><a href="./cka-notes-access-control">Access control</a></h3>');
  // The app writes the title again when it starts: it has to be the same one.
  for (const path of ['/', '/kcna', '/cka', '/cka-tasks', '/cka-notes', '/cka-notes-network-policies']) {
    const title = (await (await request.get(path)).text()).match(/<title>(.*)<\/title>/)![1];
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(title);
  }
});

test('each page has its own address, title and shared image', async ({ page, request }) => {
  const html = async (address: string) => (await request.get(address)).text();
  expect(await html('/kcna-mocks')).toContain('<title>KCNA: Mock exams · Sea Trials</title>');
  expect(await html('/kcna')).toMatch(/og:image" content="https:.*\/og-kcna\.png"/);
  expect(await html('/')).toMatch(/rel="canonical" href="https:[^"]*\/"/);

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Prepare on shore.');
  await page.evaluate(() => { (window as unknown as { same: boolean }).same = true; });
  await page.locator('.cert-card a').first().click();
  await expect(page).toHaveURL(/\/kcna$/);
  await openPage(page, 'reference');
  await expect(page).toHaveURL(/\/kcna-reference$/);
  await expect(page).toHaveTitle('KCNA: Quick reference · Sea Trials');
  await page.goBack();
  await expect(page).toHaveTitle('Free KCNA practice exam and questions · Sea Trials');
  expect(await page.evaluate(() => (window as unknown as { same?: boolean }).same)).toBe(true); // never loaded again
  await page.goto('/not-a-page');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Prepare on shore.');
});

// No exam is only announced at the moment, so the test adds one to the list.
test.describe('an exam that is coming soon', () => {
  test.use({ serviceWorkers: 'block' });

  test('shows a card, but does not open', async ({ page }) => {
    await page.route('**/exams/index.json', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, json: [...await response.json(), { id: 'later', name: 'LATER', title: 'An exam for later', soon: true }] });
    });
    await page.goto('/');
    await page.getByRole('button', { name: 'Golden Kubestronaut', exact: true }).click();
    const card = page.locator('.cert-card', { hasText: 'LATER' });
    await expect(card).toContainText('LATER');
    await expect(card).toContainText('Coming soon');
    await expect(card.locator('a')).toHaveCount(0);
    await expect(page.locator('.group-tabs button')).toHaveText(['Kubestronaut', 'Golden Kubestronaut']);
    await expect(page.locator('.cert-card a')).toHaveCount(11);
    await page.goto('/later');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Prepare on shore.');
  });
});

test.describe('a slow connection', () => {
  test.use({ serviceWorkers: 'block' });

  test('going back while an exam loads stays on the page before', async ({ page }) => {
    let load = () => {};
    const held = new Promise<void>(done => { load = done; });
    await page.route('**/exams/ckad/lab.json', async route => { await held; await route.continue(); });
    await page.goto('/news');
    const asked = page.waitForRequest('**/exams/ckad/lab.json');
    await page.getByRole('link', { name: 'The first 13 hands-on tasks' }).click();
    await asked;
    await page.goBack();
    await expect(page).toHaveURL(/\/news$/);
    const loaded = page.waitForResponse('**/exams/ckad/reference.json');
    load();
    await loaded;
    await page.waitForTimeout(300); // time for the exam to appear, if it still did
    await expect(page.locator('#news')).toBeVisible();
  });
});

test('the pages outside the exams have their own menu', async ({ page, request }) => {
  await page.goto('/');
  const menu = page.locator('#nav-main a');
  await expect(page.locator('.site-header nav a')).toHaveText(['Certifications', 'My path', 'Kubestronaut', 'Map', 'Open labs', 'News', 'About']);

  await openSiteMenu(page);
  await page.locator('.site-header nav').getByRole('link', { name: 'Kubestronaut', exact: true }).click();
  await expect(page).toHaveURL(/\/kubestronaut$/);
  await expect(page).toHaveTitle('The path to Kubestronaut · Sea Trials');
  await expect(page.locator('.title:not(.golden) a.box b')).toHaveText(['KCNA', 'KCSA', 'CKA', 'CKAD', 'CKS', 'CKNE']);
  await expect(page.locator('.golden a.box b')).toHaveText(['PCA', 'ICA', 'CCA', 'CAPA', 'CGOA', 'CBA', 'OTCA', 'KCA', 'CNPA', 'CNPE', 'LFCS']);

  await expect(page.locator('.compare tbody tr')).toHaveCount(17);
  await expect(page.locator('.compare tbody tr').first()).toHaveText(/KCNA.*Multiple choice.*60 questions.*1 h 30.*75%.*\$250/s);
  await expect(page.locator('.compare .format', { hasText: 'Hands-on' })).toHaveCount(7);
  await expect(page.locator('.prices dd')).toHaveText(['$2280', '$1995', '$998', '$5420', '$4595', '$2298']);

  for (const name of ['How long it lasts', 'How you get it', 'What you get']) await expect(page.getByRole('heading', { name })).toBeVisible();

  await openSiteMenu(page);
  await menu.nth(5).click();
  await expect(page).toHaveURL(/\/news$/);
  await expect(page.locator('.log time').first()).toHaveText(/^\d+ \w+ \d{4}$|^\w+ \d+, \d{4}$/);
  await page.getByRole('link', { name: 'The first 13 hands-on tasks' }).click();
  await expect(page).toHaveURL(/\/ckad-tasks$/);
  await page.goBack();
  await expect(menu).toHaveCount(7);

  await openSiteMenu(page);
  await menu.nth(6).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { name: 'Why I built this' })).toBeVisible();
  await expect(page.locator('.voyage li b')).toHaveText(['KCNA', 'CKA', 'CKAD', 'KCSA', 'CKS', 'CKNE']);
  await expect(page.locator('.voyage .now')).toContainText('Studying now');
  expect(await (await request.get('/about')).text()).toContain('<title>Why I built this · Sea Trials</title>');

  // An open exam has its own menu, and leaving it brings this one back.
  await page.goto('/kcna');
  await expect(menu.first()).toHaveText('Home');
  await page.locator('.counts a').first().click();
  await expect(menu.nth(2)).toHaveAttribute('aria-current', 'page');
});

test('the map follows a path, and shows what a stopped part changes', async ({ page }) => {
  await page.goto('/map');
  await expect(page).toHaveTitle('The cluster, step by step · Sea Trials');
  await expect(page.locator('.pod')).toHaveCount(0);
  for (let i = 0; i < 4; i++) await page.locator('#forward').click();
  await expect(page.locator('#step')).toContainText('Step 4 of 7');
  await expect(page.locator('.pod.new')).toHaveCount(2);
  await expect(page.locator('.arrows > path')).toHaveCount(1);
  // Without the scheduler, the Pods wait and the path goes no further.
  await page.locator('[data-place=sched]').click();
  await page.locator('#stop').click();
  for (let i = 0; i < 4; i++) await page.locator('#forward').click();
  await expect(page.locator('#said')).toHaveText('Without the scheduler: Nobody chooses a node. The Pods stay Pending.');
  await expect(page.locator('#forward')).toBeDisabled();
  await expect(page.locator('.api .pod')).toHaveCount(2);
  // A Service does not need it.
  await page.locator('[data-path=service]').click();
  for (let i = 0; i < 6; i++) await page.locator('#forward').click();
  await expect(page.locator('#said')).toContainText('It also works without the scheduler');
  await page.locator('#restart').click();
  await expect(page.locator('.part.off')).toHaveCount(0);
  // The path of etcd already stops it.
  await page.locator('[data-path=etcd]').click();
  await page.locator('[data-place=etcd]').click();
  await expect(page.locator('#stop')).toHaveCount(0);
});

test('the open labs page draws the machines and gives their command', async ({ page }) => {
  await page.goto('/labs');
  await expect(page).toHaveTitle('Open labs · Sea Trials');
  const command = page.locator('#shape .cmd code'), machines = page.locator('.vm b');
  await expect(machines).toHaveText(['open-cp1', 'open-w1']);
  await expect(command).toHaveText('seatrials open --masters 1 --workers 1');
  await page.getByRole('button', { name: '3', exact: true }).click();
  await page.getByRole('button', { name: 'One worker more' }).click();
  await page.getByRole('button', { name: 'CKS', exact: true }).click();
  await expect(command).toHaveText('seatrials open --masters 3 --workers 2 --tools cks');
  await expect(page.locator('.has li')).toHaveText(['Falco', 'gVisor', 'kube-bench', 'Trivy', 'bom']);
  await page.getByRole('button', { name: '1.36', exact: true }).click();
  await expect(command).toHaveText('seatrials open --masters 3 --workers 2 --kubernetes 1.36 --tools cks');
  await page.getByRole('button', { name: '1.37', exact: true }).click();
  // The own choice starts with the tools of the exam.
  await page.getByRole('button', { name: 'My own' }).click();
  await expect(page.locator('.has [aria-pressed=true]')).toHaveCount(5);
  for (const name of ['gVisor', 'kube-bench', 'bom', 'Helm']) await page.locator('.has').getByRole('button', { name, exact: true }).click();
  await expect(command).toHaveText('seatrials open --masters 3 --workers 2 --tools helm,falco,trivy');
  await page.getByRole('button', { name: 'CNPE', exact: true }).click();
  await expect(command).toHaveText('seatrials open --masters 3 --workers 2 --tools cnpe');
  await expect(page.locator('.cost')).toContainText('16 GB');
  await page.getByRole('button', { name: 'I create it' }).click();
  await expect(page.getByRole('button', { name: 'CKS', exact: true })).toBeDisabled();
  await expect(machines).toHaveText(['open-lb', 'open-cp1', 'open-cp2', 'open-cp3', 'open-w1', 'open-w2']);
  await expect(command).toHaveText('seatrials open --masters 3 --workers 2 --empty');
  await expect(page.locator('.cost')).toContainText('6 machines, up to 11 GB');
  await page.getByRole('button', { name: '1', exact: true }).click();
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'One worker less' }).click();
  await expect(page.getByRole('button', { name: 'One worker less' })).toBeDisabled();
  await expect(machines).toHaveText(['open-cp1']);
  await expect(page.locator('#saves .cmd code')).toHaveText(['seatrials open --save before-upgrade', 'seatrials open --restore before-upgrade']);
  await expect(page.locator('#break .cmd code')).toHaveText(['seatrials break', 'seatrials break --check', 'seatrials break --hint']);
});

test('each exam says what you can open, with the links', async ({ page }) => {
  for (const [id, sites] of [['cka', ['Kubernetes', 'Kubernetes Blog', 'Helm', 'Gateway API']], ['ckad', ['Kubernetes', 'Kubernetes Blog', 'Helm']], ['ckne', ['Kubernetes', 'Kubernetes Blog', 'Cilium', 'Istio']]] as const) {
    await page.goto(`/${id}-exam`);
    await expect(page.locator('#open .opens b')).toHaveText([...sites]);
  }
  await page.goto('/cka-tasks');
  await expect(page.locator('.opens a', { hasText: 'Helm' })).toHaveAttribute('href', 'https://helm.sh/docs/');
  await page.goto('/kcna-exam');
  await expect(page.locator('#open')).toContainText('closed-book');
  await page.goto('/lfcs-tasks');
  await expect(page.locator('body')).toContainText('Tasks on real Linux machines');
  await expect(page.locator('body')).not.toContainText('real Kubernetes cluster');
  await page.goto('/lfcs-reference');
  await expect(page.locator('#reference')).toContainText('only the manual pages');
  await page.goto('/lfcs-exam');
  await expect(page.locator('#open')).toContainText('manual pages');
  await expect(page.locator('.opens')).toHaveCount(0);
});

test('each exam says if it has multiple choice or hands-on tasks', async ({ page }) => {
  await page.goto('/');
  for (const [id, format] of [['kcna', 'Multiple choice'], ['kcsa', 'Multiple choice'], ['cka', 'Hands-on'], ['ckad', 'Hands-on'], ['cks', 'Hands-on'], ['ckne', 'Hands-on']])
    await expect(page.locator('.cert-card').filter({ has: page.locator(`a[href$=${id}]`) }).locator('.cert-format')).toHaveText(format);
  await page.goto('/kcna');
  await expect(page.locator('.hero .format')).toHaveText('Multiple choice');
  await page.goto('/cks');
  await expect(page.locator('.hero .format')).toHaveText('Hands-on');
});

test('an exam says which titles it counts for', async ({ page }) => {
  await page.goto('/kcna');
  await expect(page.locator('.counts .pill')).toHaveText(['Kubestronaut', 'Golden Kubestronaut']);
  await expect(page.locator('.counts')).not.toContainText('2027');
  await page.goto('/ckne');
  await expect(page.locator('.counts')).toContainText('from 15 Feb 2027');
});

test('an exam that is not complete says how far it is', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cert-card', { hasText: 'KCSA' }).locator('.content-state')).toHaveText('Alpha · experimental');
  await expect(page.locator('.cert-card', { hasText: 'Certified Kubernetes Administrator' }).locator('.content-state')).toHaveText('Beta · in review');
  await expect(page.locator('.cert-card', { hasText: 'KCNA' }).locator('.content-state')).toHaveText('Reviewed');
  await expect(page.locator('.content-note')).toContainText('Alpha content is experimental');
  await page.getByRole('link', { name: 'Explore KCSA', exact: true }).click();
  await expect(page).toHaveURL(/\/kcsa$/);
  await expect(page.locator('#switch .maturity')).toBeVisible();
  await expect(page.locator('#maturitynote')).toContainText('several mistakes');
  await openPage(page, 'mocks');
  await page.locator('[data-go=mock2]').click();
  await expect(page.locator('#pos')).toHaveText('1 of 60');
  await page.goto('/kcna');
  await expect(page.locator('#stage')).toBeVisible();
  await expect(page.locator('.maturity')).toHaveCount(0);
});

test('a hands-on exam has the pages of the others, with tasks in place of questions', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/kcna');
  await page.locator('#switch').click();
  await page.locator('.cert-card a[href$=cka]').click();
  await expect(page).toHaveURL(/\/cka$/);
  await expect(page.locator('#stage')).toBeVisible();
  await expect(page.locator('#ship')).toBeVisible();
  await expect(page.locator('#nav-main a')).toHaveText(['Home', 'Tasks', 'Notes', 'Reference', 'Exam']);
  await expect(page.locator('#prog0')).toBeVisible();
  // The first entry says how to start, and each task is in the index.
  await openPage(page, 'tasks');
  await expect(page).toHaveURL(/\/cka-tasks$/);
  await expect(page).toHaveTitle('CKA: Hands-on tasks · Sea Trials');
  await expect(page.locator('#shown .note h2')).toHaveText('How to start');
  // It suggests the first task of the index that is not solved yet.
  const [first, second] = await page.locator('[data-t]:not([data-t=start])').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.t!));
  await expect(page.locator('#shown [data-next]')).toHaveAttribute('data-next', first);
  await openIndex(page);
  await page.locator(`[data-t=${first}]`).click();
  await page.getByLabel('I solved this task').check();
  await openIndex(page);
  await page.locator('[data-t=start]').click();
  await expect(page.locator('#shown [data-next]')).toHaveAttribute('data-next', second);
  await expect(page.locator('#shown .cmd code').nth(3)).toHaveText(`seatrials start ${second}`);
  await openIndex(page);
  await page.locator('[data-t=node-not-ready]').click();
  await expect(page.locator('.task h2')).toHaveText('Repair a node that is NotReady');
  await expect(page.locator('.task .checks li').first()).toBeVisible();
  await expect(page.locator('.task details .text')).toBeHidden();
  await page.locator('.task .cmd button').first().click();
  await expect(page.locator('.task .cmd button').first()).toHaveAccessibleName('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('seatrials start node-not-ready');
  await page.locator('.task summary').click();
  await expect(page.locator('.task details .text')).toBeVisible();
  // The code blocks inside the texts have the button too.
  await expect(page.locator('.task pre')).toHaveCount(await page.locator('.task .cmd').count());
  const block = page.locator('.task details .cmd').first();
  await block.getByRole('button', { name: 'Copy' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await block.locator('code').textContent());
  // A task marked as solved counts on the home page and on the card of the exam.
  await page.getByLabel('I solved this task').check();
  await expect(page.locator('[data-t=node-not-ready] .tick')).toBeAttached();
  // The notes of a topic lead to its task, and the task back to the notes.
  await page.locator('.task .foot').getByRole('button', { name: /^Notes:/ }).click();
  await expect(page).toHaveURL(/\/cka-notes-node-problems$/);
  await expect(page.locator('#shown h2').first()).toHaveText('Node problems');
  await page.locator('#shown [data-go=node-not-ready]').click();
  await expect(page.locator('.task h2')).toHaveText('Repair a node that is NotReady');
  await openPage(page, 'home');
  // The number of tasks comes from seatrials-lab, so it is read here and not written in the test.
  const tasks = JSON.parse(readFileSync('public/exams/cka/lab.json', 'utf8')).tasks.length;
  await expect(page.locator('#stats b').first()).toContainText(`2/${tasks}`);
  await page.goto('/');
  await expect(page.locator('.saved-list a[href$=cka]')).toContainText('2 tasks solved');
});

for (const [id, name, stage, topics, domains, pass] of [['ckad', 'CKAD', 'Alpha', 23, 5, '66%'], ['cks', 'CKS', 'Alpha', 26, 6, '67%'], ['ckne', 'CKNE', 'Alpha', 22, 5, '67%'], ['ica', 'ICA', 'Alpha', 19, 4, '68%'], ['cnpe', 'CNPE', 'Alpha', 18, 5, '64%'], ['lfcs', 'LFCS', 'Alpha', 32, 5, '67%']] as const) test(`the ${name} has its topics and the facts of the exam`, async ({ page }) => {
  await page.goto('/' + id);
  await expect(page.locator('#switch .maturity')).toHaveText(stage);
  await openPage(page, 'exam');
  await expect(page.locator('#dom h3')).toHaveCount(domains);
  await page.goto(`/${id}-notes`);
  await expect(page.locator('#picker [data-go]')).toHaveCount(topics);
  await openPage(page, 'exam');
  await expect(page.locator('#facts')).toContainText(pass);
});

test('a hands-on exam at an early stage has its topics, and says what is still to come', async ({ page }) => {
  // The tasks come from seatrials-lab in a pull request of their own, which must not fail because of this test.
  test.skip(JSON.parse(readFileSync('public/exams/ckne/lab.json', 'utf8')).tasks.length > 0, 'every hands-on exam has tasks');
  await page.goto('/');
  const card = page.locator('.cert-card', { has: page.locator('a[href$=ckne]') });
  await expect(card.locator('.content-state')).toHaveText('Alpha · experimental');
  await expect(card).toContainText('Tasks come later');
  await card.locator('a').click();
  await expect(page).toHaveURL(/\/ckne$/);
  await expect(page.locator('#maturitynote')).toContainText('still to come');
  // There is nothing to solve yet, so it goes straight to the topics.
  await expect(page.locator('#stages')).toHaveCount(0);
  await expect(page.locator('#study .item')).toHaveCount(22);
  await page.locator('#studied-l4-services').check();
  await expect(page.locator('#stats b')).toHaveText(['1/22']);
  await expect(page.locator('#study')).toContainText('L4 services');
  // The menu has no empty pages. Their addresses still work, and say what is to come.
  await expect(page.locator('#nav-main a')).toHaveText(['Home', 'Exam']);
  await expect(page.locator('#study [data-go]')).toHaveCount(0);
  await page.goto('/ckne-tasks');
  await expect(page.locator('#shown h2')).toHaveText('No tasks yet');
  await expect(page.locator('#picker button')).toHaveCount(0);
  await page.getByRole('button', { name: 'See the topics' }).click();
  await expect(page).toHaveURL(/\/ckne-notes$/);
  await openIndex(page);
  await page.locator('#picker [data-go=l4-services]').click();
  await expect(page).toHaveURL(/\/ckne-notes-l4-services$/);
  await expect(page.locator('#shown .lead')).toContainText('Nobody has written the notes');
  await expect(page.locator('#shown .sources a')).toHaveText(['Service']);
  await page.goto('/ckne-reference');
  await expect(page.locator('#noreference')).toContainText('still to come');
  await openPage(page, 'exam');
  await expect(page.locator('#dom h3')).toHaveCount(5);
  // The quick search finds a topic that has no notes.
  await page.keyboard.press('ControlOrMeta+k');
  await page.keyboard.type('tracing');
  await page.keyboard.press('Enter');
  await expect(page.locator('#shown h2')).toHaveText('Network tracing');
});

test('an exam with tasks and no notes yet says so, and opens its tasks', async ({ page }) => {
  test.skip(Object.keys(JSON.parse(readFileSync('public/exams/ica/notes.json', 'utf8'))).length > 0, 'every hands-on exam has notes');
  await page.goto('/ica');
  await expect(page.locator('#maturitynote')).toContainText('hands-on tasks. Notes and the quick reference are still to come');
  await expect(page.locator('#nav-main a')).toHaveText(['Home', 'Tasks', 'Exam']);
  await openPage(page, 'tasks');
  const tasks = JSON.parse(readFileSync('public/exams/ica/lab.json', 'utf8')).tasks.length;
  await expect(page.locator('#picker button')).toHaveCount(tasks + 1); // and how to start
  await openIndex(page);
  await page.locator('#picker [data-t=mesh-mtls]').click();
  await expect(page.locator('#shown .domain')).toHaveText('Securing Workloads');
});

test('the CKAD has the tasks that it shares with the CKA, in its own domains', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.cert-card', { hasText: 'CKAD' });
  await expect(card).toContainText(/Hands-on.*\d+ tasks/s);
  await card.locator('a').click();
  await openPage(page, 'tasks');
  const tasks = JSON.parse(readFileSync('public/exams/ckad/lab.json', 'utf8')).tasks.length;
  await expect(page.locator('#picker button')).toHaveCount(tasks + 1); // and how to start
  await openIndex(page);
  await page.locator('#picker [data-t=ingress-route]').click();
  await expect(page.locator('#shown .domain')).toHaveText('Services and Networking');
  await openIndex(page);
  await page.locator('#picker [data-t=app-start]').click();
  await expect(page.locator('#shown .domain')).toHaveText('Application Observability and Maintenance');
  await expect(page.locator('#nav-main a')).toHaveText(['Home', 'Tasks', 'Notes', 'Reference', 'Exam']);
  // The notes open the tasks of their topic.
  await openPage(page, 'notes');
  await openIndex(page);
  await page.locator('#picker [data-go=secrets]').click();
  await expect(page.locator('#shown h2').first()).toHaveText('Secrets');
  await page.locator('#shown [data-go=app-config]').click();
  await expect(page.locator('.task h2')).toHaveText('Give an application its configuration');
});

// The preview server shows the app for unknown addresses. Cloudflare Pages and GitHub Pages show this file.
test.describe('the page for addresses that do not exist', () => {
  test.use({ serviceWorkers: 'block' });

  test('looks like the site at any depth and uses the saved language and theme', async ({ page }) => {
    const html = await (await page.request.get('/404.html')).text();
    await page.route('**/old/link/here', route => route.fulfill({ status: 404, contentType: 'text/html', body: html }));
    const missing: string[] = [];
    await page.goto('/');
    await page.getByRole('button', { name: 'Português' }).click();
    await page.evaluate(() => localStorage.setItem('cm.theme', 'dark'));
    page.on('response', r => { if (!r.url().endsWith('/old/link/here') && (!r.ok() || (r.headers()['content-type'] ?? '').includes('html'))) missing.push(r.url()); });
    await page.goto('/old/link/here');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
    await expect(page).toHaveTitle('Página não encontrada · Sea Trials');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('font-family', /Hanken Grotesk/);
    expect(missing).toEqual([]);
    await page.getByRole('link', { name: 'Escolhe um exame' }).click();
    await expect(page).toHaveURL(/:4173\/$/);
  });
  test('works without JavaScript', async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto('/404.html');
    await expect(page.locator('h1:visible')).toHaveText('Page not found');
  });
});

test.describe('when the questions do not load', () => {
  test.use({ serviceWorkers: 'block' });

  for (const file of ['index.json', 'kcna/fundamentals.json']) test(`says so and tries again: ${file}`, async ({ page }) => {
    await page.route('**/exams/' + file, route => route.abort());
    await page.goto('/kcna');
    await expect(page.getByRole('heading', { name: 'The questions did not load' })).toBeVisible();
    await expect(page).toHaveTitle('The questions did not load · Sea Trials');
    await page.unrouteAll();
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { name: 'Test what you know for the KCNA' })).toBeVisible();
  });
});

test('the review before finishing shows what is blank and flagged, and the result keeps the flags', async ({ page }) => {
  await page.goto('/kcna-mocks');
  await page.locator('[data-go=mock1]').click();
  await page.locator('#opts button').first().click();
  await page.locator('#next').click();
  await page.locator('#flag').click();
  const flagged = (await page.locator('#q').textContent())!;
  await page.getByRole('button', { name: 'Review and finish' }).click();
  await expect(page.locator('#check h1')).toBeFocused();
  await expect(page.locator('#check li')).toHaveCount(60);
  await page.getByRole('button', { name: 'No answer 59' }).click();
  await expect(page.locator('#check li')).toHaveCount(59);
  await page.getByRole('button', { name: 'Flagged 1' }).click();
  await expect(page.locator('#check li')).toHaveCount(1);
  // A question opens to change the answer, and Escape closes the list
  await page.locator('#check li button').click();
  await expect(page.locator('#q')).toHaveText(flagged);
  await expect(page.locator('#pos')).toHaveText('2 of 60');
  await page.locator('#end').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#q')).toHaveText(flagged);
  // After the last question comes the review, not the result
  await page.locator('#map button').last().click();
  await page.keyboard.press('Enter');
  await expect(page.locator('#check')).toBeVisible();
  await page.locator('#finish').click();
  await expect(page.locator('#finishing')).toContainText('59 questions have no answer, and count as wrong');
  await expect(page.locator('#finishing')).toContainText('1 question is flagged');
  await page.getByRole('button', { name: 'Keep going' }).click();
  await expect(page.locator('#check')).toBeVisible();
  await page.locator('#finish').click();
  await page.locator('#yes').click();
  await page.locator('#res').getByRole('button', { name: 'Flagged 1' }).click();
  await expect(page.locator('#rev article')).toHaveCount(1);
  await expect(page.locator('#rev h3')).toHaveText(flagged);
});

test('quitting a mock or practice saves nothing', async ({ page }) => {
  const progress = () => page.evaluate(() => { const { answers, mistakes, tries } = JSON.parse(localStorage.getItem('cm.state.kcna') ?? '{}'); return { answers, mistakes, tries, run: JSON.parse(localStorage.getItem('cm.run.kcna') ?? 'null') }; });
  // One answer that stays, from a practice that was saved
  await page.goto('/kcna-topics');
  await page.locator('[data-go=storage]').click();
  await page.locator('#opts button').nth('abcd'.indexOf(await letter(page, false))).click();
  await page.locator('#leave').click();
  const before = await progress();
  // The same topic again: every question answered, some of them right, also after a reload
  await openPage(page, 'topics');
  await page.locator('.topic[data-go=storage]').click();
  await page.locator('#opts button').first().click();
  await page.locator('#next').click();
  await page.reload();
  await page.locator('.topic[data-go=storage]').waitFor();
  await openPage(page, 'home');
  await page.locator('#cta button, #cta a').first().click();
  while (await page.locator('#next').textContent() !== 'See result') { if (await page.locator('#opts button').first().isEnabled()) await page.locator('#opts button').nth('abcd'.indexOf(await letter(page))).click(); await page.locator('#next').click(); }
  expect(await progress()).not.toEqual({ ...before, run: null });
  await page.locator('#quit').click();
  await page.getByRole('button', { name: 'Keep going' }).click();
  await expect(page.locator('#quiz')).toBeVisible();
  await page.locator('#quit').click();
  await page.getByRole('button', { name: 'Quit without saving' }).click();
  await expect(page.locator('#topiclist')).toBeVisible();
  await expect(page.locator('#toast')).toContainText('Storage was closed. Nothing was saved.');
  expect(await progress()).toEqual({ ...before, run: null });
  // A mock without answers has nothing to lose, so it does not ask
  await openPage(page, 'mocks');
  await page.locator('[data-go=mock1]').click();
  await page.locator('#quit').click();
  await expect(page.locator('#mocklist')).toBeVisible();
  expect(await progress()).toEqual({ ...before, run: null });
});

test('practice asks before it finishes only when questions are left', async ({ page }) => {
  await page.goto('/kcna-topics');
  await page.locator('[data-go=storage]').click();
  await page.locator('#opts button').first().click();
  await page.locator('#end').click();
  await expect(page.locator('#finishing')).toContainText('questions have no answer');
  await page.getByRole('button', { name: 'Keep going' }).click();
  while (await page.locator('#next').textContent() !== 'See result') { if (await page.locator('#opts button').first().isEnabled()) await page.locator('#opts button').first().click(); await page.locator('#next').click(); }
  await page.locator('#next').click();
  await expect(page.locator('#finishing')).toBeVisible(); // the last question has no answer yet
  await page.getByRole('button', { name: 'Keep going' }).click();
  await page.locator('#opts button').first().click();
  await page.locator('#next').click();
  await expect(page.locator('#score')).toBeVisible();
});

test('resetting the mocks asks first, resets only what was chosen, and can be undone', async ({ page }) => {
  await page.goto('/kcna-mocks');
  await expect(page.locator('#hist')).toBeVisible();
  await expect(page.locator('#reset')).toHaveCount(0); // nothing to reset yet
  for (const kind of ['mock1', 'mock2']) {
    await page.locator(`.card [data-go=${kind}]`).click();
    await page.locator('#end').click();
    await page.locator('#finish').click();
    await page.locator('#yes').click();
    await page.locator('#back').click();
  }
  await page.locator('#reset').click();
  await expect(page.locator('#resetting')).toContainText('2 attempts and their scores');
  await page.locator('#resetting').getByLabel('Mock 1').check();
  await expect(page.locator('#resetting')).toContainText('Your answers to 60 questions');
  await page.locator('#resetgo').click();
  await expect(page.locator('#hist .try')).toHaveCount(1);
  await expect(page.locator('#hist .try')).toContainText('Mock 2');
  await expect(page.locator('#toast')).toContainText('Mock 1 was reset.');
  await page.locator('#undo').click();
  await expect(page.locator('#hist .try')).toHaveCount(2);
  await page.locator('#reset').click();
  await page.locator('#resetgo').click();
  await expect(page.locator('#hist .try')).toHaveCount(0);
  await expect(page.locator('#reset')).toHaveCount(0);
  await expect(page.locator('.card').first()).toContainText('Not started');
});

test('the videos of the tool have captions in the language of the site', async ({ page }) => {
  await page.goto('/cka-tasks');
  await expect(page.locator('#shown video')).toHaveCount(1);
  await expect(page.locator('#shown figcaption')).toContainText('The video has captions and no sound.');
  await openIndex(page);
  await page.locator('[data-t=node-not-ready]').click();
  await page.locator('.task summary').click();
  const video = page.locator('.task video'), caption = page.locator('.task figcaption');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('src', /^https:.*\/cka\/node-not-ready\.[0-9a-f]{8}\.mp4$/);
  // The browser of the tests may not play this kind of video, so the captions are read from the file.
  const cues = () => video.evaluate(async (v: HTMLVideoElement) => (await fetch(v.querySelector('track')!.src)).text());
  expect(await cues()).toContain('Look at the node, from lab-cp');
  await setLang(page, 'Português');
  await expect(caption).toContainText('O vídeo tem legendas e não tem som.');
  expect(await cues()).toContain('Olha para o nó');
  // The CKAD shares this task with the CKA, and its video too.
  await page.goto('/ckad-tasks');
  await openIndex(page);
  await page.locator('[data-t=log-search]').click();
  await page.locator('.task summary').click();
  await expect(page.locator('.task video')).toBeVisible();
  // A task without a video shows only the text.
  await openIndex(page);
  await page.locator('[data-t=api-versions]').click();
  await page.locator('.task summary').click();
  await expect(page.locator('.task details .text')).toBeVisible();
  await expect(page.locator('.task video')).toHaveCount(0);
});
