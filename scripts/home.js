import { icon, choices, swatches, snippet, panel, escape } from './shared.js';
import { art } from './art.js';

const members = [
  ['Olivia Martin', 'olivia', 'Admin'],
  ['Jackson Lee', 'jackson', 'Editor'],
  ['Sofia Davis', 'sofia', 'Viewer'],
];
const roles = ['Admin', 'Editor', 'Viewer'];
const notices = [
  ['Mail', 'Email alerts', 'Receive activity summaries.'],
  ['Bell', 'Push notifications', 'Get updates on your device.'],
  ['MessageSquare', 'Comments', 'When someone mentions you.'],
];
export function cards() {
  return `<div class="showcase">
 <article class="team">
 <div class="spread"><h3>Team members</h3><button class="so-outline so-small" data-so-open="invite">${icon('Plus', 15)} Add</button></div>
 <div id="members">${members
   .map(
     ([name, mail, role], i) => `<div class="member">
 <img src="assets/portrait-${i + 1}.webp" class="so-avatar" alt="" width="38" height="38">
 <div><strong>${name}</strong><small>${mail}@example.com</small></div>
 <select aria-label="Role for ${name}">${choices(roles, role)}</select></div>`,
   )
   .join('')}</div>
 <dialog id="invite" aria-labelledby="invite-title"><h3 id="invite-title">Add team member</h3>
 <p>This interactive preview keeps changes on this page.</p>
 <form id="member-form"><label>Name<input required autofocus name="person" maxlength="35" pattern=".*\\S.*"></label>
 <label>Email<input required type="email" name="email" maxlength="80"></label>
 <label>Role<select name="role">${choices(roles, 'Editor')}</select></label>
 <footer><button type="button" class="so-outline" data-so-close>Cancel</button><button>Add member</button></footer></form></dialog></article>
 <article class="metrics"><div class="spread"><h3>Total revenue</h3><select aria-label="Revenue period" id="range">${choices(['Last 7 days', 'Last 30 days', 'Last 90 days'], 'Last 30 days')}</select></div>
 <div class="metric"><strong id="counter">$24,860</strong><span data-tone="success" class="so-badge">${icon('TrendingUp', 14)} <span id="trend">12.5%</span></span></div>
 <svg class="chart" viewBox="0 0 320 100" preserveAspectRatio="none" role="img" aria-label="Revenue trend">
 <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs>
 <path d="M0 20H320 M0 55H320 M0 90H320" stroke="var(--so-line)" stroke-dasharray="3 4"/>
 <path id="chart-fill" fill="url(#wash)"/>
 <path id="chart-line" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
 </svg>
 <div id="axis" class="spread"></div></article>
 <article class="notices"><div class="spread"><h3>Notifications</h3>${icon('Bell', 18)}</div>
 ${notices.map(([symbol, text, description], i) => `<label class="notice">${icon(symbol, 19)}<span>${text}<small>${description}</small></span><input role="switch" type="checkbox"${i !== 1 ? ' checked' : ''}></label>`).join('')}</article>
 </div>`;
}
export function home({ version }) {
  return `<div class="hero">
 <div class="intro">
 <a href="docs.html#release" class="update"><span class="version">v${version}</span> What's new ${icon('ArrowUpRight', 14)}</a>
 <h1>Beautiful defaults<br>for plain HTML<span>.</span></h1>
 <p>A classless CSS framework that turns plain HTML into polished interfaces with one stylesheet.</p>
 <div class="so-row actions"><a href="docs.html" class="so-button">Get started ${icon('ArrowRight', 17)}</a><a href="dist/slipon.min.css" download class="so-button so-outline">${icon('Download', 17)} Download CSS</a></div>
 </div>${art}</div>
 <section aria-label="Component preview" class="preview" data-palette>
 <h2 class="so-sr-only">Component preview</h2><div class="spread toolbar">
 <div data-so-tabs aria-label="Preview display">
 <button aria-controls="live">${icon('Eye', 16)} Preview</button>
 <button aria-controls="source">${icon('CodeXml', 16)} HTML</button>
 </div>
 <div class="theme-tools">${swatches()}<a class="icon-btn" href="themes.html" aria-label="Customize theme" data-so-tooltip="Customize theme">${icon('SlidersHorizontal', 17)}</a></div>
 </div>
 <div id="live" data-sample data-theme="neutral">${cards()}</div>
 <div id="source"><p>Complete, runnable HTML for these three examples, including the chart and local interactions.</p>${snippet('', 'preview-code')}<a href="preview.html" download="slipon-preview.html" class="so-button so-outline">${icon('Download', 16)} Save example</a></div>
 </section>
 <section class="compare" id="compare"><div><span class="eyebrow">Before &amp; after</span><h2>Same markup.<br>One line of CSS.</h2><p>Try changing a field, then switch the stylesheet off and on. The same HTML and your edits stay in place.</p>
 <label><input id="compare-switch" type="checkbox" role="switch" checked> Apply SlipOn.css</label>
 <details><summary>View HTML</summary><pre tabindex="0"><code>${escape(panel)}</code></pre></details></div>
 <iframe title="Before and after stylesheet comparison" src="compare.html"></iframe>
 </section>
 <section class="next-links"><h2>Explore SlipOn.css</h2><div class="so-grid">
 ${[
   ['Blocks', 'Components', 'Try controls, overlays and navigation.'],
   ['SwatchBook', 'Themes', 'Customize and export a palette.'],
   ['CodeXml', 'Playground', 'Bring your own HTML.'],
 ]
   .map(
     ([s, t, body]) =>
       `<a class="so-card" href="${t.toLowerCase()}.html">${icon(s, 22)}<strong>${t} ${icon('ArrowUpRight', 16)}</strong><small>${body}</small></a>`,
   )
   .join('')}</div></section>`;
}
