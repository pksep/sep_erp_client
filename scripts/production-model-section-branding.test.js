import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { compileTemplate, parse } from '@vue/compiler-sfc';
import ts from 'typescript';

/** Читает исходник из репозитория для проверки без запуска ERP. @returns {string} Исходник. */
function readSource(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
}

/** Находит именованное свойство TS/JS-объекта. @returns {import('typescript').PropertyAssignment | undefined} Свойство. */
function property(object, name) {
  return object.properties.find(
    item => ts.isPropertyAssignment(item) && item.name.getText() === name
  );
}

/** Находит объект с заданным строковым свойством в реальном файле маршрутов. @returns {import('typescript').ObjectLiteralExpression | undefined} Объект. */
function findObject(node, name, value) {
  if (ts.isObjectLiteralExpression(node)) {
    const initializer = property(node, name)?.initializer;

    if (
      initializer &&
      ts.isStringLiteral(initializer) &&
      initializer.text === value
    )
      return node;
  }

  return ts.forEachChild(node, child => findObject(child, name, value));
}

const menu = parse(readSource('src/components/MenuLeft.vue')).descriptor;
const page = parse(
  readSource('src/views/ProductionModel/ProductionModel.vue')
).descriptor;
const routeFile = ts.createSourceFile(
  'routes.ts',
  readSource('src/router/routes.ts'),
  ts.ScriptTarget.Latest,
  true
);
const route = findObject(routeFile, 'name', 'production-model');
const icon = menu.template.content.match(
  /<svg\s+v-else-if="item.name === 'production-model'"[\s\S]*?<\/svg>/
)?.[0];

test('заголовок страницы, вкладки и хлебных крошек называется «Симуляция»', () => {
  assert.match(page.template.content, /<template #title>Симуляция<\/template>/);
  const meta = property(route, 'meta').initializer;

  assert.equal(property(meta, 'title').initializer.text, 'Симуляция');
});

test('название меню обновлено в обеих локализациях без смены ключа', () => {
  assert.match(readSource('src/langs/ru.js'), /productionModel: 'Симуляция'/);
  assert.match(readSource('src/langs/en.js'), /productionModel: 'Simulation'/);
  assert.match(
    readSource('src/extensions/items/use-menu-items.ts'),
    /label: 'leftMenu.productionModel'/
  );
});

test('маршрут, компонент и права доступа раздела не изменились', () => {
  assert.equal(property(route, 'path').initializer.text, 'production-model');
  assert.match(
    property(route, 'component').getText(),
    /@\/views\/ProductionModel\/ProductionModel.vue/
  );
  const permission = property(
    property(route, 'meta').initializer,
    'permission'
  ).initializer;

  assert.equal(
    property(permission, 'resource').initializer.text,
    'production.overview'
  );
  assert.equal(property(permission, 'action').initializer.text, 'view');
  assert.match(
    menu.scriptSetup.content,
    /permissionsStore.canRequirement\(item.permission\)/
  );
});

test('геометрия и толщина линий совпадают с приложенным Icon.svg', () => {
  assert.ok(icon);
  const path = icon.match(/\sd="([^"]+)"/)[1];

  assert.equal(
    createHash('sha256').update(path).digest('hex'),
    '8df268b98ec093349fc12d7cf9faae7899219bde5f217ea54f9e436ab3ed432d'
  );
  assert.match(icon, /viewBox="0 0 24 24"/);
  assert.match(icon, /stroke-width="0.868421"/);
  assert.match(icon, /stroke-linecap="round"/);
  assert.match(icon, /stroke-linejoin="round"/);
});

test('иконка использует прежние классы меню и наследует цвет выбранного пункта', () => {
  assert.match(icon, /class="menu__list-icon icon-yui-kit"/);
  assert.match(icon, /stroke="currentColor"/);
  assert.match(icon, /height="24"/);
  assert.match(icon, /width="24"/);
  assert.match(icon, /aria-hidden="true"/);
  assert.doesNotMatch(icon, /#181818|<script|<image|<foreignObject/);
  assert.match(
    menu.styles[0].content,
    /\.menu__list-item_active \.menu__list-icon\s*{\s*color: var\(--text-brand\)/
  );
});

test('новая иконка применяется только к симуляции; календарь и штатный YIcon сохранены', () => {
  assert.match(menu.template.content, /v-if="item.name === 'calendar'"/);
  assert.match(menu.template.content, /<YIcon\s+v-else\s/);
  assert.match(menu.template.content, /:name="item.icon"/);
});

test('BETA показана у календаря и симуляции, база знаний доступна без отметки', () => {
  const badge = menu.template.content.match(/<YBadges[\s\S]*?\/>/)[0];
  const condition = badge.match(/v-if="([^"]+)"/)[1];

  assert.match(badge, /class="menu__beta-badge"/);
  assert.match(badge, /text="BETA"/);
  assert.match(badge, /type="blue"/);
  assert.match(badge, /\sdisabled\s/);

  for (const name of [
    'calendar',
    'knowledge-base',
    'production-model',
    'production'
  ]) {
    for (const isCollapsed of [false, true]) {
      const visible = runInNewContext(condition, {
        item: { name },
        state: { isCollapsed }
      });

      assert.equal(
        visible,
        ['calendar', 'production-model'].includes(name) && !isCollapsed
      );
    }
  }
});

test('изменённые Vue-шаблоны компилируются без ошибок', () => {
  for (const [name, descriptor] of [
    ['menu', menu],
    ['page', page]
  ]) {
    const result = compileTemplate({
      source: descriptor.template.content,
      filename: `${name}.vue`,
      id: `branding-${name}`
    });

    assert.equal(result.errors.length, 0);
  }
});
