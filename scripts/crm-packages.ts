import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CrmPackageArtifact } from './interface/crm-artifact';

const erpClient = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [crmServer, crmClient, smartpress, erpServer] = process.argv
  .slice(2)
  .map(value => resolve(value));
if (!crmServer || !crmClient || !smartpress || !erpServer) {
  throw new Error(
    'Usage: bun scripts/crm-packages.ts <crm-server> <crm-client> <sp-client> <erp-server>'
  );
}

/** Runs a fixed executable without interpolating paths into a shell command. */
function run(executable: string, args: string[], cwd: string): void {
  const result = spawnSync(executable, args, {
    cwd,
    stdio: 'inherit',
    shell: false
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${executable} failed in ${cwd}`);
}

/** Reads only the requested Git metadata, never credentials or local environment. */
function git(args: string[], cwd: string): string {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    shell: false
  });
  if (result.status !== 0)
    throw new Error('Cannot read package source revision');

  return result.stdout.trim();
}

const manifests = new Map<string, CrmPackageArtifact[]>();

/** Packages canonical built output for private, reproducible cross-repository use. */
function pack(
  source: string,
  repository: string,
  name: string,
  consumers: string[]
): void {
  const filename = `${name}.tgz`;
  const output = resolve(erpClient, '.crm-package-staging');
  mkdirSync(output, { recursive: true });
  run(
    'bun',
    [
      'pm',
      'pack',
      '--ignore-scripts',
      '--filename',
      resolve(output, filename),
      '--quiet'
    ],
    source
  );
  const artifact = readFileSync(resolve(output, filename));
  const metadata: CrmPackageArtifact = {
    name,
    file: filename,
    sha256: createHash('sha256').update(artifact).digest('hex'),
    sourceRepository: repository,
    sourceRevision: git(['rev-parse', 'HEAD'], source),
    sourceDirty: git(['status', '--porcelain'], source).length > 0
  };
  for (const consumer of consumers) {
    mkdirSync(resolve(consumer, 'vendor'), { recursive: true });
    copyFileSync(
      resolve(output, filename),
      resolve(consumer, 'vendor', filename)
    );
    const entries = manifests.get(consumer) || [];
    entries.push(metadata);
    manifests.set(consumer, entries);
  }
}

run('bun', ['run', 'build:contracts'], crmServer);
run('bun', ['run', 'build'], resolve(erpClient, 'packages/erp-widgets'));
run(
  'node',
  ['node_modules/typescript/bin/tsc', '-b', 'packages/zod-shared', '--force'],
  erpServer
);
pack(
  resolve(crmServer, 'packages/crm-contracts'),
  'pksep/crm-server',
  'crm-contracts',
  [crmClient, erpClient]
);
pack(
  resolve(erpClient, 'packages/erp-widgets'),
  'pksep/sep_erp_client',
  'erp-widgets',
  [crmClient, smartpress]
);
pack(
  resolve(erpServer, 'packages/zod-shared'),
  'pksep/sep_erp_server',
  'zod-shared-crm',
  [erpClient]
);
run('bun', ['install', '--ignore-scripts'], crmClient);
run('bun', ['run', 'build'], crmClient);
pack(crmClient, 'pksep/crm-client', 'crm-client', [erpClient]);
for (const [consumer, artifacts] of manifests) {
  writeFileSync(
    resolve(consumer, 'vendor/manifest.json'),
    JSON.stringify({ artifacts }, null, 2) + '\n'
  );
}
run('bun', ['install', '--ignore-scripts'], erpClient);
run('bun', ['install', '--ignore-scripts'], smartpress);
