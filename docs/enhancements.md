# Optional interactions

SlipOn styles native elements with CSS alone. Add the small ES module once if you need tabs, carousel controls, keyboard menus, tooltips, a command palette, table sorting or clipboard actions. It only initializes controls that opt in.

```html
<link rel="stylesheet" href="./slipon.min.css" />
<script type="module" src="./slipon.min.js"></script>
```

Use both files from the same release. With an npm bundler, import `slipon.css` and `slipon.css/js`. Serve modules over HTTP or HTTPS. The examples below are independent HTML fragments. Every ID must be unique in the document. Use bare IDs in attributes, without a leading `#`.

## Accordions

Native `details` and `summary` handle clicks, Enter and Space without JavaScript. A shared `name` lets browsers keep just one disclosure open. Omit it to let several stay open at once.

```html
<details name="delivery" open>
  <summary>When do orders ship?</summary>
  <p>We dispatch on Monday and Thursday.</p>
</details>
<details name="delivery">
  <summary>Can I collect an order?</summary>
  <p>Choose pickup at checkout.</p>
</details>
```

## Modal dialogs and drawers

Use a native `dialog` with an accessible name. The module calls `showModal()`, so the browser handles focus, background interaction, Escape and focus restoration. Provide a visible close control for touch and pointer users. Native `form method="dialog"` works alongside `data-so-close`.

```html
<button type="button" data-so-open="preferences" aria-haspopup="dialog">Preferences</button>
<dialog id="preferences" data-so-drawer aria-labelledby="preferences-title">
  <h2 id="preferences-title">Preferences</h2>
  <label>
    <input type="checkbox" role="switch" />
    Weekly updates
  </label>
  <footer>
    <button type="button" data-so-close>Done</button>
  </footer>
</dialog>
```

Omit `data-so-drawer` for a centered modal. A drawer enters from the inline end by default. Use `data-so-drawer="start"` for the opposite edge. Both respect right-to-left documents. If you already call `showModal()` yourself, the drawer styling works without the SlipOn module.

## Tabs

Give the tab strip an accessible label and each direct button one matching panel. The first enabled tab opens by default. Mark a different initial button with `aria-selected="true"`. Leave panel contents visible in source so that readers without JavaScript can access all sections.

```html
<div data-so-tabs aria-label="Project">
  <button type="button" aria-controls="overview">Overview</button>
  <button type="button" aria-controls="history">History</button>
</div>
<section id="overview">
  <h3>Overview</h3>
  <p>Three changes are ready for review.</p>
</section>
<section id="history">
  <h3>History</h3>
  <p>Last deployed yesterday.</p>
</section>
```

Left and Right move focus and selection together, skipping disabled tabs. They wrap and reverse in RTL. Home and End jump to the edges. For a vertical list, set `aria-orientation="vertical"` on the strip and use Up and Down. Tab moves from the active button to the panel when the panel follows the strip.

## Carousel

Each direct child of the track is one full-width slide. Use a labelled section and a focusable track. CSS scroll snapping works without the module. People can swipe or use the native scrollbar, and the page still scrolls vertically. Nothing advances automatically.

```html
<section data-so-carousel aria-label="Featured projects">
  <div data-so-track tabindex="0" aria-label="Slides" role="group">
    <article>
      <h2>Atlas</h2>
      <a href="/team">View contributors</a>
    </article>
    <article>
      <h2>Beacon</h2>
      <p>Open source analytics</p>
    </article>
    <article>
      <h2>Harbor</h2>
      <p>Manage your team</p>
    </article>
  </div>
  <div class="so-row">
    <button type="button" data-so-prev class="so-outline so-small">Previous</button>
    <span data-so-count></span>
    <button type="button" data-so-next class="so-outline so-small">Next</button>
  </div>
</section>
```

The module adds slide descriptions, marks offscreen slides inert and enables the optional previous and next buttons. The current position is announced through `data-so-count` if present. The controls stop at the edges. Arrow keys work when the track has focus and follow the writing direction. Home and End jump to the first and last slides. Scrolling respects reduced motion.

Keep each slide fully available in source, use unique IDs, and give links and buttons descriptive names. Keep the controls outside the track. To replace the set of slides dynamically, mount a new carousel section and call `enhance(section)`.

## Action menus

Use a native popover with a single trigger. The popover still opens without the module. With the module it anchors to the trigger, flips when space is tight and supports keyboard navigation. Set `data-so-menu="end"` to align the inline ends.

```html
<button type="button" popovertarget="jump">Jump to</button>
<div popover id="jump" data-so-menu>
  <a href="#plans">Plans</a>
  <a href="#billing">Billing</a>
  <hr />
  <a href="#help">Help</a>
</div>
```

Use a flat set of links or action buttons. Each action closes the menu. Use a regular `popover` instead for forms or custom content. Arrow keys, Home, End and single-letter navigation move focus. Enter and Space activate. Escape closes and returns focus to the trigger. Tab dismisses and continues through the page.

## Command palette

Include a labelled search input, one flat set of links or buttons and an optional empty state. The results are a listbox, so keep each option free of nested interactive controls. Alias terms in `data-so-keywords` are searchable alongside visible text. Link to real destinations or wire your own handlers to action buttons.

```html
<button type="button" data-so-open="find" aria-haspopup="dialog">Find a page</button>
<dialog id="find" aria-label="Find a page" data-so-command data-so-shortcut="k">
  <input type="search" placeholder="Search pages…" aria-label="Search pages" autofocus />
  <div data-so-results>
    <a href="/projects" data-so-keywords="workspace">Projects</a>
    <a href="/settings" data-so-keywords="preferences">Settings</a>
    <a href="/support">Contact support</a>
  </div>
  <p data-so-empty hidden>No matching pages.</p>
  <footer>
    <button type="button" class="so-ghost" data-so-close>Close</button>
  </footer>
</dialog>
```

Typing matches all terms in any order, ignoring case. Up and Down change the active result while focus remains in search. Enter runs it. Escape clears a query first, then closes the dialog.

The optional `data-so-shortcut="k"` on any dialog toggles it with Ctrl+K or Command+K. Assign each shortcut only once. This overrides a browser shortcut when the event reaches the page. Keep a visible launcher and omit the attribute if your app already handles that key.

## Tooltips

```html
<button type="button" data-so-tooltip="Includes all branches">Export</button>
```

Use a focusable trigger with a clear name. Keep essential instructions and errors visible elsewhere. The hint is plain text and extends existing `aria-describedby` references. It appears on keyboard focus, a brief hover or touch. Escape, leaving the trigger and hint, or tapping elsewhere dismisses it. Touch does not delay or block the control's action.

## Sortable tables

Use a single header row and a rectangular body without spanning cells. Each sortable header gets a button. Sorting updates `aria-sort` on the active column and moves the original rows. Multiple table bodies are sorted separately. The footer stays fixed.

```html
<table data-so-sort>
  <caption>Projects. Choose a heading to sort.</caption>
  <thead>
    <tr>
      <th scope="col">Project</th>
      <th scope="col" data-so-type="number">Size</th>
      <th scope="col" data-so-type="none">Owner</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Atlas</td>
      <td data-so-value="1200">1,200 MB</td>
      <td>Amy</td>
    </tr>
    <tr>
      <td>Relay</td>
      <td data-so-value="45">45 MB</td>
      <td>Sam</td>
    </tr>
  </tbody>
</table>
```

The default comparison uses the browser's locale and natural number ordering. Set `data-so-type="number"` for numeric comparison. Supply an unformatted decimal via `data-so-value` for currency, units or localized numbers. Empty values and invalid numbers stay last. Use ISO dates in `data-so-value` with the default comparison to sort dates. Set `data-so-type="none"` on non-sortable columns.

## Copy controls

```html
<pre><code id="install">npm run build</code></pre>
<button type="button" data-so-copy="install">Copy command</button>
```

Point to the source, keeping the button outside it. Copy reads the current value of an input or textarea and the exact text content of other elements. Clipboard writes need a secure context such as HTTPS or localhost and may be denied. If a write fails, SlipOn selects the source and prompts the reader to copy manually. The built-in feedback is in English. For localized feedback, supply your own copy handler and call `toast` with translated strings.

## Notifications and dynamic content

The same ES module exports two functions. Use the exact same import path everywhere so the browser only runs it once.

```js
import { enhance, toast } from 'slipon.css/js';

function appendActivity(feed, entry) {
  feed.prepend(entry);
  enhance(entry);
  toast('Activity added');
}
```

- `enhance(root = document)` initializes newly mounted widgets, including the root itself. It runs automatically for the initial document. Repeated calls leave previously initialized widgets intact. Insert a complete control and its referenced elements before calling it. When replacing a tab list or other widget, replace its root as well. The module does not continuously observe your page.
- `toast(message, options)` announces plain text with a dismiss button and returns a function that removes the notification. It stays for 5,000 ms by default. Hover and focus pause dismissal. Set `duration: 0` to keep a message until dismissed. Use `dismissLabel` to translate the close button's accessible name. A notification created in a modal closes with that modal.

```js
const dismiss = toast('Connexion interrompue', { duration: 0, dismissLabel: 'Fermer' });
window.addEventListener('online', dismiss, { once: true });
```

Use persistent visible feedback for important validation or failed transactions. Temporary status messages are best for secondary confirmations.

## Integration notes

The module targets modern browsers with native dialog, popover and ES module support. Use unique document IDs in the light DOM. To avoid conflicts, let either SlipOn or your app manage the keyboard behavior and ARIA state of a given widget. Test the final page with a keyboard, high zoom, reduced motion and the assistive technologies used by your audience.

These interactions draw on the WAI-ARIA Authoring Practices for [tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [menus](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), [comboboxes](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), [tooltips](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) and [sortable tables](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/).
