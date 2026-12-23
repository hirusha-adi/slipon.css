import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Automated WCAG A/AA checks complement the cross-browser keyboard and layout tests.
test.use({ reducedMotion: 'reduce' });
test.describe.configure({ mode: 'parallel' });

async function audit(page, state) {
  await test.step(state, async () => {
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    const findings = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ target, failureSummary }) => ({ id, target, failureSummary })),
    );
    expect(findings, state).toEqual([]);
  });
}

const pages = [
  '/',
  '/docs.html',
  '/themes.html',
  '/components.html',
  '/playground.html',
  '/examples.html',
  '/examples/dashboard.html',
  '/examples/journal.html',
  '/examples/workshop.html',
  '/tests/fixtures/native.html',
  '/tests/fixtures/enhancements.html',
];

for (const path of pages) {
  test('WCAG checks in light and dark mode on ' + path, async ({ page }) => {
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme });
      const response = await page.goto(path);
      expect(response.ok()).toBeTruthy();
      await expect(page.locator('main')).toBeVisible();
      if (path === '/themes.html') await page.locator('#appearance').selectOption(colorScheme);
      await audit(page, path + ' in ' + colorScheme + ' mode');
    }
  });
}

test('WCAG checks for search, source view and mobile navigation', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-so-open="finder"]').click();
  const finder = page.locator('#finder');
  await finder.getByRole('combobox').fill('table');
  await expect(finder.getByRole('option').first()).toBeVisible();
  await audit(page, 'Filtered search results');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'HTML' }).click();
  await expect(page.locator('#preview-code')).not.toBeEmpty();
  await audit(page, 'HTML source');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
  await audit(page, 'Mobile navigation');
});

test('WCAG checks for a menu, drawer and command dialog', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/components.html');
  for (const [trigger, target] of [
    ['[popovertarget=actions]', '#actions'],
    ['[data-so-open=filters]', '#filters'],
    ['[data-so-open=jump]', '#jump'],
  ]) {
    await page.locator(trigger).click();
    await expect(page.locator(target)).toBeVisible();
    await audit(page, 'Open ' + target);
    await page.keyboard.press('Escape');
    await expect(page.locator(target)).toBeHidden();
  }
});

test('WCAG checks for mobile task editing and conflicting sessions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/examples/dashboard.html');
  await page.getByRole('button', { name: 'New task' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit(page, 'New task form');
  await page.goto('/examples/workshop.html');
  await page.locator('#wood').check();
  await page.locator('#glance').check();
  await expect(page.getByRole('alert')).not.toBeEmpty();
  await audit(page, 'Schedule conflict');
});
