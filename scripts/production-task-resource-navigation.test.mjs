import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import * as Vue from 'vue';
import { compile, parse } from '@vue/compiler-dom';
import { renderToString } from 'vue/server-renderer';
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
  test(`${page}: links match workload operations including an operation absent from the resource card`, async () => {
    const resource = Vue.reactive({ operationWorkload: [] });
    const params = Vue.reactive({ userId: '19', equipmentId: '19' });
    const dependencies = {
      stateWorkload: {
        data: [
          { responsibleInfo: { id: 18 }, operationWorkload: [] },
          { responsibleInfo: { id: 19 }, ...Vue.toRefs(resource) }
        ]
      },
      route: { params }
    };
    // Reactive state unwraps the response refs just as the production composable does.
    dependencies.stateWorkload = Vue.reactive(dependencies.stateWorkload);
    const fixture = loadOperationLabel(page, dependencies);

    // Empty relations render an explicit placeholder with no broken link.
    assert.doesNotMatch(await renderLabel(fixture), /href=/);
    assert.match(await renderLabel(fixture), /—/);

    resource.operationWorkload = [
      { typeOperationId: 71, operationName: 'ИСПЫТАНИЕ' },
      {
        typeOperationId: '72',
        operationName: 'Сборка гидравлики и пневматики (ПРОФИ)'
      },
      { typeOperationId: 73, operationName: 'СБОРКА гидравлич.подъемников' },
      { typeOperationId: 74, operationName: 'Сборка гидравлических насосов' },
      { typeOperationId: 75, operationName: 'Сборка конструкции (ПРОФИ)' },
      { operationName: 'Без идентификатора' },
      { typeOperationId: 0, operationName: 'Некорректная операция' }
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
    assert.equal((html.match(/href=/g) ?? []).length, 5);
    assert.match(html, /Сборка гидравлики и пневматики \(ПРОФИ\)/);
    assert.deepEqual(
      fixture.resourceOperations.value.map(
        operation => operation.operationName
      ),
      resource.operationWorkload
        .slice(0, 5)
        .map(operation => operation.operationName)
    );
    assert.doesNotMatch(html, /Без идентификатора|Некорректная операция/);

    // A reused page must not retain the previous resource's operation links.
    params.userId = '20';
    params.equipmentId = '20';
    // Old response data must not display operations from the previous resource.
    assert.doesNotMatch(await renderLabel(fixture), /href=/);
    dependencies.stateWorkload.data.push({
      responsibleInfo: { id: 20 },
      operationWorkload: [{ typeOperationId: 81, operationName: 'Операция В' }]
    });
    const updated = await renderLabel(fixture);
    assert.match(updated, /tOperationId=81/);
    assert.doesNotMatch(updated, /tOperationId=71|tOperationId=72/);
  });

  test(`${page}: every table settings button stays with calendars and uses the existing model`, () => {
    const fixture = loadOperationLabel(page, {
      stateWorkload: { data: [] },
      route: { params: {} }
    });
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
    assert.equal(buttons.length, 1);
  });
}

test('equipment links load from workload even when production task tables are empty', async () => {
  const fixture = loadOperationLabel('TaskByEquipment', {
    stateWorkload: {
      data: [
        {
          responsibleInfo: { id: 7 },
          operationWorkload: [
            { typeOperationId: 91, operationName: 'Сверление' }
          ]
        }
      ]
    },
    route: { params: { equipmentId: '7' } }
  });

  assert.match(await renderLabel(fixture), /tOperationId=91/);
});

test('workload loader preserves all operation rows before aggregating day totals', async () => {
  const source = readFileSync(
    new URL(
      '../src/components/ProductionTask/Workload/extension/use-workload-executer-table.ts',
      import.meta.url
    ),
    'utf8'
  );
  const ast = ts.createSourceFile(
    'loader.ts',
    source +
      '\n' +
      readFileSync(
        new URL(
          '../src/components/ProductionTask/Workload/extension/merge-workload-workdays.ts',
          import.meta.url
        ),
        'utf8'
      ),
    ts.ScriptTarget.Latest,
    true
  );
  const executable = ast.statements
    .filter(
      node => !ts.isImportDeclaration(node) && !ts.isExportAssignment(node)
    )
    .map(node => node.getText(ast).replace(/^export /, ''))
    .join('\n');
  const { outputText } = ts.transpileModule(executable, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  });
  const operations = Array.from({ length: 5 }, (_, index) => ({
    typeOperationId: index + 1,
    operationName: `Операция ${index + 1}`,
    positionsByDate: [
      {
        workDate: '2026-10-22',
        positions: {
          normHours: 60,
          startWorkloadMinutes: index === 0 ? 120 : 0,
          datesToCheck: []
        }
      }
    ]
  }));
  const response = [
    {
      responsibleInfo: { id: 19, login: 'Щегалев А.И.' },
      operationWorkload: operations,
      deltaByDate: [{ workDate: '2026-10-22', delta: 0 }]
    }
  ];
  const requests = [];
  const createLoader = new Function(
    'reactive',
    'useProductionTask',
    'getFormatedDate',
    'getTimeForRequest',
    `${outputText}\nreturn useWorkloadExecuterTable;`
  )(
    Vue.reactive,
    () => ({
      fetchWorkloadByEntity: async request => {
        requests.push(request);
        return response;
      }
    }),
    date => date,
    range => range
  );
  const loader = createLoader();
  await loader.fetchWorkload('ass', { userId: 19 });

  assert.equal(requests.length, 1);
  assert.equal(requests[0].userId, 19);
  assert.deepEqual(loader.state.data[0].operationWorkload, operations);
  assert.equal(loader.state.items.length, 1);
  assert.equal(loader.state.items[0].days[0].normHours, 300);
  assert.equal(loader.state.items[0].days[0].startWorkloadMinutes, 120);
});
