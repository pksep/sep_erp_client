import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { loadConfigFromFile } from 'vite';

test('development dependency cache follows the Bun lockfile and installed YUI bundle', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const loaded = await loadConfigFromFile(
    { command: 'serve', mode: 'development' },
    resolve(root, 'vite.config.mjs'),
    root
  );
  const fingerprint = createHash('sha256')
    .update(readFileSync(resolve(root, 'bun.lock')))
    .update(readFileSync(fileURLToPath(import.meta.resolve('@pksep/yui'))))
    .digest('hex')
    .slice(0, 16);

  // Обновление библиотеки без смены версии тоже должно сбрасывать старые иконки.
  assert.equal(
    loaded.config.cacheDir,
    resolve(root, 'node_modules/.vite', fingerprint)
  );
});

test('rebuilding a local YUI override invalidates the dependency cache', async t => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const localYui = mkdtempSync(resolve(tmpdir(), 'sep-yui-cache-'));
  const entry = resolve(localYui, 'dist/sep-yui.mjs');
  const previousPath = process.env.YUI_LOCAL_PATH;

  t.after(() => {
    if (previousPath === undefined) delete process.env.YUI_LOCAL_PATH;
    else process.env.YUI_LOCAL_PATH = previousPath;

    rmSync(localYui, { recursive: true, force: true });
  });
  mkdirSync(resolve(localYui, 'dist'));
  writeFileSync(entry, 'export const icons = {};');
  process.env.YUI_LOCAL_PATH = localYui;

  const before = await loadConfigFromFile(
    { command: 'serve', mode: 'development' },
    resolve(root, 'vite.config.mjs'),
    root
  );

  // Меняем только содержимое сборки, сохраняя путь, lockfile и версию пакета.
  writeFileSync(entry, 'export const icons = { folderLarge: "folder-large" };');
  const after = await loadConfigFromFile(
    { command: 'serve', mode: 'development' },
    resolve(root, 'vite.config.mjs'),
    root
  );

  assert.notEqual(after.config.cacheDir, before.config.cacheDir);
  assert.equal(
    after.config.resolve.alias.find(alias => alias.find.test?.('@pksep/yui'))
      .replacement,
    entry
  );
});
