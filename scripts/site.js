import { examplesList, examples, themePage, playground } from './studio.js';
import { docs, components, searchEntries } from './guide.js';
import { readFileSync } from 'node:fs';
import { brand, repo, icon, panel } from './shared.js';
import { home, cards } from './home.js';

const pages = {
  docs: 'Docs',
  components: 'Components',
  themes: 'Themes',
  examples: 'Examples',
  playground: 'Playground',
};
const navLinks = (current) =>
  Object.entries(pages)
    .map(
      ([file, title]) =>
        `<a href="${file}.html" ${current === file ? 'aria-current="page"' : ''}>${title}</a>`,
    )
    .join('');
const shell = (name, main, search, version) => `<!doctype html>
<html lang="en" data-version="${version}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pages[name] ? pages[name] + ' · SlipOn.css' : 'SlipOn.css — Beautiful defaults for plain HTML'}</title>
<meta name="description" content="Style existing HTML with one classless stylesheet. Explore six palettes, components, working examples and a live HTML editor.">
<link rel="icon" type="image/svg+xml" href="assets/mark.svg">
<link rel="preload" as="font" href="assets/geist.woff2" type="font/woff2" crossorigin>
<script src="mode.js"></script><link rel="stylesheet" href="dist/slipon.min.css"><link rel="stylesheet" href="site.css">
<script type="module" src="site.js"></script>
</head><body class="page-${name}">
<a class="skip so-sr-only" href="#main">Skip to content</a>
<header class="mast"><div class="wrap">
${brand}<nav aria-label="Main">${navLinks(name)}</nav>
<div class="utilities"><button class="find so-outline" data-so-open="finder" aria-label="Search docs ⌘ K">${icon('Search', 16)}<span>Search docs</span><kbd aria-hidden="true">⌘ K</kbd></button>
<a href="${repo}" aria-label="GitHub repository" class="icon-btn github">${icon('Github', 19)}</a>
<button class="icon-btn so-ghost" id="mode" aria-label="Toggle dark mode"><span class="sun">${icon('Sun', 20)}</span><span class="moon">${icon('Moon', 19)}</span></button>
<button class="icon-btn so-ghost hamburger" aria-label="Open navigation" data-so-open="mobile">${icon('Menu', 20)}</button></div>
</div></header>
<dialog id="mobile" data-so-drawer aria-label="Navigation"><div class="spread">${brand}<button data-so-close class="icon-btn so-ghost" aria-label="Close navigation">${icon('X')}</button></div><nav aria-label="Mobile">${navLinks(name)}</nav></dialog>
<dialog id="finder" data-so-command data-so-shortcut="k" aria-label="Search documentation">
<input type="search" aria-label="Search" placeholder="Search docs, components and examples…" autofocus>
<div data-so-results>${[...Object.entries(pages).map(([file, t]) => [file + '.html', t, 'Page']), ...search].map(([url, t, group, keywords = '']) => `<a href="${url}" data-so-keywords="${keywords}">${icon(group === 'Components' ? 'Box' : 'FileText', 16)} ${t} <small>${group}</small></a>`).join('')}</div>
<p data-so-empty hidden>No matching pages.</p>
<footer><small>↑ ↓ to move · Enter to open</small><button class="so-ghost so-small" data-so-close>Close</button></footer></dialog>
<main id="main" class="wrap">${main}</main>
<footer class="foot"><div class="wrap spread"><span>SlipOn.css ${version} &nbsp;·&nbsp; <a href="LICENSE.txt">MIT License</a></span>
<div class="so-row"><a href="${repo}">GitHub</a><a href="${repo}/issues">Issues</a><a href="docs.html#release">Changelog</a></div></div></footer></body></html>`;
const standalone = (content, title, css = '', js = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="dist/slipon.min.css">
${css ? '<style>' + css + '</style>' : ''}
</head>
<body>
${content}
${js ? '<script type="module">' + js + '</script>' : ''}
</body></html>`;
export function render(options) {
  const get = (path) => readFileSync('site/' + path, 'utf8');
  const elements = readFileSync('scripts/example-elements.html', 'utf8');
  const pages = {
    index: home(options),
    docs: docs(options),
    components: components(),
    themes: themePage(),
    examples: examples(),
    playground: playground(),
  };
  const search = [
    ...searchEntries,
    ...examplesList.map(([file, title]) => ['examples/' + file + '.html', title, 'Examples']),
  ];
  return {
    ...Object.fromEntries(
      Object.entries(pages).map(([k, v]) => [k, shell(k, v, search, options.version)]),
    ),
    ...Object.fromEntries(
      examplesList.map(([name, , , theme]) => [
        'examples/' + name,
        get('examples/' + name + '.html').replace(
          '<!-- Include scripts/example-elements.html -->',
          () => elements.replaceAll('{{theme}}', theme),
        ),
      ]),
    ),
    elements: readFileSync('tests/fixtures/native.html', 'utf8').replace(
      'href="/dist',
      'href="dist',
    ),
    compare: standalone(panel, 'Project settings'),
    preview: standalone(
      '<main><h1 class="so-sr-only">SlipOn.css components</h1>' +
        cards().replaceAll('<h3', '<h2').replaceAll('</h3>', '</h2>') +
        '</main>',
      'SlipOn.css components',
      get('cards.css'),
      get('cards.js'),
    ),
  };
}
