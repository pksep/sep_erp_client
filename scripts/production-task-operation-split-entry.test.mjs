import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  getProductionTaskCardPositions,
  getProductionTaskCardOperations
} = require('../node_modules/@pksep/zod-shared/dist/excel-export/production-task-card.js');

/** Executes production handlers with isolated API and page dependencies. */
function loadHandlers(path, names, dependencies, watchedNames = []) {
  const source = readFileSync(
    new URL(`../src/${path}`, import.meta.url),
    'utf8'
  );
  const script =
    source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? source;
  const parsed = ts.createSourceFile(
    path,
    script,
    ts.ScriptTarget.Latest,
    true
  );
  const declarations = [];
  const watchers = [];

  /** Keeps the complete handler body rather than a copy of its implementation. */
  function visit(node) {
    if (ts.isFunctionDeclaration(node) && names.includes(node.name?.text)) {
      declarations.push(node.getText(parsed));
    }

    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      names.includes(node.name.text)
    ) {
      declarations.push(`const ${node.getText(parsed)};`);
    }

    // Run selected production watchers with Vue's actual scheduling.
    if (
      ts.isExpressionStatement(node) &&
      ts.isCallExpression(node.expression) &&
      node.expression.expression.getText(parsed) === 'watch'
    ) {
      const watched = node.expression.arguments[0];
      if (
        ts.isArrayLiteralExpression(watched) &&
        watched.elements.every(element =>
          watchedNames.includes(element.getText(parsed))
        )
      ) {
        watchers.push(node.getText(parsed));
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(parsed);
  assert.equal(declarations.length, names.length);
  const { outputText } = ts.transpileModule(
    [...declarations, ...watchers].join('\n'),
    {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }
  );

  return new Function(
    ...Object.keys(dependencies),
    `${outputText}\nreturn { ${names.join(', ')} };`
  )(...Object.values(dependencies));
}

/** Runs the real card refresh and row builders against delayed worker responses. */
function appendCardFixture(type = 'ass') {
  const position = (id, quantity = 2, idx = id) => ({
    id: id + 1000,
    type,
    [`${type}_id`]: id,
    quantity,
    idx,
    operation_positions: [
      { id: id + 2000, operation_id: id + 3000, user_id: 7 }
    ]
  });
  const working = id => ({
    id,
    myQuantity: 2,
    idx: id,
    cbed: {
      id,
      name: `Позиция ${id}`,
      techProcesses: {
        operations: [
          { id: id + 3000, name: `${id + 4000}`, full_name: `Операция ${id}` }
        ]
      }
    }
  });
  const task = ids => ({
    id: 687,
    working_type: type,
    description: '',
    due_data: '2026-10-14',
    production_operation_pos: ids.map(id => position(id)),
    workingPosition: ids.map(working)
  });
  const state = reactive({
    task: task([1]),
    loader: false,
    pendingPositionIds: {},
    initialTaskState: { description: '', dueDate: '2026-10-14' },
    initialOperationPositionState: { 1: { quantity: 2, idx: 1 } }
  });
  const props = { id: 687, open: true };
  const date = { value: '2026-10-14' };
  const messages = [];
  const events = [];
  const delays = [];
  let reads = 0;
  let read = () => task([1, 25, 26]);
  const handlers = loadHandlers(
    'components/Production/ModalOneProductionTaskNew.vue',
    [
      'unmountAddPosition',
      'waitForProductionTaskPositionUpdates',
      'getEntityIdByOperationPos',
      'setDate',
      'setInitialTaskState',
      'setInitialOperationPositionState',
      'setInitialOperationEntityOrder',
      'setItems',
      'getTaskItems',
      'setCurrentTaskData',
      'setTypeOperation',
      'setOrders'
    ],
    {
      state,
      props,
      date,
      dateMethods: {
        formatToPostgresTimeFromat: value =>
          value instanceof Date ? value.toISOString().slice(0, 10) : value
      },
      fetchProductionTaskById: async id => {
        assert.equal(id, 687);
        reads++;
        return read();
      },
      window: {
        setTimeout: (resolve, delay) => {
          delays.push(delay);
          assert.equal(state.loader, true);
          assert.equal(messages.length, 0);
          resolve();
        }
      },
      getProductionTaskCardPositions,
      getProductionTaskCardOperations,
      getTableItem: (item, stockOrderType, operation) => ({
        id: item.id,
        name: item.cbed.name,
        stockOrderType,
        myQuantity: item.myQuantity,
        initialMyQuantity: item.myQuantity,
        idx: item.idx
      }),
      getProductionTaskSubtaskNumber: () => null,
      getFormattedTimeToProductionMyQuantity: () => '',
      setUsers: () => events.push('users'),
      showMessage: (...args) => messages.push(args),
      emit: event => events.push(event)
    }
  );

  return {
    ...handlers,
    state,
    props,
    date,
    task,
    messages,
    events,
    delays,
    get reads() {
      return reads;
    },
    setRead: callback => {
      read = callback;
    }
  };
}

for (const type of ['ass', 'metall']) {
  test(`${type}: append waits for every queued position and refreshes visible entities and operations`, async () => {
    const page = appendCardFixture(type);
    const responses = [
      page.task([1]),
      page.task([1, 25]),
      page.task([1, 25, 26])
    ];
    // A working entity alone does not prove the operation-position transaction is visible.
    responses[1].workingPosition = responses[2].workingPosition;
    page.setRead(() => responses.shift());

    await page.unmountAddPosition([25, 26]);

    assert.equal(page.reads, 3);
    assert.deepEqual(page.delays, [100, 200]);
    assert.deepEqual(
      page.state.items.map(row => row.id),
      [1, 25, 26]
    );
    assert.deepEqual(
      page.state.familyItems.map(row => row.entityPositionId),
      [1, 25, 26]
    );
    assert.deepEqual(
      page.state.typeOperations.map(operation => operation.tOperationName),
      ['Операция 1', 'Операция 25', 'Операция 26']
    );
    assert.deepEqual(page.events, ['users', 'unmount-updated']);
    assert.deepEqual(page.messages, [['', 'Позиции добавлены в ПЗ', 's']]);
    assert.equal(page.state.loader, false);
  });
}

test('append refresh preserves unsaved description, date, quantity and order with saved baselines', async () => {
  const page = appendCardFixture();
  page.state.task.description = 'Черновик';
  page.date.value = '2026-10-20';
  page.state.task.production_operation_pos[0].quantity = 7;
  page.state.task.production_operation_pos[0].idx = 3;
  page.state.pendingPositionIds = { 1: true };

  await page.unmountAddPosition([25, 26]);

  assert.equal(page.state.task.description, 'Черновик');
  assert.equal(page.date.value, '2026-10-20');
  assert.equal(page.state.items[0].myQuantity, 7);
  assert.equal(page.state.items[0].idx, 3);
  assert.equal(page.state.items[0].initialMyQuantity, 2);
  assert.equal(page.state.familyItems[0].initialMyQuantity, 2);
  assert.deepEqual(page.state.pendingPositionIds, { 1: true });
  assert.deepEqual(page.state.initialTaskState, {
    description: '',
    dueDate: '2026-10-14'
  });
  assert.deepEqual(page.state.initialOperationPositionState[1], {
    quantity: 2,
    idx: 1
  });
  assert.deepEqual(page.state.initialOperationPositionState[25], {
    quantity: 2,
    idx: 25
  });
});

for (const failure of [
  'read-error',
  'timeout',
  'close',
  'switch-task',
  'reopen'
]) {
  test(`append refresh handles ${failure} without claiming success or applying stale data`, async () => {
    const page = appendCardFixture();
    const draft = page.state.task;
    page.setRead(() => {
      if (failure === 'read-error') throw new Error('GET failed');
      if (failure === 'close') page.props.open = false;
      if (failure === 'reopen') page.state.task = page.task([1]);
      if (failure === 'switch-task') {
        page.props.id = 688;
        page.state.task = { id: 688 };
      }
      return page.task([1]);
    });

    await page.unmountAddPosition([25, 26]);

    if (failure !== 'switch-task' && failure !== 'reopen')
      assert.equal(page.state.task, draft);
    assert.equal(
      page.messages.some(message => message[2] === 's'),
      false
    );
    if (
      failure === 'close' ||
      failure === 'switch-task' ||
      failure === 'reopen'
    ) {
      assert.deepEqual(page.events, []);
      assert.deepEqual(page.messages, []);
      if (failure === 'switch-task') assert.equal(page.state.task.id, 688);
    } else {
      assert.equal(page.state.loader, false);
      assert.deepEqual(page.events, ['unmount-updated']);
      assert.equal(page.messages[0][2], 'w');
    }
    assert.equal(page.reads, failure === 'timeout' ? 9 : 1);
  });
}

test('existing quantity/order save waits for matching server values', async () => {
  const page = appendCardFixture();
  page.state.task.production_operation_pos[0].quantity = 7;
  page.state.task.production_operation_pos[0].idx = 3;
  page.state.loader = true;
  const responses = [page.task([1]), page.task([1])];
  responses[1].production_operation_pos[0].quantity = 7;
  responses[1].production_operation_pos[0].idx = 3;
  const saved = responses[1];
  page.setRead(() => responses.shift());

  assert.equal(await page.waitForProductionTaskPositionUpdates([1001]), saved);
  assert.equal(page.reads, 2);
});

test('append wrapper forwards added entity IDs after closing the wizard', () => {
  const events = [];
  const { unmountAddPosition } = loadHandlers(
    'views/Production/ProductionTask/ModalPTSort.vue',
    ['closeModal', 'unmountAddPosition'],
    { emits: (...args) => events.push(args) }
  );
  unmountAddPosition([25, 26]);
  assert.deepEqual(events, [
    ['unmount-close'],
    ['unmount-add-position', [25, 26]]
  ]);
});

for (const productionOperationType of ['ass', 'metall']) {
  for (const isNew of [true, false]) {
    test(`${productionOperationType}: ${isNew ? 'creation' : 'adding a position'} sends one resource per operation even with a stale split draft`, async () => {
      const state = {
        selectedPositionPO: [{ id: 81, myQuantity: 6 }],
        productionOperationType
      };
      const { useFormatPosition } = loadHandlers(
        'extensions/production-task/use-format-position.ts',
        ['useFormatPosition'],
        {}
      );
      const requests = [];
      const { saveProductionTask } = loadHandlers(
        'views/Production/ProductionTask/CreateProductionTask/extenstions/use-create-production-task-functions.ts',
        ['saveProductionTask'],
        {
          state,
          useFormatPosition,
          StockOrderType: { ass: 'ass', metall: 'metall' },
          props: { productionTaskId: 473 },
          productionTaskStore: {
            fetchCreateProductionTask: async payload => {
              requests.push(payload);
              return true;
            }
          },
          fetchAddingProductionTaskPosition: async payload => {
            requests.push(payload);
          },
          showMessage: () => {},
          emits: () => {},
          setTimeout: () => {},
          isClientError: () => false
        }
      );
      await saveProductionTask(isNew, [
        {
          full_name: 'Операция',
          tOperationId: 1,
          productionOperatioins: [
            {
              id: 81,
              operationId: 42,
              entity: { techProcesses: { operations: [{ id: 42 }] } },
              myQuantity: 6,
              selectedUsers: [1],
              selectedEquipments: [9],
              extraAssignments: [{ userId: 2, equipmentId: 10, quantity: 1 }]
            }
          ]
        }
      ]);

      assert.equal(requests.length, 1);
      const position = isNew
        ? requests[0].productionOperationPos[0]
        : requests[0];
      assert.equal(position.quantity, 6);
      assert.deepEqual(
        isNew ? position.operationPositions : position.operation_positions,
        [{ operationId: 42, employeeId: 1, equipmentId: 9 }]
      );
      assert.equal(state.isFectching, false);
    });
  }
}

for (const isNew of [true, false]) {
  for (const clientError of [true, false]) {
    test(`${isNew ? 'creation' : 'adding a position'}: ${clientError ? 'ownership rejection' : 'network failure'} releases the form without success effects`, async () => {
      const state = {
        selectedPositionPO: [{ id: 81, myQuantity: 6 }],
        productionOperationType: 'metall'
      };
      const error = new Error(
        clientError
          ? 'Состав операций не принадлежит техпроцессу выбранной сущности'
          : 'Failed to fetch'
      );
      const messages = [];
      const events = [];
      const timers = [];
      const rejectRequest = async () => {
        throw error;
      };
      const { saveProductionTask } = loadHandlers(
        'views/Production/ProductionTask/CreateProductionTask/extenstions/use-create-production-task-functions.ts',
        ['saveProductionTask'],
        {
          state,
          useFormatPosition: () => [
            {
              id: 81,
              idx: 0,
              myQuantity: 6,
              operationPositions: [
                { id: 9021, employeeIds: [61], equipmentIds: [20] }
              ]
            }
          ],
          StockOrderType: { metall: 'metall' },
          props: { productionTaskId: 884 },
          productionTaskStore: { fetchCreateProductionTask: rejectRequest },
          fetchAddingProductionTaskPosition: rejectRequest,
          showMessage: (...args) => messages.push(args),
          emits: (...args) => events.push(args),
          setTimeout: callback => timers.push(callback),
          isClientError: () => clientError
        }
      );

      if (clientError) {
        await saveProductionTask(isNew, []);
        assert.deepEqual(messages, [['', error.message, 'e']]);
      } else if (isNew) {
        await saveProductionTask(isNew, []);
        assert.deepEqual(messages, [['', 'Ошибка при создании', 'e']]);
      } else {
        await assert.rejects(saveProductionTask(isNew, []), error);
      }

      assert.equal(state.isFectching, false);
      assert.equal(timers.length, isNew ? 0 : 1);
      if (!isNew) timers[0]();
      assert.equal(state.loader, false);
      assert.deepEqual(events, []);
      assert.equal(
        messages.some(message => message[2] === 's'),
        false
      );
    });
  }
}

for (const [component, row, popoverKey] of [
  [
    'ExecutiveContent',
    { id: 81, productionTaskId: 473, operationPositionId: 42 },
    42
  ],
  [
    'ExecutiveEquipment',
    { id: 81, productionTaskId: 473, operationPosId: 42 },
    '81-473'
  ]
]) {
  test(`${component}: plus splits the operation and menu splits the task with its quantity restriction`, () => {
    const events = [];
    const props = { allowOperationSplit: true };
    let canView = true;
    const { getDecompositionOptions, getExecuterSplitBindings } = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      ['getDecompositionOptions', 'getExecuterSplitBindings'],
      {
        props,
        PARALLEL_ASSIGNMENTS_ENABLED: true,
        PRODUCTION_TASKS_VIEW_PERMISSION: { reason: 'Нет доступа к ПЗ' },
        permissionsStore: { canRequirement: () => canView },
        closePopover: key => events.push(['close', key]),
        emit: (...args) => events.push(args)
      }
    );

    const completedRow = {
      ...row,
      transferableQuantity: 0
    };
    const plus = getExecuterSplitBindings(completedRow);
    assert.equal(plus.splitLabel, 'Разделить операцию');
    assert.equal(plus.splitDisabledReason, '');
    plus.onSplit();
    assert.deepEqual(events, [['unmount-split-operation', 473, 81, 42]]);

    events.length = 0;
    const disabledOptions = getDecompositionOptions(completedRow);
    assert.equal(disabledOptions[0].value, 'Разделить ПЗ');
    assert.equal(disabledOptions[0].disabled, true);
    disabledOptions[0].function();
    assert.deepEqual(events, []);

    const transferableRow = { ...row, transferableQuantity: 7 };
    const options = getDecompositionOptions(transferableRow);
    assert.equal(options[0].disabled, false);
    options[0].function();
    assert.deepEqual(events, [
      ['close', popoverKey],
      ['unmount-decompose', 473, 81]
    ]);

    events.length = 0;
    canView = false;
    const forbiddenPlus = getExecuterSplitBindings(transferableRow);
    assert.equal(forbiddenPlus.splitDisabledReason, 'Нет доступа к ПЗ');
    forbiddenPlus.onSplit();
    assert.deepEqual(events, []);

    props.allowOperationSplit = false;
    assert.deepEqual(getDecompositionOptions(transferableRow), []);
    const previousPlus = getExecuterSplitBindings(transferableRow);
    assert.equal(previousPlus.splitLabel, 'Разделить ПЗ');
    previousPlus.onSplit();
    assert.deepEqual(events, [['unmount-decompose', 473, 81]]);
    events.length = 0;
    getExecuterSplitBindings(completedRow).onSplit();
    assert.deepEqual(events, []);
  });
}

for (const [entityField, entityId] of [
  ['assembleId', 81],
  ['metalloworkinId', 92]
]) {
  test(`operation page ${entityField}: plus and menu keep separate split modes, restrictions, and lifecycle`, () => {
    const decompositionModal = {};
    const events = [];
    let canView = true;
    const handlers = loadHandlers(
      'components/ProductionTask/ExecutiveTableNew.vue',
      [
        'getOperationEntityId',
        'getExecuterSplitBindings',
        'getDecompositionOptions',
        'openOperationSplitModal',
        'openDecompositionModal',
        'closeDecompositionModal',
        'handleSplitCompleted'
      ],
      {
        decompositionModal,
        PARALLEL_ASSIGNMENTS_ENABLED: true,
        permissionsStore: { canRequirement: () => canView },
        PRODUCTION_TASKS_VIEW_PERMISSION: { reason: 'Нет доступа к ПЗ' },
        closePopover: key => events.push(['close', key]),
        emit: (...args) => events.push(args)
      }
    );
    const row = {
      id: 473,
      operationPosId: 42,
      entityId: 999,
      [entityField]: entityId,
      transferableQuantity: 0
    };

    // The plus opens the operation form even when no quantity can move to another task.
    const plus = handlers.getExecuterSplitBindings(row);
    assert.equal(plus.splitLabel, 'Разделить операцию');
    assert.equal(plus.splitDisabledReason, '');
    plus.onSplit();
    assert.deepEqual(decompositionModal, {
      operationSplitOnly: true,
      operationPositionId: 42,
      productionTaskId: 473,
      entityId,
      isOpen: true
    });
    handlers.closeDecompositionModal();
    assert.deepEqual(events, []);
    assert.deepEqual(decompositionModal, {
      operationSplitOnly: false,
      operationPositionId: null,
      productionTaskId: null,
      entityId: null,
      isOpen: false
    });

    // The menu preserves the quantity restriction and original task decomposition.
    const disabledOption = handlers.getDecompositionOptions(row)[0];
    assert.equal(disabledOption.value, 'Разделить ПЗ');
    assert.equal(disabledOption.disabled, true);
    disabledOption.function();
    handlers.openDecompositionModal(row);
    assert.equal(decompositionModal.isOpen, false);
    const option = handlers.getDecompositionOptions({
      ...row,
      transferableQuantity: 7
    })[0];
    assert.equal(option.disabled, false);
    option.function();
    assert.deepEqual(events, [['close', 42]]);
    assert.deepEqual(decompositionModal, {
      operationSplitOnly: false,
      operationPositionId: null,
      productionTaskId: 473,
      entityId,
      isOpen: true
    });
    events.length = 0;
    handlers.handleSplitCompleted();
    assert.equal(decompositionModal.isOpen, false);
    assert.deepEqual(events, [['unmount-updated']]);

    // Reopening loads a fresh operation context; saving also clears the hidden card.
    events.length = 0;
    plus.onSplit();
    handlers.handleSplitCompleted();
    assert.equal(decompositionModal.productionTaskId, null);
    assert.equal(decompositionModal.entityId, null);
    assert.equal(decompositionModal.operationSplitOnly, false);
    assert.deepEqual(events, [['unmount-updated']]);

    canView = false;
    const forbiddenPlus = handlers.getExecuterSplitBindings(row);
    assert.equal(forbiddenPlus.splitDisabledReason, 'Нет доступа к ПЗ');
    forbiddenPlus.onSplit();
    handlers.openOperationSplitModal(row);
    assert.equal(decompositionModal.isOpen, false);
    canView = true;
    handlers.openOperationSplitModal({ id: 473, entityId: 999 });
    assert.equal(decompositionModal.isOpen, false);
  });
}

for (const [page, type] of [
  ['TaskByTOperation', 'ass'],
  ['TaskByTOperationMetalloworking', 'metall']
]) {
  test(`${page}: split completion reloads operation rows and waits for resource workload`, async () => {
    const calls = [];
    let finishWorkload;
    const workload = new Promise(resolve => {
      finishWorkload = resolve;
    });
    const { init } = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      ['init'],
      {
        props: { tOperationId: '71' },
        StockOrderType: { ass: 'ass', metall: 'metall' },
        loadEquipmentForFilter: async () => calls.push('equipment'),
        reloadOperation: async () => calls.push('rows'),
        fetchWorkload: async (stockOrderType, resource) => {
          calls.push(['workload', stockOrderType, resource]);
          await workload;
        },
        showMessage: () => assert.fail('valid operation must reload'),
        router: { go: () => assert.fail('valid operation must stay open') }
      }
    );
    let completed = false;
    const reload = init().then(() => {
      completed = true;
    });
    await Promise.resolve();
    assert.deepEqual(calls, [
      'equipment',
      'rows',
      ['workload', type, { typeOperationId: 71 }]
    ]);
    assert.equal(completed, false);
    finishWorkload();
    await reload;
    assert.equal(completed, true);
  });
}

for (const [page, routeParam, tableCount] of [
  ['TaskByUser', 'userId', 1],
  ['TaskByEquipment', 'equipmentId', 2]
]) {
  test(`${page}: split mode, cancellation, and previous task decomposition stay independent`, () => {
    const decompositionModal = {};
    const handlers = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      [
        'openOperationSplitModal',
        'openDecompositionModal',
        'closeDecompositionModal'
      ],
      { decompositionModal }
    );

    handlers.openOperationSplitModal(473, 81, 42);
    assert.deepEqual(decompositionModal, {
      operationSplitOnly: true,
      operationPositionId: 42,
      productionTaskId: 473,
      entityId: 81,
      isOpen: true
    });
    handlers.closeDecompositionModal();
    assert.equal(decompositionModal.isOpen, false);
    assert.equal(decompositionModal.productionTaskId, null);
    assert.equal(decompositionModal.entityId, null);
    assert.equal(decompositionModal.operationPositionId, null);
    handlers.openDecompositionModal(500, 90);
    assert.equal(decompositionModal.operationSplitOnly, false);
    assert.equal(decompositionModal.productionTaskId, 500);
    assert.equal(decompositionModal.entityId, 90);
    assert.equal(decompositionModal.operationPositionId, null);
  });

  test(`${page}: completion waits for every table and workload to reload`, async () => {
    const calls = [];
    let finishWorkload;
    const workload = new Promise(resolve => {
      finishWorkload = resolve;
    });
    const dependencies = {
      route: { params: { [routeParam]: '71' } },
      StockOrderType: { ass: 'ass', metall: 'metall' },
      fetchWorkload: async (type, resource) => {
        calls.push(['workload', type, resource]);
        await workload;
      }
    };
    const reload = name => async id => {
      calls.push([name, id]);
    };

    if (page === 'TaskByUser') {
      dependencies.automaticTable = { reload: reload('automatic') };
    } else {
      dependencies.reloadAutomatic = reload('automatic');
      dependencies.reloadCbed = reload('cbed');
    }

    const { handleProductionTaskUpdated } = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      ['handleProductionTaskUpdated', 'reloadTables', 'reloadWorkload'],
      dependencies
    );
    let completed = false;
    const refresh = handleProductionTaskUpdated().then(() => {
      completed = true;
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(calls.length, tableCount + 1);
    assert.equal(completed, false);
    assert.deepEqual(calls.at(-1)[2], { [routeParam]: 71 });
    finishWorkload();
    await refresh;
    assert.equal(completed, true);
  });
}

test('standalone operation dialog closes and refreshes the page without fetching a hidden card', async () => {
  const events = [];
  const selectedOperationSplitPositionId = { value: 42 };
  const handlers = loadHandlers(
    'components/Production/ModalOneProductionTaskNew.vue',
    [
      'unmountClose',
      'handleCloseOperationSplit',
      'handleOperationAssignmentsUpdated'
    ],
    {
      props: { operationSplitOnly: true, id: 473, open: true },
      selectedOperationSplitPositionId,
      emit: event => events.push(event)
    }
  );

  handlers.handleCloseOperationSplit();
  assert.equal(selectedOperationSplitPositionId.value, null);
  assert.deepEqual(events, ['unmount-close']);
  await handlers.handleOperationAssignmentsUpdated();
  assert.deepEqual(events, ['unmount-close', 'unmount-updated']);
});

test('ordinary task card remains open and refreshes its saved assignments', async () => {
  const events = [];
  const selectedOperationSplitPositionId = { value: 42 };
  const state = { loader: false };
  const task = { id: 473 };
  const handlers = loadHandlers(
    'components/Production/ModalOneProductionTaskNew.vue',
    [
      'unmountClose',
      'handleCloseOperationSplit',
      'handleOperationAssignmentsUpdated'
    ],
    {
      props: { id: 473, open: true },
      selectedOperationSplitPositionId,
      state,
      emit: event => events.push(event),
      fetchProductionTaskById: async id => {
        assert.equal(id, 473);
        return task;
      },
      init: async saved => {
        assert.equal(saved, task);
        events.push('init');
      },
      showMessage: () =>
        assert.fail('Successful refresh must not show an error')
    }
  );

  handlers.handleCloseOperationSplit();
  assert.deepEqual(events, []);
  await handlers.handleOperationAssignmentsUpdated();
  assert.deepEqual(events, ['init', 'unmount-updated']);
  assert.equal(state.loader, false);
});

test('split dialog selects the current operation instead of the first available operation', () => {
  const props = { initialOperationPositionId: 42, disabled: false };
  const operationOptions = {
    value: [
      { key: '41', disabled: false },
      { key: '42', disabled: false },
      { key: '43', disabled: true }
    ]
  };
  const { selectedOperationId, selectOperation } = loadHandlers(
    'components/Production/ModalSplitProductionTaskOperation.vue',
    ['selectedOperationId', 'selectOperation'],
    {
      props,
      operationOptions,
      ref,
      saving: ref(false),
      hasDrafts: ref(false),
      submitReady: ref(false)
    }
  );

  assert.equal(selectedOperationId.value, 42);
  selectOperation('41');
  assert.equal(selectedOperationId.value, 41);
  selectOperation('43');
  assert.equal(selectedOperationId.value, null);

  for (const initialOperationPositionId of [undefined, 43, 999]) {
    const initialized = loadHandlers(
      'components/Production/ModalSplitProductionTaskOperation.vue',
      ['selectedOperationId'],
      { props: { initialOperationPositionId }, operationOptions, ref }
    );
    assert.equal(initialized.selectedOperationId.value, null);
  }
});

for (const workingType of ['ass', 'metall']) {
  test(`${workingType}: modal selects available resources, preserves manual selection and saves only entered quantities`, async () => {
    const userId = ref(null);
    const equipmentId = ref(null);
    const quantity = ref(0);
    const drafts = ref([]);
    const removedAssignmentIds = ref([]);
    const equipmentState = reactive({ optionsByTypeOperationId: {} });
    const stops = [];
    let noResources = false;
    const props = reactive({
      modalForm: true,
      task: {
        working_type: workingType,
        workingPosition: [],
        production_operation_pos: [
          {
            id: 81,
            quantity: 10,
            operation_positions: [
              {
                id: 42,
                user_id: 1,
                equipment_id: 9,
                count_created: 0,
                is_relevance: true,
                operation: {
                  tOperationId: 71,
                  typeOperation: {
                    users: [
                      { id: 1, login: 'Assigned' },
                      { id: 2, login: 'First' },
                      { id: 3, login: 'Second' }
                    ]
                  }
                }
              }
            ]
          }
        ]
      }
    });
    let finishEquipment;
    const equipmentLoaded = new Promise(resolve => {
      finishEquipment = resolve;
    });
    const form = loadHandlers(
      'components/Production/ProductionTaskOperationAssignments.vue',
      [
        'rows',
        'selectedRow',
        'savedAssignments',
        'currentAssignments',
        'typeOperationId',
        'userOptions',
        'equipmentOptions',
        'selectOperation',
        'getDraftQuantity',
        'maxTransferQuantity',
        'sourceResourceAssigned',
        'canSubmit',
        'addDraft',
        'draftsValid',
        'getDraftLimit',
        'canSave',
        'getSplitPayload'
      ],
      {
        props,
        computed,
        userId,
        equipmentId,
        quantity,
        drafts,
        removedAssignmentIds,
        equipmentState,
        draftKey: 0,
        selectedOperationId: ref(null),
        sourceAssignmentId: ref(null),
        saving: ref(false),
        PARALLEL_ASSIGNMENTS_ENABLED: true,
        StockOrderType: { ass: 'ass', metall: 'metall' },
        watch: (...args) => {
          stops.push(watch(...args));
        },
        loadEquipmentForFilter: async typeId => {
          assert.equal(typeId, 71);
          await equipmentLoaded;
          equipmentState.optionsByTypeOperationId[71] = noResources
            ? []
            : [
                { key: '9', value: 'Assigned' },
                { key: '8', value: 'Unavailable', disabled: true },
                { key: '10', value: 'First' },
                { key: '11', value: 'Second' }
              ];
        }
      },
      ['userOptions', 'equipmentOptions']
    );

    try {
      const opening = form.selectOperation(42);
      await nextTick();
      assert.equal(userId.value, workingType === 'ass' ? 2 : 1);
      assert.equal(equipmentId.value, null);
      assert.equal(form.canSave.value, false);
      finishEquipment();
      await opening;
      await nextTick();
      assert.equal(equipmentId.value, workingType === 'metall' ? 10 : null);

      // Loading more resources does not override the user's chosen resource.
      userId.value = 3;
      if (workingType === 'metall') {
        equipmentId.value = 11;
        equipmentState.optionsByTypeOperationId[71].push({
          key: '12',
          value: 'Third'
        });
      }
      await nextTick();
      assert.equal(userId.value, 3);
      assert.equal(equipmentId.value, workingType === 'metall' ? 11 : null);

      quantity.value = 2;
      assert.equal(form.canSubmit.value, true);
      form.addDraft();
      await nextTick();
      assert.equal(userId.value, workingType === 'ass' ? 2 : 1);
      assert.equal(equipmentId.value, workingType === 'metall' ? 10 : null);
      assert.equal(quantity.value, 0);
      assert.equal(form.canSave.value, true);
      assert.deepEqual(form.getSplitPayload(), {
        userId: 3,
        equipmentId: workingType === 'metall' ? 11 : null,
        quantity: 2
      });

      // An invalid entered quantity still blocks saving existing drafts.
      quantity.value = 99;
      assert.equal(form.canSave.value, false);
      quantity.value = 0;
      drafts.value = [];
      removedAssignmentIds.value = [20];
      assert.equal(form.canSave.value, true);
      assert.deepEqual(form.getSplitPayload(), {
        assignments: [],
        removeAssignmentIds: [20]
      });

      // No available resource leaves the default selection empty.
      noResources = true;
      props.task.production_operation_pos[0].operation_positions[0].operation.typeOperation.users =
        [];
      equipmentState.optionsByTypeOperationId[71] = [];
      await form.selectOperation(42);
      await nextTick();
      assert.equal(userId.value, null);
      assert.equal(equipmentId.value, null);
    } finally {
      stops.forEach(stop => stop());
    }
  });
}

test('inline assignment form keeps manual resource selection', async () => {
  const userId = ref(null);
  const equipmentId = ref(null);
  const userOptions = ref([]);
  const equipmentOptions = ref([]);
  const stops = [];
  loadHandlers(
    'components/Production/ProductionTaskOperationAssignments.vue',
    [],
    {
      props: { modalForm: false },
      userId,
      equipmentId,
      userOptions,
      equipmentOptions,
      selectedRow: ref({}),
      watch: (...args) => {
        stops.push(watch(...args));
      }
    },
    ['userOptions', 'equipmentOptions']
  );

  try {
    userOptions.value = [{ key: '2', disabled: false }];
    equipmentOptions.value = [{ key: '10', disabled: false }];
    await nextTick();
    assert.equal(userId.value, null);
    assert.equal(equipmentId.value, null);
  } finally {
    stops.forEach(stop => stop());
  }
});

test('completed complectation keeps its technical process order in the split selector', () => {
  const operations = [
    {
      id: 12,
      operation_id: 102,
      idx: 1,
      is_relevance: true,
      operation: { full_name: 'Сборка' }
    },
    {
      id: 11,
      operation_id: 101,
      idx: 9,
      is_relevance: false,
      operation: { full_name: 'Комплектация' }
    }
  ];
  const { operationOptions } = loadHandlers(
    'components/Production/ModalSplitProductionTaskOperation.vue',
    ['operationOptions'],
    {
      computed: getter => ({
        get value() {
          return getter();
        }
      }),
      position: { value: { operation_positions: operations } },
      entity: {
        value: {
          techProcesses: {
            operations: [
              { id: 102, idx: 2 },
              { id: 101, idx: 1 }
            ]
          }
        }
      }
    }
  );
  assert.deepEqual(operationOptions.value, [
    { key: '11', value: '1. Комплектация', disabled: true },
    { key: '12', value: '2. Сборка', disabled: false }
  ]);
  assert.deepEqual(
    operations.map(operation => operation.id),
    [12, 11]
  );

  operations[1].assignments = [{ ban: false }, { ban: false }];
  assert.equal(operationOptions.value[0].disabled, false);
  operations[1].ban = true;
  assert.equal(operationOptions.value[0].disabled, true);
  assert.deepEqual(
    operationOptions.value.map(option => option.key),
    ['11', '12']
  );
});

test('split selector uses nested technical indexes when the entity process is unavailable', () => {
  const { operationOptions } = loadHandlers(
    'components/Production/ModalSplitProductionTaskOperation.vue',
    ['operationOptions'],
    {
      computed: getter => ({ value: getter() }),
      position: {
        value: {
          operation_positions: [
            {
              id: 12,
              idx: 1,
              is_relevance: true,
              operation: { idx: 2, full_name: 'Сборка' }
            },
            {
              id: 11,
              idx: 9,
              is_relevance: false,
              operation: { idx: 1, full_name: 'Комплектация' }
            }
          ]
        }
      },
      entity: { value: null }
    }
  );
  assert.deepEqual(
    operationOptions.value.map(option => option.key),
    ['11', '12']
  );
});

test('calculation type indicator describes every custom type and reacts when the row changes', () => {
  const cases = [
    [
      'prevOperationReadinessDate',
      'hand',
      'По дате готовности предыдущей операции'
    ],
    ['nextOperationWorkStart', 'hand', 'По началу работ следующей операции'],
    ['byStockOrderDate', 'hand', 'По дате заказа на склад'],
    ['byDeficitChildren', 'hand', 'По дефициту дочерних изделий']
  ];
  const props = reactive({ workStartCalcType: 'automatic' });
  const { indicator } = loadHandlers(
    'components/ProductionTask/WorkStartCalcTypeIcon.vue',
    ['indicator'],
    {
      props,
      computed,
      WorkStartCalcType: Object.fromEntries(
        cases.map(([type]) => [type, type])
      ),
      IconNameEnum: Object.fromEntries(cases.map(([, icon]) => [icon, icon])),
      WorkStartCalcTypeLabelEnum: Object.fromEntries(
        cases.map(([type, , label]) => [type, label])
      )
    }
  );

  for (const [type, icon, label] of cases) {
    props.workStartCalcType = type;
    assert.deepEqual(indicator.value, { icon, label });
  }

  for (const type of ['automatic', 'unknown', undefined, null]) {
    props.workStartCalcType = type;
    assert.equal(indicator.value, null);
  }
});

for (const [component, idKey] of [
  ['ExecutiveContent', 'operationPositionId'],
  ['ExecutiveEquipment', 'operationPosId']
]) {
  test(`${component}: custom calculations use an informational icon and automatic calculations keep editing`, () => {
    const props = { manageManualStartTime: true, dataTestid: 'MergedTasks' };
    const { renderStartTimeControl } = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      ['canManageManualStartTime', 'renderStartTimeControl'],
      {
        props,
        WorkStartCalcType: { automatic: 'automatic' },
        WorkStartCalcTypeIcon: 'calculation-type-icon',
        h: (component, props, slots) => ({ component, props, slots }),
        permissionsStore: { canRequirement: () => false },
        PRODUCTION_TASK_START_TIME_UPDATE_POLICY: { reason: 'Нет доступа' },
        YTooltip: 'tooltip',
        Button: 'button',
        SizesEnum: { little: 'little' },
        ButtonTypeEnum: { ghost: 'ghost' }
      }
    );

    for (const workStartCalcType of [
      'prevOperationReadinessDate',
      'nextOperationWorkStart',
      'byStockOrderDate',
      'byDeficitChildren'
    ]) {
      const icon = renderStartTimeControl({
        id: 1,
        [idKey]: 71,
        workStartCalcType
      });
      assert.equal(icon.component, 'calculation-type-icon');
      assert.equal(icon.props.workStartCalcType, workStartCalcType);
      assert.equal(icon.props.onClick, undefined);
    }

    const automatic = renderStartTimeControl({
      id: 1,
      [idKey]: 71,
      workStartCalcType: 'automatic'
    });
    assert.equal(automatic.component, 'tooltip');
    assert.equal(automatic.slots.default().props.disabled, true);
    assert.equal(automatic.props.hint, 'Нет доступа');

    props.manageManualStartTime = false;
    assert.equal(
      renderStartTimeControl({ workStartCalcType: 'byStockOrderDate' }),
      null
    );
  });

  test(`${component}: manual start editor carries the selected resource assignment`, () => {
    const events = [];
    const { openManualStartTimeEditor } = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      ['canManageManualStartTime', 'openManualStartTimeEditor'],
      {
        props: { manageManualStartTime: true },
        WorkStartCalcType: { automatic: 'automatic' },
        emit: (...args) => events.push(args)
      }
    );
    const start = new Date('2026-10-06T08:00:00Z');
    openManualStartTimeEditor({
      [idKey]: 71,
      assignmentId: 82,
      workStartCalcType: 'automatic',
      startTimeValue: start,
      isManualStartTime: true
    });
    assert.deepEqual(events, [
      ['unmount-edit-start-time', 71, start, true, 82]
    ]);
  });
}

for (const [page, routeParam] of [
  ['TaskByUser', 'userId'],
  ['TaskByEquipment', 'equipmentId']
]) {
  test(`${page}: saves and resets the selected share, reloads the page, and clears its identity`, async () => {
    const state = {
      isOpen: false,
      operationPositionId: null,
      assignmentId: null,
      startTime: null,
      isManualStartTime: false
    };
    const requests = [];
    const reloads = [];
    const handlers = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      [
        'openManualStartTimeModal',
        'closeManualStartTimeModal',
        'submitManualStartTime'
      ],
      {
        manualStartTimeModal: state,
        fetchSetOperationPositionStartTime: async request =>
          requests.push(request),
        reloadTables: async id => reloads.push(id),
        route: { params: { [routeParam]: '9' } },
        isClientError: () => false
      }
    );
    const manualStart = new Date('2026-10-06T08:00:00Z');
    handlers.openManualStartTimeModal(71, null, false, 82);
    await handlers.submitManualStartTime(manualStart);
    assert.deepEqual(requests[0], {
      operationPositionId: 71,
      assignmentId: 82,
      time: manualStart
    });
    assert.equal(state.assignmentId, null);
    handlers.openManualStartTimeModal(71, manualStart, true, 82);
    await handlers.submitManualStartTime(null);
    assert.deepEqual(requests[1], {
      operationPositionId: 71,
      assignmentId: 82,
      time: null
    });
    handlers.openManualStartTimeModal(72, null, false);
    await handlers.submitManualStartTime(manualStart);
    assert.deepEqual(requests[2], {
      operationPositionId: 72,
      time: manualStart
    });
    assert.deepEqual(reloads, [9, 9, 9]);
    assert.equal(state.isOpen, false);
  });
}
