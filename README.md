# SlipOn.css

SlipOn.css is a classless CSS framework for existing HTML. Add one stylesheet to your `<head>` to style headings, forms, tables, navigation and native controls. The core is about 7 KiB gzipped, uses system fonts and needs no JavaScript, build step or runtime dependencies.

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/hirusha-adi/slipon.css@v1.0.0/dist/slipon.min.css"
/>
```

[Website](https://hirusha-adi.github.io/slipon.css/) · [Documentation](https://hirusha-adi.github.io/slipon.css/docs.html) · [Components](https://hirusha-adi.github.io/slipon.css/components.html) · [Themes](https://hirusha-adi.github.io/slipon.css/themes.html) · [Playground](https://hirusha-adi.github.io/slipon.css/playground.html) · [Examples](https://hirusha-adi.github.io/slipon.css/examples.html)

[![SlipOn.css preview with team settings, a revenue chart and notification controls](docs/preview.png)](https://hirusha-adi.github.io/slipon.css/)

**[Try the before-and-after demo](https://hirusha-adi.github.io/slipon.css/#compare).** Edit the project name, then toggle the stylesheet. Your input stays in the same form. To try your own page, paste its HTML into the [playground](https://hirusha-adi.github.io/slipon.css/playground.html).

## What changes on your page

- Top-level `header`, `nav`, `main` and `footer` elements get responsive margins and padding. SlipOn leaves the layout mode of `body` alone.
- Headings, lists, quotes, code and figures share a type scale and spacing. An `article` gets a bordered surface, and an `aside` gets a quieter background.
- Forms stack their controls. Inputs keep native pickers, validation and submission. Focus rings, disabled states and errors are visible.
- Wide tables and code blocks scroll locally. Images resize with their container. Print styles switch to dark text on light paper.
- Native disclosures and popovers keep their browser interactions. A separate ES module adds keyboard menus, tabs, commands and other opt-in behavior.

Try this settings panel with the stylesheet alone. Change a value, open the disclosure and press Reset.

```html
<main>
  <article>
    <h1>Reading preferences</h1>
    <form>
      <label>
        Text size
        <select name="size">
          <option>Standard</option>
          <option>Large</option>
        </select>
      </label>
      <label>
        <input type="checkbox" name="notes" checked />
        Show footnotes
      </label>
      <details>
        <summary>Keyboard shortcuts</summary>
        <p>
          Use
          <kbd>Tab</kbd>
          to move between controls.
        </p>
      </details>
      <button type="reset">Reset</button>
    </form>
  </article>
</main>
```

## Install

Use the pinned jsDelivr link above, self-host a file, or import the package with a bundler. Choose one CSS entry point.

### Self-host

Download [slipon.min.css](https://github.com/hirusha-adi/slipon.css/releases/download/v1.0.0/slipon.min.css) beside your HTML file. The [v1.0.0 release](https://github.com/hirusha-adi/slipon.css/releases/tag/v1.0.0) also includes readable CSS and JavaScript, minified JavaScript and checksums.

```html
<link rel="stylesheet" href="./slipon.min.css" />
```

### npm

Download [slipon.css-1.0.0.tgz](https://hirusha-adi.github.io/slipon.css/slipon.css-1.0.0.tgz) or the [same package from GitHub Releases](https://github.com/hirusha-adi/slipon.css/releases/download/v1.0.0/slipon.css-1.0.0.tgz) into your project. Install the archive directly.

```sh
npm install ./slipon.css-1.0.0.tgz
```

Keep the archive with your project so fresh installs can resolve the file dependency. Publication to the public npm registry is pending. Use the release archive until the package is available by name.

To install directly from the release URL, npm 12 requires an [explicit opt-in for remote dependencies](https://docs.npmjs.com/cli/v12/commands/npm-install/#allow-remote). With this approach, also use `npm ci --allow-remote=root` in CI.

```sh
npm install --allow-remote=root https://github.com/hirusha-adi/slipon.css/releases/download/v1.0.0/slipon.css-1.0.0.tgz
```

With a CSS-aware bundler, put this import at the top of your stylesheet.

```css
@import 'slipon.css';
```

For a JavaScript entry point, use `import 'slipon.css';`. The package root and `slipon.css/slipon.css` resolve to the readable stylesheet. The minified entry is `slipon.css/slipon.min.css`.

## Themes and overrides

Neutral follows the system color scheme by default. Set attributes on `html` for the page or on a container for a local preview.

```html
<section data-theme="grove" data-mode="dark" data-density="compact">
  <h2>Sync status</h2>
  <progress aria-label="Files synced" value="17" max="20">17 of 20</progress>
</section>
```

| Attribute      | Values                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| `data-theme`   | `neutral`, `cobalt`, `grove`, `iris`, `ember`, `sand`                  |
| `data-mode`    | `auto`, `light`, `dark`                                                |
| `data-density` | `compact` reduces spacing and control height. Omit for default sizing. |

The stylesheet lives in `@layer slipon`. Normal unlayered author styles take precedence even when loaded first. On an existing site, check your resets and element rules if a default appears to be missing.

```css
:root {
  --so-width: 48rem;
  --so-radius: 0.375rem;
  --so-primary: light-dark(#15534a, #98e4cf);
  --so-on-primary: light-dark(#fff, #082d26);
}
```

Change foreground and background colors together and check contrast in both modes. The [theme editor](https://hirusha-adi.github.io/slipon.css/themes.html) previews changes on live controls.

| Customize             | CSS custom properties                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Typography and layout | `--so-font`, `--so-mono`, `--so-width`, `--so-gutter`, `--so-space`, `--so-control`             |
| Surfaces and text     | `--so-bg`, `--so-surface`, `--so-soft`, `--so-text`, `--so-muted`                               |
| Actions and feedback  | `--so-primary`, `--so-on-primary`, `--so-accent`, `--so-success`, `--so-warning`, `--so-danger` |
| Edges and shadows     | `--so-line`, `--so-border`, `--so-radius`, `--so-shadow`, `--so-elevated`                       |
| Motion                | `--so-speed`, `--so-ease`                                                                       |

## Optional CSS helpers

Use these when a page needs more information than its HTML conveys.

| Purpose               | Classes or attributes                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Layout                | `.so-container`, `.so-stack`, `.so-row`, `.so-grid`                                                                                                                |
| Content               | `.so-card`, `.so-avatar`, `.so-badge`, `.so-callout`, `.so-muted`                                                                                                  |
| Groups and navigation | `.so-group` joins buttons, `.so-breadcrumbs` separates ordered paths and `.so-pagination` styles a row of page links.                                              |
| Loading               | `.so-skeleton` shows a brief pulse unless reduced motion is preferred. Pair decorative bars with an accessible status.                                             |
| Feedback              | Set `data-tone` to `info`, `success`, `warning` or `danger` on an `aside`, badge or callout.                                                                       |
| Buttons               | Add `.so-button` to a link. Modify buttons with `.so-secondary`, `.so-outline`, `.so-ghost`, `.so-danger` or `.so-small`.                                          |
| Controls              | Use `role="switch"` on a checkbox. Buttons reflect `aria-pressed` and show a spinner for `aria-busy="true"`.                                                       |
| Overflow              | Wrap a table in `.so-scroll` to keep native table layout inside a scrollable region. Give the region an accessible name and `tabindex="0"` for keyboard scrolling. |
| Visually hidden text  | `.so-sr-only` keeps text available to assistive technology and reveals focused controls.                                                                           |

## Optional JavaScript

Load the matching [JavaScript module](https://github.com/hirusha-adi/slipon.css/releases/download/v1.0.0/slipon.min.js) once over HTTP or HTTPS. With a bundler, use `import 'slipon.css/js';` in place of the script tag. Each widget opts in through its markup.

```html
<script
  type="module"
  src="https://cdn.jsdelivr.net/gh/hirusha-adi/slipon.css@v1.0.0/dist/slipon.min.js"
></script>

<button type="button" data-so-open="shortcuts" aria-haspopup="dialog">Shortcuts</button>
<dialog id="shortcuts" aria-labelledby="title">
  <h2 id="title">Shortcuts</h2>
  <p>
    Press
    <kbd>Esc</kbd>
    to close this dialog.
  </p>
  <button type="button" data-so-close>Done</button>
</dialog>
```

The [interaction guide](docs/enhancements.md) includes complete markup, keyboard behavior and fallback guidance. Use unique IDs without a leading `#` in target attributes.

| Widget               | Entry points                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Dialog or drawer     | `data-so-open="id"`, `data-so-close`, optional `data-so-drawer` or `data-so-drawer="start"`                                    |
| Tabs                 | `data-so-tabs` with buttons linked to panels by `aria-controls`                                                                |
| Carousel             | `data-so-carousel` with a focusable `data-so-track`, `data-so-prev` and `data-so-next` controls, plus optional `data-so-count` |
| Action menu          | `data-so-menu` on a native popover linked with `popovertarget`                                                                 |
| Command palette      | `data-so-command`, `data-so-results`, `data-so-keywords`, `data-so-empty`, optional `data-so-shortcut="k"`                     |
| Sorting              | `data-so-sort` on a table, `data-so-type` on column headers, `data-so-value` on cells                                          |
| Tooltips and copying | `data-so-tooltip="Hint"` on a focusable control or `data-so-copy="id"` on a button                                             |

The module supports server-side imports. Call its two exported functions in the browser.

```js
import { enhance, toast } from 'slipon.css/js';
```

- `enhance(root = document)` runs automatically for the initial document. Call it after mounting new widgets. Repeated calls skip initialized widgets.
- `toast(message, { duration, dismissLabel })` announces a text message and returns a dismiss function. The default duration is 5,000 ms. Set it to `0` for manual dismissal.

## Browser support and accessibility

Target modern browsers with cascade layers, `:has()`, `color-mix()` and [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark). Older engines may miss theme colors or the entire stylesheet. Menus and tooltips use the [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API). Clipboard writes require a secure context such as HTTPS or localhost.

SlipOn includes right-to-left styles, keyboard focus indicators, reduced motion and forced colors support. Native control details vary by platform. Provide labels, accessible names and error messages in your HTML. Test your final layout with a keyboard, zoom and assistive technology. Styles apply to the document and do not cross shadow roots or iframe boundaries.

## Contributing

Run `npm ci` and `npm run dev` for the local documentation site. Follow the [contributing guide](CONTRIBUTING.md) to install Chromium, Firefox and WebKit, then run `npm run check` for linting, formatting and Playwright tests. See the [design research](docs/research.md), [changelog](CHANGELOG.md) and [release guide](docs/releasing.md) for more context.

[MIT License](LICENSE) © Hirusha Adikari
