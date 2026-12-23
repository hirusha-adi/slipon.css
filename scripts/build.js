import { readFileSync, writeFileSync, cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { transformSync } from 'esbuild';
import { format } from 'prettier';

const read = (file) => readFileSync(file, 'utf8');
const { version } = JSON.parse(read('package.json'));
const banner = `/*! SlipOn.css v${version} | MIT | github.com/hirusha-adi/slipon.css */\n`;
const parts = ['tokens', 'base', 'controls', 'patterns', 'components', 'accessibility'];
const rules = parts.map((name) => read('src/' + name + '.css')).join('\n');
const css = await format('@layer slipon {\n' + rules + '\n}', {
  parser: 'css',
  singleQuote: true,
  printWidth: 100,
});
const js = read('src/slipon.js');
mkdirSync('dist', { recursive: true });
const bytes = {};
for (const [ext, source] of Object.entries({ css, js })) {
  const { code, warnings } = transformSync(source, {
    loader: ext,
    minify: true,
    charset: 'utf8',
    legalComments: 'none',
    ...(ext === 'js' ? { format: 'esm' } : {}),
  });
  if (warnings.length) throw Error(warnings.map((w) => w.text).join('\n'));
  writeFileSync('dist/slipon.' + ext, banner + source);
  writeFileSync('dist/slipon.min.' + ext, banner + code);
  bytes[ext] = gzipSync(banner + code, { level: 9 }).length;
  console.log(`slipon.min.${ext} · ${bytes[ext]} bytes gzipped`);
}
if (bytes.css > 12288 || bytes.js > 6144) throw Error('Compressed size budget exceeded');
rmSync('_build', { force: true, recursive: true });
cpSync('site', '_build', { recursive: true });
cpSync('dist', '_build/dist', { recursive: true });
for (const name of ['geist', 'geist-mono']) {
  const base = 'node_modules/@fontsource-variable/' + name;
  cpSync(base + '/files/' + name + '-latin-wght-normal.woff2', '_build/assets/' + name + '.woff2');
  cpSync(base + '/LICENSE', '_build/assets/' + name + '-license.txt');
}
cpSync('node_modules/lucide/LICENSE', '_build/assets/lucide-license.txt');
cpSync('LICENSE', '_build/LICENSE.txt');
writeFileSync('_build/.nojekyll', '');
if (existsSync('scripts/site.js')) {
  const { render } = await import('./site.js');
  for (const [name, html] of Object.entries(render({ version, bytes })))
    writeFileSync('_build/' + name + '.html', html);
}
