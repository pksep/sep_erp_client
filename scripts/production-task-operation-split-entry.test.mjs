import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import * as Vue from 'vue';
import { compile, parse } from '@vue/compiler-dom';
import { renderToString } from 'vue/server-renderer';
import { parse as parseSfc } from '@vue/compiler-sfc';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  createCorrectColumnConfig,
  tablesEnumConfig
} = require('@pksep/zod-shared');
const {
  getProductionTaskCardPositions,
  getProductionTaskCardOperations
} = require('../node_modules/@pksep/zod-shared/dist/excel-export/production-task-card.js');

test('equipment: new executor follows equipment in old settings and respects saved hiding', () => {
  const config = [
    tablesEnumConfig.name,
    tablesEnumConfig.responsibleEquipment,
    tablesEnumConfig.productionTaskDueDate
  ].map((columnName, position) => ({ columnName, position, isShow: true }));
  // Уже загруженный store может содержать старый конфиг без новой колонки.
  const configTables = ref({ production_task_by_equipment: config });
  const page = loadHandlers(
    'views/Production/ProductionTask/TaskByEquipment.vue',
    [
      'taskByEquipmentDefaultColumnOrder',
      'defaultExportColumns',
      'cloneDefaultExportColumns',
      'getTaskByEquipmentConfig',
      'sortTableConfigByPosition',
      'createExportColumnsByConfig',
      'sortedColumns',
      'visibleColumns'
    ],
    {
      tablesEnumConfig,
      configTables,
      computed,
      createCorrectColumnConfig,
      isProductionTaskCompletionColumn: () => false
    }
  );
  const initialColumns = page.visibleColumns.value;
  assert.equal(
    initialColumns.indexOf(tablesEnumConfig.responsibleUserName),
    initialColumns.indexOf(tablesEnumConfig.responsibleEquipment) + 1
  );
  assert.deepEqual(configTables.value.production_task_by_equipment, config);

  const table = loadHandlers(
    'components/ProductionTask/ExecutiveEquipment.vue',
    ['visibleColumns'],
    {
      tablesEnumConfig,
      configTables,
      computed,
      props: {
        get sortArr() {
          return page.visibleColumns.value;
        }
      },
      isProductionTaskCompletionColumn: () => false
    }
  );
  assert.ok(
    table.visibleColumns.value.includes(tablesEnumConfig.responsibleUserName)
  );

  configTables.value.production_task_by_equipment = [
    {
      columnName: tablesEnumConfig.responsibleUserName,
      position: 0,
      isShow: false
    },
    ...config.map(item => ({ ...item, position: item.position + 1 }))
  ];
  assert.ok(
    !page.visibleColumns.value.includes(tablesEnumConfig.responsibleUserName)
  );
  assert.ok(
    !table.visibleColumns.value.includes(tablesEnumConfig.responsibleUserName)
  );
  assert.equal(
    page.createExportColumnsByConfig(
      configTables.value.production_task_by_equipment
    )[0].field,
    tablesEnumConfig.responsibleUserName
  );
});

for (const tourIdPrefix of [
  'TaskByEquipment-AutomaticTable',
  'TaskByEquipment-CbedTable'
]) {
  test(`equipment: ${tourIdPrefix} renders the executor from page columns with stale saved settings`, async () => {
    const props = reactive({
      dataTestid: tourIdPrefix,
      isTourEnabled: true,
      tourIdPrefix,
      sortArr: [
        tablesEnumConfig.responsibleEquipment,
        tablesEnumConfig.responsibleUserName
      ]
    });
    const table = loadHandlers(
      'components/ProductionTask/ExecutiveEquipment.vue',
      [
        'thClassByKey',
        'renderEquipmentHeaderLabel',
        'getTourId',
        'renderEquipmentHeader',
        'visibleColumns',
        'visibleItems',
        'sortedColumnItems'
      ],
      {
        props,
        tablesEnumConfig,
        computed,
        h: Vue.h,
        configTables: {
          value: {
            production_task_by_equipment: [
              {
                columnName: tablesEnumConfig.responsibleEquipment,
                isShow: true
              }
            ]
          }
        },
        isProductionTaskCompletionColumn: () => false,
        markColumns: [],
        markCountColumn: { value: 0 },
        renderEquipmentCell: () => {},
        renderResponsibleUserCell: () => {},
        TableTh: {
          setup:
            (_input, { attrs, slots }) =>
            () =>
              Vue.h('th', attrs, slots.default?.())
        }
      }
    );
    /** Рендерит реальные заголовки таблицы с текущей видимостью страницы. */
    const renderHeaders = () =>
      renderToString(
        Vue.createSSRApp({
          render: () =>
            Vue.h(
              'table',
              Vue.h(
                'thead',
                Vue.h(
                  'tr',
                  table.sortedColumnItems.value.map(column =>
                    column.headerLabel({ key: column.key, selected: false })
                  )
                )
              )
            )
        })
      );
    const html = await renderHeaders();
    assert.match(html, /Оборудование<\/th><th[^>]*>Исполнитель<\/th>/);
    assert.ok(
      html.includes(`data-tour-id="${tourIdPrefix}-Th-ResponsibleUser"`)
    );

    // Явное скрытие и пустой выбор колонок также приходят со страницы.
    props.sortArr = [tablesEnumConfig.responsibleEquipment];
    assert.doesNotMatch(await renderHeaders(), /Исполнитель/);
    props.sortArr = [];
    assert.equal(table.sortedColumnItems.value.length, 0);
  });
}

test('equipment: executor selection emits the selected share and opens the permitted employee card', () => {
  const events = [];
  const loaded = [];
  const routes = [];
  const permissions = { allowed: false };
  const state = {};
  const { renderResponsibleUserCell } = loadHandlers(
    'components/ProductionTask/ExecutiveEquipment.vue',
    ['renderResponsibleUserCell', 'getExecuterSplitBindings'],
    {
      h: Vue.h,
      withDirectives: vnode => vnode,
      vPermissionDisabled: {},
      ProductionTaskExecuterCell: {},
      Button: {},
      SizesEnum: { little: 'little' },
      ButtonTypeEnum: { secondary: 'secondary' },
      BaseFilter: {},
      props: { dataTestid: 'Equipment', allowOperationSplit: true },
      PARALLEL_ASSIGNMENTS_ENABLED: true,
      PRODUCTION_TASKS_VIEW_PERMISSION: { reason: 'Нет доступа к ПЗ' },
      stateUsers: { optionsByTypeOperationId: {} },
      getUserById: id =>
        id === '19' ? { id: 19, login: 'Новый сотрудник' } : undefined,
      loadUsersForFilter: id => {
        loaded.push(id);
      },
      emit: (...args) => events.push(args),
      state,
      permissionsStore: { canRequirement: () => permissions.allowed },
      router: { push: route => routes.push(route) },
      EMPLOYEES_VIEW_PERMISSION: 'employees'
    }
  );
  const row = {
    item: {
      id: 2,
      productionTaskId: 11,
      operationPosId: 71,
      assignmentId: 82,
      currentOperation: { typeOperationId: 91 },
      responsibleUser: { id: 18, login: 'Назначенный сотрудник' }
    }
  };
  const cell = renderResponsibleUserCell(row);
  assert.equal(cell.props.splitLabel, 'Разделить операцию');
  assert.equal(cell.props.splitDisabledReason, 'Нет доступа к ПЗ');
  cell.props.onSplit();
  assert.deepEqual(events, []);
  const filter = cell.children.default();
  filter.props.onUnmountOpenOnce();
  assert.deepEqual(loaded, [91]);
  filter.props.onChange('19');
  filter.props.onChange('unknown');
  assert.deepEqual(events, [['unmount-change-responsible', 71, 19, 82]]);
  const body = filter.children.body({ closeOpenList: () => {} });
  const label = body.children[0];
  assert.equal(label.children, 'Назначенный сотрудник');
  label.props.onClick();
  assert.equal(state.isShowUserModal, undefined);
  assert.deepEqual(routes, []);
  permissions.allowed = true;
  label.props.onClick();
  assert.deepEqual(routes, [
    { name: 'task-by-user', params: { taskId: 'null', userId: 18 } }
  ]);

  // Кнопка в колонке сотрудника использует точную операцию той же строки.
  const allowedCell = renderResponsibleUserCell(row);
  assert.equal(allowedCell.props.splitDisabledReason, '');
  allowedCell.props.onSplit();
  assert.deepEqual(events, [
    ['unmount-change-responsible', 71, 19, 82],
    ['unmount-split-operation', 11, 2, 71]
  ]);
});

test('equipment: changing an executor uses the canonical endpoint for exactly one share', async () => {
  const saved = [];
  let reloads = 0;
  const { handleChangeResponsible } = loadHandlers(
    'views/Production/ProductionTask/TaskByEquipment.vue',
    ['handleChangeResponsible'],
    {
      stateAutomatic: {
        tasks: [
          { operationPosId: 71, assignmentId: 82, responsibleUser: { id: 18 } },
          { operationPosId: 71, assignmentId: 83, responsibleUser: { id: 19 } }
        ]
      },
      fetchSetResponsibleToProductionTaskItem: async (...args) => {
        saved.push(args);
      },
      handleProductionTaskUpdated: async () => {
        reloads += 1;
      }
    }
  );
  await handleChangeResponsible(71, 19, 82);
  await handleChangeResponsible(71, 19, 83);
  await handleChangeResponsible(71, 19, 84);
  assert.deepEqual(saved, [[{ productionPosId: 71, userId: 19 }, 82]]);
  assert.equal(reloads, 1);
});

for (const [page, primaryType] of [
  ['TaskByTOperation', 'user'],
  ['TaskByTOperationMetalloworking', 'equipment']
]) {
  test(`${page}: each resource column calls its canonical endpoint for the selected share`, async () => {
    const calls = [];
    const position = {
      operationPosId: 71,
      assignmentId: 82,
      executerType: primaryType,
      responsibleEquipment: { id: 18, name: 'Станок' },
      responsibleUser: { id: 31, login: 'Сотрудник' }
    };
    const handlers = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      ['unmountChangeExecuter', 'saveExecuterInPosition'],
      {
        state: { positions: [position] },
        ExecutiveTypeEnum: { equipment: 'equipment', user: 'user' },
        fetchSetEquipmentToProductionTaskItem: async (...args) =>
          calls.push(['equipment', ...args]),
        fetchSetResponsibleToProductionTaskItem: async (...args) =>
          calls.push(['user', ...args]),
        reloadOperation: async () => {},
        isClientError: () => false,
        showMessage: () => assert.fail('Unexpected resource error')
      }
    );

    await handlers.unmountChangeExecuter(
      71,
      42,
      'Новый станок',
      82,
      'equipment'
    );
    await handlers.unmountChangeExecuter(71, 42, 'Новый сотрудник', 82, 'user');
    await handlers.unmountChangeExecuter(71, 42, 'Чужая доля', 83, 'user');
    assert.deepEqual(calls, [
      ['equipment', 71, 42, 82],
      ['user', { productionPosId: 71, userId: 42 }, 82]
    ]);
    assert.equal(position.responsibleEquipment.id, 18);
    assert.equal(position.responsibleUser.id, 31);
  });
}

test('operation table resolves both resources and sends the secondary resource type', () => {
  const events = [];
  const position = {
    operationPosId: 71,
    assignmentId: 82,
    executerType: 'user',
    executerEntity: { id: 99, label: 'Legacy' },
    responsibleEquipment: { id: 18, name: 'Станок' },
    responsibleUser: { id: 31, login: 'Сотрудник' }
  };
  const handlers = loadHandlers(
    'components/ProductionTask/ExecutiveTableNew.vue',
    ['getExecuterEntity', 'getExecuterLabel', 'handleChangeExecuter'],
    {
      props: { type: 'user' },
      state: { positons: [position] },
      ExecutiveTypeEnum: { equipment: 'equipment', user: 'user' },
      getEquipmentById: () => ({ name: 'Новый станок' }),
      getUserById: () => ({ login: 'Новый сотрудник' }),
      isEquipmentOptionDisabled: () => false,
      emit: (...args) => events.push(args)
    }
  );

  assert.deepEqual(handlers.getExecuterEntity(position, 'equipment'), {
    id: 18,
    label: 'Станок'
  });
  assert.deepEqual(handlers.getExecuterEntity(position, 'user'), {
    id: 31,
    label: 'Сотрудник'
  });
  handlers.handleChangeExecuter(71, '42', 82, 'equipment');
  handlers.handleChangeExecuter(71, '43', 82, 'user');
  assert.deepEqual(events, [
    ['unmount-change-resource', 71, 42, 'Новый станок', 82, 'equipment'],
    ['unmount-change-executer', 71, 43, 'Новый сотрудник', 82]
  ]);
});

test('employee table equipment selector preserves the employee and targets the selected share', () => {
  const events = [];
  const position = {
    id: 1,
    operationPositionId: 71,
    assignmentId: 82,
    responsibleUser: { id: 31, login: 'Сотрудник' }
  };
  const { renderEquipmentCell } = loadHandlers(
    'components/ProductionTask/ExecutiveContent.vue',
    ['renderEquipmentCell'],
    {
      h: Vue.h,
      props: { dataTestid: 'Employee' },
      ProductionTaskExecuterCell: {},
      BaseFilter: {},
      getExecuterSplitBindings: () => ({}),
      stateEquipment: { optionsByTypeOperationId: {} },
      getEquipmentById: () => ({ id: 42, name: 'Новый станок' }),
      emit: (...args) => events.push(args)
    }
  );
  const cell = renderEquipmentCell({ position });
  cell.children.default().props.onChange('42');
  assert.deepEqual(events, [['unmount-change-equipment', 71, 42, 82]]);
  assert.equal(position.responsibleUser.id, 31);
});

/** Executes production handlers with isolated API and page dependencies. */
function loadHandlers(
  path,
  names,
  dependencies,
  watchedNames = [],
  includeMounted = false
) {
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
      includeMounted &&
      ts.isExpressionStatement(node) &&
      ts.isCallExpression(node.expression) &&
      node.expression.expression.getText(parsed) === 'onMounted'
    ) {
      watchers.push(node.getText(parsed));
    }

    if (
      ts.isExpressionStatement(node) &&
      ts.isCallExpression(node.expression) &&
      node.expression.expression.getText(parsed) === 'watch'
    ) {
      const watched = node.expression.arguments[0];
      if (
        (ts.isArrayLiteralExpression(watched) &&
          watched.elements.every(element =>
            watchedNames.includes(element.getText(parsed))
          )) ||
        (ts.isArrowFunction(watched) &&
          watchedNames.includes(watched.body.getText(parsed)))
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

/**
 * Includes the equipment cell's ownership check when isolating its calendar handler.
 * @param {string} component
 * @returns {string[]}
 */
function startTimeEditorHandlers(component) {
  const handlers = ['canManageManualStartTime', 'openManualStartTimeEditor'];
  if (component === 'ExecutiveEquipment') handlers.push('hasEmployeeStartTime');

  return handlers;
}

const { getManualStartTimeEditorValue, getManualStartTimeAdditionalHours } =
  loadHandlers(
    'utils/date/get-manual-start-time-editor-value.ts',
    ['getManualStartTimeEditorValue', 'getManualStartTimeAdditionalHours'],
    {}
  );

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
      [
        'init',
        ...(page === 'TaskByTOperation' ? ['loadOperationWorkload'] : [])
      ],
      {
        workloadType: ref('ass'),
        isWorkloadLoading: ref(false),
        stateWorkload: { items: [] },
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
  ['TaskByEquipment', 'equipmentId', 1]
]) {
  test(`${page}: explicit calendar selection still saves and refreshes the queue`, async () => {
    const calls = [];
    const date = ref(new Date('2026-11-02T05:00:00Z'));
    const { handleChangeDate } = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      [
        'handleChangeDate',
        ...(page === 'TaskByUser' ? ['handleProductionTaskUpdated'] : [])
      ],
      {
        date,
        savedQueueStart: ref(date.value),
        route: { params: { [routeParam]: '71' } },
        handleChange: value => {
          date.value = value;
        },
        setTime: async () => calls.push(['save', date.value.toISOString()]),
        reloadStartTime: async id => calls.push(['start', id]),
        automaticTable: { reload: async id => calls.push(['rows', id]) },
        resourceQueue: {
          refreshResetAvailability: async () => calls.push(['reset'])
        },
        reloadWorkload: async id => calls.push(['workload', id]),
        reloadTables: async id => calls.push(['rows', id])
      }
    );
    await handleChangeDate(new Date('2026-11-03T05:12:00Z'));
    assert.deepEqual(calls, [
      ['save', '2026-11-03T05:12:00.000Z'],
      ...(page === 'TaskByUser'
        ? [['rows', 71], ['reset'], ['start', 71], ['workload', 71]]
        : [
            ['workload', 71],
            ['rows', 71]
          ])
    ]);
  });

  test(`${page}: calendar save refreshes the stored queue start without writing it back`, async () => {
    const calls = [];
    const date = ref(new Date('2026-11-02T05:00:00Z'));
    const expected = new Date('2026-11-03T05:00:00Z');
    const savedQueueStart = ref(null);
    const route = { params: { [routeParam]: '71' } };
    const readStart = async id => {
      calls.push(['start', id]);
      return { id: 5, time: expected.toISOString() };
    };
    const stops = [];
    const handlers = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      [
        'refreshAfterWorkdayChange',
        'reloadStartTime',
        ...(page === 'TaskByUser' ? ['handleProductionTaskUpdated'] : [])
      ],
      {
        date,
        savedQueueStart,
        route,
        fetchGetStartTimeByUserID: readStart,
        fetchGetStartTimeDetalByEquipmentId: readStart,
        automaticTable: { reload: async id => calls.push(['rows', id]) },
        resourceQueue: {
          refreshResetAvailability: async () => calls.push(['reset'])
        },
        reloadWorkload: async id => calls.push(['workload', id]),
        reloadTables: async id => calls.push(['rows', id]),
        setTime: () => assert.fail('API refresh must not save the start again'),
        isStartTimeInitialized: ref(true),
        watch: (...args) => stops.push(watch(...args))
      },
      ['date.value']
    );

    try {
      await handlers.refreshAfterWorkdayChange();
      await nextTick();
      assert.equal(date.value.getTime(), expected.getTime());
      assert.equal(savedQueueStart.value.getTime(), expected.getTime());
      assert.deepEqual(calls, [
        ['start', 71],
        ...(page === 'TaskByUser'
          ? [['rows', 71], ['reset'], ['start', 71], ['workload', 71]]
          : [
              ['workload', 71],
              ['rows', 71]
            ])
      ]);
    } finally {
      stops.forEach(stop => stop());
    }
  });

  test(`${page}: delayed start response does not overwrite another resource's calendar`, async () => {
    const original = new Date('2026-11-02T05:00:00Z');
    const date = ref(original);
    const route = { params: { [routeParam]: '71' } };
    let finish;
    const response = new Promise(resolve => {
      finish = resolve;
    });
    const { reloadStartTime } = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      ['reloadStartTime'],
      {
        date,
        route,
        fetchGetStartTimeByUserID: () => response,
        fetchGetStartTimeDetalByEquipmentId: () => response
      }
    );
    const pending = reloadStartTime(71);
    route.params[routeParam] = '72';
    finish({ time: '2026-11-03T05:00:00Z' });
    await pending;
    assert.equal(date.value.getTime(), original.getTime());
  });

  test(`${page}: rejected start restores the confirmed calendar minute`, async () => {
    const saved = new Date('2026-11-02T05:00:00Z');
    const date = ref(new Date('2026-11-03T05:12:00Z'));
    const messages = [];
    const rejectSave = async () => {
      throw Error('Ошибка сохранения');
    };
    const { setTime } = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      ['setTime'],
      {
        date,
        savedQueueStart: ref(saved),
        route: { params: { [routeParam]: '71' } },
        fetchSetStartTimeByUserId: rejectSave,
        fetchSetStartTimeDetalByEquipmentId: rejectSave,
        isClientError: () => true,
        showMessage: (...args) => messages.push(args)
      }
    );
    await setTime();
    assert.deepEqual(messages, [['', 'Ошибка сохранения', 'e']]);
    assert.equal(date.value.getTime(), saved.getTime());
  });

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
      resourceQueue: { refreshResetAvailability: async () => {} },
      reloadStartTime: async () => {},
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

for (const { linkedUsers, linkedEquipments } of [
  { linkedUsers: [{ id: 1 }], linkedEquipments: [{ id: 10 }] },
  { linkedUsers: [], linkedEquipments: [] },
  { linkedUsers: [{ id: 1 }], linkedEquipments: [{ id: 12 }, { id: 10 }] }
]) {
  test(`task creation and decomposition keep unlinked selections with ${linkedUsers.length} linked users and equipment order ${linkedEquipments.map(item => item.id)}`, async () => {
    let initialize;
    const state = {
      getUsers: [
        { id: 1, login: 'First' },
        { id: 2, login: 'Second' }
      ],
      getEquipments: [
        { id: 10, name: 'Z Linked' },
        { id: 11, name: 'A Other' },
        { id: 12, name: 'B Taken' }
      ],
      getUsersForMultiselect: []
    };
    const props = {
      typeOperationId: 71,
      usedEquipmentsByEntityId: { 1: [12] },
      items: [
        {
          id: 100,
          typeIzd: 'detal',
          entity: { id: 1 },
          selectedUsers: [2],
          selectedEquipments: [11]
        }
      ]
    };
    const defaultUser = ref([]);
    const defaultEquipment = ref({});

    // Execute the table's actual mount callback without opening ERP dialogs.
    const table = loadHandlers(
      'views/Production/ProductionTask/POTableByTypeOperation.vue',
      [
        'setDefaultAvailableEquipment',
        'getEquipmentOptions',
        'isEquipmentDisabledForItem',
        'getUsedEquipmentIdsInCurrentOperation'
      ],
      {
        state,
        props,
        defaultUser,
        defaultEquipment,
        EntityTypes: { detal: 'detal' },
        usersStore: { getUsersByTypeOperation: async () => linkedUsers },
        equipmentApi: {
          fetchAllEquipment: async () => state.getEquipments,
          fetchByTypeOperation: async () => linkedEquipments
        },
        onMounted: callback => {
          initialize = callback;
        }
      },
      [],
      true
    );

    await initialize();
    assert.deepEqual(props.items[0].selectedUsers, [2]);
    assert.equal(defaultUser.value[0].id, 2);
    assert.equal(state.getUsersForMultiselect.length, 2);
    assert.equal(
      state.getUsersForMultiselect.find(user => user.id === 1).used,
      linkedUsers.length > 0
    );
    assert.equal(
      state.getUsersForMultiselect.find(user => user.id === 2).used,
      false
    );
    assert.deepEqual(props.items[0].selectedEquipments, [11]);
    assert.equal(defaultEquipment.value['100-0'], 11);
    const equipmentOptions = table.getEquipmentOptions(props.items[0]);
    assert.equal(equipmentOptions.length, 3);
    assert.equal(
      equipmentOptions.find(item => item.id === 10).used,
      linkedEquipments.some(item => item.id === 10)
    );
    assert.equal(equipmentOptions.find(item => item.id === 11).used, false);
    assert.equal(equipmentOptions.find(item => item.id === 11).disabled, false);
    assert.equal(equipmentOptions.find(item => item.id === 12).disabled, true);
    assert.equal(equipmentOptions[0].id, linkedEquipments[0]?.id ?? 11);
    if (linkedEquipments.length === 2) {
      assert.deepEqual(
        equipmentOptions.map(item => item.id),
        [12, 10, 11]
      );
    }
  });
}

for (const operationTypes of [71, [71, 72]]) {
  test(`equipment assignment filter includes all machines for ${operationTypes} without duplicate pages`, async () => {
    const all = Array.from({ length: 30 }, (_, index) => ({
      id: index + 1,
      name: `Machine ${index + 1}`
    }));
    let allCalls = 0;
    let pageCalls = 0;
    const { useEquipemntesFilter } = loadHandlers(
      'extensions/equipments/use-equipments-filter.ts',
      ['useEquipemntesFilter'],
      {
        reactive,
        watch: () => {},
        nextTick,
        useFilters: () => ({ setQueries: () => {} }),
        useEquipmentStore: () => ({
          getEquipmentsByTypeOperation: async id => [
            { id: id === 71 ? 30 : 29 }
          ]
        }),
        useEquipment: () => ({
          fetchAllEquipment: async light => {
            assert.equal(light, true);
            allCalls++;
            return all;
          },
          fetchEquipmentPaginate: async () => {
            pageCalls++;
            return { rows: [all[29]], count: 1 };
          }
        }),
        showMessage: (...args) => {
          assert.fail(args.join(' '));
        }
      }
    );
    const filter = useEquipemntesFilter(operationTypes, {
      includeAllEquipment: true
    });
    await filter.loadEquipmentForFilter();
    assert.equal(filter.state.optionsByTypeOperationId[71].length, 30);
    assert.equal(filter.state.optionsByTypeOperationId[71][0].key, '30');
    assert.equal(filter.state.optionsByTypeOperationId[71][0].used, true);
    assert.equal(
      filter.state.optionsByTypeOperationId[71].find(item => item.key === '1')
        .used,
      false
    );
    assert.equal(filter.getEquipmentById(1).name, 'Machine 1');
    if (Array.isArray(operationTypes))
      assert.equal(filter.state.optionsByTypeOperationId[72][0].key, '29');
    await filter.paginate(71);
    assert.equal(allCalls, 1);
    await filter.loadEquipmentForFilter();
    assert.equal(filter.state.optionsByTypeOperationId[71].length, 30);
    assert.equal(pageCalls, 0);

    // Viewing filters retain their original operation-scoped API and pagination.
    const viewingFilter = useEquipemntesFilter(71);
    await viewingFilter.loadEquipmentForFilter();
    assert.equal(viewingFilter.state.optionsByTypeOperationId[71].length, 1);
    assert.equal(pageCalls, 1);

    // Opening several operation rows during the initial load must populate every cache.
    const concurrent = useEquipemntesFilter(undefined, {
      includeAllEquipment: true
    });
    const previousCalls = allCalls;
    await Promise.all([
      concurrent.loadEquipmentForFilter(),
      concurrent.loadEquipmentForFilter(71),
      concurrent.loadEquipmentForFilter(72)
    ]);
    assert.equal(concurrent.state.optionsByTypeOperationId[71].length, 30);
    assert.equal(concurrent.state.optionsByTypeOperationId[72].length, 30);
    assert.equal(allCalls, previousCalls + 1);
  });
}

test('operation table assigns machines outside the page filter and keeps occupied ones disabled', async () => {
  const stateEquipment = reactive({
    options: [],
    optionsByTypeOperationId: {}
  });
  const props = { executerOptions: [{ key: '10', value: 'Linked' }] };
  const loaded = [];
  const table = loadHandlers(
    'components/ProductionTask/ExecutiveTableNew.vue',
    [
      'getPositionTypeOperationId',
      'getEquipmentFilterOptions',
      'isEquipmentOptionDisabled',
      'handleLoadOptionsEquipment'
    ],
    {
      props,
      stateEquipment,
      isUserExecuterType: () => false,
      ExecutiveTypeEnum: { user: 'user', equipment: 'equipment' },
      IzdType: { detal: 'detal' },
      loadEquipmentForFilter: async typeId => {
        loaded.push(typeId);
        stateEquipment.optionsByTypeOperationId[typeId] = [
          { key: '10', value: 'Linked', used: true },
          { key: '11', value: 'Other', used: false },
          { key: '12', value: 'Taken', used: false }
        ];
      }
    }
  );
  const position = {
    type: 'detal',
    currentOperation: { typeOperationId: 71 },
    usedEquipmentsId: [12],
    executerType: 'equipment',
    executerEntity: { id: 10 }
  };

  table.handleLoadOptionsEquipment(position);
  await nextTick();
  const options = table.getEquipmentFilterOptions(position);
  assert.equal(options.length, 3);
  assert.equal(options.find(item => item.key === '11').disabled, false);
  assert.equal(options.find(item => item.key === '12').disabled, true);
  assert.equal(options[0].used, true);
  table.handleLoadOptionsEquipment(position);
  assert.deepEqual(loaded, [71]);
});

test('split preview resolves an unlinked user name from the common directory', () => {
  const { getUserName } = loadHandlers(
    'components/Production/ProductionTaskOperationAssignments.vue',
    ['getUserName'],
    {
      getUserById: id => (id === 2 ? { login: 'Другой сотрудник' } : undefined)
    }
  );

  assert.equal(
    getUserName(2, {
      operation: { operation: { typeOperation: { users: [] } } }
    }),
    'Другой сотрудник'
  );
});

for (const workingType of ['ass', 'metall']) {
  test(`${workingType}: modal preserves source equipment, manual selection and entered quantities`, async () => {
    const userId = ref(null);
    const equipmentId = ref(null);
    const quantity = ref(0);
    const drafts = ref([]);
    const removedAssignmentIds = ref([]);
    const equipmentState = reactive({ optionsByTypeOperationId: {} });
    const usersState = reactive({ optionsByTypeOperationId: {} });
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
                      { id: 2, login: 'First' }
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
        'equipmentPositionsByTypeOperationId',
        'selectOperation',
        'getDraftQuantity',
        'maxTransferQuantity',
        'sourceResourceAssigned',
        'fullTransfer',
        'fullTransferDraft',
        'canTransferAssignment',
        'canTransfer',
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
        ref,
        userId,
        equipmentId,
        quantity,
        drafts,
        removedAssignmentIds,
        equipmentState,
        equipmentStore: {
          getEquipmentsByTypeOperation: async () => [{ id: 11 }, { id: 10 }]
        },
        usersState,
        loadUsersForFilter: async typeId => {
          assert.equal(typeId, 71);
          usersState.optionsByTypeOperationId[71] = noResources
            ? []
            : [
                { key: '1', value: 'Assigned', used: true },
                { key: '2', value: 'First', used: true },
                { key: '3', value: 'Second' }
              ];
        },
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
      assert.equal(equipmentId.value, 9);
      assert.equal(form.canSave.value, false);
      finishEquipment();
      await opening;
      await nextTick();
      assert.equal(equipmentId.value, 9);
      if (workingType === 'metall') {
        assert.deepEqual(
          form.equipmentOptions.value.map(item => item.key),
          ['11', '10', '9', '8']
        );
        assert.equal(
          form.equipmentOptions.value.find(item => item.key === '9').disabled,
          true
        );
      }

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
      assert.equal(equipmentId.value, workingType === 'metall' ? 11 : 9);

      quantity.value = 2;
      assert.equal(form.canSubmit.value, true);
      // A user outside the operation type is selectable and keeps the green mark off.
      assert.equal(
        form.userOptions.value.find(option => option.key === '3').used,
        undefined
      );
      form.addDraft();
      await nextTick();
      // Assembly still forbids selecting the same user in another share.
      assert.equal(
        form.userOptions.value.find(option => option.key === '3').disabled,
        workingType === 'ass'
      );
      assert.equal(userId.value, workingType === 'ass' ? 2 : 1);
      assert.equal(equipmentId.value, null);
      assert.equal(quantity.value, 0);
      assert.equal(form.canSave.value, true);
      assert.deepEqual(form.getSplitPayload(), {
        userId: 3,
        equipmentId: workingType === 'metall' ? 11 : 9,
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

      // An empty directory preserves the source display without permitting a new share.
      noResources = true;
      props.task.production_operation_pos[0].operation_positions[0].operation.typeOperation.users =
        [];
      equipmentState.optionsByTypeOperationId[71] = [];
      await form.selectOperation(42);
      await nextTick();
      assert.equal(userId.value, null);
      assert.equal(equipmentId.value, 9);
      assert.equal(form.canSubmit.value, false);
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

/** Runs the actual full-transfer validation, watchers and save handler. */
function fullTransferFixture(type = 'ass', assignments) {
  const props = reactive({
    modalForm: true,
    disabled: false,
    task: { working_type: type }
  });
  const selectedRow = ref({
    operation: {
      id: 42,
      user_id: 1,
      equipment_id: 9,
      count_created: 0,
      is_relevance: true,
      assignments
    },
    position: { quantity: 1 }
  });
  const selectedOperationId = ref(42);
  const sourceAssignmentId = ref(null);
  const userId = ref(null);
  const quantity = ref(0);
  const drafts = ref([]);
  const removedAssignmentIds = ref([]);
  const saving = ref(false);
  const events = [];
  const messages = [];
  const requests = [];
  const splitRequests = [];
  const stops = [];
  const api = {
    save: async (...args) => requests.push(args)
  };
  const handlers = loadHandlers(
    'components/Production/ProductionTaskOperationAssignments.vue',
    [
      'savedAssignments',
      'currentAssignments',
      'userOptions',
      'canTransfer',
      'canTransferAssignment',
      'fullTransfer',
      'fullTransferDraft',
      'previewAssignments',
      'canSubmit',
      'sourceResourceAssigned',
      'draftsValid',
      'getDraftLimit',
      'getDraftCompleted',
      'getSplitPayload',
      'addDraft',
      'removeDraft',
      'canSave',
      'getDraftQuantity',
      'maxTransferQuantity',
      'submitSplit',
      'cancelSplit'
    ],
    {
      props,
      computed,
      selectedRow,
      selectedOperationId,
      sourceAssignmentId,
      userId,
      quantity,
      drafts,
      removedAssignmentIds,
      saving,
      typeOperationId: ref(71),
      usersState: {
        optionsByTypeOperationId: {
          71: [1, 2, 3].map(id => ({ key: String(id), value: `Worker ${id}` }))
        }
      },
      StockOrderType: { ass: 'ass', metall: 'metall' },
      PARALLEL_ASSIGNMENTS_ENABLED: true,
      equipmentId: ref(9),
      equipmentOptions: ref([{ key: '9', disabled: true }, { key: '10' }]),
      draftKey: 0,
      fetchSplitOperationPosition: (...args) => splitRequests.push(args),
      fetchSetResponsibleToProductionTaskItem: (...args) => api.save(...args),
      isClientError: error => error.clientError === true,
      showMessage: (...args) => messages.push(args),
      emit: (...args) => events.push(args),
      watch: (...args) => stops.push(watch(...args))
    }
  );

  return {
    ...handlers,
    props,
    selectedRow,
    selectedOperationId,
    sourceAssignmentId,
    userId,
    quantity,
    drafts,
    removedAssignmentIds,
    saving,
    events,
    messages,
    requests,
    splitRequests,
    api,
    stop: () => stops.forEach(stop => stop())
  };
}

for (const type of ['ass', 'metall']) {
  for (const count of [1, 12]) {
    test(`${type}: assigning all ${count} pieces changes the user without a new assignment`, async t => {
      const form = fullTransferFixture(type);
      t.after(form.stop);
      form.selectedRow.value.position.quantity = count;
      const original = JSON.stringify(form.selectedRow.value);
      assert.equal(form.maxTransferQuantity.value, count);
      assert.equal(form.canSave.value, false);
      form.quantity.value = count;
      form.userId.value = 1;
      assert.equal(form.canSave.value, false);
      form.userId.value = 3;
      assert.equal(form.canSave.value, true);
      await form.submitSplit();
      assert.deepEqual(form.requests, [[{ productionPosId: 42, userId: 3 }]]);
      assert.deepEqual(form.splitRequests, []);
      assert.equal(JSON.stringify(form.selectedRow.value), original);
      assert.deepEqual(form.events, [
        ['saving-change', true],
        ['saving-change', false],
        ['updated']
      ]);
      assert.equal(form.selectedOperationId.value, null);
      assert.equal(form.messages[0][1], 'Исполнитель операции изменён');
    });
  }

  test(`${type}: full quantity targets the selected assignment and preserves quantities, completion and equipment`, async t => {
    const assignments = [
      {
        id: 82,
        priority: 1,
        user_id: 2,
        equipment_id: 10,
        quantity: 4,
        count_created: 1,
        is_relevance: true
      },
      {
        id: 81,
        priority: 0,
        user_id: 1,
        equipment_id: 9,
        quantity: 6,
        count_created: 3,
        is_relevance: true
      }
    ];
    const form = fullTransferFixture(type, assignments);
    t.after(form.stop);
    form.sourceAssignmentId.value = 82;
    form.quantity.value = 4;
    form.selectedRow.value.position.quantity = 10;
    form.selectedRow.value.operation.count_created = 4;
    const original = JSON.stringify(form.selectedRow.value);
    assert.equal(form.savedAssignments.value[0].id, 81);
    form.userId.value = 1;
    assert.equal(form.canSave.value, type === 'metall');
    form.userId.value = 3;
    assert.equal(form.canSave.value, true);
    await form.submitSplit();
    assert.deepEqual(form.requests, [[{ productionPosId: 42, userId: 3 }, 82]]);
    assert.equal(JSON.stringify(form.selectedRow.value), original);
  });
}

for (const invalid of [
  'disabled',
  'banned',
  'closed',
  'draft',
  'removal',
  'unknown-user'
]) {
  test(`full transfer blocks ${invalid} without a request`, async t => {
    const form = fullTransferFixture();
    t.after(form.stop);
    form.userId.value = 3;
    form.quantity.value = 1;
    if (invalid === 'disabled') form.props.disabled = true;
    if (invalid === 'banned') form.selectedRow.value.operation.ban = true;
    if (invalid === 'closed')
      form.selectedRow.value.operation.is_relevance = false;
    if (invalid === 'draft') form.drafts.value.push({ userId: 2, quantity: 1 });
    if (invalid === 'removal') form.removedAssignmentIds.value.push(82);
    if (invalid === 'unknown-user') form.userId.value = 999;
    assert.equal(form.canSave.value, false);
    await form.submitSplit();
    assert.deepEqual(form.requests, []);
    assert.deepEqual(form.events, []);
  });
}

test('full transfer keeps the form open after a server conflict and allows retry', async t => {
  const form = fullTransferFixture();
  t.after(form.stop);
  form.userId.value = 3;
  form.quantity.value = 1;
  form.api.save = async () => {
    throw { clientError: true, message: 'Назначение изменилось' };
  };
  await form.submitSplit();
  assert.equal(form.saving.value, false);
  assert.equal(form.selectedOperationId.value, 42);
  assert.equal(form.userId.value, 3);
  assert.equal(
    form.events.some(([event]) => event === 'updated'),
    false
  );
  assert.equal(form.messages[0][1], 'Назначение изменилось');
  form.api.save = async (...args) => form.requests.push(args);
  await form.submitSplit();
  assert.equal(form.requests.length, 1);
  assert.equal(form.events.at(-1)[0], 'updated');
});

test('full transfer locks repeated saving and closing until the request finishes', async t => {
  const form = fullTransferFixture();
  t.after(form.stop);
  let finish;
  form.userId.value = 3;
  form.quantity.value = 1;
  form.api.save = async (...args) => {
    form.requests.push(args);
    await new Promise(resolve => {
      finish = resolve;
    });
  };
  const pending = form.submitSplit();
  await form.submitSplit();
  form.cancelSplit();
  assert.equal(form.requests.length, 1);
  assert.equal(form.saving.value, true);
  assert.equal(
    form.events.some(([event]) => event === 'cancel'),
    false
  );
  finish();
  await pending;
  assert.equal(form.saving.value, false);
});

test('quantity automatically selects full transfer and returns to partial splitting without resetting the user', async t => {
  const form = fullTransferFixture();
  t.after(form.stop);
  form.selectedRow.value.position.quantity = 12;
  form.userId.value = 3;
  form.quantity.value = 11;
  assert.equal(form.fullTransfer.value, false);
  assert.equal(form.canSubmit.value, true);
  form.quantity.value = 12;
  assert.equal(form.fullTransfer.value, true);
  assert.equal(form.canSave.value, true);
  form.quantity.value = 5;
  assert.equal(form.fullTransfer.value, false);
  assert.equal(form.canSubmit.value, true);
  assert.equal(form.userId.value, 3);
  form.quantity.value = 13;
  assert.equal(form.canSave.value, false);
  assert.deepEqual(form.requests, []);
});

for (const type of ['ass', 'metall']) {
  test(`${type}: adding all 12 pieces previews a replacement and saves it through responsible API`, async t => {
    const form = fullTransferFixture(type);
    t.after(form.stop);
    form.selectedRow.value.position.quantity = 12;
    form.selectedRow.value.operation.count_created = 4;
    form.userId.value = 3;
    form.quantity.value = 11;
    assert.equal(form.canSubmit.value, false);
    form.quantity.value = 12;
    assert.equal(form.canSubmit.value, true);
    form.addDraft();
    assert.equal(form.drafts.value.length, 1);
    assert.equal(form.fullTransferDraft.value.quantity, 12);
    assert.equal(form.fullTransferDraft.value.equipmentId, 9);
    assert.equal(form.getDraftCompleted(form.fullTransferDraft.value), 4);
    assert.equal(form.previewAssignments.value.length, 0);
    assert.equal(form.canSave.value, true);
    form.addDraft();
    assert.equal(form.drafts.value.length, 1);
    await form.submitSplit();
    assert.deepEqual(form.requests, [[{ productionPosId: 42, userId: 3 }]]);
    assert.deepEqual(form.splitRequests, []);
  });
}

test('removing a full-transfer draft restores the original assignment without saving', t => {
  const form = fullTransferFixture();
  t.after(form.stop);
  form.userId.value = 3;
  form.quantity.value = 1;
  form.addDraft();
  form.removeDraft(form.fullTransferDraft.value.key);
  assert.equal(form.fullTransferDraft.value, undefined);
  assert.equal(form.previewAssignments.value[0].quantity, 1);
  assert.equal(form.maxTransferQuantity.value, 1);
  assert.equal(form.canSave.value, false);
  assert.deepEqual(form.requests, []);
});

test('partial quantity still saves through the existing split API and preserves completed pieces', async t => {
  const form = fullTransferFixture();
  t.after(form.stop);
  form.selectedRow.value.position.quantity = 12;
  form.selectedRow.value.operation.count_created = 4;
  form.userId.value = 3;
  form.quantity.value = 8;
  assert.equal(form.canSave.value, true);
  form.quantity.value = 9;
  assert.equal(form.canSave.value, false);
  form.quantity.value = 8;
  await form.submitSplit();
  assert.deepEqual(form.requests, []);
  assert.deepEqual(form.splitRequests, [
    [42, { userId: 3, equipmentId: 9, quantity: 8 }]
  ]);
});

test('the operation dialog has no separate radio mode selector', () => {
  const source = readFileSync(
    new URL(
      '../src/components/Production/ModalSplitProductionTaskOperation.vue',
      import.meta.url
    ),
    'utf8'
  );
  const { descriptor } = parseSfc(source);
  assert.doesNotMatch(
    descriptor.template.content,
    /YRadio|Способ передачи|full-transfer/
  );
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

test('deadline pin uses exact operation dates and excludes manual and nonautomatic starts', () => {
  const types = [
    'automatic',
    'prevOperationReadinessDate',
    'nextOperationWorkStart',
    'byStockOrderDate',
    'byDeficitChildren'
  ];
  const deadlineStart = new Date('2026-11-26T09:00:00Z');
  const props = reactive({
    workStartCalcType: 'automatic',
    isManualStartTime: false,
    isManualQueuePosition: false,
    startTime: deadlineStart,
    calculatedStartTime: deadlineStart
  });
  const { indicator } = loadHandlers(
    'components/ProductionTask/WorkStartCalcTypeIcon.vue',
    ['indicator'],
    {
      props,
      computed,
      WorkStartCalcType: Object.fromEntries(types.map(type => [type, type])),
      IconNameEnum: { hand: 'hand', pin: 'pin' },
      WorkStartCalcTypeLabelEnum: Object.fromEntries(
        types.map(type => [type, type])
      )
    }
  );

  for (const [secondsBeforeDeadline, expected] of [
    [61, false],
    [60, false],
    [59, true],
    [0, true],
    [-60, true]
  ]) {
    props.startTime = new Date(
      deadlineStart.getTime() - secondsBeforeDeadline * 1000
    );
    assert.equal(indicator.value?.icon === 'pin', expected);
  }

  props.isManualQueuePosition = true;
  assert.equal(indicator.value.icon, 'pin');
  assert.equal(indicator.value.label, 'Сущность не может быть подвинута');
  props.isManualStartTime = true;
  assert.equal(indicator.value.icon, 'hand');
  assert.equal(indicator.value.label, 'Начало работ задано вручную');
  props.isManualStartTime = false;
  props.isManualQueuePosition = false;

  for (const type of types.slice(1)) {
    props.workStartCalcType = type;
    assert.equal(indicator.value.icon, 'hand');
  }

  props.workStartCalcType = 'automatic';
  for (const value of [null, undefined, 'invalid']) {
    props.calculatedStartTime = value;
    assert.equal(indicator.value, null);
  }
});

for (const [component, idKey] of [
  ['ExecutiveContent', 'operationPositionId'],
  ['ExecutiveEquipment', 'operationPosId']
]) {
  test(`${component}: calculation indicators remain visible and all calculation types keep permission-controlled editing`, () => {
    const props = { manageManualStartTime: true, dataTestid: 'MergedTasks' };
    const { renderStartTimeControl } = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      ['canManageManualStartTime', 'renderStartTimeControl'],
      {
        props,
        WorkStartCalcType: { automatic: 'automatic' },
        getManualStartTimeEditorValue,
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
      const control = renderStartTimeControl({
        id: 1,
        [idKey]: 71,
        workStartCalcType
      });
      assert.equal(control[0].component, 'calculation-type-icon');
      assert.equal(control[0].props.workStartCalcType, workStartCalcType);
      assert.equal(control[1].component, 'tooltip');
      assert.equal(control[1].slots.default().props.disabled, true);
      assert.equal(control[1].props.hint, 'Нет доступа');
    }

    const automatic = renderStartTimeControl({
      id: 1,
      [idKey]: 71,
      workStartCalcType: 'automatic',
      startTimeValue: '2026-11-26T09:00:00Z',
      calculatedStartTimeValue: '2026-11-26T09:00:00Z'
    });
    assert.equal(automatic.length, 2);
    assert.equal(automatic[0].component, 'calculation-type-icon');
    assert.equal(automatic[0].props.workStartCalcType, 'automatic');
    assert.equal(automatic[0].props.startTime, '2026-11-26T09:00:00Z');
    assert.equal(
      automatic[0].props.calculatedStartTime,
      '2026-11-26T09:00:00Z'
    );
    assert.equal(automatic[1].component, 'tooltip');
    assert.equal(automatic[1].slots.default().props.disabled, true);
    assert.equal(automatic[1].props.hint, 'Нет доступа');

    props.manageManualStartTime = false;
    // Индикатор сохраняется и на страницах без календаря редактирования.
    const indicator = renderStartTimeControl({
      workStartCalcType: 'byStockOrderDate'
    });
    assert.equal(indicator.component, 'calculation-type-icon');
    assert.equal(indicator.props.onClick, undefined);
  });

  test(`${component}: manual start editor carries the selected resource assignment`, () => {
    const events = [];
    const { openManualStartTimeEditor } = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      startTimeEditorHandlers(component),
      {
        props: { manageManualStartTime: true },
        state: { positions: [] },
        IzdType: { detal: 'detal' },
        ProductionOperationType: { metalworking: 'metalworking' },
        WorkStartCalcType: { automatic: 'automatic' },
        getManualStartTimeEditorValue,
        emit: (...args) => events.push(args)
      }
    );
    const start = new Date('2026-10-06T08:00:00Z');
    openManualStartTimeEditor({
      [idKey]: 71,
      assignmentId: 82,
      type: 'cbed',
      productionOperationType: 'metalworking',
      workStartCalcType: 'automatic',
      startTimeValue: start,
      isManualStartTime: true
    });
    assert.deepEqual(events, [
      ['unmount-edit-start-time', 71, start, true, 82, undefined, true]
    ]);
  });
}

for (const [component, idKey, dateKey] of [
  ['ExecutiveEquipment', 'operationPosId', 'calculatedTime'],
  ['ExecutiveContent', 'operationPositionId', 'requiredTime']
]) {
  test(`${component}: editing a manual start prefills the completion of the row directly above in displayed order`, () => {
    const events = [];
    const previous = {
      [idKey]: 72,
      calculatedTime: '2026-10-30T10:00:00Z',
      [dateKey]: '2026-10-29T16:45:00+05:00'
    };
    const current = {
      [idKey]: 71,
      type: 'cbed',
      productionOperationType: 'metalworking',
      workStartCalcType: 'automatic',
      startTimeValue: '2026-10-29T08:00:00Z',
      isManualStartTime: true,
      prevOperation: { dateExecute: '2026-10-28T08:00:00Z' }
    };
    const state = { positions: [previous, current] };
    const { openManualStartTimeEditor } = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      startTimeEditorHandlers(component),
      {
        // Исходный порядок отличается от отображаемого после перестановки строк.
        props: { manageManualStartTime: true, items: [current, previous] },
        state,
        IzdType: { detal: 'detal' },
        ProductionOperationType: { metalworking: 'metalworking' },
        WorkStartCalcType: { automatic: 'automatic' },
        getManualStartTimeEditorValue,
        emit: (...args) => events.push(args)
      }
    );

    // Обработчик получает копию строки: совпадение по ссылке не гарантируется.
    openManualStartTimeEditor({ ...current });
    assert.deepEqual(events, [
      [
        'unmount-edit-start-time',
        71,
        previous[dateKey],
        true,
        null,
        undefined,
        true
      ]
    ]);
    assert.equal(current.startTimeValue, '2026-10-29T08:00:00Z');

    // Новое открытие учитывает новый порядок и не переносит дату из прошлой формы.
    state.positions = [current, previous];
    openManualStartTimeEditor({ ...current });
    assert.deepEqual(events[1], [
      'unmount-edit-start-time',
      71,
      current.startTimeValue,
      true,
      null,
      undefined,
      true
    ]);
  });

  test(`${component}: manual start prefill identifies the selected share of a split operation`, () => {
    const events = [];
    const firstShare = {
      [idKey]: 71,
      assignmentId: 81,
      [dateKey]: '2026-10-29T09:30:00Z'
    };
    const selectedShare = {
      [idKey]: 71,
      assignmentId: 82,
      type: 'cbed',
      productionOperationType: 'metalworking',
      workStartCalcType: 'automatic',
      startTimeValue: '2026-10-29T08:00:00Z',
      isManualStartTime: true
    };
    const { openManualStartTimeEditor } = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      startTimeEditorHandlers(component),
      {
        props: { manageManualStartTime: true },
        state: { positions: [firstShare, selectedShare] },
        IzdType: { detal: 'detal' },
        ProductionOperationType: { metalworking: 'metalworking' },
        WorkStartCalcType: { automatic: 'automatic' },
        getManualStartTimeEditorValue,
        emit: (...args) => events.push(args)
      }
    );

    // Дата берётся у строки выше, но сохранение остаётся привязанным к выбранной доле.
    openManualStartTimeEditor({ ...selectedShare });
    assert.deepEqual(events, [
      [
        'unmount-edit-start-time',
        71,
        firstShare[dateKey],
        true,
        82,
        undefined,
        true
      ]
    ]);
  });

  for (const {
    name,
    previous,
    isManualStartTime,
    includeCurrent,
    startTime
  } of [
    { name: 'first row', previous: null },
    { name: 'missing completion date', previous: {} },
    { name: 'invalid completion date', previous: { [dateKey]: 'invalid' } },
    {
      name: 'automatic calculation without a manual start',
      previous: { [dateKey]: '2026-10-29T09:30:00Z' },
      isManualStartTime: false
    },
    {
      name: 'selected row no longer present',
      previous: { [dateKey]: '2026-10-29T09:30:00Z' },
      includeCurrent: false
    },
    { name: 'missing current start', previous: {}, startTime: null }
  ]) {
    test(`${component}: manual start prefill preserves the existing value for ${name}`, () => {
      const events = [];
      const current = {
        [idKey]: 71,
        type: 'cbed',
        productionOperationType: 'metalworking',
        workStartCalcType: 'automatic',
        startTimeValue: startTime === null ? null : '2026-10-29T08:00:00Z',
        isManualStartTime: isManualStartTime ?? true
      };
      const positions = previous
        ? [
            // Не пропускаем строку без даты ради более ранней заполненной строки.
            { [idKey]: 73, [dateKey]: '2026-10-29T07:00:00Z' },
            { [idKey]: 72, ...previous }
          ]
        : [];

      if (includeCurrent !== false) positions.push(current);

      const { openManualStartTimeEditor } = loadHandlers(
        `components/ProductionTask/${component}.vue`,
        startTimeEditorHandlers(component),
        {
          props: { manageManualStartTime: true },
          state: { positions },
          IzdType: { detal: 'detal' },
          ProductionOperationType: { metalworking: 'metalworking' },
          WorkStartCalcType: { automatic: 'automatic' },
          getManualStartTimeEditorValue,
          emit: (...args) => events.push(args)
        }
      );

      // Отсутствующие даты и строки не должны менять прежний контракт редактора.
      openManualStartTimeEditor({ ...current });
      assert.deepEqual(events, [
        [
          'unmount-edit-start-time',
          71,
          current.startTimeValue,
          current.isManualStartTime,
          null,
          undefined,
          true
        ]
      ]);
    });
  }
}

/** Loads the real operation-table editor with isolated permissions and transport. */
function operationManualStartFixture() {
  const props = { manageManualStartTime: true, dataTestid: 'OperationTasks' };
  const state = { positons: [] };
  const manualStartTimeModal = {};
  const requests = [];
  const events = [];
  const messages = [];
  let canUpdate = true;
  let saveError;
  const handlers = loadHandlers(
    'components/ProductionTask/ExecutiveTableNew.vue',
    [
      'canManageManualStartTime',
      'openManualStartTimeEditor',
      'closeManualStartTimeModal',
      'submitManualStartTime',
      'getManualStartTimeOptions',
      'renderStartTimeControl'
    ],
    {
      props,
      state,
      manualStartTimeModal,
      getManualStartTimeEditorValue,
      WorkStartCalcType: { automatic: 'automatic' },
      permissionsStore: { canRequirement: () => canUpdate },
      PRODUCTION_TASK_START_TIME_UPDATE_POLICY: { reason: 'Нет доступа' },
      fetchSetOperationPositionStartTime: async request => {
        requests.push(request);
        if (saveError) throw saveError;
      },
      emit: (...args) => events.push(args),
      isClientError: error => error === saveError,
      showMessage: (...args) => messages.push(args),
      WorkStartCalcTypeIcon: 'calculation-type-icon',
      ManualStartTimeCalendarIcon: 'calendar-icon',
      h: (component, props, slots) => ({ component, props, slots }),
      YTooltip: 'tooltip',
      Button: 'button',
      SizesEnum: { little: 'little' },
      ButtonTypeEnum: { ghost: 'ghost' }
    }
  );

  return {
    ...handlers,
    props,
    state,
    manualStartTimeModal,
    requests,
    events,
    messages,
    setPermission: value => {
      canUpdate = value;
    },
    failSave: error => {
      saveError = error;
    }
  };
}

test('negative readiness delays round upwards to hundredths without losing an exact hundredth', () => {
  for (const [minutes, hours] of [
    [-61, 1.02],
    [-62, 1.04],
    [-1, 0.02],
    [-90, 1.5],
    [-66.06, 1.11],
    [-74.40000000000002, 1.24],
    [-74.4006, 1.25]
  ]) {
    assert.equal(getManualStartTimeAdditionalHours(minutes), hours);
  }
  for (const delay of [undefined, null, 0, 61, NaN, -Infinity]) {
    assert.equal(getManualStartTimeAdditionalHours(delay), undefined);
  }
});

for (const page of ['TaskByUser', 'TaskByEquipment']) {
  test(`${page}: manual mode receives the selected share's initial hours and clears them before the next row`, async () => {
    const manualStartTimeModal = {};
    const requests = [];
    const editor = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      ['openManualStartTimeModal', 'closeManualStartTimeModal'],
      {
        manualStartTimeModal,
        resourceQueue: { load: async request => requests.push(request) },
        selectedResourceQueue: {
          value: { load: async request => requests.push(request) }
        },
        personalQueueUserId: { value: null },
        stateAutomatic: { tasks: [] },
        isClientError: () => false,
        showMessage: () => assert.fail('Unexpected error')
      }
    );
    await editor.openManualStartTimeModal(
      71,
      '2026-10-29T08:00:00Z',
      false,
      82,
      1.02,
      true
    );
    assert.equal(manualStartTimeModal.initialAdditionalHours, 1.02);
    assert.equal(manualStartTimeModal.queueEnabled, true);
    assert.equal(manualStartTimeModal.isOpen, true);
    assert.deepEqual(requests, [{ operationPositionId: 71, assignmentId: 82 }]);
    editor.closeManualStartTimeModal();
    assert.equal(manualStartTimeModal.initialAdditionalHours, undefined);
    assert.equal(manualStartTimeModal.queueEnabled, false);
    requests.length = 0;
    await editor.openManualStartTimeModal(72, null, false, null, 1.5, false);
    assert.equal(manualStartTimeModal.initialAdditionalHours, 1.5);
    assert.equal(manualStartTimeModal.queueEnabled, false);
    assert.deepEqual(requests, []);
    editor.closeManualStartTimeModal();
    await editor.openManualStartTimeModal(73, null, false);
    assert.equal(manualStartTimeModal.initialAdditionalHours, undefined);
  });
}

for (const [component, idKey] of [
  ['ExecutiveContent', 'operationPositionId'],
  ['ExecutiveEquipment', 'operationPosId']
]) {
  test(`${component}: the selected share's suggestion reaches the page with the unchanged date and assignment`, () => {
    const events = [];
    const editor = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      startTimeEditorHandlers(component),
      {
        props: { manageManualStartTime: true, resourceQueueEnabled: true },
        state: { positions: [] },
        IzdType: { detal: 'detal' },
        ProductionOperationType: { metalworking: 'metalworking' },
        WorkStartCalcType: { automatic: 'automatic' },
        getManualStartTimeEditorValue,
        emit: (...args) => events.push(args)
      }
    );
    for (const [
      workStartCalcType,
      type,
      productionOperationType,
      queueEnabled
    ] of [
      ['automatic', 'cbed', 'metalworking', true],
      ['byStockOrderDate', 'cbed', 'metalworking', false],
      ['automatic', 'detal', 'assembly', component === 'ExecutiveContent']
    ]) {
      editor.openManualStartTimeEditor({
        [idKey]: 71,
        assignmentId: 82,
        type,
        productionOperationType,
        workStartCalcType,
        startTimeValue: '2026-10-29T08:00:00Z',
        isManualStartTime: false,
        initialAdditionalHours: 1.02
      });
      assert.deepEqual(events.at(-1), [
        'unmount-edit-start-time',
        71,
        '2026-10-29T08:00:00Z',
        false,
        82,
        1.02,
        queueEnabled
      ]);
    }
  });
}

for (const page of ['TaskByTOperation', 'TaskByTOperationMetalloworking']) {
  test(`${page}: rows retain the raw readiness suggestion separately from the two-decimal column`, () => {
    const mapper = loadHandlers(
      `views/Production/ProductionTask/${page}.vue`,
      ['getTaskByEquipmentItem'],
      {
        getType: () => ['detal', 'Деталь'],
        IzdType: { detal: 'detal' },
        ExecutiveTypeEnum: { equipment: 'equipment', user: 'user' },
        getLocalDateAndTime: () => '-',
        getLocalDate: () => '-',
        getTimeFromMinute: () => '0',
        getTimeHoursFromMinutes: minutes => (minutes / 60).toFixed(2),
        getManualStartTimeAdditionalHours,
        getOperation: () => null,
        getMark: () => null
      }
    );
    const row = mapper.getTaskByEquipmentItem({
      entityType: 'detal',
      entity: { id: 1 },
      operations: [],
      marks: [],
      equipmentIds: [],
      metalloworkingTime: 0,
      assembleTime: 0,
      workStartReadinessDelay: -61
    });
    assert.equal(row.initialAdditionalHours, 1.02);
    assert.equal(row.workStartReadinessDelay, '-1.02');
  });
}

test('ExecutiveTableNew: initial readiness hours are editable and use the existing save with working minutes', async () => {
  const editor = operationManualStartFixture();
  editor.openManualStartTimeEditor({
    operationPosId: 71,
    assignmentId: 82,
    workStartCalcType: 'automatic',
    startTimeValue: '2026-10-29T08:00:00Z',
    initialAdditionalHours: 1.02
  });
  assert.equal(editor.manualStartTimeModal.initialAdditionalHours, 1.02);
  assert.deepEqual(editor.requests, []);
  await editor.submitManualStartTime(new Date('2026-10-29T08:00:00Z'), 61);
  assert.equal(editor.requests[0].additionalMinutes, 61);
  assert.equal(editor.requests[0].assignmentId, 82);
  assert.equal(editor.manualStartTimeModal.initialAdditionalHours, undefined);
});

test('ExecutiveTableNew: menu and calendar prefill the preceding row date for the selected share without saving', () => {
  const editor = operationManualStartFixture();
  const row = {
    operationPosId: 71,
    assignmentId: 82,
    workStartCalcType: 'automatic',
    isManualStartTime: true,
    startTimeValue: '2026-10-29T08:00:00Z'
  };
  const previous = {
    operationPosId: 71,
    assignmentId: 81,
    calculatedCreateTime: '2026-10-29T16:45:00+05:00',
    planReadyTime: '2026-10-30T10:00:00Z'
  };
  editor.state.positons = [previous, row];
  editor.getManualStartTimeOptions(row)[0].function();
  assert.deepEqual(editor.manualStartTimeModal, {
    isOpen: true,
    operationPositionId: 71,
    assignmentId: 82,
    isManualStartTime: true,
    startTime: previous.calculatedCreateTime,
    initialAdditionalHours: undefined
  });
  editor.closeManualStartTimeModal();
  assert.equal(editor.manualStartTimeModal.startTime, null);
  assert.equal(editor.manualStartTimeModal.assignmentId, null);

  // Кнопка календаря использует тот же редактор и не запускает действие строки.
  let propagationStopped = false;
  const control = editor.renderStartTimeControl(row);
  const button = control[1].slots.default();
  button.props.onClick({
    stopPropagation: () => {
      propagationStopped = true;
    }
  });
  assert.equal(propagationStopped, true);
  assert.equal(
    editor.manualStartTimeModal.startTime,
    previous.calculatedCreateTime
  );
  assert.deepEqual(editor.requests, []);
  assert.equal(row.startTimeValue, '2026-10-29T08:00:00Z');

  // Переоткрытие первой строки и строки без даты сохраняет текущее начало.
  for (const calculatedCreateTime of [undefined, null, 'invalid']) {
    editor.state.positons = [{ ...previous, calculatedCreateTime }, row];
    editor.openManualStartTimeEditor(row);
    assert.equal(editor.manualStartTimeModal.startTime, row.startTimeValue);
  }
  editor.state.positons = [row, previous];
  editor.openManualStartTimeEditor(row);
  assert.equal(editor.manualStartTimeModal.startTime, row.startTimeValue);
});

test('ExecutiveTableNew: saving and resetting a manual start use the canonical API and refresh the parent page', async () => {
  const editor = operationManualStartFixture();
  const row = {
    operationPosId: 71,
    assignmentId: 82,
    workStartCalcType: 'automatic',
    isManualStartTime: true,
    startTimeValue: '2026-10-29T08:00:00Z'
  };
  editor.state.positons = [row];
  const date = new Date('2026-10-29T09:30:00Z');

  for (const time of [date, null]) {
    editor.openManualStartTimeEditor(row);
    await editor.submitManualStartTime(time);
    assert.deepEqual(editor.requests.at(-1), {
      operationPositionId: 71,
      assignmentId: 82,
      time
    });
    assert.equal(editor.manualStartTimeModal.isOpen, false);
    assert.equal(editor.manualStartTimeModal.operationPositionId, null);
    assert.equal(editor.manualStartTimeModal.assignmentId, null);
  }
  assert.deepEqual(editor.events, [['unmount-updated'], ['unmount-updated']]);

  // Неразделённая операция сохраняется без идентификатора назначения.
  editor.openManualStartTimeEditor({ ...row, assignmentId: null });
  await editor.submitManualStartTime(date);
  assert.deepEqual(editor.requests.at(-1), {
    operationPositionId: 71,
    time: date
  });
});

test('ExecutiveTableNew: failed saving preserves the form and does not refresh the page', async () => {
  const editor = operationManualStartFixture();
  editor.openManualStartTimeEditor({
    operationPosId: 71,
    workStartCalcType: 'automatic',
    isManualStartTime: true,
    startTimeValue: '2026-10-29T08:00:00Z'
  });
  editor.failSave(new Error('Операция изменилась'));
  await editor.submitManualStartTime(new Date('2026-10-29T09:30:00Z'));
  assert.equal(editor.manualStartTimeModal.isOpen, true);
  assert.equal(editor.manualStartTimeModal.operationPositionId, 71);
  assert.deepEqual(editor.events, []);
  assert.deepEqual(editor.messages, [['', 'Операция изменилась', 'e']]);
});

test('ExecutiveTableNew: permissions remain enforced for every calculation type', () => {
  const editor = operationManualStartFixture();
  const row = {
    operationPosId: 71,
    workStartCalcType: 'automatic',
    startTimeValue: '2026-10-29T08:00:00Z',
    calculatedStartTimeValue: '2026-10-29T09:00:00Z'
  };
  editor.state.positons = [
    { operationPosId: 72, calculatedCreateTime: '2026-10-29T09:30:00Z' },
    row
  ];
  // Обычный automatic сохраняет своё начало, даже если строка выше имеет дату.
  editor.openManualStartTimeEditor(row);
  assert.equal(editor.manualStartTimeModal.startTime, row.startTimeValue);
  editor.closeManualStartTimeModal();
  editor.setPermission(false);
  editor.openManualStartTimeEditor(row);
  assert.equal(editor.manualStartTimeModal.isOpen, false);
  const control = editor.renderStartTimeControl(row);
  assert.equal(control[0].props.startTime, row.startTimeValue);
  assert.equal(
    control[0].props.calculatedStartTime,
    row.calculatedStartTimeValue
  );
  assert.equal(control[1].props.hint, 'Нет доступа');
  assert.equal(control[1].slots.default().props.disabled, true);

  editor.setPermission(true);
  for (const workStartCalcType of [
    'prevOperationReadinessDate',
    'nextOperationWorkStart',
    'byStockOrderDate',
    'byDeficitChildren',
    undefined
  ]) {
    const supported = { ...row, workStartCalcType };
    editor.openManualStartTimeEditor(supported);
    assert.equal(editor.manualStartTimeModal.isOpen, true);
    assert.equal(editor.manualStartTimeModal.startTime, row.startTimeValue);
    assert.equal(editor.getManualStartTimeOptions(supported).length, 1);
    assert.equal(
      editor.renderStartTimeControl(supported)[0].component,
      'calculation-type-icon'
    );
    editor.closeManualStartTimeModal();
  }
  const missingPosition = { ...row, operationPosId: null };
  editor.openManualStartTimeEditor(missingPosition);
  assert.equal(editor.manualStartTimeModal.isOpen, false);
  assert.deepEqual(editor.getManualStartTimeOptions(missingPosition), []);
  editor.props.manageManualStartTime = false;
  editor.openManualStartTimeEditor(row);
  assert.equal(editor.manualStartTimeModal.isOpen, false);
});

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
        resourceQueue: { busy: { value: false }, load: async () => {} },
        selectedResourceQueue: {
          value: { busy: { value: false }, load: async () => {} }
        },
        personalQueueUserId: { value: null },
        stateAutomatic: { tasks: [] },
        handleProductionTaskUpdated: async () => reloads.push(9),
        showMessage: () => assert.fail('Unexpected save error'),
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

for (const type of ['user', 'equipment']) {
  test(`${type}: resource API preserves the legacy URL and addresses an explicit share`, async () => {
    const requests = [];
    const api = loadHandlers(
      'api/production-task.ts',
      [
        'fetchSetEquipmentToProductionTaskItem',
        'fetchSetResponsibleToProductionTaskItem'
      ],
      {
        serverApi: {
          put: async (...args) => {
            requests.push(args);
            return true;
          }
        }
      }
    );
    if (type === 'user') {
      await api.fetchSetResponsibleToProductionTaskItem(
        { productionPosId: 71, userId: 42 },
        82
      );
      await api.fetchSetResponsibleToProductionTaskItem({
        productionPosId: 71,
        userId: 42
      });
    } else {
      await api.fetchSetEquipmentToProductionTaskItem(71, 42, 82);
      await api.fetchSetEquipmentToProductionTaskItem(71, 42);
    }
    const resource = type === 'user' ? 'responsible' : 'equipment';
    assert.equal(
      requests[0][0],
      `/production-task/set/${resource}/71/42?assignmentId=82`
    );
    assert.equal(requests[1][0], `/production-task/set/${resource}/71/42`);
  });

  test(`${type}: process share reassignment reloads dates without replacing the primary resource`, async () => {
    const calls = [];
    const primary = {
      operationPosId: 71,
      executerType: type,
      executerEntity: { id: 9, label: 'Primary' },
      assignments: [
        { id: 81, userId: 9 },
        { id: 82, userId: 10 }
      ]
    };
    const processState = { items: [{ operations: [primary] }] };
    const { handleChangeExecuter } = loadHandlers(
      'components/ProductionTask/OperationPathAdditionalProcess.vue',
      ['handleChangeExecuter'],
      {
        processState,
        ExecutiveTypeEnum: { user: 'user', equipment: 'equipment' },
        fetchSetEquipmentToProductionTaskItem: async (...args) =>
          calls.push(['equipment', ...args]),
        fetchSetResponsibleToProductionTaskItem: async (...args) =>
          calls.push(['user', ...args]),
        loadProcess: async force => {
          calls.push(['reload', force]);
          primary.assignments[1] = {
            id: 82,
            userId: 42,
            equipmentId: 42,
            startTime: '2026-10-16T08:00:00Z',
            calculateNeedsTime: '2026-10-19T08:00:00Z'
          };
        },
        localState: { activeProductionTaskId: 937 },
        emit: (...args) => calls.push(args),
        isClientError: () => false,
        showMessage: () => assert.fail('Unexpected error')
      }
    );
    await handleChangeExecuter(71, 42, 'New resource', 82);
    assert.deepEqual(
      calls[0],
      type === 'user'
        ? ['user', { productionPosId: 71, userId: 42 }, 82]
        : ['equipment', 71, 42, 82]
    );
    assert.deepEqual(calls.slice(1), [
      ['reload', true],
      ['unmount-refresh', 937]
    ]);
    assert.deepEqual(primary.executerEntity, { id: 9, label: 'Primary' });
    assert.equal(primary.assignments[0].userId, 9);
    assert.equal(primary.assignments[1].userId, 42);
    assert.equal(primary.assignments[1].startTime, '2026-10-16T08:00:00Z');
    assert.equal(
      primary.assignments[1].calculateNeedsTime,
      '2026-10-19T08:00:00Z'
    );
  });
}

test('process resource conflict leaves the share and its dates unchanged', async () => {
  const before = {
    operationPosId: 71,
    executerType: 'user',
    assignments: [{ id: 82, userId: 10, startTime: 'saved' }]
  };
  const messages = [];
  const { handleChangeExecuter } = loadHandlers(
    'components/ProductionTask/OperationPathAdditionalProcess.vue',
    ['handleChangeExecuter'],
    {
      processState: { items: [{ operations: [before] }] },
      ExecutiveTypeEnum: { equipment: 'equipment' },
      fetchSetResponsibleToProductionTaskItem: async () => {
        throw new Error('Resource already assigned');
      },
      loadProcess: () =>
        assert.fail('Rejected mutation must not reload as successful'),
      isClientError: () => true,
      showMessage: (...args) => messages.push(args)
    }
  );
  await handleChangeExecuter(71, 42, 'New resource', 82);
  assert.deepEqual(before.assignments, [
    { id: 82, userId: 10, startTime: 'saved' }
  ]);
  assert.deepEqual(messages, [['', 'Resource already assigned', 'e']]);
});

for (const resource of ['user', 'equipment']) {
  test(`${resource}: resource table selects the matching share even when the parent id is repeated`, async () => {
    const calls = [];
    const primary = {
      operationPositionId: 71,
      operationPosId: 71,
      assignmentId: 81,
      responsibleUser: { id: 42 },
      executerEntity: { id: 42 }
    };
    const secondary = {
      ...primary,
      assignmentId: 82,
      responsibleUser: { id: 10 },
      executerEntity: { id: 10 }
    };
    const name = resource === 'user' ? 'changeResponsible' : 'changeEquipment';
    const { [name]: change } = loadHandlers(
      `views/Production/ProductionTask/extensions/use-task-by-${resource}-table.ts`,
      [name],
      {
        state: { positions: [primary, secondary], tasks: [primary, secondary] },
        fetchSetResponsibleToProductionTaskItem: async (...args) =>
          calls.push(['user', ...args]),
        fetchSetEquipmentToProductionTaskItem: async (...args) =>
          calls.push(['equipment', ...args]),
        reload: async id => calls.push(['reload', id]),
        route: { params: { userId: '10', equipmentId: '10' } },
        isClientError: () => false
      }
    );
    await change(71, 42, 82);
    assert.deepEqual(calls, [
      resource === 'user'
        ? ['user', { productionPosId: 71, userId: 42 }, 82]
        : ['equipment', 71, 42, 82],
      ['reload', 10]
    ]);
  });
}

test('operation process disables equipment in secondary shares and preserves the current machine', () => {
  const { isEquipmentOptionDisabled } = loadHandlers(
    'components/ProductionTask/OperationByPTTable.vue',
    ['isEquipmentOptionDisabled'],
    {
      props: { type: 'metall' },
      StockOrderType: { metall: 'metall' }
    }
  );
  const current = {
    operationPosId: 71,
    equipmentId: 12,
    assignment: { id: 81 }
  };
  const pt = {
    operations: [
      {
        operationPosId: 71,
        assignments: [
          { id: 81, equipmentId: 12 },
          { id: 82, equipmentId: 13 }
        ]
      },
      { operationPosId: 72, equipmentId: 14 }
    ]
  };
  assert.equal(isEquipmentOptionDisabled(pt, current, 12), false);
  assert.equal(isEquipmentOptionDisabled(pt, current, 13), true);
  assert.equal(isEquipmentOptionDisabled(pt, current, 14), true);
  assert.equal(isEquipmentOptionDisabled(pt, current, 15), false);
});

for (const component of [
  'OperationByPTTable',
  'ExecutiveContent',
  'ExecutiveEquipment',
  'ExecutiveTableNew'
]) {
  test(`${component}: resource change event includes the selected share`, () => {
    const events = [];
    const isUser = component === 'ExecutiveContent';
    const handler = isUser ? 'unmountChangeUser' : 'handleChangeExecuter';
    const selected = { operationPosId: 71, assignmentId: 82 };
    const methods = loadHandlers(
      `components/ProductionTask/${component}.vue`,
      [handler],
      {
        props: { type: 'equipment' },
        state: { positions: [selected], positons: [selected] },
        ExecutiveTypeEnum: { user: 'user', equipment: 'equipment' },
        emit: (...args) => events.push(args),
        getEquipmentById: () => ({ id: 42, name: 'Resource' }),
        getUserById: () => ({ id: 42, login: 'Resource' }),
        getExecuterLabel: () => 'Resource',
        isEquipmentOptionDisabled: item => {
          assert.equal(item.assignmentId, 82);
          return false;
        },
        showMessage: () => assert.fail('Unexpected resource rejection')
      }
    );
    if (isUser) methods[handler]('42', 71, 82);
    else methods[handler](71, '42', 82);
    assert.deepEqual(events, [
      [
        'unmount-change-executer',
        71,
        42,
        'Resource',
        82,
        ...(component === 'OperationByPTTable' ? ['equipment'] : [])
      ]
    ]);
  });
}

for (const productionType of ['ass', 'metall']) {
  for (const resourceType of ['user', 'equipment']) {
    for (const assignmentId of [undefined, 82]) {
      test(`${productionType}: ${resourceType} column saves the ${assignmentId ? 'selected share' : 'ordinary operation'} through its own API and reloads both resources`, async () => {
        const calls = [];
        const operation = {
          operationPosId: 71,
          executerType: productionType === 'ass' ? 'user' : 'equipment',
          userId: 9,
          userLogin: 'Saved worker',
          equipmentId: 12,
          equipmentName: 'Saved machine'
        };
        const processState = { items: [{ operations: [operation] }] };
        const { handleChangeExecuter } = loadHandlers(
          'components/ProductionTask/OperationPathAdditionalProcess.vue',
          ['handleChangeExecuter'],
          {
            processState,
            ExecutiveTypeEnum: { user: 'user', equipment: 'equipment' },
            fetchSetResponsibleToProductionTaskItem: async (...args) =>
              calls.push(['user', ...args]),
            fetchSetEquipmentToProductionTaskItem: async (...args) =>
              calls.push(['equipment', ...args]),
            loadProcess: async force => {
              calls.push(['reload', force]);
              processState.items = [
                {
                  operations: [
                    {
                      ...operation,
                      [resourceType === 'user' ? 'userId' : 'equipmentId']: 42,
                      startTime: 'new start',
                      requiredTime: 'new required date'
                    }
                  ]
                }
              ];
            },
            localState: { activeProductionTaskId: 937 },
            emit: (...args) => calls.push(args),
            isClientError: () => false
          }
        );
        await handleChangeExecuter(
          71,
          42,
          'Selected resource',
          assignmentId,
          resourceType
        );
        assert.deepEqual(calls, [
          resourceType === 'user'
            ? ['user', { productionPosId: 71, userId: 42 }, assignmentId]
            : ['equipment', 71, 42, assignmentId],
          ['reload', true],
          ['unmount-refresh', 937]
        ]);
        const saved = processState.items[0].operations[0];
        assert.equal(
          saved[resourceType === 'user' ? 'equipmentId' : 'userId'],
          resourceType === 'user' ? 12 : 9
        );
        assert.equal(saved.startTime, 'new start');
        assert.equal(saved.requiredTime, 'new required date');
      });
    }
  }

  test(`${productionType}: operation rows retain both names before filter directories are loaded`, () => {
    const enums = { user: 'user', equipment: 'equipment' };
    const { getOperation } = loadHandlers(
      'components/ProductionTask/extensions/use-operation-by-pt-table.ts',
      ['getOperation'],
      {
        ExecutiveTypeEnum: enums,
        StockOrderType: { ass: 'ass', metall: 'metall' },
        getOperationDateNeighbours: (item, operations) => {
          assert.equal(operations[1], item);
          return { previous: operations[0] };
        },
        worksHors: () => 10
      }
    );
    const methods = loadHandlers(
      'components/ProductionTask/OperationByPTTable.vue',
      ['getAssignmentRow', 'getOperationResource'],
      { ExecutiveTypeEnum: enums }
    );
    const operation = {
      type: productionType,
      operationId: 7,
      operationPositionId: 71,
      userId: 9,
      userLogin: 'Parent worker',
      equipmentId: 12,
      equipmentName: 'Parent machine'
    };
    const previous = { calculateNeedsTime: '2026-10-19T12:00:00Z' };
    const parent = getOperation(operation, [previous, operation]);
    assert.equal(parent.previousOperationEndTime, previous.calculateNeedsTime);
    assert.deepEqual(methods.getOperationResource(parent, 'user'), {
      id: 9,
      label: 'Parent worker'
    });
    assert.deepEqual(methods.getOperationResource(parent, 'equipment'), {
      id: 12,
      label: 'Parent machine'
    });
    const row = methods.getAssignmentRow(
      parent,
      {
        id: 82,
        userId: 10,
        userLogin: 'Share worker',
        equipmentId: 13,
        equipmentName: 'Share machine',
        quantity: 6,
        countCreated: 2
      },
      1,
      2
    );
    assert.deepEqual(methods.getOperationResource(row, 'user'), {
      id: 10,
      label: 'Share worker'
    });
    assert.deepEqual(methods.getOperationResource(row, 'equipment'), {
      id: 13,
      label: 'Share machine'
    });
    assert.equal(row.assignment.id, 82);
    assert.equal(row.operationRowspan, 2);
    assert.equal(parent.userId, 9);
    assert.equal(parent.equipmentId, 12);
    assert.equal(
      methods.getOperationResource({ ...row, equipmentId: null }, 'equipment'),
      null
    );
  });
}

test('both resource columns and their editable cells are adjacent in the actual Vue template', () => {
  const source = readFileSync(
    new URL(
      '../src/components/ProductionTask/OperationByPTTable.vue',
      import.meta.url
    ),
    'utf8'
  );
  const template = source
    .split('<template>')[1]
    .split('<script setup')[0]
    .trim()
    .replace(/<\/template>$/, '');
  const ast = parse(template);
  const header = ast.children[0].children.find(
    node =>
      node.tag === 'template' &&
      node.props.some(prop => prop.arg?.content === 'head')
  );
  const ths = header.children
    .find(node => node.tag === 'YHeadTableRow')
    .children.filter(node => node.tag);
  const userIndex = ths.findIndex(node =>
    node.props.some(
      prop =>
        prop.name === 'data-tour-id' &&
        prop.value?.content === 'OperationByPTTable-Column-User'
    )
  );
  assert.ok(userIndex >= 0);
  assert.ok(
    ths[userIndex + 1].props.some(
      prop =>
        prop.name === 'data-tour-id' &&
        prop.value?.content === 'OperationByPTTable-Column-Stolbec3-3'
    )
  );
  const body = ast.children[0].children.find(
    node =>
      node.tag === 'template' &&
      node.props.some(prop => prop.arg?.content === 'body')
  );
  const row = body.children
    .find(node => node.tag === 'template')
    .children.find(node => node.tag === 'YTableRow');
  const cells = row.children.filter(node => node.tag);
  const resourceIndex = cells.findIndex(node =>
    node.children.some(
      child =>
        child.tag === 'YBaseFilter' &&
        child.props.some(
          prop =>
            prop.name === 'data-tour-id' &&
            prop.value?.content === 'OperationByPTTable-Filter-Vybrat-2'
        )
    )
  );
  assert.ok(resourceIndex >= 0);
  const equipment = cells[resourceIndex + 1];
  assert.equal(equipment.tag, 'ProductionTaskExecuterCell');
  assert.ok(
    equipment.children.some(
      child =>
        child.tag === 'YBaseFilter' &&
        child.props.some(
          prop =>
            prop.name === 'data-tour-id' &&
            prop.value?.content === 'OperationByPTTable-Filter-Vybrat-1'
        )
    )
  );
});

for (const assigned of [true, false]) {
  test(`resource cells render ${assigned ? 'both saved share names' : 'two independent selection buttons'}`, async () => {
    const source = readFileSync(
      new URL(
        '../src/components/ProductionTask/OperationByPTTable.vue',
        import.meta.url
      ),
      'utf8'
    );
    const cells = source.slice(
      source.indexOf('          <!-- Исполнитель и оборудование'),
      source.indexOf('          <!-- Время выполнения')
    );
    const { code } = compile(
      `<table><tbody><tr>${cells}</tr></tbody></table>`,
      { mode: 'function', prefixIdentifiers: true }
    );
    const { outputText } = ts.transpileModule(code, {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    });
    const render = new Function('Vue', outputText)(Vue);
    const { getOperationResource } = loadHandlers(
      'components/ProductionTask/OperationByPTTable.vue',
      ['getOperationResource'],
      {
        ExecutiveTypeEnum: { user: 'user', equipment: 'equipment' }
      }
    );
    const resourceCell = {
      render() {
        return Vue.h('td', this.$slots.default?.());
      }
    };
    const ctx = {
      operationPath: true,
      TableTd: resourceCell,
      ProductionTaskExecuterCell: resourceCell,
      operation: {
        operationRowspan: 2,
        rowKey: 'assignment-82',
        operationPosId: 71,
        userId: assigned ? 10 : null,
        equipmentId: assigned ? 13 : null,
        userLogin: 'Share worker',
        equipmentName: 'Share machine',
        assignment: { id: 82, quantity: 6, countCreated: 2 }
      },
      pt: { id: 937 },
      dataTestid: 'Process',
      getOperationResource,
      ExecutiveTypeEnum: { user: 'user', equipment: 'equipment' },
      EMPLOYEES_VIEW_PERMISSION: {},
      getUserFilterOptions: () => [],
      getEquipmentFilterOptions: () => [],
      getSplitDisabledReason: () => '',
      handleOpenSplit: () => {},
      handleChangeUser: () => {},
      handleChangeExecuter: () => {},
      handleClickOnExecuter: () => {},
      handleDisabledUserOptionClick: () => {},
      handleDisabledEquipmentOptionClick: () => {},
      handleLoadOptionsUsers: () => {},
      handleLoadOptionsEquipment: () => {},
      paginate: () => {}
    };
    const app = Vue.createSSRApp({ render, setup: () => ctx });
    for (const name of [
      'YTableTd',
      'ProductionTaskExecuterCell',
      'YButton',
      'YIcon'
    ]) {
      app.component(name, {
        setup:
          (_props, { slots }) =>
          () =>
            Vue.h(
              name === 'YButton' ? 'button' : name === 'YIcon' ? 'span' : 'td',
              slots.default?.()
            )
      });
    }
    app.component('YBaseFilter', {
      setup:
        (_props, { slots }) =>
        () =>
          Vue.h(
            'div',
            { class: 'resource-filter' },
            slots.body({ closeOpenList: () => {} })
          )
    });
    app.directive('permission-disabled', { getSSRProps: () => ({}) });
    const html = await renderToString(app);
    assert.equal(
      (html.match(/class="resource-filter\b[^"]*"/g) || []).length,
      2,
      html
    );
    assert.equal(
      (html.match(/>\s*Выбрать\s*<\/button>/g) || []).length,
      assigned ? 0 : 2,
      html
    );
    if (assigned) {
      assert.ok(html.indexOf('Share worker') < html.indexOf('Share machine'));
      assert.ok(html.includes('(6/2)'));
    }
  });
}

test('assembly duplicate-user restrictions do not restrict users on МО or unrelated operations', () => {
  const pt = {
    operations: [
      {
        operationPosId: 71,
        assignments: [
          { id: 81, userId: 9 },
          { id: 82, userId: 10 }
        ]
      },
      { operationPosId: 72, assignments: [{ id: 83, userId: 11 }] }
    ]
  };
  const options = [9, 10, 11, 12].map(id => ({
    key: String(id),
    value: String(id),
    used: id === 9
  }));
  for (const type of ['ass', 'metall']) {
    const { getUserFilterOptions } = loadHandlers(
      'components/ProductionTask/OperationByPTTable.vue',
      ['getUserFilterOptions'],
      {
        props: { type },
        StockOrderType: { ass: 'ass' },
        stateUsers: { optionsByTypeOperationId: { 1: options } }
      }
    );
    const result = getUserFilterOptions(pt, {
      operationPosId: 71,
      typeOperationId: 1,
      assignment: { id: 82 }
    });
    assert.deepEqual(
      result.map(option => Boolean(option.disabled)),
      type === 'ass'
        ? [true, false, false, false]
        : [false, false, false, false]
    );
    assert.equal(result[0].used, true);
    assert.equal(options[0].disabled, undefined);
  }
});

test('user column emits its resource type and assignment identity on МО too', () => {
  const events = [];
  const { handleChangeUser } = loadHandlers(
    'components/ProductionTask/OperationByPTTable.vue',
    ['handleChangeUser'],
    {
      ExecutiveTypeEnum: { user: 'user' },
      getUserById: () => ({ id: 42, login: 'Worker' }),
      emit: (...args) => events.push(args)
    }
  );
  handleChangeUser(71, '42', 82);
  assert.deepEqual(events, [
    ['unmount-change-executer', 71, 42, 'Worker', 82, 'user']
  ]);
});

for (const [path, loader] of [
  ['Assembly/ModalOperationPath.vue', 'loadAssemble'],
  ['Metalloworking/ModalOperationPathMetaloworking.vue', 'loadMetalworking']
]) {
  for (const source of ['Header', 'AdditionalProcess']) {
    for (const selectedProductionTaskId of [52, null]) {
      test(`${path}: ${source} refresh preserves ${selectedProductionTaskId === null ? 'warehouse' : 'selected task'} context after switching`, async () => {
        const calls = [];
        const state = {
          loader: false,
          activeProductionTaskId: 937,
          openedTables: {},
          selectedProductionTaskId
        };
        const method = `handle${source}ExecuterRefresh`;
        const { [method]: refresh } = loadHandlers(
          `components/${path}`,
          [method],
          {
            state,
            props: { productionTaskId: 50 },
            productionTasks: {
              value: { refresh: async () => calls.push(['tasks']) }
            },
            [loader]: async taskId => calls.push(['entity', taskId]),
            initialize: () =>
              assert.fail('Refresh must keep the table mounted'),
            additionalProcess: {
              value: { refreshIfOpen: async () => calls.push(['process']) }
            }
          }
        );

        await refresh();
        assert.equal(state.loader, false);
        assert.deepEqual(
          calls,
          source === 'Header'
            ? [['tasks'], ['entity', selectedProductionTaskId], ['process']]
            : [['tasks'], ['entity', selectedProductionTaskId]]
        );
      });
    }

    test(`${path}: ${source} resource refresh keeps the modal mounted and the selected task`, async () => {
      let finish;
      const response = new Promise(resolve => {
        finish = resolve;
      });
      const calls = [];
      const state = reactive({
        loader: false,
        activeProductionTaskId: 937,
        selectedProductionTaskId: 52,
        openedTables: {}
      });
      const method = `handle${source}ExecuterRefresh`;
      const { [method]: refresh } = loadHandlers(
        `components/${path}`,
        [method],
        {
          state,
          props: { productionTaskId: 50 },
          productionTasks: {
            value: { refresh: async () => calls.push(['tasks']) }
          },
          [loader]: async taskId => {
            calls.push(['entity', taskId]);
            await response;
            return true;
          },
          initialize: () =>
            assert.fail('Full initialization would unmount the open process'),
          additionalProcess: {
            value: { refreshIfOpen: async () => calls.push(['process']) }
          }
        }
      );
      const refreshing = refresh();
      await Promise.resolve();
      assert.equal(state.loader, false);
      assert.deepEqual(calls, [['tasks'], ['entity', 52]]);
      finish();
      await refreshing;
      assert.equal(state.loader, false);
      assert.deepEqual(
        calls,
        source === 'Header'
          ? [['tasks'], ['entity', 52], ['process']]
          : [['tasks'], ['entity', 52]]
      );
    });
  }
}

/** Creates a Vue host without browser globals to verify actual mount/unmount behavior. */
function createProcessRenderer() {
  const node = (type, text = '') => ({
    type,
    text,
    children: [],
    parent: null
  });
  const renderer = Vue.createRenderer({
    createElement: type => node(type),
    createText: text => node('text', text),
    createComment: text => node('comment', text),
    setText: (target, text) => {
      target.text = text;
    },
    setElementText: (target, text) => {
      target.children = [];
      target.text = text;
    },
    parentNode: target => target.parent,
    nextSibling: target => {
      const siblings = target.parent?.children || [];
      return siblings[siblings.indexOf(target) + 1] || null;
    },
    patchProp: () => {},
    insert: (target, parent, anchor = null) => {
      if (target.parent) {
        target.parent.children.splice(
          target.parent.children.indexOf(target),
          1
        );
      }
      const index = anchor
        ? parent.children.indexOf(anchor)
        : parent.children.length;
      parent.children.splice(index, 0, target);
      target.parent = parent;
    },
    remove: target => {
      if (target.parent) {
        target.parent.children.splice(
          target.parent.children.indexOf(target),
          1
        );
        target.parent = null;
      }
    }
  });
  return { ...renderer, root: node('root') };
}

for (const failed of [false, true]) {
  test(`process refresh ${failed ? 'failure preserves the open table for retry' : 'updates rows without unmounting the open table'}`, async () => {
    const props = {
      entityId: 10,
      entityType: 'ass',
      catalogEntityId: 20,
      catalogEntityType: 'cbed',
      operationId: 7,
      productionTaskId: 937
    };
    const localState = reactive({
      isOpen: true,
      isLoading: false,
      isLoaded: true,
      isNoProductionTask: false,
      activeProductionTaskId: 937,
      activeOperationPositionId: 71,
      requestVersion: 0
    });
    const processState = reactive({
      items: [
        {
          id: 937,
          operations: [
            { id: 7, operationPosId: 71, userLogin: 'Previous worker' }
          ]
        }
      ],
      isFetchError: false
    });
    let finish;
    const response = new Promise(resolve => {
      finish = resolve;
    });
    const events = [];
    const handlers = loadHandlers(
      'components/ProductionTask/OperationPathAdditionalProcess.vue',
      ['loadProcess', 'refreshIfOpen', 'handleToggle'],
      {
        props,
        localState,
        processState,
        fetchProductionTasksByEntity: async () => {
          await response;
          if (failed) throw new Error('Request failed');
          return [{ productionOperationPosId: 601 }];
        },
        fetchTaskByOperation: async (...args) => {
          assert.deepEqual(args, [10, 'ass', 7, 937]);
          processState.items = [
            {
              id: 937,
              operations: [
                {
                  id: 7,
                  operationPosId: 71,
                  userLogin: 'New worker',
                  requiredTime: 'new date'
                }
              ]
            }
          ];
          return { mainEntity: { productionTaskId: 937 } };
        },
        emit: (...args) => events.push(args),
        isClientError: () => true,
        isAbortError: () => false,
        showMessage: () => {}
      }
    );
    const source = readFileSync(
      new URL(
        '../src/components/ProductionTask/OperationPathAdditionalProcess.vue',
        import.meta.url
      ),
      'utf8'
    );
    const { descriptor } = parseSfc(source);
    const { code } = compile(descriptor.template.content, {
      mode: 'function',
      prefixIdentifiers: true
    });
    const render = new Function('Vue', code)(Vue);
    const { createApp, root } = createProcessRenderer();
    let mounts = 0;
    let unmounts = 0;
    let renderedName = '';
    const app = createApp({
      render,
      setup: () => ({
        ...props,
        localState,
        processState,
        ...handlers,
        dataTestid: 'Process',
        AccordionTypeEnum: { minor: 'minor' },
        handleChangeExecuter: () => {}
      })
    });
    app.component('Accordion', {
      props: ['open'],
      setup:
        (input, { slots }) =>
        () =>
          Vue.h('section', input.open ? slots.default?.() : [])
    });
    app.component('MiniLoader', { setup: () => () => Vue.h('loader') });
    app.component('OperationByPTTable', {
      props: ['items', 'isFetchError'],
      setup: input => {
        Vue.onMounted(() => {
          mounts += 1;
        });
        Vue.onUnmounted(() => {
          unmounts += 1;
        });
        return () => {
          renderedName = input.items[0]?.operations[0]?.userLogin;
          return Vue.h('table', renderedName);
        };
      }
    });
    app.mount(root);
    const refreshing = handlers.refreshIfOpen();
    await nextTick();
    assert.equal(localState.isOpen, true);
    assert.equal(localState.isLoading, true);
    assert.equal(localState.activeProductionTaskId, 937);
    assert.equal(localState.activeOperationPositionId, 71);
    assert.equal(mounts, 1);
    assert.equal(unmounts, 0);
    assert.equal(renderedName, 'Previous worker');
    finish();
    await refreshing;
    await nextTick();
    assert.equal(localState.isOpen, true);
    assert.equal(localState.isLoading, false);
    assert.equal(mounts, 1);
    assert.equal(unmounts, 0);
    assert.equal(renderedName, failed ? 'Previous worker' : 'New worker');
    assert.equal(processState.isFetchError, failed);
    if (!failed) {
      assert.equal(
        processState.items[0].operations[0].requiredTime,
        'new date'
      );
      assert.deepEqual(events, [
        ['unmount-active-operation-position', 71, 937]
      ]);
    }
    app.unmount();
  });
}

/** Runs the real quantity-save flow with controlled queue and persisted reads. */
function quantitySaveFixture(type = 'metall') {
  const task = () => ({
    id: 937,
    production_operation_pos: [
      {
        id: 10875,
        production_task_id: 937,
        type,
        [`${type}_id`]: 25,
        quantity: 2,
        idx: 0,
        operation_positions: []
      }
    ]
  });
  const state = reactive({
    task: task(),
    pendingPositionIds: { 25: true },
    initialOperationPositionState: { 25: { quantity: 2, idx: 0 } },
    initialOperationEntityOrder: [25],
    loader: false,
    isShowSaveConfirmModal: true
  });
  state.task.production_operation_pos[0].quantity = 4;
  const props = { id: 937, open: true };
  const messages = [];
  const events = [];
  const writes = [];
  let reads = 0;
  let read = task;
  let write = () => {};
  const handlers = loadHandlers(
    'components/Production/ModalOneProductionTaskNew.vue',
    [
      'saveChangedPositions',
      'waitForProductionTaskPositionUpdates',
      'getEntityIdByOperationPos',
      'buildMoveOperations',
      'handleRefresh'
    ],
    {
      state,
      props,
      fetchUpdateProductionTaskPositions: async payload => {
        writes.push(payload);
        write();
      },
      fetchProductionTaskById: async () => {
        reads++;
        return read();
      },
      calculateOperationPosition: () => [],
      window: { setTimeout: resolve => resolve() },
      updateProductionTask: async () => true,
      init: async () => events.push('init'),
      emit: event => events.push(event),
      showMessage: (...args) => messages.push(args),
      isClientError: error => error.isClientError
    }
  );

  return {
    ...handlers,
    state,
    props,
    messages,
    events,
    writes,
    task,
    get reads() {
      return reads;
    },
    setRead: callback => {
      read = callback;
    },
    setWrite: callback => {
      write = callback;
    }
  };
}

for (const type of ['ass', 'metall']) {
  test(`${type}: save confirms matching persisted quantity before showing success`, async () => {
    const page = quantitySaveFixture(type);
    page.setRead(() => {
      const result = page.task();
      if (page.reads >= 3) result.production_operation_pos[0].quantity = 4;
      return result;
    });

    await page.handleRefresh();

    assert.equal(page.reads, 3);
    assert.equal(page.writes.length, 1);
    assert.equal(page.writes[0].quantity, 4);
    assert.deepEqual(page.state.pendingPositionIds, {});
    assert.deepEqual(page.events, ['init', 'unmount-updated']);
    assert.deepEqual(page.messages, [['', 'Изменения сохранены', 's']]);
    assert.equal(page.state.loader, false);
  });

  test(`${type}: unconfirmed save preserves draft and never reports success`, async () => {
    const page = quantitySaveFixture(type);
    const draft = page.state.task;

    await page.handleRefresh();

    assert.equal(page.reads, 9);
    assert.equal(page.state.task, draft);
    assert.equal(page.state.task.production_operation_pos[0].quantity, 4);
    assert.deepEqual(page.state.pendingPositionIds, { 25: true });
    assert.deepEqual(page.events, []);
    assert.equal(page.messages.length, 1);
    assert.equal(page.messages[0][2], 'w');
    assert.equal(page.state.isShowSaveConfirmModal, true);
    assert.equal(page.state.loader, false);
  });
}

for (const change of ['close', 'switch-task', 'reopen']) {
  test(`quantity save discards obsolete completion after ${change}`, async () => {
    const page = quantitySaveFixture();
    page.setRead(() => {
      const result = page.task();
      result.production_operation_pos[0].quantity = 4;
      if (change === 'close') page.props.open = false;
      if (change === 'switch-task') page.props.id = 967;
      if (change === 'reopen') page.state.task = page.task();
      return result;
    });

    await page.handleRefresh();

    assert.deepEqual(page.events, []);
    assert.deepEqual(page.messages, []);
    assert.deepEqual(page.state.pendingPositionIds, { 25: true });
  });
}

test('immediate API conflict preserves the quantity draft without polling or success', async () => {
  const page = quantitySaveFixture();
  page.setWrite(() => {
    throw Object.assign(
      new Error('Позицию с разделёнными операциями нельзя изменять целиком'),
      {
        isClientError: true
      }
    );
  });

  await page.handleRefresh();

  assert.equal(page.reads, 0);
  assert.equal(page.state.task.production_operation_pos[0].quantity, 4);
  assert.deepEqual(page.state.pendingPositionIds, { 25: true });
  assert.deepEqual(page.events, []);
  assert.equal(page.messages[0][2], 'e');
  assert.equal(page.state.loader, false);
});

test('reverting quantity to its initial value succeeds without a worker update', async () => {
  const page = quantitySaveFixture();
  page.state.task.production_operation_pos[0].quantity = 2;

  await page.handleRefresh();

  assert.deepEqual(page.writes, []);
  assert.equal(page.reads, 0);
  assert.deepEqual(page.state.pendingPositionIds, {});
  assert.equal(page.messages[0][2], 's');
});
