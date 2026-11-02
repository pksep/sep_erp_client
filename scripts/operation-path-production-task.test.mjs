import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';
import { compile } from '@vue/compiler-dom';
import * as Vue from 'vue';
import { renderToString } from '@vue/server-renderer';

for (const [file, start, processField, entityField] of [
  ['components/Assembly/ModalOperationPath.vue', '<div data-testid="ModalOperationPath-OperationTable-Wrapper">', 'fetchedAssembleTechProcess', 'fetchedAssemble'],
  ['components/Metalloworking/ModalOperationPathMetaloworking.vue', '<div\n        class="operation_table"', 'fetchedMetaloworkingProcess', 'fetchedMetaloworking']
]) {
  test(`${file}: pending task list renders a loader; only a finished unresolved list shows recovery guidance`, async () => {
    const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    const startIndex = source.indexOf(start);
    assert.notEqual(startIndex, -1);
    const template = source.slice(startIndex, source.indexOf('</div>', startIndex) + 6);
    const { code } = compile(template, { mode: 'function', prefixIdentifiers: true });
    const render = new Function('Vue', code)(Vue);
    const state = Vue.reactive({
      loader: false, selectedProductionTaskId: 51, selectedProductionTaskQuantity: null,
      [processField]: { id: 1 }, [entityField]: { id: 2 }
    });
    const productionTasks = Vue.ref(null);
    const component = {
      render,
      setup: () => ({ state, productionTasks, metaloworkingId: 2,
        unmountChangeOperations: () => {}, unmountBanMark: () => {},
        unmountSelectMark: () => {}, unmountSelectOperation: () => {}, initialize: () => {} }),
      components: {
        MiniLoader: { template: '<span>pending-task-list</span>' },
        OperationTable: { template: '<span>ready-operations</span>' },
        OperationPathInfo: { template: '<span>ready-operations</span>' }
      }
    };
    for (const taskRef of [null, { isLoading: true }]) {
      productionTasks.value = taskRef;
      const html = await renderToString(Vue.createSSRApp(component));
      assert.match(html, /pending-task-list/);
      assert.doesNotMatch(html, /Для отображения|ready-operations/);
    }
    productionTasks.value = { isLoading: false };
    assert.match(await renderToString(Vue.createSSRApp(component)), /Для отображения/);
    state.selectedProductionTaskQuantity = 0;
    assert.match(await renderToString(Vue.createSSRApp(component)), /ready-operations/);
    state.selectedProductionTaskId = null;
    state.selectedProductionTaskQuantity = null;
    assert.match(await renderToString(Vue.createSSRApp(component)), /ready-operations/);
  });
}

const require = createRequire(import.meta.url);
const shared = require('@pksep/zod-shared');

test('header and task slot stay available while completeness is pending or failed', async () => {
  const source = readFileSync(new URL('../src/components/Assembly/Information.vue', import.meta.url), 'utf8');
  assert.match(source, /<template>\s*<div\s+class="header-waybill"/);
  assert.match(source, /<span v-if="state.loadingShipments" role="status">Загрузка…<\/span>/);
  let resolvePercent;
  const pending = new Promise(resolve => { resolvePercent = resolve; });
  const state = { loadingShipments: true, perecentCreated: null };
  const props = { entity: { id: 66 }, entityType: 'product' };
  const { loadComplectationPercent } = loadFunctions('components/Assembly/Information.vue', ['loadComplectationPercent'], {
    props, state, ordered: { value: 5 },
    productionTaskStore: { fetchCalculatePercentByProductionTask: () => pending }
  });
  const loading = loadComplectationPercent();
  assert.equal(state.izd, props.entity);
  assert.equal(state.loadingShipments, true);
  assert.equal(state.perecentCreated, null);
  resolvePercent(90);
  await loading;
  assert.equal(state.perecentCreated, 90);
  assert.equal(state.loadingShipments, false);

  state.loadingShipments = true;
  state.perecentCreated = null;
  const failed = loadFunctions('components/Assembly/Information.vue', ['loadComplectationPercent'], {
    props, state, ordered: { value: 5 },
    productionTaskStore: { fetchCalculatePercentByProductionTask: async () => { throw new Error('offline'); } }
  });
  await assert.rejects(failed.loadComplectationPercent(), /offline/);
  assert.equal(state.loadingShipments, false);
  assert.equal(state.perecentCreated, null);
});
/** Executes production declarations with isolated API dependencies. */
function loadFunctions(file, names, dependencies) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
  const script = file.endsWith('.vue')
    ? source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1]
    : source;
  const parsed = ts.createSourceFile(file, script, ts.ScriptTarget.Latest, true);
  const declarations = [];
  for (const statement of parsed.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (names.includes(declaration.name.getText(parsed))) {
        const keyword = statement.declarationList.flags & ts.NodeFlags.Let ? 'let' : 'const';
        declarations.push(`${keyword} ${declaration.getText(parsed)};`);
      }
    }
  }
  assert.equal(declarations.length, names.length);
  const { outputText } = ts.transpileModule(declarations.join('\n'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }
  });
  const injected = Object.fromEntries(Object.entries(dependencies).filter(([name]) => !names.includes(name)));
  return new Function(...Object.keys(injected), `${outputText}\nreturn {${names.join(',')}};`)(...Object.values(injected));
}

test('header never replaces an unresolved selected task quantity with the warehouse total', () => {
  const props = { productionTaskId: 51, productionTaskQuantity: null };
  const { orderedByProductionTask } = loadFunctions('components/Assembly/Information.vue', ['orderedByProductionTask'], {
    props,
    productionSource: { value: { orderedByProductionTask: 15 } },
    computed: getter => getter
  });
  assert.equal(orderedByProductionTask(), null);
  props.productionTaskQuantity = 0;
  assert.equal(orderedByProductionTask(), 0);
  props.productionTaskQuantity = 10;
  assert.equal(orderedByProductionTask(), 10);
  props.productionTaskId = null;
  props.productionTaskQuantity = null;
  assert.equal(orderedByProductionTask(), 15);
});

test('selected quantities use operation counts from the selected task; warehouse calculation is retained', () => {
  const props = {
    productionTaskId: 51,
    productionTaskQuantity: 10,
    isAssembly: true,
    izdeles: { kolvo_shipments: 40, kolvo_create: 0 }
  };
  const functions = loadFunctions('components/Sclad/OperationPathInfo.vue', [
    'returnKolvoCreateMark', 'returnLeftToDoByMarks', 'returnStatus'
  ], { props, ...shared });
  const operation = {
    countCreated: 3,
    marks: [{ kol: 9, quantity_shipped: 0, brak: false, production_task_id: 52 }]
  };
  assert.equal(functions.returnKolvoCreateMark(operation, false), 3);
  assert.equal(functions.returnLeftToDoByMarks(operation, props.izdeles), 7);
  assert.equal(functions.returnStatus(operation), 30);
  props.productionTaskQuantity = 0;
  assert.equal(functions.returnLeftToDoByMarks(operation, props.izdeles), 0);
  assert.equal(functions.returnStatus(operation), 0);
  props.productionTaskQuantity = 1;
  assert.equal(functions.returnStatus(operation), 100);
  props.productionTaskId = null;
  props.productionTaskQuantity = null;
  assert.equal(functions.returnKolvoCreateMark(operation, false), 9);
  assert.equal(functions.returnLeftToDoByMarks(operation, props.izdeles), shared.leftToDoByMarks(operation, props.izdeles));
  assert.equal(functions.returnStatus(operation), Math.round(9 / 40 * 100));
});

test('task mark rows exclude other tasks; warehouse restores all marks without changing the source', () => {
  const props = { productionTaskId: 51, isAssembly: false };
  const state = {};
  const { applyTechProcess } = loadFunctions('components/Sclad/OperationPathInfo.vue', ['applyTechProcess'], { props, state });
  const operations = [{ id: 1, idx: 1, marks: [
    { id: 1, production_task_id: 51 },
    { id: 2, production_task_id: 52 },
    { id: 3, production_task_id: null }
  ] }];
  applyTechProcess({ operations });
  assert.deepEqual(state.tableData[0].marks.map(mark => mark.id), [1]);
  assert.equal(state.tableData[0].operation.rowSpan, 2);
  assert.equal(operations[0].marks.length, 3);
  assert.equal(operations[0].marks[0].idx, undefined);
  props.productionTaskId = null;
  applyTechProcess({ operations });
  assert.equal(state.tableData[0].marks.length, 3);
  assert.notEqual(state.tableData[0].marks[0], operations[0].marks[0]);
});

test('operation path accepts operations without optional marks', () => {
  const state = {};
  const props = { productionTaskId: 51, isAssembly: true };
  const { applyTechProcess } = loadFunctions('components/Sclad/OperationPathInfo.vue', ['applyTechProcess'], { state, props });
  assert.equal(applyTechProcess({ operations: [{ id: 1, idx: 1 }] }), true);
  assert.deepEqual(state.tableData[0].marks, []);
  assert.equal(state.tableData[0].operation.rowSpan, 1);
});

test('task mark projection includes unbound marks and follows selection without replacing source marks', () => {
  const props = { productionTaskId: 910, isAssembly: true };
  const state = {};
  const { applyTechProcess } = loadFunctions('components/Sclad/OperationPathInfo.vue', ['applyTechProcess'], { state, props });
  const sourceMarks = [{ id: 78029, production_task_id: null, kol: 4 }, { id: 78299, production_task_id: null, kol: 4 }];
  const operation = { id: 1, idx: 1, marks: sourceMarks, countCreated: 5,
    productionTaskMarks: [{ ...sourceMarks[0] }, { ...sourceMarks[1], kol: 1 }] };
  applyTechProcess({ operations: [operation] });
  assert.equal(state.tableData[0].marks.reduce((sum, mark) => sum + mark.kol, 0), 5);
  assert.equal(state.tableData[0].operation.rowSpan, 3);
  assert.equal(state.operation_list[0].marks, sourceMarks);
  props.productionTaskId = 947;
  applyTechProcess({ operations: [{ ...operation, countCreated: 1, productionTaskMarks: [{ ...sourceMarks[1], kol: 1 }] }] });
  assert.deepEqual(state.tableData[0].marks.map(mark => mark.id), [78299]);
  assert.equal(state.tableData[0].marks[0].kol, 1);
  props.productionTaskId = 967;
  applyTechProcess({ operations: [{ ...operation, countCreated: 0, productionTaskMarks: [] }] });
  assert.deepEqual(state.tableData[0].marks, []);
  props.productionTaskId = null;
  applyTechProcess({ operations: [operation] });
  assert.equal(state.tableData[0].marks.reduce((sum, mark) => sum + mark.kol, 0), 8);
  assert.equal(sourceMarks[1].kol, 4);
});

for (const [file, loader] of [
  ['Assembly/ModalOperationPath.vue', 'loadAssemble'],
  ['Metalloworking/ModalOperationPathMetaloworking.vue', 'loadMetalworking']
]) {
  test(`${file}: start-time refresh preserves warehouse or selected task and refreshes the open process`, async () => {
    for (const selectedProductionTaskId of [null, 52]) {
      const calls = [];
      const { handleHeaderExecuterRefresh } = loadFunctions(`components/${file}`, ['handleHeaderExecuterRefresh'], {
        state: { selectedProductionTaskId, activeProductionTaskId: 937 },
        props: { productionTaskId: null },
        [loader]: async id => calls.push(id),
        additionalProcess: { value: { refreshIfOpen: async () => calls.push('process') } }
      });

      await handleHeaderExecuterRefresh(selectedProductionTaskId, true);
      assert.deepEqual(calls, [selectedProductionTaskId, 'process']);
    }
  });
}

test('completion selection survives row refresh without mutating input rows', () => {
  const props = { items: [{ id: 2 }, { id: 3 }, { id: 4 }] };
  const state = { items: [{ id: 1, isSelecte: true }, { id: 2, isSelecte: true }] };
  const selectedIds = { get value() { return state.items.filter(item => item.isSelecte).map(item => item.id); } };
  const { init } = loadFunctions('components/Sclad/Complect/TableComplect.vue', ['init'], {
    state, props, selectedIds,
    getItemsWithAction: item => ({ ...item, isSelecte: false })
  });
  init();
  assert.deepEqual(state.items.map(item => item.isSelecte), [true, false, false]);
  assert.equal(props.items[0].isSelecte, undefined);
  state.items[0].isSelecte = false;
  init();
  assert.equal(state.items.some(item => item.isSelecte), false);
});

test('new task list request aborts the previous HTTP request and ignores its response', async () => {
  const props = { entityId: 5, entityType: 'detal', productionTaskId: 51 };
  const state = { requestVersion: 0, tasks: [] };
  const requests = [];
  const events = [];
  const { loadTasks } = loadFunctions('components/ProductionTask/OperationPathTasks.vue', ['loadController', 'loadTasks'], {
    props, state,
    permissions: { canRequirement: () => true },
    PRODUCTION_TASKS_VIEW_PERMISSION: {},
    fetchProductionTasksByEntity: (_params, signal) => new Promise(resolve => requests.push({ signal, resolve })),
    emit: (...args) => events.push(args),
    isAbortError: () => false,
    isClientError: () => false
  });
  const first = loadTasks();
  props.entityId = 6;
  const second = loadTasks();
  assert.equal(requests[0].signal.aborted, true);
  assert.equal(requests[1].signal.aborted, false);
  requests[1].resolve([{ id: 51, quantity: 2, productionOperationPosId: 9 }]);
  await second;
  requests[0].resolve([{ id: 51, quantity: 999, productionOperationPosId: 9 }]);
  await first;
  assert.equal(state.tasks[0].quantity, 2);
  assert.equal(events.length, 1);
  assert.equal(state.loading, false);
});

for (const [file, load, entityField, processField, storeName, methodName, result] of [
  ['components/Assembly/ModalOperationPath.vue', 'loadAssemble', 'fetchedAssemble', 'fetchedAssembleTechProcess', 'assembleStore', 'fetchAssembleById', { type_izd: 'cbed', cbed: { techProcesses: { id: 10 } } }],
  ['components/Metalloworking/ModalOperationPathMetaloworking.vue', 'loadMetalworking', 'fetchedMetaloworking', 'fetchedMetaloworkingProcess', 'metalworkingStore', 'fetchMetaloworkingById', { number_order: '51_1', detal: { techProcesses: { id: 10 } } }]
]) {
  test(`${file}: only the opening task context enables the task view`, () => {
    const props = { productionTaskId: undefined };
    const state = { selectedProductionTaskId: 51 };
    const { isProductionTaskView } = loadFunctions(file, ['isProductionTaskView'], {
      props, state, computed: getter => getter
    });
    // Даже существующее ПЗ не включает новый вид без контекста открытия.
    for (const taskId of [undefined, null, 0]) {
      props.productionTaskId = taskId;
      assert.equal(isProductionTaskView(), false);
    }
    props.productionTaskId = 51;
    assert.equal(isProductionTaskView(), true);
    // Выбор склада в модалке по ПЗ оставляет таблицу для возврата к заданию.
    state.selectedProductionTaskId = null;
    assert.equal(isProductionTaskView(), true);
    // Переоткрытие той же модалки без ПЗ возвращает стандартный вид.
    props.productionTaskId = undefined;
    assert.equal(isProductionTaskView(), false);
  });

  test(`${file}: selected task survives refresh and warehouse explicitly clears the context`, async () => {
    const state = { selectedProductionTaskId: 51, selectedProductionTaskQuantity: 10 };
    const calls = [];
    const { handleSelectProductionTask } = loadFunctions(file, ['handleSelectProductionTask'], {
      state,
      initialize: async () => { calls.push(state.selectedProductionTaskId); }
    });
    await handleSelectProductionTask({ id: 51, quantity: 11 });
    assert.equal(state.selectedProductionTaskQuantity, 11);
    assert.deepEqual(calls, []);
    await handleSelectProductionTask({ id: 52, quantity: 3 });
    await handleSelectProductionTask(null);
    assert.deepEqual(calls, [52, null]);
    assert.equal(state.selectedProductionTaskQuantity, null);
  });

  test(`${file}: stale and closed requests cannot replace the current task`, async () => {
    const requests = [];
    const state = { entityRequestVersion: 0, selectedProductionTaskId: 51, [entityField]: null, [processField]: null };
    const functions = loadFunctions(file, [load], {
      state,
      props: { assembleId: 1, metaloworkingId: 1 },
      [storeName]: { [methodName]: (_id, taskId) => new Promise(resolve => requests.push({ resolve, taskId })) },
      isAbortError: () => false,
      isClientError: () => false
    });
    const old = functions[load](51);
    const latest = functions[load](52);
    requests[1].resolve({ ...result, id: 52 });
    await latest;
    requests[0].resolve({ ...result, id: 51 });
    await old;
    assert.equal(state[entityField].id, 52);
    const closing = functions[load](53);
    state.entityRequestVersion += 1;
    state[entityField] = null;
    requests[2].resolve({ ...result, id: 53 });
    await closing;
    assert.equal(state[entityField], null);
  });
}

test('task selector falls back to warehouse only on a successful empty list', async () => {
  const props = { entityId: 5, entityType: 'detal', productionTaskId: 51 };
  const state = { requestVersion: 0, tasks: [] };
  const events = [];
  let response = [{ id: 51, quantity: 10, productionOperationPosId: 9 }];
  let failure = false;
  const { loadTasks } = loadFunctions('components/ProductionTask/OperationPathTasks.vue', ['loadController', 'loadTasks'], {
    props, state,
    permissions: { canRequirement: () => true },
    PRODUCTION_TASKS_VIEW_PERMISSION: {},
    fetchProductionTasksByEntity: async () => {
      if (failure) throw new Error('offline');
      return response;
    },
    emit: (...args) => events.push(args),
    isAbortError: () => false,
    isClientError: () => true,
    showMessage: () => {}
  });
  await loadTasks();
  assert.equal(events.at(-1)[1].id, 51);
  failure = true;
  await loadTasks();
  assert.equal(events.length, 1);
  assert.equal(state.error, true);
  failure = false;
  response = [{ id: 52, productionOperationPosId: null }];
  await loadTasks();
  assert.deepEqual(state.tasks, []);
  assert.deepEqual(events.at(-1), ['unmount-select', null]);
});

test('plan completion opens the exact row task for both assembly and product pages', () => {
  const state = { selectedId: null, selectedProductionTaskId: null, isShowOperation: false };
  const { handleClickOperation, unmountCloseModal } = loadFunctions(
    'components/Sclad/Complect/TableComplect.vue',
    ['handleClickOperation', 'unmountCloseModal'],
    { state }
  );
  // Одна производственная сборка может присутствовать в нескольких строках ПЗ.
  for (const productionTaskNumber of [51, '52']) {
    handleClickOperation({ id: 100, entityId: 9, productionTaskNumber });
    assert.equal(state.selectedId, 100);
    assert.equal(state.selectedProductionTaskId, Number(productionTaskNumber));
    assert.equal(state.isShowOperation, true);
    unmountCloseModal();
    assert.equal(state.selectedProductionTaskId, null);
    assert.equal(state.isShowOperation, false);
  }
  // Строка без ПЗ не должна наследовать контекст предыдущего открытия.
  for (const productionTaskNumber of ['-', '', 0, -1, '51.1', 'invalid']) {
    state.selectedProductionTaskId = 52;
    handleClickOperation({ id: 101, entityId: 10, productionTaskNumber });
    assert.equal(state.selectedId, 101);
    assert.equal(state.selectedProductionTaskId, null);
    assert.equal(state.isShowOperation, true);
  }
});

test('task reorder delegates canonical before/after placement and refreshes persisted quantities', async () => {
  const tasks = [{ id: 51 }, { id: 52 }, { id: 53 }];
  const state = { tasks, draggedId: 51, reordering: false, requestVersion: 0 };
  const calls = [];
  let refreshes = 0;
  const { reorderTask } = loadFunctions('components/ProductionTask/OperationPathTasks.vue', ['loadController', 'reorderController', 'reorderTask'], {
    state,
    fetchReorderProductionTasks: async data => calls.push(data),
    refreshTasks: async () => { refreshes += 1; },
    waitForProductionRecalculation: async () => {},
    isAbortError: () => false,
    isClientError: () => false
  });
  await reorderTask(tasks[2]);
  state.draggedId = 53;
  await reorderTask(tasks[0]);
  assert.deepEqual(calls.map(call => call.placement), ['after', 'before']);
  assert.equal(refreshes, 2);
  assert.equal(state.draggedId, null);
});

/** Runs actual selector declarations against a deferred background calculation. */
function reorderScenario(overrides = {}) {
  const state = {
    tasks: [
      { id: 51, quantity: 10, productionOperationPosId: 151, last_operation_plan_ready_time: '2026-10-19T14:05:00Z' },
      { id: 52, quantity: 5, productionOperationPosId: 152, last_operation_plan_ready_time: null }
    ],
    draggedId: 51, reordering: false, requestVersion: 0
  };
  const events = [];
  const errors = [];
  let finishCalculation;
  let reads = 0;
  const calculation = new Promise(resolve => { finishCalculation = resolve; });
  const functions = loadFunctions('components/ProductionTask/OperationPathTasks.vue', [
    'loadController', 'reorderController', 'loadTasks', 'refreshTasks', 'reorderTask', 'cancelReordering'
  ], {
    state,
    props: { entityId: 5, entityType: 'detal', productionTaskId: 51 },
    permissions: { canRequirement: () => true },
    PRODUCTION_TASKS_VIEW_PERMISSION: {},
    emit: (...args) => events.push(args),
    showMessage: (...args) => errors.push(args),
    isClientError: () => false,
    isAbortError: error => error?.name === 'AbortError',
    fetchReorderProductionTasks: async () => {},
    waitForProductionRecalculation: async () => calculation,
    fetchProductionTasksByEntity: async () => {
      reads += 1;
      return [
        { ...state.tasks[1], last_operation_plan_ready_time: '2026-10-19T14:05:00Z' },
        { ...state.tasks[0], last_operation_plan_ready_time: null }
      ];
    },
    ...overrides
  });
  return { ...functions, state, events, errors, finishCalculation, reads: () => reads };
}

test('priority dates and selected task refresh only after background calculation completes', async () => {
  const scenario = reorderScenario();
  const reorder = scenario.reorderTask(scenario.state.tasks[1]);
  await Promise.resolve();
  assert.equal(scenario.reads(), 0);
  assert.equal(scenario.state.reordering, true);
  assert.deepEqual(scenario.events, []);
  scenario.finishCalculation();
  await reorder;
  assert.equal(scenario.reads(), 1);
  assert.equal(scenario.state.tasks[0].id, 52);
  assert.equal(scenario.state.tasks[0].last_operation_plan_ready_time, '2026-10-19T14:05:00Z');
  assert.equal(scenario.state.tasks[1].last_operation_plan_ready_time, null);
  assert.deepEqual(scenario.events.map(event => event[0]), ['unmount-select', 'unmount-refresh']);
  assert.equal(scenario.events[0][1].id, 51);
  assert.equal(scenario.state.reordering, false);
});

test('cancelling while PUT is in flight skips calculation wait and refresh', async () => {
  let finishSave;
  let waits = 0;
  const scenario = reorderScenario({
    fetchReorderProductionTasks: () => new Promise(resolve => { finishSave = resolve; }),
    waitForProductionRecalculation: async () => { waits += 1; }
  });
  const reorder = scenario.reorderTask(scenario.state.tasks[1]);
  scenario.cancelReordering();
  finishSave();
  await reorder;
  assert.equal(waits, 0);
  assert.equal(scenario.reads(), 0);
  assert.deepEqual(scenario.errors, []);
});

test('cancelling a calculation wait cannot refresh a closed or changed path', async () => {
  const scenario = reorderScenario();
  const reorder = scenario.reorderTask(scenario.state.tasks[1]);
  await Promise.resolve();
  scenario.cancelReordering();
  scenario.finishCalculation();
  await reorder;
  assert.equal(scenario.reads(), 0);
  assert.deepEqual(scenario.events, []);
  assert.equal(scenario.state.reordering, false);
});

test('failed status request does not refresh stale dates or claim priority failed to save', async () => {
  const scenario = reorderScenario({
    waitForProductionRecalculation: async () => { throw new Error('Redis offline'); }
  });
  await scenario.reorderTask(scenario.state.tasks[1]);
  assert.equal(scenario.reads(), 0);
  assert.equal(scenario.state.reordering, false);
  assert.match(scenario.errors[0][1], /Приоритет ПЗ сохранён/);
});

test('late list response does not refresh parent after path is closed', async () => {
  let finishRead;
  const scenario = reorderScenario({
    waitForProductionRecalculation: async () => {},
    fetchProductionTasksByEntity: () => new Promise(resolve => { finishRead = resolve; })
  });
  const refresh = scenario.refreshTasks();
  scenario.state.requestVersion += 1;
  scenario.cancelReordering();
  finishRead([]);
  await refresh;
  assert.deepEqual(scenario.events, []);
});

/** Loads the real API waiter with controlled transport and clock. */
function calculationWaiter(dependencies) {
  return loadFunctions('api/production-recalculation.ts', [
    'delayRecalculationPoll', 'waitForProductionRecalculation'
  ], dependencies).waitForProductionRecalculation;
}

test('calculation waiter polls pending states until idle instead of using a fixed refresh delay', async () => {
  const states = [true, true, false];
  const delays = [];
  const wait = calculationWaiter({
    fetchProductionRecalculationPending: async () => states.shift(),
    setTimeout: (callback, delay) => {
      if (delay === 1000) { delays.push(delay); queueMicrotask(callback); }
      return delay;
    },
    clearTimeout: () => {}
  });
  await wait(new AbortController().signal);
  assert.deepEqual(states, []);
  assert.equal(delays.length, 2);
});

test('calculation waiter immediately accepts an already completed or synchronous calculation', async () => {
  let delays = 0;
  const wait = calculationWaiter({
    fetchProductionRecalculationPending: async () => false,
    setTimeout: (_callback, delay) => { if (delay === 1000) delays += 1; return delay; },
    clearTimeout: () => {}
  });
  await wait(new AbortController().signal);
  assert.equal(delays, 0);
});

test('calculation waiter propagates status errors rather than treating them as idle', async () => {
  const wait = calculationWaiter({
    fetchProductionRecalculationPending: async () => { throw new Error('offline'); }
  });
  await assert.rejects(wait(new AbortController().signal), /offline/);
});

test('calculation timeout aborts an in-flight request and releases its timer', async () => {
  let timeout;
  let requestSignal;
  const cleared = [];
  const wait = calculationWaiter({
    fetchProductionRecalculationPending: signal => new Promise((_resolve, reject) => {
      requestSignal = signal;
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    }),
    setTimeout: callback => { timeout = callback; return 1; },
    clearTimeout: id => cleared.push(id)
  });
  const waiting = wait(new AbortController().signal);
  timeout();
  await assert.rejects(waiting, /2 минуты/);
  assert.equal(requestSignal.aborted, true);
  assert.deepEqual(cleared, [1]);
});

test('closing during poll delay aborts without another request and clears timers', async () => {
  let requests = 0;
  const controller = new AbortController();
  const cleared = [];
  const wait = calculationWaiter({
    fetchProductionRecalculationPending: async () => { requests += 1; return true; },
    setTimeout: (_callback, delay) => delay,
    clearTimeout: id => cleared.push(id)
  });
  const waiting = wait(controller.signal);
  await Promise.resolve();
  controller.abort();
  await assert.rejects(waiting, error => error.name === 'AbortError');
  assert.equal(requests, 1);
  assert.deepEqual(cleared, [1000, 120000]);
});
