const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { parse } = require('@vue/compiler-sfc');
const { ProductionPlanSortField, sortByRules } = require('@pksep/zod-shared');

/**
 * Извлекает реальные обработчики SFC для проверки сценария из записи.
 * @returns {string} Исполняемый код обработчиков.
 */
function extractFunctions(path, names) {
  const script = parse(readFileSync(path, 'utf8')).descriptor.scriptSetup
    .content;
  const source = ts.createSourceFile(
    path,
    script,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  const statements = source.statements.filter(
    statement =>
      ts.isVariableStatement(statement) &&
      statement.declarationList.declarations.some(declaration =>
        names.includes(declaration.name.getText(source))
      )
  );
  assert.equal(statements.length, names.length);

  return ts.transpileModule(
    statements.map(statement => statement.getText(source)).join('\n'),
    { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
  ).outputText;
}

/**
 * Создаёт состояние новой страницы и реальную кнопку переключения направления.
 * @returns {object} Состояние, функции страницы и обработчик кнопки.
 */
function createSorting() {
  const state = {};
  const names = [
    'getDefaultSortedThColumns',
    'getActiveSortColumns',
    'getNextSortNumber',
    'normalizeSortNumbers',
    'getSortItemsForRequest',
    'handleChangeSortTh'
  ];
  const actions = new Function(
    'ProductionPlanSortField',
    'state',
    'isSortDescActive',
    `${extractFunctions(resolve(__dirname, '../src/views/Sclad/AssemblySclad/AssemblySclad.vue'), names)}
    return { ${names.join(',')} };`
  )(ProductionPlanSortField, state, value => typeof value === 'boolean');
  state.sortedThColumns = actions.getDefaultSortedThColumns();
  const model = {};
  const props = { disabled: false };
  const click = new Function(
    'props',
    'sortDesc',
    'emits',
    `${extractFunctions(resolve(__dirname, '../src/UI/Table/TableThSort.vue'), ['handleClickSort'])}
    return handleClickSort;`
  )(props, model, () => {
    state.sortedThColumns[
      ProductionPlanSortField.warehouseReadinessDate
    ].sortDesc = model.value;
    actions.handleChangeSortTh(ProductionPlanSortField.warehouseReadinessDate);
  });

  return { state, actions, click, props };
}

test('первое и повторное возрастание отправляют одинаковые правила, как после перезагрузки', () => {
  const { actions, click } = createSorting();
  click();
  const descending = actions.getSortItemsForRequest();
  click();
  const ascending = actions.getSortItemsForRequest();
  click();
  click();
  assert.deepEqual(actions.getSortItemsForRequest(), descending);
  click();
  assert.deepEqual(actions.getSortItemsForRequest(), ascending);

  const reloaded = createSorting();
  reloaded.click();
  reloaded.click();
  assert.deepEqual(reloaded.actions.getSortItemsForRequest(), ascending);
  assert.deepEqual(ascending, [
    {
      sortField: ProductionPlanSortField.calculatedCreateTime,
      sortDesc: false
    },
    {
      sortField: ProductionPlanSortField.warehouseReadinessDate,
      sortDesc: false
    }
  ]);
});

test('одинаковые стрелки дают одинаковый порядок строк при конфликтующих датах', () => {
  const { actions, click } = createSorting();
  const rows = [
    { id: 1, required: '2026-10-09', warehouse: '2026-10-30' },
    { id: 2, required: '2026-10-10', warehouse: '2026-10-08' }
  ];
  const selectors = {
    [ProductionPlanSortField.calculatedCreateTime]: item => item.required,
    [ProductionPlanSortField.warehouseReadinessDate]: item => item.warehouse
  };
  click();
  click();
  const first = sortByRules(rows, actions.getSortItemsForRequest(), selectors);
  click();
  click();
  click();
  const repeated = sortByRules(
    rows,
    actions.getSortItemsForRequest(),
    selectors
  );
  assert.deepEqual(
    first.map(item => item.id),
    [1, 2]
  );
  assert.deepEqual(
    repeated.map(item => item.id),
    first.map(item => item.id)
  );
});

test('дата склада выключена при открытии и сбросе, как было запрошено', () => {
  const { state, actions, click } = createSorting();
  const expected = [
    { sortField: ProductionPlanSortField.calculatedCreateTime, sortDesc: false }
  ];
  assert.deepEqual(actions.getSortItemsForRequest(), expected);
  click();
  state.sortedThColumns = actions.getDefaultSortedThColumns();
  assert.deepEqual(actions.getSortItemsForRequest(), expected);
});

test('без исходного критерия возрастание даты склада применяется ко всем строкам', () => {
  const { state, actions, click, props } = createSorting();
  state.sortedThColumns[ProductionPlanSortField.calculatedCreateTime].sortDesc =
    undefined;
  actions.handleChangeSortTh(ProductionPlanSortField.calculatedCreateTime);
  props.disabled = true;
  click();
  assert.deepEqual(actions.getSortItemsForRequest(), []);
  props.disabled = false;
  click();
  click();
  assert.deepEqual(actions.getSortItemsForRequest(), [
    {
      sortField: ProductionPlanSortField.warehouseReadinessDate,
      sortDesc: false
    }
  ]);
});
