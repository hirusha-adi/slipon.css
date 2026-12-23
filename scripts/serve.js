import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFile, watch } from 'node:fs';
import { resolve, sep, extname } from 'node:path';

const types = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.webp': 'image/webp',
  '.png': 'image/png',
};
const dev = process.argv.includes('--watch');
const build = () => {
  execFileSync(process.execPath, ['scripts/build.js', '--dev'], { stdio: 'inherit' });
  execFileSync(process.execPath, [
    process.env.npm_execpath,
    'pack',
    '--silent',
    '--ignore-scripts',
    '--pack-destination',
    '.tmp/dev',
  ]);
};
if (dev) {
  build();
  let timer;
  for (const directory of ['src', 'site', 'scripts']) {
    watch(directory, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          build();
        } catch {
          console.error('Build failed. Waiting for an edit.');
        }
      }, 130);
    });
  }
}
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  const missing = () => res.writeHead(404).end('Not found');
  let path;
  try {
    path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    return missing();
  }
  if (path.includes('\0')) return missing();
  const fixture = path.startsWith('/tests/fixtures/');
  const root = resolve(fixture ? 'tests/fixtures' : dev ? '.tmp/dev' : '_build');
  if (path.endsWith('/')) path += 'index.html';
  const file = resolve(root, '.' + (fixture ? path.slice('/tests/fixtures'.length) : path));
  if (!file.startsWith(root + sep)) return missing();
  readFile(file, (err, data) => {
    if (err) return missing();
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => console.log('SlipOn · http://127.0.0.1:' + port));
