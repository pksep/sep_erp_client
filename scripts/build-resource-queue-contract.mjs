import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  appendFileSync
} from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

// Временная локальная поставка нового контракта без публикации npm-пакета.
// Основа — точный установленный 0.0.597; остальные его экспорты сохраняются.
const clientRoot = fileURLToPath(new URL('../', import.meta.url));
const basePackage = process.argv[2];
if (!basePackage)
  throw new Error(
    'Передайте путь к исходному пакету @pksep/zod-shared 0.0.597'
  );
const metadata = JSON.parse(
  readFileSync(join(basePackage, 'package.json'), 'utf8')
);
if (metadata.name !== '@pksep/zod-shared' || metadata.version !== '0.0.597') {
  throw new Error('Ожидается исходный пакет @pksep/zod-shared 0.0.597');
}

const sharedDist = resolve(
  clientRoot,
  '../sep_erp_server/packages/zod-shared/dist'
);
const outputRoot = resolve(clientRoot, '../artifacts/resource-queue-contract');
mkdirSync(outputRoot, { recursive: true });
const staging = mkdtempSync(join(outputRoot, 'build-'));
const packageRoot = join(staging, 'package');
cpSync(basePackage, packageRoot, {
  recursive: true,
  filter: path => !path.endsWith('node_modules')
});
for (const extension of ['js', 'd.ts']) {
  const relative = `production-tasks/dto/resource-queue.dto.${extension}`;
  cpSync(join(sharedDist, relative), join(packageRoot, 'dist', relative));
}
// Ответы таблиц содержат отдельную отметку ручного положения, без смены типа расчёта.
const tableInterface = 'production-tasks/interfaces/production-tasks.d.ts';
cpSync(
  join(sharedDist, tableInterface),
  join(packageRoot, 'dist', tableInterface)
);
appendFileSync(
  join(packageRoot, 'dist/index.js'),
  '\nObject.assign(exports, require("./production-tasks/dto/resource-queue.dto"));\n'
);
appendFileSync(
  join(packageRoot, 'dist/index.d.ts'),
  '\nexport * from "./production-tasks/dto/resource-queue.dto";\n'
);
metadata.version = '0.0.597-resource-queue.1';
writeFileSync(
  join(packageRoot, 'package.json'),
  JSON.stringify(metadata, null, 2) + '\n'
);
const archive = join(staging, 'resource-queue.tgz');
execFileSync('tar', ['-czf', archive, '-C', staging, 'package']);
const bytes = readFileSync(archive);
const hash = createHash('sha256').update(bytes).digest('hex');
const filename = `zod-shared-resource-queue-${hash.slice(0, 16)}.tgz`;
const output = join(clientRoot, 'vendor', filename);
writeFileSync(output, bytes);
const clientPackagePath = join(clientRoot, 'package.json');
const clientPackage = JSON.parse(readFileSync(clientPackagePath, 'utf8'));
clientPackage.dependencies['@pksep/zod-shared'] = `file:vendor/${filename}`;
writeFileSync(clientPackagePath, JSON.stringify(clientPackage, null, 2) + '\n');
const manifestPath = join(clientRoot, 'vendor/manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
manifest.artifacts = manifest.artifacts.filter(
  entry => entry.name !== 'zod-shared-resource-queue'
);
manifest.artifacts.push({
  name: 'zod-shared-resource-queue',
  file: filename,
  sha256: hash,
  sourceRepository: 'pksep/sep_erp_server',
  sourceRevision: execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: resolve(sharedDist, '..')
  })
    .toString()
    .trim(),
  sourceDirty: Boolean(
    execFileSync('git', ['status', '--porcelain'], {
      cwd: resolve(sharedDist, '..')
    })
      .toString()
      .trim()
  ),
  basePackage: '@pksep/zod-shared@0.0.597',
  changedFiles: [
    'dist/production-tasks/dto/resource-queue.dto.js',
    'dist/production-tasks/dto/resource-queue.dto.d.ts',
    'dist/production-tasks/interfaces/production-tasks.d.ts',
    'dist/index.js',
    'dist/index.d.ts'
  ]
});
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(output);
