import { readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const routeSources = [
  resolve(projectRoot, 'src/router/routes.ts'),
  resolve(projectRoot, 'src/router/routes')
];
const accessMetaKeys = new Set(['permission', 'public', 'system']);

/**
 * Собирает TypeScript-файлы маршрутов без изменения проекта.
 * @param {string} source Путь к файлу или каталогу маршрутов.
 * @returns {string[]} Абсолютные пути найденных файлов.
 */
const collectRouteFiles = source => {
  // Один входной файл сразу включается в отчёт.
  if (extname(source) === '.ts') return [source];

  // Каталог обходится рекурсивно, чтобы учитывать модульные маршруты.
  return readdirSync(source, { withFileTypes: true }).flatMap(entry => {
    // Для каждого элемента вычисляется безопасный дочерний путь.
    const entryPath = join(source, entry.name);
    // Подкаталоги и TypeScript-файлы обрабатываются одинаковым сборщиком.
    if (entry.isDirectory()) return collectRouteFiles(entryPath);
    // Файлы других форматов не относятся к декларациям маршрутов.
    return extname(entry.name) === '.ts' ? [entryPath] : [];
  });
};

/**
 * Возвращает статическое имя свойства объектного литерала.
 * @param {import('typescript').ObjectLiteralElementLike} property Свойство объекта.
 * @returns {string | null} Имя свойства или null для вычисляемого выражения.
 */
const getPropertyName = property => {
  // Свойства без имени не участвуют в проверке route meta.
  if (!property.name) return null;
  // Обычные идентификаторы и строковые ключи имеют доступное поле text.
  return 'text' in property.name ? String(property.name.text) : null;
};

/**
 * Находит именованное свойство внутри объектного литерала.
 * @param {import('typescript').ObjectLiteralExpression} objectLiteral Объект маршрута.
 * @param {string} propertyName Искомое имя свойства.
 * @returns {import('typescript').ObjectLiteralElementLike | undefined} Найденное свойство.
 */
const findProperty = (objectLiteral, propertyName) =>
  objectLiteral.properties.find(
    property => getPropertyName(property) === propertyName
  );

/**
 * Проверяет наличие явной политики доступа в meta маршрута.
 * @param {import('typescript').ObjectLiteralExpression} routeObject Объект маршрута.
 * @returns {boolean} true, если маршрут покрыт новой политикой.
 */
const hasAccessMeta = routeObject => {
  // Сначала извлекается свойство meta самого маршрута.
  const metaProperty = findProperty(routeObject, 'meta');
  // Сокращённые и вычисляемые meta нельзя проверить статически.
  if (!metaProperty || !('initializer' in metaProperty)) return false;
  // Для отчёта учитываются только объектные литералы meta.
  if (!ts.isObjectLiteralExpression(metaProperty.initializer)) return false;
  // Любой из ключей permission/public/system считается явным решением.
  return metaProperty.initializer.properties.some(property =>
    accessMetaKeys.has(getPropertyName(property) ?? '')
  );
};

/**
 * Возвращает понятный идентификатор маршрута для отчёта.
 * @param {import('typescript').ObjectLiteralExpression} routeObject Объект маршрута.
 * @returns {string} Имя, путь либо позиция объекта.
 */
const describeRoute = routeObject => {
  // Имя предпочтительнее пути, поскольку оно стабильно для навигации Vue Router.
  const nameProperty = findProperty(routeObject, 'name');
  // Литеральное имя выводится без синтаксических кавычек.
  if (
    nameProperty &&
    'initializer' in nameProperty &&
    ts.isStringLiteral(nameProperty.initializer)
  ) {
    return nameProperty.initializer.text;
  }

  // Для безымянных страниц используется литеральный путь.
  const pathProperty = findProperty(routeObject, 'path');
  // Нелитеральный путь заменяется нейтральным обозначением.
  if (
    pathProperty &&
    'initializer' in pathProperty &&
    ts.isStringLiteral(pathProperty.initializer)
  ) {
    return pathProperty.initializer.text || '(index)';
  }

  // Объекты без имени и пути всё равно остаются видимыми в отчёте.
  return '(anonymous route)';
};

/**
 * Анализирует один route-файл и возвращает страницы с component.
 * @param {string} filePath Абсолютный путь к исходному файлу.
 * @returns {{ file: string, route: string, covered: boolean }[]} Результаты проверки.
 */
const inspectRouteFile = filePath => {
  // Исходник читается только для статического анализа.
  const sourceText = readFileSync(filePath, 'utf8');
  // TypeScript AST позволяет не зависеть от форматирования кода.
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  // Результаты одного файла накапливаются отдельно.
  const results = [];

  /**
   * Обходит AST и фиксирует объектные литералы страниц.
   * @param {import('typescript').Node} node Текущий узел AST.
   * @returns {void}
   */
  const visit = node => {
    // Маршрутом страницы считается конечный объект с component без дочерних routes.
    if (
      ts.isObjectLiteralExpression(node) &&
      findProperty(node, 'component') &&
      !findProperty(node, 'children')
    ) {
      // В отчёт записывается относительный путь, идентификатор и статус покрытия.
      results.push({
        file: relative(projectRoot, filePath).replaceAll('\\', '/'),
        route: describeRoute(node),
        covered: hasAccessMeta(node)
      });
    }
    // Дочерние узлы проверяются теми же правилами.
    ts.forEachChild(node, visit);
  };

  // Обход начинается с корня исходного файла.
  visit(sourceFile);
  // Найденные страницы передаются в общий отчёт.
  return results;
};

const routeFiles = routeSources.flatMap(collectRouteFiles);
const routes = routeFiles.flatMap(inspectRouteFile);
const uncoveredRoutes = routes.filter(route => !route.covered);
const coveredCount = routes.length - uncoveredRoutes.length;

console.log(`Маршруты с явной политикой: ${coveredCount}/${routes.length}`);

if (uncoveredRoutes.length) {
  console.log('Маршруты без permission/public/system (доступны по умолчанию):');
  console.table(uncoveredRoutes);
} else {
  console.log('Все статически объявленные страницы имеют явную политику доступа.');
}

// Отчёт намеренно не блокирует сборку: новые страницы доступны по умолчанию.
process.exitCode = 0;
