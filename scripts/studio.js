import {
  panel,
  icon,
  choices,
  swatches,
  themes,
  titleCase,
  snippet,
  escape,
  repo,
} from './shared.js';
import { heading } from './guide.js';
import { catalog } from './catalog.js';

export const examplesList = [
  [
    'dashboard',
    'Relay',
    'A project tracker with filters, editable tasks, progress totals and local storage.',
    'Cobalt',
  ],
  [
    'journal',
    'Fieldwork Journal',
    'An illustrated mountain essay written in classless HTML. Read it with JavaScript off.',
    'Neutral',
  ],
  [
    'workshop',
    'Type Day',
    'A design conference planner with schedule conflict checks and calendar export.',
    'Grove',
  ],
];
export function examples() {
  return (
    heading(
      'Examples',
      'Explore three sites built with one stylesheet. Each includes a full set of HTML elements in its own theme.',
    ) +
    `<div class="sites">${examplesList
      .map(
        ([id, name, desc, theme]) => `<article>
 <a href="examples/${id}.html" aria-label="Open ${name}" class="thumb">
 <iframe aria-hidden="true" tabindex="-1" inert title="${name} preview" loading="lazy" src="examples/${id}.html"></iframe>
 </a>
 <div class="site-caption">
 <div class="spread"><h2><a href="examples/${id}.html">${name} ${icon('ArrowUpRight', 18)}</a></h2><span class="so-badge">${theme}</span></div>
 <p>${desc}</p>
 <div class="spread">
 <a href="examples/${id}.html#elements" class="view-source" aria-label="All elements in ${name}">${icon('List', 16)} All elements</a>
 <a href="${repo}/blob/main/site/examples/${id}.html" class="view-source" aria-label="View source for ${name}">${icon('CodeXml', 16)} View source</a>
 </div>
 </div>
 </article>`,
      )
      .join('')}</div>
 <p class="examples-foot">Try the <a href="index.html#compare">before and after demo</a> to see how a single link changes a plain form.</p>`
  );
}

export function themePage() {
  return (
    heading(
      'Themes',
      'Try a palette on a working interface. Change the appearance, spacing and corners, then copy the settings into your page.',
    ) +
    `<div data-palette class="studio">
 <div class="studio-controls">
 <div class="spread"><strong>Customize</strong><button id="restore" class="so-ghost so-small">${icon('RotateCcw', 14)} Reset</button></div>
 <div class="spread palette-name">Palette <span id="palette-label">Cobalt</span></div>${swatches('cobalt')}
 <label>Appearance<select id="appearance"><option value="auto">System</option><option value="light" selected>Light</option><option value="dark">Dark</option></select></label>
 <label>Density<select id="density"><option value="default">Comfortable</option><option value="compact">Compact</option></select></label>
 <label>Corner radius <output id="radius-label" for="radius">8px</output><input id="radius" type="range" min="0" max="16" value="8"></label>
 <hr>
 <a href="#configuration" class="so-button so-outline">${icon('CodeXml', 17)} View settings</a>
 </div>
 <div>
 <div class="theme-sample" data-sample data-theme="cobalt" data-mode="light">
 <div class="theme-layout">
 <article><hgroup><h2>Workspace</h2><p>Set your project defaults.</p></hgroup>
 <form><label>Name<input value="Studio North"></label>
 <label>Default view<select>${choices(['Board', 'List', 'Calendar'])}</select></label>
 <label><input type="checkbox" role="switch" checked> Weekly email</label>
 <div class="so-row"><button type="button" data-so-open="settings-preview">Review</button><button type="reset" class="so-outline">Reset form</button></div></form>
 <dialog id="settings-preview" aria-labelledby="review-title"><h3 id="review-title">Workspace preview</h3><p></p><button data-so-close>Close</button></dialog></article>
 <div class="so-stack">
 <article>
 <div class="spread"><h2>Onboarding</h2><span class="so-badge" data-tone="success">Active</span></div>
 <p class="so-muted" id="steps">2 of 3 tasks</p>
 <progress aria-labelledby="steps" value="2" max="3"></progress>
 <div id="tasks" class="so-stack"><label><input type="checkbox" checked> Choose a name</label>
 <label><input type="checkbox" checked> Pick a view</label><label><input type="checkbox"> Review settings</label></div>
 </article>
 <details open><summary>About this preview</summary><p>The surrounding documentation keeps its own theme. Changes here stay in this preview.</p></details>
 </div></div>
 <div class="token-strip">${['bg', 'surface', 'soft', 'line', 'muted', 'text', 'primary', 'accent'].map((t) => `<div><i style="background:var(--so-${t})"></i>${t}</div>`).join('')}</div>
 </div>
 <section id="configuration"><h2>Theme settings</h2><p>Use these attributes on your root HTML element. For a local theme, put them on any wrapper instead.</p>${snippet('', 'settings-code')}</section>
 </div></div>`
  );
}
const templates = [
  ['Settings form', panel],
  ...catalog
    .filter(([, id]) =>
      [
        'cards',
        'inputs',
        'switch',
        'accordion',
        'typography',
        'table',
        'progress',
        'navigation',
        'lists',
        'buttons',
        'badges',
        'code',
        'pickers',
        'callouts',
      ].includes(id),
    )
    .map(([, , title, , html]) => [
      title,
      '<main>\n' + html.replace(' data-so-sort', '').replaceAll('\n', '\n  ') + '\n</main>',
    ]),
];

export function playground() {
  return (
    heading(
      'Playground',
      'Edit ordinary HTML and see the result as you type. Switch off the stylesheet to compare with browser defaults.',
    ) +
    `<div class="play-controls spread">
 <div class="so-row"><label>Example <select id="starter">${choices(templates.map(([title]) => title))}</select></label>
 <label>Theme <select id="play-theme">${choices(Object.keys(themes).map(titleCase))}</select></label>
 <label>Mode <select id="play-mode">${choices(['Light', 'Dark', 'Auto'])}</select></label></div>
 <div class="so-row"><button class="so-outline" id="reset-editor">${icon('RotateCcw', 16)} Reset</button>
 <button id="export">${icon('Download', 16)} Save HTML</button></div>
 </div>
 <div class="play-area">
 <section><div class="pane-head spread"><label for="editor">${icon('CodeXml', 17)} HTML</label><button class="so-ghost so-small" data-so-copy="editor">${icon('Copy', 16)} Copy</button></div>
 <textarea wrap="off" rows="20" spellcheck="false" autocapitalize="off" autocomplete="off" id="editor">${escape(panel)}</textarea></section>
 <section><div class="pane-head spread"><strong>${icon('Eye', 17)} Preview</strong><label><input id="styled" type="checkbox" role="switch" checked> SlipOn.css</label></div>
 <iframe id="result" sandbox="" title="Live HTML preview" referrerpolicy="no-referrer"></iframe></section>
 </div><p class="play-note">Your HTML stays in this tab. The sandbox blocks scripts, forms and external resources. Exported files contain your markup and link to the pinned CSS when enabled.</p>
 ${templates.map(([, html]) => `<template class="starter">${escape(html)}</template>`).join('')}`
  );
}
