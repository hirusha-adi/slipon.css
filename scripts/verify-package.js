import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync, transformSync } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// Keep this independent of package.json's files globs. A new file in a shipped
// directory should be a deliberate change to the public package.
const expected = [
  'CHANGELOG.md',
  'LICENSE',
  'README.md',
  'package.json',
  'docs/enhancements.md',
  'dist/slipon.css',
  'dist/slipon.min.css',
  'dist/slipon.js',
  'dist/slipon.min.js',
  'src/accessibility.css',
  'src/base.css',
  'src/components.css',
  'src/controls.css',
  'src/patterns.css',
  'src/tokens.css',
  'src/slipon.js',
].sort();

function npm(cwd, ...args) {
  // Reuse the invoking npm CLI, including on Windows where npm is a .cmd shim.
  const cli = process.env.npm_execpath;
  const [file, ...prefix] = cli ? [process.execPath, cli] : ['npm'];
  return execFileSync(file, [...prefix, ...args, '--offline', '--ignore-scripts'], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
}

function verifyContents(consumer) {
  assert.equal(manifest.name, 'slipon.css');
  assert.equal(manifest.type, 'module');
  assert.equal(manifest.license, 'MIT');
  assert.equal(manifest.main, './dist/slipon.css');
  assert.equal(manifest.style, manifest.main);
  assert.equal(manifest.unpkg, 'dist/slipon.min.css');
  assert.equal(manifest.jsdelivr, manifest.unpkg);
  for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
    assert.deepEqual(Object.keys(manifest[field] ?? {}), [], 'Unexpected ' + field);
  }
  for (const hook of ['preinstall', 'install', 'postinstall']) {
    assert.ok(!manifest.scripts?.[hook], 'Unexpected install hook ' + hook);
  }

  // npm 12 keys the pack report by package name. Earlier versions use an array.
  const reports = Object.values(
    JSON.parse(npm(root, 'pack', '--json', '--pack-destination', consumer)),
  );
  assert.equal(reports.length, 1);
  const [{ filename, files, id }] = reports;
  assert.equal(id, manifest.name + '@' + manifest.version);
  assert.equal(filename, basename(filename));
  assert.equal(filename, manifest.name + '-' + manifest.version + '.tgz');
  assert.deepEqual(files.map((file) => file.path).sort(), expected);

  writeFileSync(join(consumer, 'package.json'), '{"private":true,"type":"module"}\n');
  npm(
    consumer,
    'install',
    '--no-audit',
    '--no-fund',
    '--no-save',
    '--no-package-lock',
    './' + filename,
  );
  const installed = join(consumer, 'node_modules', manifest.name);
  for (const path of expected) {
    const bytes = readFileSync(join(installed, path));
    assert.ok(
      bytes.length && bytes.equals(readFileSync(join(root, path))),
      'File mismatch ' + path,
    );
  }

  // A stale minified file can pass a byte comparison with the checkout.
  const banner =
    '/*! SlipOn.css v' + manifest.version + ' | MIT | github.com/hirusha-adi/slipon.css */\n';
  for (const loader of ['css', 'js']) {
    const source = readFileSync(join(installed, 'dist/slipon.' + loader), 'utf8');
    const minified = readFileSync(join(installed, 'dist/slipon.min.' + loader), 'utf8');
    assert.ok(source.startsWith(banner), 'Missing version banner in ' + loader);
    const result = transformSync(source, {
      loader,
      minify: true,
      legalComments: 'none',
      charset: 'utf8',
      ...(loader === 'js' ? { format: 'esm' } : {}),
    });
    assert.deepEqual(result.warnings, []);
    assert.ok(minified === banner + result.code, 'Stale minified ' + loader);
  }
  return id;
}

function verifyConsumer(consumer) {
  const entries = {
    'root.css': '@import "slipon.css";',
    'small.css': '@import "slipon.css/slipon.min.css";',
    'app.js': 'import "slipon.css/slipon.css"; export { enhance, toast } from "slipon.css/js";',
  };
  for (const [name, code] of Object.entries(entries)) writeFileSync(join(consumer, name), code);
  const { metafile, warnings } = buildSync({
    absWorkingDir: consumer,
    entryPoints: Object.keys(entries),
    bundle: true,
    format: 'esm',
    metafile: true,
    outdir: 'bundle',
  });
  assert.deepEqual(warnings, []);
  for (const [output, source] of Object.entries({
    'root.css': 'slipon.css',
    'small.css': 'slipon.min.css',
    'app.css': 'slipon.css',
    'app.js': 'slipon.js',
  })) {
    const bundle = metafile.outputs['bundle/' + output];
    const input = bundle?.inputs['node_modules/slipon.css/dist/' + source];
    assert.ok(input?.bytesInOutput > 0, output + ' did not include ' + source);
    assert.deepEqual(bundle.imports, [], 'Unresolved imports in ' + output);
  }

  // Import in a fresh Node process with no DOM. Client functions run only in a browser.
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '--eval',
      `import assert from 'node:assert/strict';
    for (const entry of ['slipon.css/js', 'slipon.css/dist/slipon.min.js', './bundle/app.js']) {
      const api = await import(entry);
      assert.equal(typeof api.enhance, 'function', entry);
      assert.equal(typeof api.toast, 'function', entry);
    }`,
    ],
    { cwd: consumer, stdio: 'inherit' },
  );
}

const consumer = mkdtempSync(join(tmpdir(), 'slipon-consumer-'));
try {
  const id = verifyContents(consumer);
  verifyConsumer(consumer);
  console.log(
    'Verified ' + id + ' • offline install, package contents, CSS bundles and server imports',
  );
} finally {
  rmSync(consumer, { recursive: true, force: true, maxRetries: 3 });
}
