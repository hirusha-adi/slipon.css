import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixtures/enhancements.html');
});

test('automatic tabs skip disabled items and wrap in either writing direction', async ({
  page,
}) => {
  const files = page.getByRole('tab', { name: 'Files' });
  const people = page.getByRole('tab', { name: 'People' });
  const panel = page.getByRole('tabpanel');
  await expect(panel).toHaveText('No uploads');
  await files.press('ArrowRight');
  await expect(people).toBeFocused();
  await expect(files).toHaveAttribute('tabindex', '-1');
  await expect(panel).toHaveAccessibleName('People');
  await people.press('ArrowRight');
  await expect(files).toBeFocused();
  await page.getByRole('tablist').evaluate((list) => (list.dir = 'rtl'));
  await files.press('ArrowLeft');
  await expect(people).toBeFocused();
  await people.press('Home');
  await expect(panel).toHaveText('No uploads');
  await files.press('End');
  await expect(panel).toHaveText('Two members');
  await files.click();
  await expect(files).toHaveAttribute('aria-selected', 'true');
});

test('command palette filters keywords, clears, navigates and restores focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Search' });
  await trigger.focus();
  await page.keyboard.press('Control+k');
  const field = page.getByRole('combobox');
  await expect(field).toBeFocused();
  await field.fill('staff view');
  await expect(page.getByRole('option')).toHaveCount(1);
  await expect(page.getByRole('option')).toHaveText('View team');
  await field.fill('xxx');
  await expect(page.getByRole('status')).toHaveText('No matches');
  await expect(field).not.toHaveAttribute('aria-activedescendant');
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await field.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await field.press('ArrowDown');
  await expect(page.getByRole('option', { selected: true })).toHaveText('View team');
  await field.press('Enter');
  await expect(page).toHaveURL(/#team$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await trigger.click();
  await field.fill('show');
  await field.press('Enter');
  const drawer = page.getByRole('dialog', { name: 'Preferences' });
  await expect(drawer).toBeVisible();
  await drawer.getByRole('button', { name: 'Done' }).click();
  await expect(drawer).toBeHidden();
});

test('popover menu opens by pointer and by arrow, wraps and supports quick selection', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const trigger = page.getByRole('button', { name: 'Actions' });
  const first = page.getByRole('menuitem', { name: 'All files' });
  const last = page.getByRole('menuitem', { name: 'Team' });
  await trigger.click();
  await expect(first).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menu')).toBeInViewport({ ratio: 0.99 });
  await first.press('t');
  await expect(last).toBeFocused();
  await last.press('ArrowDown');
  await expect(first).toBeFocused();
  await first.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.press('ArrowUp');
  await expect(last).toBeFocused();
  await last.press('Space');
  await expect(page).toHaveURL(/#team$/);
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test('tooltips expose a description before opening and support Escape and hover', async ({
  page,
}) => {
  const inspect = page.getByRole('button', { name: 'Inspect' });
  const tip = page.getByRole('tooltip');
  await expect(inspect).toHaveAccessibleDescription('Current branch. Preview changes');
  await page.keyboard.press('Tab');
  await inspect.focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(inspect).toBeFocused();
  await expect(tip).toHaveCount(0);
  await page.getByRole('button', { name: 'Preferences' }).focus();
  await inspect.hover();
  await expect(tip).toBeVisible();
  await tip.hover();
  await expect(tip).toBeVisible();
  await page.mouse.move(1, 1);
  await expect(tip).toHaveCount(0);
});

test.describe('touch controls', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 580 } });
  test('tap displays a hint and keeps command choices operable', async ({ page }) => {
    const tip = page.getByRole('tooltip');
    await page.getByRole('button', { name: 'Inspect' }).tap();
    await expect(tip).toBeInViewport({ ratio: 0.99 });
    await page.getByRole('button', { name: 'Search' }).tap();
    await expect(tip).toHaveCount(0);
    await page.getByRole('combobox').fill('team');
    await page.getByRole('option').tap();
    await expect(page).toHaveURL(/#team$/);
  });
});

test.describe('progressive fallback', () => {
  test.use({ javaScriptEnabled: false });
  test('readers retain all panel content, standard tables and a native menu', async ({ page }) => {
    await expect(page.locator('[data-so-tabs]')).toBeHidden();
    await expect(page.locator('[data-so-next]')).toBeHidden();
    await expect(page.locator('[data-so-track]')).toHaveCSS('scroll-snap-type', 'x mandatory');
    await expect(page.locator('[data-so-track] article:not([inert])')).toHaveCount(3);
    for (const id of ['#files', '#alerts', '#people']) await expect(page.locator(id)).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveCount(3);
    await expect(page.locator('table button')).toHaveCount(0);
    await page.getByRole('button', { name: 'Actions' }).click();
    await expect(page.getByRole('link', { name: 'Team' })).toBeVisible();
  });
});

test('sorting is stable, maintains aria-sort and leaves blanks last', async ({ page }) => {
  const score = page.getByRole('columnheader', { name: 'Score' });
  const names = page.locator('tbody td:first-child');
  await score.getByRole('button').click();
  await expect(names).toHaveText(['Ann', 'Zoe', 'Tim']);
  await expect(score).toHaveAttribute('aria-sort', 'ascending');
  await score.getByRole('button').press('Enter');
  await expect(names).toHaveText(['Zoe', 'Ann', 'Tim']);
  await expect(score).toHaveAttribute('aria-sort', 'descending');
  await page.getByRole('button', { name: 'Name' }).click();
  await expect(names).toHaveText(['Ann', 'Tim', 'Zoe']);
  await expect(score).not.toHaveAttribute('aria-sort');
  await expect(page.getByRole('table').getByRole('button')).toHaveCount(2);
});

test('clipboard fallback selects the visible code and announces manual copy', async ({ page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByRole('status')).toContainText('Copy the selected text manually');
  expect(await page.evaluate(() => document.getSelection().toString())).toBe('File <name> & path');
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
});

test('copy buttons write the exact text to the browser clipboard', async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByRole('status')).toHaveText('Copied to clipboard');
  if (browserName === 'chromium')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('File <name> & path');
});

test('toasts in a modal are readable, escape markup and leave on close', async ({ page }) => {
  await page.getByRole('button', { name: 'Preferences' }).click();
  await page.evaluate(async () => {
    const { toast } = await import('/dist/slipon.js');
    toast('<b>Hello</b>', { duration: 0 });
  });
  await expect(page.getByRole('dialog').getByRole('status')).toHaveText('<b>Hello</b>');
  await page.keyboard.press('Escape');
  await expect(page.locator('.so-toasts')).toHaveCount(0);
});

test('enhance handles newly mounted controls and has no duplicate effect', async ({ page }) => {
  await page.evaluate(async () => {
    const { enhance } = await import('/dist/slipon.js');
    const button = document.createElement('button');
    button.textContent = 'Later';
    button.dataset.soTooltip = 'New hint';
    document.querySelector('main').append(button);
    enhance(button);
    enhance();
  });
  await expect(page.locator('.so-tooltip')).toHaveCount(2);
  await expect(page.locator('table button')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Later' })).toHaveAccessibleDescription('New hint');
});

test('carousel syncs arrows, edge controls, native scrolling and resizing', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const track = page.locator('[data-so-track]');
  const count = page.locator('[data-so-count]');
  const prev = page.locator('[data-so-prev]');
  const next = page.locator('[data-so-next]');
  await expect(track).toHaveCSS('scroll-behavior', 'auto');
  await expect(prev).toBeDisabled();
  await next.click();
  await expect(count).toHaveText('2 / 3');
  await page.setViewportSize({ width: 640, height: 720 });
  await expect(track.locator('article').nth(1)).toBeInViewport({ ratio: 0.99 });
  await track.press('ArrowRight');
  await expect(next).toBeDisabled();
  await expect(count).toHaveText('3 / 3');
  await track.press('Home');
  await expect(prev).toBeDisabled();
  await track.evaluate((el) => {
    el.dir = 'rtl';
  });
  await track.press('ArrowLeft');
  await expect(count).toHaveText('2 / 3');
  await track.evaluate((el) => (el.scrollLeft = -el.scrollWidth));
  await expect(next).toBeDisabled();
  await expect(track.locator('article').last()).toBeInViewport({ ratio: 0.99 });
  await prev.click();
  await expect(count).toHaveText('2 / 3');
  await track.press('ArrowRight');
  await expect(prev).toBeDisabled();
});
