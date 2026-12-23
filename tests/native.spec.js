import { expect, test } from '@playwright/test';

const fixture = '/tests/fixtures/native.html';
const themes = ['neutral', 'cobalt', 'iris', 'grove', 'ember', 'sand'];

test.beforeEach(async ({ page }) => {
  await page.goto(fixture);
});

test('plain elements pick up defaults while earlier author rules and hidden states survive', async ({
  page,
}) => {
  await expect(page.locator('nav')).toHaveCSS('display', 'flex');
  await expect(page.locator('main')).not.toHaveCSS('padding-inline-start', '0px');
  await expect(page.locator('#report')).not.toHaveCSS('border-top-left-radius', '0px');
  await expect(page.locator('#existing')).toHaveCSS('background-color', 'rgb(11, 51, 79)');
  await expect(page.locator('#existing')).toHaveCSS('border-top-left-radius', '0px');
  for (const target of [
    'input[type=hidden]',
    'button[hidden]',
    'article[hidden]',
    '#help',
    'dialog',
  ]) {
    await expect(page.locator(target)).toBeHidden();
  }
  await expect(page.locator('input[type=image]')).toBeVisible();
  await expect(page.locator('input[readonly]')).not.toBeEditable();
  await expect(page.getByRole('button', { name: 'Approve' })).toBeDisabled();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('disclosures and popovers are keyboard operable', async ({ page }) => {
    await expect(page.locator('#offline')).toBeVisible();
    await expect(page.locator('nav')).toHaveCSS('display', 'flex');
    await expect(page.locator('#route')).toBeHidden();
    await page.locator('summary').press('Enter');
    await expect(page.locator('#route')).toBeVisible();
    await page.locator('#existing').press('Enter');
    await expect(page.locator('#help')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#help')).toBeHidden();
  });

  test('native validation, reset and successful form controls', async ({ page }) => {
    const submit = page.locator('input[type=submit]');
    await submit.click();
    await expect(page.locator('#observer:invalid')).toBeVisible();
    await page.locator('#wind').check();
    await page.locator('input[type=reset]').click();
    await expect(page.locator('#wind')).not.toBeChecked();
    await page.locator('#observer').fill('Tess Park');
    await page.locator('#email').fill('tess@example.org');
    await page.locator('#wind').press('Space');
    await page.locator('[value=cloudy]').check();
    await page.locator('[name=station]').selectOption('South');
    await page.locator('[name=habitat]').selectOption(['Sand', 'Marsh']);
    await submit.click();
    await page.waitForURL((url) => url.searchParams.has('observer'));
    const fields = new URL(page.url()).searchParams;
    expect(Object.fromEntries(fields)).toMatchObject({
      observer: 'Tess Park',
      email: 'tess@example.org',
      area: 'lagoon',
      device: 'Station 2',
      wind: 'strong',
      sky: 'cloudy',
      station: 'South',
    });
    expect(fields.getAll('habitat')).toEqual(['Marsh', 'Sand']);
    expect(fields.has('team')).toBe(false);
    expect(fields.has('version')).toBe(false);
  });
});

test('focus remains visible and a native dialog returns control to the opener', async ({
  page,
}) => {
  await page.locator('#observer').focus();
  await page.keyboard.press('Tab');
  const email = page.locator('#email');
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS('outline-style', /solid|dashed|dotted|double|auto/);
  await expect(email).not.toHaveCSS('outline-width', '0px');
  const dialog = page.locator('dialog');
  await dialog.evaluate((element) => element.showModal());
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(email).toBeFocused();
  await dialog.evaluate((element) => element.showModal());
  await dialog.getByRole('button').click();
  await expect(dialog).toHaveJSProperty('returnValue', 'done');
  await expect(dialog).toBeHidden();
});

test('forced colors keep keyboard focus visible without box shadows', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.locator('#observer').focus();
  await page.keyboard.press('Tab');
  const email = page.locator('#email');
  await expect(email).toBeFocused();
  await expect(email).not.toHaveCSS('outline-style', 'none');
  await expect(email).not.toHaveCSS('outline-width', '0px');
  await expect(email).not.toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)');
});

// Resolve light-dark(), color-mix() and other CSS colors in the browser.
// Canvas converts the used values to sRGB for WCAG relative luminance.
async function palette(scope, theme, mode) {
  return scope.evaluate(
    (root, { theme, mode }) => {
      if (theme) root.dataset.theme = theme;
      if (mode) root.dataset.mode = mode;
      const probe = document.createElement('span');
      root.append(probe);
      const context = document.createElement('canvas').getContext('2d');
      const result = {};
      for (const key of ['bg', 'surface', 'text', 'muted', 'primary', 'on-primary', 'accent']) {
        const token = '--so-' + key;
        if (!getComputedStyle(probe).getPropertyValue(token).trim())
          throw new Error('Missing ' + token);
        probe.style.color = 'var(' + token + ')';
        context.fillStyle = getComputedStyle(probe).color;
        context.fillRect(0, 0, 1, 1);
        result[key] = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
      }
      probe.remove();
      return result;
    },
    { theme, mode },
  );
}

function luminance(rgb) {
  const [red, green, blue] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

test('six distinct palettes retain text contrast in both modes', async ({ page }) => {
  const root = page.locator('html');
  for (const mode of ['light', 'dark']) {
    const colors = new Set();
    for (const theme of themes) {
      const sample = await palette(root, theme, mode);
      colors.add(JSON.stringify(sample));
      expect(luminance(sample.bg) > luminance(sample.text), theme).toBe(mode === 'light');
      for (const [ink, paper] of [
        ['text', 'bg'],
        ['text', 'surface'],
        ['muted', 'bg'],
        ['muted', 'surface'],
        ['accent', 'bg'],
        ['accent', 'surface'],
        ['on-primary', 'primary'],
      ]) {
        const a = luminance(sample[ink]);
        const b = luminance(sample[paper]);
        const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        expect(contrast, [theme, mode, ink, paper].join(' ')).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(colors.size).toBe(themes.length);
  }
});

test('system mode follows the user while an explicitly themed subtree stays independent', async ({
  page,
}) => {
  const root = page.locator('html');
  const scope = page.locator('#scope');
  await page.emulateMedia({ colorScheme: 'light' });
  const light = await palette(root);
  const local = await palette(scope, 'iris', 'dark');
  expect(await palette(root)).toEqual(light);
  await page.emulateMedia({ colorScheme: 'dark' });
  const dark = await palette(root);
  expect(dark.bg).not.toEqual(light.bg);
  expect(dark.accent).not.toEqual(local.accent);
  expect(await palette(scope)).toEqual(local);
  expect(await palette(root, 'neutral', 'light')).toEqual(light);
  expect(await palette(root, 'iris', 'dark')).toEqual(local);
});

test('narrow viewports preserve secondary content and the last table column', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.locator('aside')).toBeVisible();
  const image = await page.locator('figure img').boundingBox();
  expect(image.width).toBeLessThanOrEqual(320);
  expect(Math.abs(image.height - image.width / 10)).toBeLessThan(1);
  await expect(page.locator('#source')).toHaveCSS('overflow-x', /auto|scroll/);
  for (const dir of ['ltr', 'rtl']) {
    const overflow = await page.evaluate((direction) => {
      const root = document.documentElement;
      root.dir = direction;
      return root.scrollWidth - root.clientWidth;
    }, dir);
    expect(overflow, dir).toBeLessThanOrEqual(1);
    const last = page.locator('#total');
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 0.95 });
  }
});

test('reduced motion removes nonessential transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('summary').click();
  await page.locator('dialog').evaluate((element) => element.showModal());
  const durations = await page
    .locator('a, button, input, summary, dialog')
    .evaluateAll((elements) =>
      elements.flatMap((element) => {
        const style = getComputedStyle(element);
        return [style.animationDuration, style.transitionDuration].flatMap((list) =>
          list.split(',').map((time) => parseFloat(time) * (time.endsWith('ms') ? 1 : 1000)),
        );
      }),
    );
  expect(Math.max(...durations)).toBeLessThanOrEqual(1);
});

test('print keeps the report and results legible on white paper in dark mode', async ({ page }) => {
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
  await expect(page.locator('#opening')).toBeVisible();
  await expect(page.locator('#total')).toBeVisible();
  const text = await page.locator('#opening').evaluate((paragraph) => {
    const context = document.createElement('canvas').getContext('2d');
    context.fillStyle = getComputedStyle(paragraph).color;
    context.fillRect(0, 0, 1, 1);
    return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
  });
  expect(1.05 / (luminance(text) + 0.05)).toBeGreaterThanOrEqual(4.5);
});

test('unwrapped pages retain shared gutters, inline text and separate checkbox labels', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.locator('body').evaluate((body) => {
    body.innerHTML = `<h1>Notebook</h1><p>Recent sightings</p><article>Three egrets</article>
      <pre><code>survey verify</code></pre>
      <details><summary>Compare <strong>reports</strong> here</summary>Counts</details>
      <form><label for="observer">Name</label><input id="observer">
        <input id="news" type="checkbox"><label for="news">Email updates</label>
        <label><input type="checkbox">Read <a href="#more">the details</a> first</label>
        <button type="button" aria-pressed="true">Subscribed</button></form>
      <table><tr><td>Long observation</td><td>5</td></tr></table>`;
  });
  for (const dir of ['ltr', 'rtl']) {
    const edges = await page.evaluate((direction) => {
      const root = document.documentElement;
      root.dir = direction;
      return Array.from(document.body.children, (child) => {
        const rect = child.getBoundingClientRect();
        return Math.round(direction === 'ltr' ? rect.left : root.clientWidth - rect.right);
      });
    }, dir);
    expect(Math.min(...edges)).toBeGreaterThan(0);
    expect(new Set(edges).size).toBe(1);
    const check = await page.locator('#news').boundingBox();
    const label = await page.locator('label[for="news"]').boundingBox();
    expect(Math.abs(check.y - label.y)).toBeLessThan(4);
  }
  await expect(page.locator('summary strong')).toHaveCSS('display', 'inline');
  await expect(page.locator('label a')).toHaveCSS('display', 'inline');
  await page.keyboard.press('Tab');
  const button = page.locator('[aria-pressed]');
  await button.focus();
  await expect(button).toHaveCSS('outline-offset', '3px');
});

test('selected options and field edges remain distinguishable across palettes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('select[multiple]').selectOption('Sand');
  const colors = await page
    .locator('select[multiple] option')
    .evaluateAll((options) => options.map((option) => getComputedStyle(option).backgroundColor));
  expect(colors[0]).not.toBe(colors[2]);
  for (const theme of themes)
    for (const mode of ['light', 'dark']) {
      const [edge, surface, thumb, track] = await page.evaluate(
        ([theme, mode]) => {
          const root = document.documentElement;
          root.dataset.theme = theme;
          root.dataset.mode = mode;
          const toggle = document.querySelector('#wind');
          toggle.setAttribute('role', 'switch');
          const input = getComputedStyle(document.querySelector('#observer'));
          const ctx = document.createElement('canvas').getContext('2d');
          return [
            input.borderTopColor,
            input.backgroundColor,
            getComputedStyle(toggle, '::before').backgroundColor,
            getComputedStyle(toggle).backgroundColor,
          ].map((color) => {
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
          });
        },
        [theme, mode],
      );
      for (const [a, b] of [
        [edge, surface],
        [thumb, track],
        [track, surface],
      ]) {
        const x = luminance(a),
          y = luminance(b);
        expect(
          (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05),
          [theme, mode].join(' '),
        ).toBeGreaterThanOrEqual(3);
      }
    }
});
