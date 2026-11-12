import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Временная локальная поставка нового контракта без публикации npm-пакета.
// Основа — точный установленный 0.0.597; остальные его экспорты сохраняются.
const clientRoot = fileURLToPath(new URL('../', import.meta.url));
const basePackage = process.argv[2];
if (!basePackage) throw new Error('Передайте путь к исходному пакету @pksep/zod-shared 0.0.597');
const metadata = JSON.parse(readFileSync(join(basePackage, 'package.json'), 'utf8'));
if (metadata.name !== '@pksep/zod-shared' || metadata.version !== '0.0.597') {
  throw new Error('Ожидается исходный пакет @pksep/zod-shared 0.0.597');
}

const sharedDist = resolve(clientRoot, '../sep_erp_server/packages/zod-shared/dist');
const outputRoot = resolve(clientRoot, '../artifacts/resource-queue-contract');
mkdirSync(outputRoot, { recursive: true });
const staging = mkdtempSync(join(outputRoot, 'build-'));
const packageRoot = join(staging, 'package');
cpSync(basePackage, packageRoot, { recursive: true, filter: path => !path.endsWith('node_modules') });
for (const extension of ['js', 'd.ts']) {
  const relative = `production-tasks/dto/resource-queue.dto.${extension}`;
  cpSync(join(sharedDist, relative), join(packageRoot, 'dist', relative));
}
appendFileSync(join(packageRoot, 'dist/index.js'), '\nObject.assign(exports, require("./production-tasks/dto/resource-queue.dto"));\n');
appendFileSync(join(packageRoot, 'dist/index.d.ts'), '\nexport * from "./production-tasks/dto/resource-queue.dto";\n');
metadata.version = '0.0.597-resource-queue.0';
writeFileSync(join(packageRoot, 'package.json'), JSON.stringify(metadata, null, 2) + '\n');
const output = join(clientRoot, 'vendor/zod-shared-0.0.597-resource-queue.tgz');
execFileSync('tar', ['-czf', output, '-C', staging, 'package']);
console.log(output);
