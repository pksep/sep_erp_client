import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

/** Executes production handlers with isolated API and page dependencies. */
function loadHandlers(path, names, dependencies) {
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

  /** Keeps the complete handler body rather than a copy of its implementation. */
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
  ['ExecutiveEquipment', { id: 81, productionTaskId: 473 }, '81-473']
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
    assert.deepEqual(events, [['unmount-split-operation', 473, 81]]);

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
      productionTaskId: 473,
      entityId,
      isOpen: true
    });
    handlers.closeDecompositionModal();
    assert.deepEqual(events, []);
    assert.deepEqual(decompositionModal, {
      operationSplitOnly: false,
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
  ['TaskByUser', 'userId', 2],
  ['TaskByEquipment', 'equipmentId', 3]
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

    handlers.openOperationSplitModal(473, 81);
    assert.deepEqual(decompositionModal, {
      operationSplitOnly: true,
      productionTaskId: 473,
      entityId: 81,
      isOpen: true
    });
    handlers.closeDecompositionModal();
    assert.equal(decompositionModal.isOpen, false);
    assert.equal(decompositionModal.productionTaskId, null);
    assert.equal(decompositionModal.entityId, null);
    handlers.openDecompositionModal(500, 90);
    assert.equal(decompositionModal.operationSplitOnly, false);
    assert.equal(decompositionModal.productionTaskId, 500);
    assert.equal(decompositionModal.entityId, 90);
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
      dependencies.operationTable = { reload: reload('operations') };
    } else {
      dependencies.reloadAutomatic = reload('automatic');
      dependencies.reloadOperation = reload('operations');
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

for (const [component, idKey] of [
  ['ExecutiveContent', 'operationPositionId'],
  ['ExecutiveEquipment', 'operationPosId']
]) {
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
