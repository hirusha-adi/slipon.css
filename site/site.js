import './studio.js';
import './dist/slipon.min.js';
import './cards.js';

const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
const mode = document.getElementById('mode');
const comparison = document.querySelector('.compare iframe');
function sync() {
  const dark = (root.dataset.mode || (system.matches ? 'dark' : 'light')) === 'dark';
  mode.setAttribute('aria-pressed', String(dark));
  mode.setAttribute('aria-label', 'Switch to ' + (dark ? 'light' : 'dark') + ' mode');
  root.classList.toggle('dark', dark);
  if (comparison?.contentDocument?.documentElement)
    comparison.contentDocument.documentElement.dataset.mode = dark ? 'dark' : 'light';
}
mode.onclick = () => {
  root.dataset.mode = root.classList.contains('dark') ? 'light' : 'dark';
  try {
    localStorage.setItem('slipon-mode', root.dataset.mode);
  } catch {
    /* Session only. */
  }
  sync();
};
sync();
system.onchange = sync;
if (comparison) {
  const toggle = document.querySelector('#compare-switch');
  function compare() {
    sync();
    const css = comparison.contentDocument.querySelector('link[rel="stylesheet"]');
    if (css) css.disabled = !toggle.checked;
  }
  toggle.onchange = compare;
  comparison.addEventListener('load', compare);
  compare();
}
for (const group of document.querySelectorAll('[data-palette]')) {
  group.querySelectorAll('[data-swatch]').forEach(
    (button) =>
      (button.onclick = () => {
        group
          .querySelectorAll('[data-swatch]')
          .forEach((s) => s.setAttribute('aria-pressed', s === button));
        group.querySelector('[data-sample]').dataset.theme = button.dataset.swatch;
        group.dispatchEvent(new Event('palette'));
      }),
  );
}
const preview = document.getElementById('preview-code');
if (preview) {
  const source = await fetch('preview.html').then((response) => response.text());
  function write() {
    const base = 'https://hirusha-adi.github.io/slipon.css/';
    const html = source
      .replaceAll('href="dist/', 'href="' + base + 'dist/')
      .replaceAll('src="assets/', 'src="' + base + 'assets/')
      .replaceAll("'./dist/", "'" + base + 'dist/')
      .replace(
        '<html lang="en">',
        '<html lang="en" data-theme="' + document.querySelector('#live').dataset.theme + '">',
      );
    preview.textContent = html;
    document.querySelector('#source [download]').href =
      'data:text/html;charset=utf-8,' + encodeURIComponent(html);
  }
  write();
  document.querySelector('.preview').addEventListener('palette', write);
}

const jump = document.querySelector('#jump-section');
if (jump) {
  const links = Array.from(document.querySelectorAll('.sidebar a'));
  jump.addEventListener('change', () => {
    location.hash = jump.value;
  });
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  const update = () => {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const section = atEnd
      ? sections.at(-1)
      : sections.findLast((el) => el.getBoundingClientRect().top <= 115) || sections[0];
    if (jump.value === '#' + section.id && document.querySelector('.sidebar [aria-current]'))
      return;
    jump.value = '#' + section.id;
    for (const link of links) {
      if (link.hash === jump.value) {
        link.setAttribute('aria-current', 'location');
        const box = link.parentNode.getBoundingClientRect(),
          rect = link.getBoundingClientRect();
        if (rect.top < box.top || rect.bottom > box.bottom)
          link.parentNode.scrollTop += rect.top - box.top - 80;
      } else link.removeAttribute('aria-current');
    }
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}
