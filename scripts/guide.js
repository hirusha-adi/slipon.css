import { snippet, repo, icon, escape } from './shared.js';
import { catalog } from './catalog.js';

const docSections = [
  ['Start', 'installation', 'Installation'],
  ['Start', 'npm', 'Install with npm'],
  ['Start', 'download', 'Direct download'],
  ['Start', 'enhance', 'Optional JavaScript'],
  ['Design', 'semantic', 'Semantic defaults'],
  ['Design', 'tokens', 'Design tokens'],
  ['Design', 'modes', 'Themes and modes'],
  ['Design', 'layouts', 'Layout helpers'],
  ['Integration', 'cascade', 'Overriding styles'],
  ['Integration', 'accessibility', 'Accessibility'],
  ['Integration', 'support', 'Browser support'],
  ['Integration', 'release', 'Release notes'],
];
export const searchEntries = [
  ...docSections.map(([, id, t]) => ['docs.html#' + id, t, 'Docs', id]),
  ...catalog.map(([group, id, t, description]) => [
    'components.html#' + id,
    t,
    'Components',
    group + ' ' + id + ' ' + description.replaceAll('"', ''),
  ]),
];
export function heading(title, lead) {
  return `<div class="heading"><h1>${title}</h1><p class="page-lead">${lead}</p></div>`;
}
function layout(list, headline, intro, body) {
  let last = '';
  const links = list
    .map(([group, id, title]) => {
      const category = group !== last ? `<strong>${group}</strong>` : '';
      last = group;
      return category + `<a href="#${id}">${title}</a>`;
    })
    .join('');
  return `<div class="manual"><div class="sidebar">
 <nav aria-label="On this page">${links}</nav>
 <label>On this page<select id="jump-section">${list.map(([, id, t]) => `<option value="#${id}">${t}</option>`).join('')}</select></label>
 </div>
 <div class="chapters">${heading(headline, intro)}${body}</div></div>`;
}
export function components() {
  const blocks = catalog
    .map(
      ([, id, t, desc, html, js]) => `<section id="${id}" class="component">
 <h2><a href="#${id}">${t}</a> ${js ? '<a class="so-badge" href="docs.html#enhance">Optional JS</a>' : ''}</h2>
 <p>${desc}</p>
 <div class="sample"><div class="sample-body">${html}</div><details><summary>${icon('CodeXml', 16)} View HTML</summary>${snippet(html, 'code-' + id)}</details></div>
 </section>`,
    )
    .join('');
  return layout(
    catalog,
    'Components',
    'Try each control, inspect its HTML and copy it into your project. Examples marked Optional JS use the separate module.',
    blocks,
  );
}
export function docs({ version, bytes }) {
  const cdn = 'https://cdn.jsdelivr.net/gh/hirusha-adi/slipon.css@v' + version + '/dist/';
  const pkg = 'slipon.css-' + version + '.tgz';
  const items = [
    `<p>Put this link inside your document’s <code>&lt;head&gt;</code>. Use the viewport meta tag once so small screens get the responsive layout.</p>
 ${snippet(
   `<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${cdn}slipon.min.css">`,
   'cdn',
 )}
 <p>That’s all the setup. Try it with an existing form or <a href="index.html#compare">switch the stylesheet on and off</a> on a live page.</p>
 <div class="so-row"><a class="so-button" href="playground.html">Open playground ${icon('ArrowRight', 16)}</a><a class="so-button so-outline" href="components.html">Explore components</a></div>`,
    `<p>Download the <a href="${pkg}" download>npm package archive</a> into your project and install it with npm. This works before the first registry publication and does not require a network dependency at runtime.</p>
 ${snippet('npm install ./' + pkg, 'install')}
 <p>With a bundler that handles CSS, import the package at your application entry point. You can also import <code>slipon.css/slipon.min.css</code>.</p>${snippet("import 'slipon.css';", 'bundler')}
 <p>Keep the archive with your project for reproducible local installs. See the <a href="${repo}/releases">release assets</a> for checksums.</p>`,
    `<p>Save the file alongside your HTML and link it directly. No remote fonts, requests, or runtime dependencies are added by the CSS.</p>
 <div class="so-row"><a class="so-button" href="dist/slipon.min.css" download>${icon('Download', 16)} Minified CSS</a><a class="so-button so-outline" href="dist/slipon.css" download>Readable CSS</a></div>
 ${snippet('<link rel="stylesheet" href="./slipon.min.css">', 'local')}`,
    `<p>For keyboard tabs, carousels, command dialogs, menu positioning, sortable tables, tooltips, copy buttons and toast messages, load the ES module once. It scans for opt-in attributes on startup.</p>
 ${snippet(`<script type="module" src="${cdn}slipon.min.js"></script>`, 'js-module')}
 <p>With a bundler, import the module once and call <code>enhance()</code> after mounting fresh markup. The module can also be <a href="dist/slipon.min.js" download>downloaded directly</a>.</p>
 ${snippet(
   `import { enhance, toast } from 'slipon.css/js';

const view = document.querySelector('main');
enhance(view);
toast('Workspace ready');`,
   'esm',
 )}<a href="${repo}/blob/main/docs/enhancements.md">Read the full JavaScript API ${icon('ArrowUpRight', 15)}</a>`,
    `<p>The browser supplies the semantics. SlipOn adds typography, spacing and control states to ordinary elements. Keep your labels, headings and meaningful landmarks.</p>
 <dl><dt>Documents</dt><dd>Top-level header, nav, main and footer share a responsive content width. The body retains its natural layout. Text, lists, quotes, code, figures and media follow the same spacing scale.</dd>
 <dt>Application surfaces</dt><dd>Articles become panels. Asides and disclosure groups separate supporting content. Tables and code blocks keep overflow local.</dd>
 <dt>Forms</dt><dd>Forms stack controls. Use labels, autocomplete, fieldsets and native validation. All input types retain their behavior, including date, search, color, range, file, radio and image controls.</dd>
 <dt>Native and nonvisual elements</dt><dd>The browser manages script, style, template, metadata, slots, bidirectional text and other elements without a useful visual treatment. SlipOn does not reveal hidden content or replace native pickers.</dd></dl>
 <a href="elements.html">Inspect the full HTML specimen ${icon('ArrowRight', 14)}</a>`,
    `<p>Custom properties inherit from the nearest scope. Override the small set your design needs.</p>
 <dl>${[
   ['Surface', 'bg, surface, soft'],
   ['Text', 'text, muted, accent'],
   ['Separation', 'border, line, shadow, elevated'],
   ['Actions', 'primary, on-primary'],
   ['Status', 'success, danger, warning'],
   ['Type', 'font, mono'],
   ['Layout', 'width, gutter, space, radius, control'],
   ['Motion', 'speed, ease'],
 ]
   .map(
     ([key, list]) =>
       `<dt>${key}</dt><dd>${list
         .split(', ')
         .map((s) => '<code>--so-' + s + '</code>')
         .join(' ')}</dd>`,
   )
   .join('')}</dl>
 ${snippet(
   `:root {
  --so-width: 65rem;
  --so-radius: 0.375rem;
  --so-primary: light-dark(#184b36, #86e2ba);
  --so-on-primary: light-dark(#fff, #142b20);
}`,
   'variables',
 )}
 <p>Use paired foreground and background colors. <a href="${repo}/blob/main/src/tokens.css">View every default</a>.</p>`,
    `<p>System appearance is automatic. Set <code>data-mode</code> to light, dark or auto. Choose neutral, cobalt, grove, iris, ember or sand using <code>data-theme</code>. Both attributes work on the root and on individual sections.</p>
 ${snippet(
   `<section data-theme="grove" data-mode="dark">
  <article>
    <h2>Forest reserve</h2>
    <p>This section has its own palette.</p>
  </article>
</section>`,
   'theme-code',
 )}
 <a href="themes.html">Customize a theme ${icon('ArrowRight', 14)}</a>`,
    `<dl><dt><code>.so-container</code></dt><dd>Use the page width and gutters inside an application wrapper.</dd>
 <dt><code>.so-grid</code></dt><dd>Auto-fit columns starting at 16rem, shrinking to the space available.</dd>
 <dt><code>.so-row</code> and <code>.so-stack</code></dt><dd>Wrap a horizontal group or arrange items vertically.</dd>
 <dt><code>.so-scroll</code></dt><dd>Use a full-width native table in a scrollable region. Give keyboard users a focusable wrapper with an accessible name.</dd>
 <dt><code>.so-muted</code> and <code>.so-sr-only</code></dt><dd>Lower text emphasis or reserve content for assistive technology until focused.</dd>
 <dt><code>data-density="compact"</code></dt><dd>Reduce spacing and control height within a container.</dd></dl>
 <a href="components.html#cards">See layout examples ${icon('ArrowRight', 14)}</a>`,
    `<p>Rules live in the <code>slipon</code> cascade layer. Ordinary unlayered CSS wins, even if loaded first. In an app that uses layers, list SlipOn before your application layer.</p>
 ${snippet(
   `@layer slipon, app;
@import url("./slipon.css");

@layer app {
  body > main { max-inline-size: none; }
  .toolbar { flex-direction: row; }
}`,
   'cascade-code',
 )}
 <p>SlipOn styles the document globally. Test pages that already assign layout to semantic elements. Inside a shadow root, load the stylesheet separately and set the theme on its container. For an isolated preview, use an iframe.</p>`,
    `<p>Visible focus rings, forced colors, reduced motion, RTL support and print rules are included. Preserve native focus order and provide names for controls, links, tables and dialogs.</p><p>Check text contrast after changing tokens, test with zoom and keyboard navigation, and announce errors in words. Disabled-looking links still need application logic to prevent activation.</p>`,
    `<p>Target current Chrome, Edge, Firefox and Safari. The core uses cascade layers, <code>:has()</code>, <code>color-mix()</code> and <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark">light-dark()</a>. Use Chrome or Edge 123+, Firefox 120+ and Safari 17.5+ for these CSS features. Native popovers, disclosure grouping and keyboard behavior depend on the browser.</p>
 <p>We test the current Playwright builds of Chromium, Firefox and WebKit. The component examples call out enhancements that require JavaScript.</p>`,
    `<h3>SlipOn.css ${version}</h3><p>The first release includes six palettes, native form controls, optional interaction patterns, a live playground and three working examples. Minified transfer sizes are approximately ${(bytes.css / 1024).toFixed(1)} KiB for CSS and ${(bytes.js / 1024).toFixed(1)} KiB for optional JavaScript, measured with gzip.</p><p><a href="${repo}/blob/main/CHANGELOG.md">Changelog</a> · <a href="${repo}/blob/main/docs/research.md">Design research</a> · <a href="${repo}/blob/main/CONTRIBUTING.md">Contributing</a></p>`,
  ];
  return layout(
    docSections,
    'Getting started',
    'Drop a single stylesheet into your existing page. Keep your HTML and use the browser’s own controls.',
    docSections
      .map(
        ([, id, title], i) =>
          `<section id="${id}"><h2><a href="#${id}">${escape(title)}</a></h2>${items[i]}</section>`,
      )
      .join(''),
  );
}
