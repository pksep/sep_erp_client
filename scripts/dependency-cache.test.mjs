import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { loadConfigFromFile } from 'vite';

test('development dependency cache follows the text Bun lockfile', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const loaded = await loadConfigFromFile(
    { command: 'serve', mode: 'development' },
    resolve(root, 'vite.config.mjs'),
    root
  );
  const fingerprint = createHash('sha256')
    .update(readFileSync(resolve(root, 'bun.lock')))
    .digest('hex')
    .slice(0, 16);

  // An archive/lockfile update must not reuse Vite 5's old bun.lockb-only cache.
  assert.equal(
    loaded.config.cacheDir,
    resolve(root, 'node_modules/.vite', fingerprint)
  );
});
