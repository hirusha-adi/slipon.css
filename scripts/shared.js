import hljs from 'highlight.js/lib/core';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import javascript from 'highlight.js/lib/languages/javascript';

hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('javascript', javascript);

function colorize(text, id) {
  if (!text || id === 'install') return escape(text);
  const language = ['bundler', 'esm'].includes(id)
    ? 'javascript'
    : ['variables', 'cascade-code'].includes(id)
      ? 'css'
      : 'xml';
  return hljs.highlight(text, { language }).value;
}
import { createRequire } from 'node:module';
import { siGithub } from 'simple-icons';
import { stamp } from './art.js';

const { icons } = createRequire(import.meta.url)('lucide');
export function icon(name, size = 18) {
  const attr = `width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"`;
  if (name === 'Github')
    return `<svg ${attr} fill="currentColor"><path d="${siGithub.path}"/></svg>`;
  if (!icons[name]) throw Error('Missing icon: ' + name);
  return `<svg ${attr} fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75">${icons[
    name
  ]
    .map(
      ([tag, atts]) =>
        `<${tag} ${Object.entries(atts)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ')}/>`,
    )
    .join('')}</svg>`;
}
export const repo = 'https://github.com/hirusha-adi/slipon.css';
export const brand = `<a class="brand" href="index.html"><svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true" fill="currentColor"><path d="${stamp}"/></svg><span>SlipOn<span>.css</span></span></a>`;
export const themes = {
  neutral: '#252529',
  cobalt: '#4069f4',
  grove: '#259566',
  iris: '#9363df',
  ember: '#f2622b',
  sand: '#b79153',
};
export const titleCase = (name) => name.charAt(0).toUpperCase() + name.slice(1);
export const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const copy = (id, label = 'Copy code') =>
  `<button class="icon-btn so-ghost copy" data-so-copy="${id}" aria-label="${label}" data-so-tooltip="${label}">${icon('Copy', 16)}</button>`;
export const snippet = (text, id) =>
  `<div class="snippet"><pre tabindex="0"><code id="${id}">${colorize(text, id)}</code></pre>${copy(id)}</div>`;
export const swatches = (current = 'neutral') =>
  `<div class="swatches" role="group" aria-label="Theme palette">${Object.entries(themes)
    .map(
      ([theme, color]) =>
        `<button type="button" aria-label="${titleCase(theme)}" aria-pressed="${theme === current}" data-swatch="${theme}" data-so-tooltip="${titleCase(theme)}" style="--swatch:${color}"></button>`,
    )
    .join('')}</div>`;
export const choices = (items, selected = items[0]) =>
  items.map((s) => `<option${s === selected ? ' selected' : ''}>${s}</option>`).join('');
export const panel = `<main>
  <article>
    <h1>Project settings</h1>
    <p>Choose who can view your workspace.</p>
    <form>
      <label>Project name
        <input name="project" value="Field notes">
      </label>
      <label>Visibility
        <select name="visibility">
          <option>Team only</option>
          <option>Everyone</option>
        </select>
      </label>
      <label><input type="checkbox" checked> Weekly summary</label>
      <button type="reset">Reset settings</button>
    </form>
  </article>
</main>`;
