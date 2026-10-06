import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  CrmPackageArtifact,
  CrmConsumerPackage
} from './interface/crm-artifact';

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

/** Rejects stale installed output after refreshing a same-version file archive. */
function verifyInstalled(
  sourceFile: string,
  consumer: string,
  packageName: string,
  file: string
): void {
  const installed = resolve(consumer, 'node_modules', packageName, file);
  if (!readFileSync(sourceFile).equals(readFileSync(installed))) {
    throw new Error(
      `Installed ${packageName} does not match its canonical build`
    );
  }
}

const manifests = new Map<string, CrmPackageArtifact[]>();

/** Pins a content-addressed archive in the existing dependency table. */
function updateDependency(
  consumer: string,
  packageName: string,
  filename: string
): void {
  const path = resolve(consumer, 'package.json');
  const value = JSON.parse(readFileSync(path, 'utf8')) as CrmConsumerPackage;
  let found = false;
  for (const dependencies of [value.dependencies, value.devDependencies]) {
    if (dependencies && packageName in dependencies) {
      dependencies[packageName] = `file:vendor/${filename}`;
      found = true;
    }
  }
  if (!found) throw new Error(`Missing consumer dependency ${packageName}`);

  writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
}

/** Packages canonical built output for private, reproducible cross-repository use. */
function pack(
  source: string,
  repository: string,
  name: string,
  consumers: string[]
): void {
  const stagingFilename = `${name}.tgz`;
  const output = resolve(erpClient, '.crm-package-staging');
  mkdirSync(output, { recursive: true });
  run(
    'bun',
    [
      'pm',
      'pack',
      '--ignore-scripts',
      '--filename',
      resolve(output, stagingFilename),
      '--quiet'
    ],
    source
  );
  const artifact = readFileSync(resolve(output, stagingFilename));
  const sha256 = createHash('sha256').update(artifact).digest('hex');
  const filename = `${name}-${sha256.slice(0, 16)}.tgz`;
  const packageName = (
    JSON.parse(
      readFileSync(resolve(source, 'package.json'), 'utf8')
    ) as CrmConsumerPackage
  ).name;
  const metadata: CrmPackageArtifact = {
    name,
    file: filename,
    sha256,
    sourceRepository: repository,
    sourceRevision: git(['rev-parse', 'HEAD'], source),
    sourceDirty: git(['status', '--porcelain'], source).length > 0
  };
  for (const consumer of consumers) {
    const vendor = resolve(consumer, 'vendor');
    mkdirSync(vendor, { recursive: true });
    copyFileSync(resolve(output, stagingFilename), resolve(vendor, filename));
    updateDependency(consumer, packageName, filename);
    // Only this package's generated archives are retired; other vendor files remain.
    const ownArchive = new RegExp(`^${name}(?:-[a-f0-9]{16})?\\.tgz$`);
    for (const previous of readdirSync(vendor)) {
      if (previous === filename || !ownArchive.test(previous)) continue;
      const target = resolve(vendor, previous);
      if (dirname(target) !== vendor) throw new Error('Archive outside vendor');
      unlinkSync(target);
    }
    const entries = manifests.get(consumer) || [];
    entries.push(metadata);
    manifests.set(consumer, entries);
  }
}

if (process.argv.includes('--verify-only')) {
  verifyArtifacts();
  process.exit(0);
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
// The content hash changes the dependency path, avoiding stale same-version caches.
run('bun', ['install', '--ignore-scripts'], crmClient);
verifyInstalled(
  resolve(crmServer, 'packages/crm-contracts/dist/domain.js'),
  crmClient,
  '@pksep/crm-contracts',
  'dist/domain.js'
);
verifyInstalled(
  resolve(erpClient, 'packages/erp-widgets/dist/erp-widgets.js'),
  crmClient,
  '@pksep/erp-widgets',
  'dist/erp-widgets.js'
);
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

/** Verifies canonical outputs without reinstalling or rebuilding packages. */
function verifyArtifacts(): void {
  for (const consumer of [crmClient, erpClient]) {
    verifyInstalled(
      resolve(crmServer, 'packages/crm-contracts/dist/domain.js'),
      consumer,
      '@pksep/crm-contracts',
      'dist/domain.js'
    );
  }
  for (const consumer of [crmClient, smartpress]) {
    verifyInstalled(
      resolve(erpClient, 'packages/erp-widgets/dist/erp-widgets.js'),
      consumer,
      '@pksep/erp-widgets',
      'dist/erp-widgets.js'
    );
  }
  verifyInstalled(
    resolve(crmClient, 'dist/crm-client.js'),
    erpClient,
    '@pksep/crm-client',
    'dist/crm-client.js'
  );
  verifyInstalled(
    resolve(erpServer, 'packages/zod-shared/dist/crm-comment/index.js'),
    erpClient,
    '@pksep/zod-shared',
    'dist/crm-comment/index.js'
  );
}

verifyArtifacts();
