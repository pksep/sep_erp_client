import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';
import { computed } from 'vue';

const require = createRequire(import.meta.url);
const {
  tablesEnumConfig
} = require('../node_modules/@pksep/zod-shared/dist/utils/tables-config/enum.js');
const { createCorrectColumnConfig } = require('@pksep/zod-shared');

/** Loads real declarations while replacing only external stores and imports. */
function loadDeclarations(path, names, dependencies) {
  const source = readFileSync(
    new URL(`../src/${path}`, import.meta.url),
    'utf8'
  );
  const script = path.endsWith('.vue')
    ? source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1]
    : source;
  const parsed = ts.createSourceFile(
    path,
    script,
    ts.ScriptTarget.Latest,
    true
  );
  const declarations = [];

  /** Extracts the current production implementation instead of duplicating it. */
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      names.includes(node.name.text)
    ) {
      declarations.push(`const ${node.getText(parsed)};`);
    }

    ts.forEachChild(node, visit);
  }

  visit(parsed);
  assert.equal(declarations.length, names.length);
  const { outputText } = ts.transpileModule(declarations.join('\n'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  });

  return new Function(
    ...Object.keys(dependencies),
    `${outputText}\nreturn { ${names.join(', ')} };`
  )(...Object.values(dependencies));
}

const { productionTaskCompletionColumns, isProductionTaskCompletionColumn } =
  loadDeclarations(
    'utils/production-task-completion-columns.ts',
    ['productionTaskCompletionColumns', 'isProductionTaskCompletionColumn'],
    { tablesEnumConfig }
  );
const { orderWorkStartColumns } = loadDeclarations(
  'utils/table/order-work-start-columns.ts',
  ['workStartColumnOrder', 'orderWorkStartColumns'],
  { tablesEnumConfig }
);
const retained = [
  tablesEnumConfig.currentOperation,
  tablesEnumConfig.nextOperation
];
const oldColumns = [
  retained[0],
  ...productionTaskCompletionColumns,
  retained[1]
];
const oldConfig = oldColumns.map((columnName, position) => ({
  columnName,
  position,
  isShow: true
}));

for (const [component, configKey] of [
  ['ExecutiveContent', 'production_task_by_user'],
  ['ExecutiveEquipment', 'production_task_by_equipment'],
  ['ExecutiveTableNew', 'production_task_by_operation']
]) {
  test(`${component}: old saved and default columns cannot restore completion marks`, () => {
    for (const config of [oldConfig, undefined]) {
      const { visibleColumns, dynamicCountColumn, markCountColumn } =
        loadDeclarations(
          `components/ProductionTask/${component}.vue`,
          ['visibleColumns', 'dynamicCountColumn', 'markCountColumn'],
          {
            computed,
            tablesEnumConfig,
            isProductionTaskCompletionColumn,
            markColumns: productionTaskCompletionColumns,
            configTables: { value: { [configKey]: config } },
            props: { sortArr: oldColumns },
            productionTaskByEquipmentTableConfig: oldColumns
          }
        );

      assert.deepEqual(visibleColumns.value, retained);
      assert.equal(markCountColumn.value, 0);
      assert.equal(
        dynamicCountColumn.value,
        retained.length + (component === 'ExecutiveTableNew' ? 1 : 2)
      );
      assert.equal(
        oldConfig.length,
        5,
        'Reading legacy settings must not mutate stored data'
      );
    }
  });
}

for (const [page, getter, configKey] of [
  ['TaskByUser', 'getTaskByUserConfig', 'production_task_by_user'],
  [
    'TaskByEquipment',
    'getTaskByEquipmentConfig',
    'production_task_by_equipment'
  ],
  [
    'TaskByTOperation',
    'getTaskByOperationConfig',
    'production_task_by_operation'
  ],
  [
    'TaskByTOperationMetalloworking',
    'getTaskByOperationConfig',
    'production_task_by_operation'
  ]
]) {
  test(`${page}: settings keep operation columns and reject deleted mark columns`, () => {
    const handlers = loadDeclarations(
      `views/Production/ProductionTask/${page}.vue`,
      [
        ...(page === 'TaskByEquipment'
          ? ['taskByEquipmentDefaultColumnOrder']
          : []),
        'defaultExportColumns',
        getter,
        'cloneDefaultExportColumns',
        'sortTableConfigByPosition',
        'createExportColumnsByConfig'
      ],
      {
        tablesEnumConfig,
        createCorrectColumnConfig,
        orderWorkStartColumns,
        isProductionTaskCompletionColumn,
        configTables: { value: { [configKey]: oldConfig } }
      }
    );

    assert.deepEqual(
      handlers[getter]().map(item => item.columnName),
      page === 'TaskByEquipment'
        ? [tablesEnumConfig.responsibleUserName, ...retained]
        : retained
    );
    const settings = handlers.createExportColumnsByConfig(oldConfig);
    assert.equal(
      settings.some(item => isProductionTaskCompletionColumn(item.field)),
      false
    );
    assert.equal(
      settings.some(item => item.field === tablesEnumConfig.currentOperation),
      true
    );
    assert.equal(
      settings.some(item => item.field === tablesEnumConfig.nextOperation),
      true
    );
  });
}
