import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const examples = ['journal', 'dashboard', 'workshop'];

test.describe('Fieldwork Journal', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });

  test('classless article keeps its image ratio and native disclosures', async ({ page }) => {
    await page.goto('/examples/journal.html');
    await expect(
      page.locator('main :is([class], [style]):not(#elements, #elements *)'),
    ).toHaveCount(0);
    await expect(page.locator('style, script:not([src="elements.js"])')).toHaveCount(0);
    await expect(
      page.locator('link[rel=stylesheet]:not([href="../dist/slipon.css"], [href="elements.css"])'),
    ).toHaveCount(0);
    await expect(page.locator('link[rel=stylesheet][href="../dist/slipon.css"]')).toHaveCount(1);
    const image = page.locator('main > figure img');
    await expect(image).toBeVisible();
    expect(await image.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    const { width, height } = await image.boundingBox();
    expect(width / height).toBeCloseTo(1200 / 432, 1);
    await page.getByRole('link', { name: 'Packing list' }).click();
    await expect(page).toHaveURL(/#kit$/);
    await page.locator('#kit summary').press('Enter');
    await expect(page.locator('#kit li').first()).toBeVisible();
  });
});

test('Relay sorts, filters and persists edits, including on narrow screens', async ({ page }) => {
  await page.goto('/examples/dashboard.html');
  const tasks = page.locator('.so-scroll table[data-so-sort]');
  await tasks.getByRole('button', { name: 'Hours' }).click();
  await expect(tasks.locator('tbody tr:first-child td:nth-child(4)')).toHaveText('1');
  await page.getByRole('button', { name: 'New task' }).click();
  const dialog = page.locator('#editor');
  await dialog.locator('[name=title]').fill('Review <main>');
  await dialog.getByLabel('Owner').fill('Dominique');
  await dialog.getByLabel('Estimated hours').fill('0.5');
  await dialog.getByRole('button', { name: 'Save task' }).click();
  await expect(tasks.locator('tbody tr:first-child td:first-child')).toHaveText('Review <main>');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.locator('#query').fill('Dominique');
  await expect(tasks.locator('tbody tr:visible')).toHaveCount(1);
  const edit = page.getByRole('button', { name: 'Edit Review <main>' });
  await edit.click();
  await dialog.getByLabel('Status').selectOption('Complete');
  await dialog.getByRole('button', { name: 'Save task' }).click();
  await page.reload();
  await expect(tasks.locator('tbody tr').filter({ has: edit })).toContainText('Complete');
  await edit.click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(edit).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(edit).toBeFocused();
});

test('Type Day blocks conflicts and exports only selected sessions in UTC', async ({ page }) => {
  await page.goto('/examples/workshop.html');
  const exportPlan = page.getByRole('button', { name: 'Download calendar (.ics)' });
  await expect(exportPlan).toBeDisabled();
  await page.locator('#wood').check();
  await page.locator('#glance').check();
  await expect(page.getByRole('alert')).toContainText('Choose either');
  await expect(exportPlan).toBeDisabled();
  await page.locator('#wood').uncheck();
  await page.locator('#pages').check();
  await page.reload();
  await expect(page.locator('#itinerary li')).toHaveCount(2);
  const pending = page.waitForEvent('download');
  await exportPlan.click();
  const calendar = await pending;
  const text = await readFile(await calendar.path(), 'utf8');
  expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  expect(text).toContain('DTSTART:20270320T101500Z\r\n');
  expect(text).toContain('One sheet\\, eight pages');
  expect(text).not.toContain('wood type');
  await page.getByRole('button', { name: 'Clear plan' }).click();
  await expect(exportPlan).toBeDisabled();
});

test('examples fit narrow, tablet and desktop widths', async ({ page }) => {
  for (const pageName of examples) {
    await page.goto('/examples/' + pageName + '.html');
    await expect(page.locator('main')).toBeVisible();
    for (const width of [320, 768, 1200]) {
      await page.setViewportSize({ width, height: 760 });
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, pageName + ' at ' + width + 'px').toBeLessThanOrEqual(width);
    }
  }
});

test('each example card links directly to its themed catalogue', async ({ page }) => {
  await page.goto('/examples.html');
  for (const name of examples) {
    const link = page.locator('a[href="examples/' + name + '.html#elements"]');
    await expect(link).toBeVisible();
    const card = page.locator('article').filter({ has: link });
    const theme = await card.locator('.so-badge').innerText();
    await link.click();
    await expect(page.locator('#elements')).toBeInViewport();
    await expect(page.locator('#elements hgroup')).toContainText(theme);
    await page.goBack();
  }
});

test.describe('HTML element catalogue without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });

  for (const example of examples) {
    test(example + ' lists the full catalogue inline', async ({ page }) => {
      await page.goto('/examples/' + example + '.html');
      await page.locator('header a[href="#elements"]').click();
      await expect(page).toHaveURL(/#elements$/);
      const elements = page.locator('#elements');
      await expect(elements).toBeInViewport();
      for (let level = 1; level <= 6; level++) {
        await expect(page.locator('h' + level).first()).toBeVisible();
      }

      const sections = {
        preview: ['input[type=text]', 'input[type=email]', '[role=switch]', '[type=submit]'],
        typography: [
          'blockquote',
          'cite',
          'ul li',
          'a',
          'strong',
          'em',
          'u',
          'del',
          'ins',
          's',
          'small',
          'sub',
          'sup',
          'abbr',
          'kbd',
          'mark',
          'figure img',
          'figcaption',
        ],
        buttons: ['button'],
        form: [
          'input[type=search]',
          'input[type=text]',
          'select',
          'input[type=file]',
          'input[type=range]',
          '[aria-invalid=false]',
          '[aria-invalid=true]',
          'input:disabled',
          'input[type=date]',
          'input[type=time]',
          'input[type=color]',
          'input[type=checkbox]:not([role=switch])',
          'input[type=radio]',
          '[role=switch]',
          '[type=reset]',
          '[type=submit]',
        ],
        tables: ['table th[scope=col]', 'table th[scope=row]', 'table tbody td'],
        modal: ['button'],
        accordions: ['details[open] summary', 'details:not([open]) summary'],
        article: ['footer'],
        group: ['input[type=email]', '[type=submit]'],
        progress: ['progress[value]', 'progress:not([value])'],
        loading: ['article[aria-busy=true]', 'button[aria-busy=true]'],
      };
      for (const [id, selectors] of Object.entries(sections)) {
        const section = elements.locator('#' + id);
        await expect(section).toBeVisible();
        for (const selector of selectors) {
          await expect(section.locator(selector).first()).toBeVisible();
        }
      }

      await expect(elements.locator('#buttons button:visible')).toHaveCount(6);
      const disclosure = elements.locator('#accordions details').first();
      await expect(disclosure.locator('p')).toBeHidden();
      await disclosure.locator('summary').press('Enter');
      await expect(disclosure.locator('p')).toBeVisible();
    });
  }
});

for (const example of examples) {
  test(example + ' supports theme changes, form controls and modal actions', async ({ page }) => {
    await page.goto('/examples/' + example + '.html');
    const elements = page.locator('#elements');
    for (const mode of ['dark', 'light', 'auto']) {
      await page.locator('#element-mode').selectOption(mode);
      await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
    }

    const search = elements.locator('#form input[type=search]');
    const initial = await search.inputValue();
    const invalid = elements.locator('#form input[value="R2"]');
    await invalid.fill('East');
    await expect(invalid).toHaveAttribute('aria-invalid', 'false');
    await elements.locator('#form select').selectOption('Moderate');
    await elements.locator('#form [type=submit]').click();
    await expect(elements.locator('#form output')).toContainText('valid');
    await search.fill('A test query');
    await elements.locator('#form [type=reset]').click();
    await expect(search).toHaveValue(initial);
    await expect(invalid).toHaveAttribute('aria-invalid', 'true');
    await expect(elements.locator('#form output')).toBeEmpty();

    const launch = elements.getByRole('button', { name: 'Launch demo modal' });
    const modal = page.locator('#modal-example');
    for (const action of ['Cancel', 'Confirm', 'Escape', 'Close']) {
      await launch.press('Enter');
      await expect(modal).toBeVisible();
      if (action === 'Escape') await page.keyboard.press('Escape');
      else await modal.getByRole('button', { name: action, exact: true }).click();
      await expect(modal).toBeHidden();
      await expect(launch).toBeFocused();
      await expect(elements.locator('#modal output')).toHaveText(
        action === 'Confirm' ? 'West ridge selected.' : 'Route unchanged.',
      );
    }

    const group = elements.locator('#group');
    await group.locator('input[type=email]').fill('reader@example.com');
    const requests = [];
    page.on('request', (request) => {
      if (['document', 'fetch', 'xhr', 'ping'].includes(request.resourceType())) {
        requests.push(request.url());
      }
    });
    await group.locator('[type=submit]').click();
    await expect(group.getByRole('status')).not.toBeEmpty();
    expect(requests).toEqual([]);
  });
}
