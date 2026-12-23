// Each entry supplies the rendered control, its copyable source and search terms.
export const catalog = [
  [
    'General',
    'buttons',
    'Buttons',
    'Every button and submit input gets the primary treatment. Use type="button" for non-submit actions inside forms.',
    `<div class="so-row">
  <button type="button">Primary</button>
  <button class="so-secondary">Secondary</button>
  <button class="so-outline">Outline</button>
  <button class="so-ghost">Ghost</button>
  <button class="so-danger">Danger</button>
  <button disabled>Disabled</button>
  <button aria-busy="true" disabled>Saving</button>
</div>`,
  ],
  [
    'General',
    'group',
    'Button groups',
    'Group related actions without losing the individual tab stops. For segmented panel switching, use tabs.',
    `<div class="so-group" role="group" aria-label="Download stylesheet">
  <a href="dist/slipon.css" download class="so-button so-outline">Readable</a>
  <a href="dist/slipon.min.css" download class="so-button so-outline">Minified</a>
</div>`,
  ],
  [
    'General',
    'badges',
    'Badges and avatars',
    'Short labels can convey status without relying on color. Use an image with meaningful alt text or a pair of initials.',
    `<div class="so-row">
  <span class="so-avatar">AK</span>
  <span class="so-badge">Design</span>
  <span class="so-badge" data-tone="success">Active</span>
  <span class="so-badge" data-tone="warning">Pending</span>
  <span class="so-badge" data-tone="danger">Overdue</span>
</div>`,
  ],
  [
    'General',
    'typography',
    'Typography',
    'Use a logical heading hierarchy. Group a heading and its supporting text in hgroup. Body copy inherits the system font by default.',
    `<hgroup>
  <h3>Field notes</h3>
  <p>Observations from the foothills.</p>
</hgroup>
<p>A <strong>quiet</strong> morning. We saw <mark>three kestrels</mark> just above the ridge.</p>
<blockquote>Start with the shadows. <cite>Field guide</cite></blockquote>
<p><small>Last edited <time datetime="2026-12-04">4 December</time></small></p>`,
  ],
  [
    'General',
    'code',
    'Code and keyboard',
    'Inline code, blocks, terminal output and keyboard shortcuts share the monospace token. Long lines scroll within pre.',
    `<p>Run <code>npm run dev</code>. Press <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop.</p>
<pre tabindex="0"><code>body {
  line-height: 1.6;
}</code></pre>`,
  ],
  [
    'General',
    'lists',
    'Lists',
    'Use description lists for terms, ordered lists for sequences and unordered lists for collections.',
    `<div class="so-grid">
  <dl><dt>Branch</dt><dd>main</dd><dt>Access</dt><dd>Public</dd></dl>
  <ol><li>Plan</li><li>Build<ul><li>Test</li><li>Review</li></ul></li><li>Publish</li></ol>
</div>`,
  ],
  [
    'General',
    'cards',
    'Cards and layout',
    'Articles get a surface, border and spacing. Add .so-card to a generic container for the same treatment. The grid adapts to its available width.',
    `<div class="so-grid">
  <article>
    <h3>Active projects</h3>
    <p>Three projects are in review.</p>
    <a href="examples/dashboard.html">Open tracker</a>
  </article>
  <article>
    <h3>Next workshop</h3>
    <p>Build a personal schedule.</p>
    <a href="examples/workshop.html">View agenda</a>
  </article>
</div>`,
  ],
  [
    'General',
    'carousel',
    'Carousel',
    'Swipe across the track or focus it to use the arrow keys. Slides stay scrollable without the module. No automatic motion interrupts reading.',
    `<section data-so-carousel aria-label="Featured projects">
  <div data-so-track tabindex="0" aria-label="Slides" role="group">
    <article><h3>Relay</h3><p>A shared project tracker.</p>
      <a href="examples/dashboard.html">View tracker</a></article>
    <article><h3>Fieldwork Journal</h3><p>An illustrated field note.</p>
      <a href="examples/journal.html">Read the essay</a></article>
    <article><h3>Type Day</h3><p>A one-day design conference.</p>
      <a href="examples/workshop.html">Plan your day</a></article>
  </div>
  <div class="so-row">
    <button type="button" data-so-prev class="so-outline so-small">Previous</button>
    <span data-so-count></span>
    <button type="button" data-so-next class="so-outline so-small">Next</button>
  </div>
</section>`,
    true,
  ],
  [
    'Forms',
    'inputs',
    'Inputs and validation',
    'Use native types for autofill, mobile keyboards and browser validation. SlipOn waits for user interaction before highlighting invalid fields. Pair custom errors with aria-describedby.',
    `<form>
  <label>Display name
    <input autocomplete="nickname" placeholder="Alex Chen" required>
  </label>
  <label>Email
    <input type="email" autocomplete="email" placeholder="alex@example.com" required>
  </label>
  <label>Workspace ID
    <input readonly value="studio-74">
  </label>
  <label>Bio
    <textarea rows="3" placeholder="A little about you"></textarea>
  </label>
  <button type="reset" class="so-outline">Reset fields</button>
</form>`,
  ],
  [
    'Forms',
    'select',
    'Select and datalist',
    'The native picker, keyboard support and option grouping remain intact. Multiple selects retain the platform selection model.',
    `<div class="so-stack">
  <label>Region
    <select><optgroup label="Australia"><option>Melbourne</option><option>Sydney</option></optgroup>
    <optgroup label="New Zealand"><option>Auckland</option></optgroup></select>
  </label>
  <label>Tags
    <input list="tags" placeholder="Type to filter">
    <datalist id="tags"><option value="Product"><option value="Design"><option value="Engineering"></datalist>
  </label>
</div>`,
  ],
  [
    'Forms',
    'switch',
    'Checkboxes and switches',
    'A checkbox with role="switch" becomes a two-state switch. Keep its label stable when the state changes. Use radio buttons for mutually exclusive choices.',
    `<fieldset>
  <legend>Digest</legend>
  <label><input type="checkbox" role="switch" checked> Email summary</label>
  <label><input type="checkbox"> Include comments</label>
  <label><input type="radio" name="frequency" checked> Weekly</label>
  <label><input type="radio" name="frequency"> Monthly</label>
</fieldset>`,
  ],
  [
    'Forms',
    'pickers',
    'Date, file and color',
    'These are native pickers. The operating system controls their internal menus, date formats and dialogs.',
    `<div class="so-grid">
  <label>Start date<input type="date" value="2027-04-09"></label>
  <label>Time<input type="time" value="09:30"></label>
  <label>Cover image<input type="file" accept="image/*"></label>
  <label>Accent color<input type="color" value="#fd581e"></label>
</div>`,
  ],
  [
    'Forms',
    'progress',
    'Range, progress and meter',
    'Use range to collect a value, progress to indicate completion and meter for a measurement within known bounds.',
    `<div class="so-stack">
  <label>Volume<input type="range" min="0" max="100" value="65"></label>
  <label>Uploading<progress value="63" max="100">63%</progress></label>
  <label>Storage<meter min="0" max="50" value="14">14 GB</meter></label>
</div>`,
  ],
  [
    'Navigation',
    'navigation',
    'Navigation',
    'Use aria-current="page" to identify the current destination. Menus wrap on narrow screens.',
    `<nav aria-label="Explore">
  <strong>SlipOn.css</strong>
  <ul>
    <li><a href="components.html" aria-current="page">Components</a></li>
    <li><a href="themes.html">Themes</a></li>
    <li><a href="examples.html">Examples</a></li>
  </ul>
</nav>`,
  ],
  [
    'Navigation',
    'breadcrumbs',
    'Breadcrumbs',
    'Use a labelled navigation landmark and an ordered list of destinations. Separators are drawn in CSS and follow the writing direction.',
    `<nav class="so-breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="index.html">Home</a></li>
    <li><a href="components.html">Components</a></li>
    <li aria-current="location">Breadcrumbs</li>
  </ol>
</nav>`,
  ],
  [
    'Navigation',
    'pagination',
    'Pagination',
    'A row of links makes each page bookmarkable. Use aria-current on exactly one link. This example navigates between guide sections.',
    `<nav class="so-pagination" aria-label="Guide sections">
  <a href="#breadcrumbs" aria-label="Previous section">Previous</a>
  <a href="#breadcrumbs" aria-label="Section 1">1</a>
  <a href="#pagination" aria-label="Section 2" aria-current="location">2</a>
  <a href="#accordion" aria-label="Section 3">3</a>
  <a href="#accordion" aria-label="Next section">Next</a>
</nav>`,
  ],
  [
    'Navigation',
    'accordion',
    'Accordion',
    'A shared name limits the group to one open disclosure on supporting browsers. Remove the name to let readers open several at once.',
    `<details name="questions" open>
  <summary>Do I need a build tool?</summary>
  <p>No. Link the CSS in your document head.</p>
</details>
<details name="questions">
  <summary>Can I keep my own styles?</summary>
  <p>Yes. Existing unlayered rules take priority.</p>
</details>`,
  ],
  [
    'Navigation',
    'tabs',
    'Tabs',
    'The module links buttons to sibling panels, manages focus and supports arrow keys, Home and End. Without it, all panels remain readable.',
    `<div data-so-tabs aria-label="Account">
  <button type="button" aria-controls="profile">Profile</button>
  <button type="button" aria-controls="billing">Billing</button>
</div>
<section id="profile"><h3>Profile</h3><p>Alex Chen · Studio North</p></section>
<section id="billing"><h3>Billing</h3><p>Studio plan · Monthly</p></section>`,
    true,
  ],
  [
    'Navigation',
    'menu',
    'Dropdown menu',
    'Use native popovertarget. The module anchors the menu to its trigger and adds keyboard navigation, typeahead and focus return.',
    `<button popovertarget="actions">Go to…</button>
<div data-so-menu popover id="actions" aria-label="Quick links">
  <a href="docs.html">Documentation</a>
  <a href="playground.html">Playground</a>
  <hr>
  <a href="examples.html">Examples</a>
</div>`,
    true,
  ],
  [
    'Navigation',
    'command',
    'Command palette',
    'Type to filter, use arrows to move and press Enter to follow the selected link. Escape clears a query, then closes the dialog. Add data-so-shortcut="k" for Ctrl or Command + K.',
    `<button data-so-open="jump">Open command palette</button>
<dialog id="jump" data-so-command aria-label="Jump to">
  <input type="search" aria-label="Filter pages" placeholder="Find a page…" autofocus>
  <div data-so-results>
    <a href="docs.html" data-so-keywords="start install">Documentation</a>
    <a href="themes.html">Themes</a>
    <a href="playground.html">Playground</a>
  </div>
  <p data-so-empty hidden>No matches</p>
  <footer><button data-so-close>Close</button></footer>
</dialog>`,
    true,
  ],
  [
    'Overlays',
    'dialog',
    'Dialog',
    'Use a native dialog for modality, focus containment and Escape. The optional launcher calls showModal(). The close action uses method="dialog".',
    `<button data-so-open="info">Open dialog</button>
<dialog id="info" aria-labelledby="info-title">
  <h3 id="info-title">Project details</h3>
  <p>Shared with three collaborators.</p>
  <form method="dialog"><button autofocus>Done</button></form>
</dialog>`,
    true,
  ],
  [
    'Overlays',
    'drawer',
    'Drawer',
    'The drawer inherits dialog behavior. Set data-so-drawer="start" for the leading edge in the current writing direction.',
    `<button data-so-open="filters">Show filters</button>
<dialog id="filters" data-so-drawer aria-labelledby="filter-title">
  <h3 id="filter-title">Filter projects</h3>
  <form method="dialog">
    <label><input type="checkbox" checked> Active</label>
    <label><input type="checkbox"> Archived</label>
    <footer><button type="reset" class="so-outline">Reset</button><button>Done</button></footer>
  </form>
</dialog>`,
    true,
  ],
  [
    'Overlays',
    'popover',
    'Popover',
    'Popovers use the browser top layer, outside click dismissal and Escape without a script.',
    `<button popovertarget="hint">What is a workspace?</button>
<div id="hint" popover>
  <p>A shared home for related projects.</p>
  <button class="so-outline" popovertarget="hint" popovertargetaction="hide">Close</button>
</div>`,
  ],
  [
    'Overlays',
    'tooltip',
    'Tooltip',
    'Supplement visible labels with short hints. Focus, hover or touch the link. Essential instructions belong in the visible content.',
    `<a href="themes.html" data-so-tooltip="Customize colors and spacing">Theme editor</a>`,
    true,
  ],
  [
    'Feedback',
    'callouts',
    'Callouts',
    'Use a plain aside for supporting information. Add a tone for a specific state and include its meaning in the text.',
    `<aside><strong>Note</strong> Changes are saved locally.</aside>
<aside data-tone="success"><strong>Published</strong> Your site is live.</aside>
<aside data-tone="warning"><strong>Review</strong> Two fields need attention.</aside>
<aside data-tone="danger"><strong>Offline</strong> Check your connection.</aside>`,
  ],
  [
    'Feedback',
    'loading',
    'Loading states',
    'Expose a plain status message for assistive technology. The decorative skeleton pulses briefly when motion is allowed. Remove it when content arrives.',
    `<div role="status">
  <span class="so-sr-only">Loading profile</span>
  <div class="so-row" aria-hidden="true">
    <span class="so-skeleton so-avatar"></span>
    <div class="so-skeleton" style="width: 55%"></div>
  </div>
</div>`,
  ],
  [
    'Feedback',
    'toast',
    'Toast',
    'Transient notifications are announced politely. Timers pause on focus or hover. Reserve important errors for a persistent message.',
    `<button id="notify">Show toast</button>
<script type="module">
  import { toast } from './dist/slipon.min.js';
  document.querySelector('#notify').onclick = () => toast('Changes saved');
</script>`,
    true,
  ],
  [
    'Feedback',
    'copy',
    'Clipboard',
    'Copy text by ID over HTTPS or localhost. When clipboard access is denied, the module selects the content for manual copying.',
    `<pre><code id="command-line">npm run build</code></pre>
<button class="so-outline" data-so-copy="command-line">Copy command</button>`,
    true,
  ],
  [
    'Data',
    'table',
    'Sortable table',
    'Write a regular table with a single header row. The optional module adds sortable header buttons and aria-sort. Keep formatted numbers sortable with data-so-value.',
    `<div class="so-scroll" tabindex="0" role="region" aria-label="Projects">
  <table data-so-sort>
    <thead><tr><th>Project</th><th>Status</th><th data-so-type="number">Hours</th></tr></thead>
    <tbody>
      <tr><td>Atlas</td><td>In review</td><td>19</td></tr>
      <tr><td>Beacon</td><td>Complete</td><td>8</td></tr>
      <tr><td>Orbit</td><td>In progress</td><td>42</td></tr>
    </tbody>
  </table>
</div>`,
    true,
  ],
];
