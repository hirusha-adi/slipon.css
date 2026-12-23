import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('Fieldwork Journal', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });

  test('classless article keeps its image ratio and native disclosures', async ({ page }) => {
    await page.goto('/examples/journal.html');
    await expect(page.locator('[class], style, [style], script')).toHaveCount(0);
    const image = page.getByRole('img');
    await expect(image).toBeVisible();
    expect(await image.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    const { width, height } = await image.boundingBox();
    expect(width / height).toBeCloseTo(1200 / 432, 1);
    await page.getByRole('link', { name: 'Packing list' }).click();
    await expect(page).toHaveURL(/#kit$/);
    await page.locator('summary').press('Enter');
    await expect(page.locator('details li').first()).toBeVisible();
  });
});

test('Relay sorts, filters and persists edits, including on narrow screens', async ({ page }) => {
  await page.goto('/examples/dashboard.html');
  await page.getByRole('button', { name: 'Hours' }).click();
  await expect(page.locator('tbody tr:first-child td:nth-child(4)')).toHaveText('1');
  await page.getByRole('button', { name: 'New task' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('[name=title]').fill('Review <main>');
  await dialog.getByLabel('Owner').fill('Dominique');
  await dialog.getByLabel('Estimated hours').fill('0.5');
  await dialog.getByRole('button', { name: 'Save task' }).click();
  await expect(page.locator('tbody tr:first-child td:first-child')).toHaveText('Review <main>');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole('searchbox').fill('Dominique');
  await expect(page.locator('tbody tr:visible')).toHaveCount(1);
  const edit = page.getByRole('button', { name: 'Edit Review <main>' });
  await edit.click();
  await dialog.getByLabel('Status').selectOption('Complete');
  await dialog.getByRole('button', { name: 'Save task' }).click();
  await page.reload();
  await expect(page.locator('tbody tr').filter({ has: edit })).toContainText('Complete');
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
  for (const pageName of ['journal', 'dashboard', 'workshop']) {
    await page.goto('/examples/' + pageName + '.html');
    await expect(page.locator('main')).toBeVisible();
    for (const width of [320, 768, 1200]) {
      await page.setViewportSize({ width, height: 760 });
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, pageName + ' at ' + width + 'px').toBeLessThanOrEqual(width);
    }
  }
});
