import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const shared = require('@pksep/zod-shared');
/** Executes production declarations with isolated API dependencies. */
function loadFunctions(file, names, dependencies) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
  const script = source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1];
  const parsed = ts.createSourceFile(file, script, ts.ScriptTarget.Latest, true);
  const declarations = [];
  for (const statement of parsed.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (names.includes(declaration.name.getText(parsed))) {
        declarations.push(`const ${declaration.getText(parsed)};`);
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
  props.productionTaskId = null;
  applyTechProcess({ operations });
  assert.equal(state.tableData[0].marks.length, 3);
});

for (const [file, load, entityField, processField, storeName, methodName, result] of [
  ['components/Assembly/ModalOperationPath.vue', 'loadAssemble', 'fetchedAssemble', 'fetchedAssembleTechProcess', 'assembleStore', 'fetchAssembleById', { type_izd: 'cbed', cbed: { techProcesses: { id: 10 } } }],
  ['components/Metalloworking/ModalOperationPathMetaloworking.vue', 'loadMetalworking', 'fetchedMetaloworking', 'fetchedMetaloworkingProcess', 'metalworkingStore', 'fetchMetaloworkingById', { number_order: '51_1', detal: { techProcesses: { id: 10 } } }]
]) {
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
  const { loadTasks } = loadFunctions('components/ProductionTask/OperationPathTasks.vue', ['loadTasks'], {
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

test('task reorder delegates canonical before/after placement and refreshes persisted quantities', async () => {
  const tasks = [{ id: 51 }, { id: 52 }, { id: 53 }];
  const state = { tasks, draggedId: 51, reordering: false };
  const calls = [];
  let refreshes = 0;
  const { reorderTask } = loadFunctions('components/ProductionTask/OperationPathTasks.vue', ['reorderTask'], {
    state,
    fetchReorderProductionTasks: async data => calls.push(data),
    refreshTasks: async () => { refreshes += 1; },
    isClientError: () => false
  });
  await reorderTask(tasks[2]);
  state.draggedId = 53;
  await reorderTask(tasks[0]);
  assert.deepEqual(calls.map(call => call.placement), ['after', 'before']);
  assert.equal(refreshes, 2);
  assert.equal(state.draggedId, null);
});
