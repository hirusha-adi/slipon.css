import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const pages = [
  '/',
  '/components.html',
  '/docs.html',
  '/playground.html',
  '/themes.html',
  '/examples.html',
  '/preview.html',
  '/elements.html',
];

test('every documentation page loads at phone and desktop widths without overflow', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  for (const path of pages) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 768, 1152, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, path + ' at ' + width).toBeLessThanOrEqual(1);
    }
  }
  expect(errors).toEqual([]);
});

test('comparison toggles the real sheet without remounting, changing markup or resetting inputs', async ({
  page,
}) => {
  await page.goto('/#compare');
  const demo = page.frameLocator('.compare iframe');
  const project = demo.getByLabel('Project name');
  await project.fill('Saved between views');
  const markup = await demo.locator('body').innerHTML();
  const card = demo.locator('article');
  await expect(card).toHaveCSS('border-top-style', 'solid');
  await page.locator('#compare-switch').uncheck();
  await expect(card).toHaveCSS('border-top-style', 'none');
  await expect(project).toHaveValue('Saved between views');
  await page.locator('#compare-switch').check();
  await expect(card).toHaveCSS('border-top-style', 'solid');
  expect(await demo.locator('body').innerHTML()).toBe(markup);
  await expect(project).toHaveValue('Saved between views');
});

test('gallery updates the chart, member list, color scheme and export', async ({ page }) => {
  await page.goto('/');
  await page.locator('#range').selectOption('Last 7 days');
  await expect(page.locator('#counter')).toHaveText('$5,780');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Name').fill('Nora Jones');
  await dialog.getByLabel('Email').fill('nora@example.com');
  await dialog.getByRole('button', { name: 'Add member' }).click();
  await expect(page.locator('.member')).toHaveCount(4);
  await expect(page.getByLabel('Role for Nora Jones')).toHaveValue('Editor');
  await page.getByRole('button', { name: 'Iris', exact: true }).click();
  await expect(page.locator('#live')).toHaveAttribute('data-theme', 'iris');
  await page.getByRole('tab', { name: 'HTML' }).click();
  await expect(page.locator('#preview-code')).toContainText('data-theme="iris"');
  await page.locator('#mode').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
});

test('keyboard search reaches the requested example and exposes the same HTML', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.locator('#finder input').fill('sortable table');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/components\.html#table$/);
  await page.locator('#table summary').click();
  await expect(page.locator('#code-table')).toContainText('data-so-sort');
  await page.getByRole('button', { name: 'Hours' }).click();
  await expect(page.locator('#table tbody tr:first-child td:first-child')).toHaveText('Beacon');
});

test('scoped theme settings can be exported and reset', async ({ page }) => {
  await page.goto('/themes.html');
  await page.locator('[data-swatch=grove]').click();
  await page.locator('#appearance').selectOption('dark');
  await page.locator('#density').selectOption('compact');
  await page.locator('#radius').press('End');
  const settings = page.locator('#settings-code');
  for (const token of [
    'data-theme="grove"',
    'data-mode="dark"',
    'data-density="compact"',
    '--so-radius: 1rem',
  ])
    await expect(settings).toContainText(token);
  await expect(page.locator('html')).not.toHaveAttribute('data-mode', 'dark');
  await page.locator('#tasks input').last().check();
  await expect(page.locator('#steps')).toHaveText('3 of 3 tasks');
  await page.locator('#restore').click();
  await expect(settings).toHaveText('<html lang="en" data-theme="cobalt" data-mode="light">');
});

test('playground renders edits in a sandbox and exports the selected settings', async ({
  page,
}) => {
  await page.goto('/playground.html');
  const preview = page.frameLocator('#result');
  await expect(preview.locator('article')).toBeVisible();
  await expect(page.locator('#result')).toHaveAttribute('sandbox', '');
  await page.locator('#starter').selectOption('Accordion');
  await expect(preview.locator('details')).toHaveCount(2);
  const editor = page.locator('#editor');
  await editor.fill('<main><h1>Sketchbook</h1></main>');
  await expect(preview.locator('h1')).toHaveText('Sketchbook');
  await page.locator('#styled').uncheck();
  await expect(preview.locator('style')).toHaveCount(0);
  await page.locator('#styled').check();
  await page.locator('#play-theme').selectOption('Cobalt');
  await page.locator('#play-mode').selectOption('Dark');
  await expect(preview.locator('html')).toHaveAttribute('data-mode', 'dark');
  const download = page.waitForEvent('download');
  await page.locator('#export').click();
  const html = await readFile(await (await download).path(), 'utf8');
  for (const text of ['data-theme="cobalt"', 'Sketchbook', '/dist/slipon.min.css'])
    expect(html).toContain(text);
  await page.locator('#reset-editor').click();
  await expect(preview.locator('details')).toHaveCount(2);
});

test('every local link and download points to a real resource or anchor', async ({
  page,
  request,
}) => {
  const paths = new Set([
    ...pages,
    '/compare.html',
    '/examples/journal.html',
    '/examples/workshop.html',
    '/examples/dashboard.html',
  ]);
  const ids = new Map();
  const urls = new Set();
  for (const path of paths) {
    await page.goto(path);
    const data = await page.evaluate(() => ({
      ids: Array.from(document.querySelectorAll('[id]'), (el) => el.id),
      links: Array.from(document.links, (link) => link.href).filter((url) =>
        url.startsWith(location.origin + '/'),
      ),
    }));
    expect(data.ids.length, 'Duplicate ID on ' + path).toEqual(new Set(data.ids).size);
    ids.set(path, new Set(data.ids));
    for (const url of data.links) urls.add(url);
  }
  for (const url of urls) {
    const { pathname, hash } = new URL(url);
    const path = pathname === '/index.html' ? '/' : pathname;
    if (ids.has(path)) {
      if (hash) expect(ids.get(path).has(hash.slice(1)), url).toBeTruthy();
    } else expect((await request.get(url)).ok(), url).toBeTruthy();
  }
});
