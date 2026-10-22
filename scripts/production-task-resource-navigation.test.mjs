import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import * as Vue from 'vue';
import { compile, parse } from '@vue/compiler-dom';
import { renderToString } from '@vue/server-renderer';
import { createMemoryHistory, createRouter } from 'vue-router';

/** Loads the actual page computation and operation label without page API calls. */
function loadOperationLabel(page, dependencies) {
  const source = readFileSync(
    new URL(
      `../src/views/Production/ProductionTask/${page}.vue`,
      import.meta.url
    ),
    'utf8'
  );
  const script = source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1];
  const ast = ts.createSourceFile(page, script, ts.ScriptTarget.Latest, true);
  let declaration;

  /** Selects the production computed rather than reproducing its filtering. */
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText(ast) === 'resourceOperations'
    ) {
      declaration = `const ${node.getText(ast)};`;
    }

    ts.forEachChild(node, visit);
  }

  visit(ast);
  assert.ok(declaration);
  const { outputText } = ts.transpileModule(declaration, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  });
  const resourceOperations = new Function(
    'computed',
    ...Object.keys(dependencies),
    `${outputText}\nreturn resourceOperations;`
  )(Vue.computed, ...Object.values(dependencies));
  const template = source.match(
    /<template>([\s\S]*?)<\/template>\s*<script/
  )[1];
  let label;

  /** Finds the real operation label subtree in the production template. */
  function findLabel(node) {
    if (
      node.type === 1 &&
      node.props.some(
        prop =>
          prop.name === 'data-testid' &&
          prop.value?.content === `${page}-Content-LabelOperation`
      )
    ) {
      label = node.loc.source;
    }

    node.children?.forEach(findLabel);
  }

  findLabel(parse(template));
  assert.ok(label);
  const render = new Function(
    'Vue',
    compile(label, { mode: 'function', prefixIdentifiers: true }).code
  )(Vue);

  return { resourceOperations, render, template };
}

/** Renders real RouterLink hrefs through Vue Router's canonical route names. */
async function renderLabel(fixture) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      {
        path: '/production-task/task-by-toperation',
        name: 'production-task-by-toperation',
        component: { template: '<div />' }
      },
      {
        path: '/production-task/task-by-toperation-metalloworking',
        name: 'task-by-toperation-metalloworking',
        component: { template: '<div />' }
      }
    ]
  });
  await router.push('/');
  const app = Vue.createSSRApp({
    setup: () => ({ resourceOperations: fixture.resourceOperations }),
    render: fixture.render
  });
  app.use(router);

  return renderToString(app);
}

for (const page of ['TaskByUser', 'TaskByEquipment']) {
  test(`${page}: links use resource operations, stay independent of tasks and update with the resource`, async () => {
    const resource = Vue.reactive({ typeOperations: [] });
    const dependencies =
      page === 'TaskByUser'
        ? { automaticTable: { state: { data: { user: resource } } } }
        : {
            stateAutomatic: { data: { equipment: resource } },
            stateCbed: { data: {} }
          };
    const fixture = loadOperationLabel(page, dependencies);

    // Empty relations render an explicit placeholder with no broken link.
    assert.doesNotMatch(await renderLabel(fixture), /href=/);
    assert.match(await renderLabel(fixture), /—/);

    resource.typeOperations = [
      { id: 71, name: 'Операция А' },
      { id: 72, name: 'Операция Б' },
      { name: 'Без идентификатора' },
      { id: 0, name: 'Некорректная операция' }
    ];
    const html = await renderLabel(fixture);
    const path =
      page === 'TaskByUser'
        ? 'task-by-toperation'
        : 'task-by-toperation-metalloworking';
    assert.match(
      html,
      new RegExp(`href="/production-task/${path}\\?tOperationId=71"`)
    );
    assert.match(
      html,
      new RegExp(`href="/production-task/${path}\\?tOperationId=72"`)
    );
    assert.match(html, /Операция А/);
    assert.doesNotMatch(html, /Без идентификатора|Некорректная операция/);

    // A reused page must not retain the previous resource's operation links.
    resource.typeOperations = [{ id: 73, name: 'Операция В' }];
    const updated = await renderLabel(fixture);
    assert.match(updated, /tOperationId=73/);
    assert.doesNotMatch(updated, /tOperationId=71|tOperationId=72/);
  });

  test(`${page}: every table settings button stays with calendars and uses the existing model`, () => {
    const fixture = loadOperationLabel(
      page,
      page === 'TaskByUser'
        ? { automaticTable: { state: { data: {} } } }
        : { stateAutomatic: { data: {} }, stateCbed: { data: {} } }
    );
    const buttons = [];

    /** Checks actual template ancestry so moving the button outside filters fails. */
    function visit(node, ancestors = []) {
      if (node.type === 1 && node.tag === 'SettingsChip') {
        buttons.push(node);
        assert.ok(
          node.props.some(
            prop =>
              prop.name === 'class' &&
              prop.value?.content.split(' ').includes('no-print')
          )
        );
        assert.ok(
          ancestors.some(parent =>
            parent.props?.some(
              prop =>
                prop.name === 'class' &&
                prop.value?.content.endsWith('__table-filter')
            )
          )
        );
        assert.ok(
          node.props.some(
            prop => prop.name === 'model' && prop.exp?.content === 'isOpen'
          )
        );
      }

      node.children?.forEach(child => visit(child, [...ancestors, node]));
    }

    visit(parse(fixture.template));
    assert.equal(buttons.length, page === 'TaskByUser' ? 1 : 2);
  });
}

test('equipment operation links can load from the assembly section first', async () => {
  const fixture = loadOperationLabel('TaskByEquipment', {
    stateAutomatic: { data: { equipment: { name: '' } } },
    stateCbed: {
      data: { equipment: { typeOperations: [{ id: 91, name: 'Сверление' }] } }
    }
  });

  assert.match(await renderLabel(fixture), /tOperationId=91/);
});
