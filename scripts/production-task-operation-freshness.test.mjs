import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { Reqi, isClientError } from '@pksep/reqi';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const {
  compressJson
} = require('../../sep_erp_server/packages/zod-shared/dist/utils/methods/compression.js');
const {
  OperationSchema
} = require('../node_modules/@pksep/zod-shared/dist/operations/schemas/operation.schema.js');
const functionsPath =
  'views/Production/ProductionTask/CreateProductionTask/extenstions/use-create-production-task-functions.ts';
const conflictMessage =
  'Операции технологического процесса были изменены. Обновите данные и повторно назначьте исполнителей и оборудование перед созданием ПЗ.';
const refreshedMessage =
  'Операции технологического процесса изменились. Данные обновлены. Назначьте исполнителей и оборудование для новых и изменённых операций. Назначения остальных операций сохранены.';
const remainingAssignmentsMessage =
  'Операции технологического процесса изменились. Данные обновлены, назначения оставшихся операций сохранены.';

/** Выполняет настоящие обработчики с изолированными зависимостями страницы. */
function loadHandlers(path, names, dependencies) {
  const fileSource = readFileSync(
    new URL(`../src/${path}`, import.meta.url),
    'utf8'
  );
  const source = path.endsWith('.vue')
    ? fileSource.split('<script setup lang="ts">')[1].split('</script>')[0]
    : fileSource;
  const parsed = ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true
  );
  const declarations = [];

  /** Извлекает полное тело обработчика, не дублируя прикладную логику. */
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      names.includes(node.name.text)
    ) {
      declarations.push(`const ${node.getText(parsed)};`);
    }
    if (
      ts.isMethodDeclaration(node) &&
      names.includes(node.name.getText(parsed))
    ) {
      declarations.push(
        `const ${node.name.getText(parsed)} = ({${node.getText(parsed)}}).${node.name.getText(parsed)};`
      );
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

/** Создаёт шаг назначения и реальный HTTP-клиент с настоящим действием store. */
function fixture(type = 'metall') {
  const originalOperations = [
    { id: 11, tOperationId: 1, idx: 0, mainTime: 3 },
    { id: 12, tOperationId: 2, idx: 1, mainTime: 12 }
  ];
  const state = {
    items: [],
    userPositions: [{ id: 7 }],
    selectedPositionPO: [
      {
        id: 25,
        myQuantity: 2,
        entity: { techProcesses: { id: 50, operations: originalOperations } }
      }
    ],
    uniqueOperationsAss: [],
    uniqueOperationsMo: [],
    productionOperationType: type,
    dueDate: '2026-10-07T12:00:00.000Z'
  };
  const notifications = [];
  const timers = [];
  const reloads = [];
  const serverApi = new Reqi('http://localhost/api');
  const productionTaskStore = loadHandlers(
    'stores/production-task.ts',
    ['fetchCreateProductionTask'],
    { serverApi }
  );
  const { fetchGetTechProcess } = loadHandlers(
    'api/tech-process.ts',
    ['fetchGetTechProcess'],
    { serverApi }
  );
  const { useFormatPosition } = loadHandlers(
    'extensions/production-task/use-format-position.ts',
    ['useFormatPosition'],
    {}
  );
  const handlers = loadHandlers(
    functionsPath,
    [
      'saveProductionTask',
      'refreshSelectedOperations',
      'isOperationChanged',
      'updateOperationList',
      'arrayByWorkType'
    ],
    {
      state,
      props: {},
      productionTaskStore,
      fetchGetTechProcess,
      OperationSchema,
      StockOrderType: { ass: 'ass', metall: 'metall' },
      CreateProductionTaskMode: { decomposition: 'decomposition' },
      useFormatPosition,
      copyObject: structuredClone,
      showMessage: (...args) => notifications.push(args),
      isClientError,
      window: { location: { reload: () => reloads.push(true) } },
      setTimeout: (...args) => timers.push(args)
    }
  );
  handlers.updateOperationList();
  const { isOperationsWithUsers } = loadHandlers(
    'views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue',
    ['isOperationsWithUsers'],
    { state }
  );
  const operations = handlers.arrayByWorkType(type);

  for (const [index, operation] of operations.entries()) {
    operation.productionOperatioins[0].selectedUsers = [7];
    operation.productionOperatioins[0].selectedEquipments = [9 + index];
  }

  return {
    ...handlers,
    isOperationsWithUsers,
    state,
    operations,
    originalOperations,
    notifications,
    timers,
    reloads
  };
}

test('operation conflict clears only changed and new assignments and requires reassignment before retry', async t => {
  const page = fixture();
  const requests = [];
  let status = 409;
  const freshOperations = [
    { id: 11, tOperationId: 3, idx: 0, mainTime: 6 },
    { id: 12, tOperationId: 2, idx: 1, mainTime: 12 },
    { id: 13, tOperationId: 4, idx: 2, mainTime: 2 }
  ];
  const reads = [];
  t.mock.method(globalThis, 'fetch', async request => {
    if (request.method === 'GET') {
      reads.push(request.url);
      return new Response(
        JSON.stringify({ id: 50, operations: freshOperations }),
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    requests.push(await request.json());
    return new Response(
      JSON.stringify(
        status === 409
          ? {
              status: 'error',
              message: conflictMessage
            }
          : { status: 'completed', data: { id: 77 } }
      ),
      {
        status,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  });
  const before = structuredClone(page.originalOperations);

  await page.saveProductionTask(true, page.operations);
  assert.deepEqual(page.notifications.at(-1), ['', refreshedMessage, 'w']);
  assert.deepEqual(reads, ['http://localhost/api/tech-process/50']);
  assert.deepEqual(
    page.operations.map(operation => operation.tOperationId),
    [3, 2, 4]
  );
  assert.deepEqual(
    page.state.selectedPositionPO[0].expectedOperations,
    freshOperations
  );
  assert.deepEqual(page.state.userPositions, []);
  assert.equal(page.isOperationsWithUsers(page.operations), false);
  for (const operation of [page.operations[0], page.operations[2]]) {
    assert.deepEqual(operation.productionOperatioins[0].selectedUsers, []);
    assert.deepEqual(operation.productionOperatioins[0].selectedEquipments, []);
  }
  assert.deepEqual(page.operations[1].productionOperatioins[0].selectedUsers, [
    7
  ]);
  assert.deepEqual(
    page.operations[1].productionOperatioins[0].selectedEquipments,
    [10]
  );
  assert.equal(page.state.loader, false);
  assert.equal(page.state.isFectching, false);
  for (const [callback] of page.timers.splice(0)) callback();
  assert.equal(page.reloads.length, 0);
  assert.deepEqual(
    requests[0].productionOperationPos[0].expectedOperations,
    before
  );

  status = 200;
  await page.saveProductionTask(true, page.operations);
  assert.equal(
    requests.length,
    1,
    'cleared assignments prevent an automatic retry'
  );

  for (const [index, operation] of page.operations.entries()) {
    if (index === 1) continue;
    operation.productionOperatioins[0].selectedUsers = [8];
    operation.productionOperatioins[0].selectedEquipments = [19 + index];
  }
  assert.equal(page.isOperationsWithUsers(page.operations), true);
  await page.saveProductionTask(true, page.operations);
  assert.equal(requests.length, 2);
  assert.deepEqual(
    requests[1].productionOperationPos[0].expectedOperations,
    freshOperations
  );
  assert.deepEqual(
    requests[1].productionOperationPos[0].operationPositions.map(
      operation => operation.operationId
    ),
    [11, 12, 13]
  );
  assert.deepEqual(page.notifications.at(-1), [
    '',
    'Производственное задание успешно создано',
    's'
  ]);
  for (const [callback] of page.timers) callback();
  assert.equal(page.reloads.length, 1);
});

test('editing an open entity cannot replace the snapshot used for creation', async t => {
  const page = fixture();
  const snapshot = structuredClone(page.originalOperations);
  page.originalOperations[0].tOperationId = 99;
  page.originalOperations.push({ id: 13, tOperationId: 3 });
  let payload;
  t.mock.method(globalThis, 'fetch', async request => {
    if (request.method === 'GET') {
      return new Response(
        JSON.stringify({ id: 50, operations: page.originalOperations }),
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    payload = await request.json();
    return new Response(JSON.stringify({ message: conflictMessage }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' }
    });
  });

  await page.saveProductionTask(true, page.operations);
  assert.deepEqual(
    payload.productionOperationPos[0].expectedOperations,
    snapshot
  );
  assert.deepEqual(
    payload.productionOperationPos[0].operationPositions.map(
      operation => operation.operationId
    ),
    [11, 12]
  );
});

test('compressed successful responses retain the created production task', async t => {
  const page = fixture('ass');
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(
        compressJson(JSON.stringify({ status: 'completed', data: { id: 77 } })),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'content-encoding': 'lz-string'
          }
        }
      )
  );

  const result = await page.saveProductionTask(true, page.operations);
  assert.deepEqual(result, { id: 77 });
  assert.equal(page.notifications.at(-1)[2], 's');
});

test('network failures release the loader and submission guard', async t => {
  const page = fixture();
  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('Failed to fetch');
  });

  await page.saveProductionTask(true, page.operations);
  assert.deepEqual(page.notifications.at(-1), ['', 'Ошибка при создании', 'e']);
  assert.equal(page.state.loader, false);
  assert.equal(page.state.isFectching, false);
});

for (const [field, message] of [
  ['selectedUsers', 'Выберите исполнителя для операций'],
  ['selectedEquipments', 'Выберите оборудование для операций']
]) {
  test(`existing ${field} validation prevents HTTP submission`, async t => {
    const page = fixture();
    const fetch = t.mock.method(globalThis, 'fetch');
    page.operations[0].productionOperatioins[0][field] = [];

    await page.saveProductionTask(true, page.operations);
    assert.deepEqual(page.notifications.at(-1), ['', message, 'e']);
    assert.equal(fetch.mock.callCount(), 0);
    assert.equal(page.state.isFectching, false);
  });
}

test('rebuilding assignments after data refresh replaces the original snapshot', () => {
  const page = fixture();
  page.originalOperations[0].tOperationId = 99;

  page.updateOperationList();
  assert.equal(
    page.state.selectedPositionPO[0].expectedOperations[0].tOperationId,
    99
  );
  assert.equal(page.arrayByWorkType('metall')[0].tOperationId, 99);
});

test('other HTTP 409 conflicts preserve assignments without refreshing', async t => {
  const page = fixture();
  const before = structuredClone(page.operations);
  const requests = [];
  const message = 'Превышено максимальное кол-во к созданию пз';
  t.mock.method(globalThis, 'fetch', async request => {
    requests.push(request.method);
    return new Response(JSON.stringify({ message }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' }
    });
  });

  await page.saveProductionTask(true, page.operations);

  assert.deepEqual(page.operations, before);
  assert.deepEqual(requests, ['POST']);
  assert.deepEqual(page.notifications.at(-1), ['', message, 'e']);
});

for (const type of ['metall', 'ass']) {
  test(`refreshes ${type} assignments with new operations and preserves form values`, async t => {
    const page = fixture(type);
    page.state.description = 'Примечание';
    page.state.historySearch = { byOrder: { orderId: [4] } };
    page.state.items = structuredClone(page.state.selectedPositionPO);
    const before = structuredClone(page.state.selectedPositionPO[0]);
    const freshOperations = [
      { id: 11, tOperationId: 1, idx: 0, mainTime: 30 },
      { id: 13, tOperationId: 3, idx: 1 },
      { id: 14, tOperationId: 4, idx: 2, ban: true }
    ];
    const requests = [];
    t.mock.method(globalThis, 'fetch', async request => {
      requests.push(request.method);
      return new Response(
        JSON.stringify(
          request.method === 'POST'
            ? { message: conflictMessage }
            : { id: 50, operations: freshOperations }
        ),
        {
          status: request.method === 'POST' ? 409 : 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    });

    await page.saveProductionTask(true, page.operations);

    assert.deepEqual(requests, ['POST', 'GET']);
    assert.equal(
      page.state.selectedPositionPO[0].myQuantity,
      before.myQuantity
    );
    assert.equal(page.state.selectedPositionPO[0].id, before.id);
    assert.equal(page.state.description, 'Примечание');
    assert.equal(page.state.dueDate, '2026-10-07T12:00:00.000Z');
    assert.deepEqual(page.state.historySearch, { byOrder: { orderId: [4] } });
    assert.deepEqual(
      page.state.items[0].entity.techProcesses.operations,
      freshOperations.slice(0, 2)
    );
    assert.deepEqual(
      page.state.selectedPositionPO[0].expectedOperations,
      freshOperations.slice(0, 2)
    );
    for (const operation of page.operations) {
      assert.deepEqual(operation.productionOperatioins[0].selectedUsers, []);
      assert.deepEqual(
        operation.productionOperatioins[0].selectedEquipments,
        []
      );
    }
  });
}

for (const [name, techProcess] of [
  ['all operations removed', { id: 50, operations: [] }],
  [
    'techprocess archived',
    { id: 50, ban: true, operations: [{ id: 11, tOperationId: 1 }] }
  ]
]) {
  test(`${name} disables creation after refresh`, async t => {
    const page = fixture();
    const requests = [];
    t.mock.method(globalThis, 'fetch', async request => {
      requests.push(request.method);
      return new Response(
        JSON.stringify(
          request.method === 'POST' ? { message: conflictMessage } : techProcess
        ),
        {
          status: request.method === 'POST' ? 409 : 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    });

    await page.saveProductionTask(true, page.operations);

    assert.deepEqual(page.operations, []);
    assert.deepEqual(page.state.selectedPositionPO[0].expectedOperations, []);
    assert.equal(page.isOperationsWithUsers(page.operations), false);
    assert.equal(page.state.loader, false);
    assert.equal(page.state.isFectching, false);
    await page.saveProductionTask(true, page.operations);
    assert.deepEqual(requests, ['POST', 'GET']);
    assert.match(page.notifications.at(-1)[1], /нет активных операций/);
  });
}

test('one empty position prevents creation even if another has assigned operations', async t => {
  const page = fixture();
  page.state.selectedPositionPO.push({
    id: 26,
    myQuantity: 2,
    expectedOperations: []
  });
  const fetch = t.mock.method(globalThis, 'fetch');

  assert.equal(page.isOperationsWithUsers(page.operations), false);
  await page.saveProductionTask(true, page.operations);
  assert.equal(fetch.mock.callCount(), 0);
});

test('refresh deduplicates shared techprocesses and resets every selected position', async t => {
  const page = fixture();
  const second = structuredClone(page.state.selectedPositionPO[0]);
  second.id = 26;
  second.myQuantity = 5;
  page.state.selectedPositionPO.push(second);
  const third = structuredClone(second);
  third.id = 27;
  third.entity.techProcesses.id = 51;
  page.state.selectedPositionPO.push(third);
  page.updateOperationList();
  const reads = [];
  t.mock.method(globalThis, 'fetch', async request => {
    reads.push(request.url);
    const id = Number(request.url.split('/').at(-1));
    return new Response(
      JSON.stringify({ id, operations: [{ id: 100 + id, tOperationId: id }] }),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );
  });

  await page.refreshSelectedOperations();

  assert.deepEqual(reads, [
    'http://localhost/api/tech-process/50',
    'http://localhost/api/tech-process/51'
  ]);
  assert.deepEqual(
    page.state.selectedPositionPO.map(item => item.id),
    [25, 26, 27]
  );
  assert.deepEqual(
    page.state.selectedPositionPO.map(item => item.myQuantity),
    [2, 5, 5]
  );
  assert.equal(page.operations[0].counts, 2);
  assert.equal(page.operations[1].counts, 1);
  for (const operation of page.operations) {
    for (const position of operation.productionOperatioins) {
      assert.deepEqual(position.selectedUsers, []);
      assert.deepEqual(position.selectedEquipments, []);
    }
  }
});

test('failed refresh keeps all snapshots and assignments intact and allows another attempt', async t => {
  const page = fixture();
  const second = structuredClone(page.state.selectedPositionPO[0]);
  second.id = 26;
  second.entity.techProcesses.id = 51;
  page.state.selectedPositionPO.push(second);
  page.updateOperationList();
  for (const [index, operation] of page.operations.entries()) {
    for (const position of operation.productionOperatioins) {
      position.selectedUsers = [7];
      position.selectedEquipments = [9 + index];
    }
  }
  const before = structuredClone(page.state);
  let shouldFail = true;
  let posts = 0;
  t.mock.method(globalThis, 'fetch', async request => {
    if (request.method === 'POST') {
      posts += 1;
      return new Response(JSON.stringify({ message: conflictMessage }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const id = Number(request.url.split('/').at(-1));
    if (id === 51 && shouldFail) throw new TypeError('Failed to fetch');

    return new Response(
      JSON.stringify({ id, operations: [{ id: 100 + id, tOperationId: id }] }),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );
  });

  await page.saveProductionTask(true, page.operations);

  assert.deepEqual(page.state.selectedPositionPO, before.selectedPositionPO);
  assert.deepEqual(page.operations, before.uniqueOperationsMo);
  assert.equal(page.state.loader, false);
  assert.equal(page.state.isFectching, false);
  assert.match(page.notifications.at(-1)[1], /не удалось обновить данные/);
  assert.equal(page.notifications.at(-1)[2], 'e');

  shouldFail = false;
  await page.saveProductionTask(true, page.operations);
  assert.equal(posts, 2);
  assert.deepEqual(page.notifications.at(-1), ['', refreshedMessage, 'w']);
  assert.equal(page.isOperationsWithUsers(page.operations), false);
});

for (const [field, initial, changed] of [
  ['tOperationId', 1, 3],
  ['idx', 0, 2],
  ['mainTime', 3, 30],
  ['preTime', 1, 2],
  ['description', '', 'Новая инструкция'],
  ['full_name', 'Токарная', 'Новая операция'],
  ['eqID', 9, 19],
  ['eqList', null, 'Новое оборудование'],
  ['instrumentList', null, 'Новый инструмент']
]) {
  test(`${field} change resets that operation only`, async t => {
    const page = fixture();
    page.state.selectedPositionPO[0].expectedOperations[0][field] = initial;
    const freshOperations = structuredClone(page.originalOperations);
    freshOperations[0][field] = changed;
    t.mock.method(
      globalThis,
      'fetch',
      async () =>
        new Response(JSON.stringify({ id: 50, operations: freshOperations }), {
          headers: { 'Content-Type': 'application/json' }
        })
    );

    assert.equal(await page.refreshSelectedOperations(), true);

    const changedPosition = page.operations
      .flatMap(operation => operation.productionOperatioins)
      .find(position => position.operationId === 11);
    const unchangedPosition = page.operations
      .flatMap(operation => operation.productionOperatioins)
      .find(position => position.operationId === 12);
    assert.deepEqual(changedPosition.selectedUsers, []);
    assert.deepEqual(changedPosition.selectedEquipments, []);
    assert.deepEqual(unchangedPosition.selectedUsers, [7]);
    assert.deepEqual(unchangedPosition.selectedEquipments, [10]);
  });
}

test('calculated fields and marks do not reset otherwise unchanged assignments', async t => {
  const page = fixture();
  const expected = page.state.selectedPositionPO[0].expectedOperations[0];
  Object.assign(expected, {
    startTime: '2026-10-07',
    calculatedStartTime: '2026-10-07',
    calculateNeedsTime: '2026-10-07',
    planReadyDate: '2026-10-07',
    startTimeDelay: 0,
    calculatedStartTimeDelay: 0,
    workStartReadinessDelay: 0,
    marks: [{ id: 1 }]
  });
  const freshOperations = structuredClone(page.originalOperations);
  Object.assign(freshOperations[0], {
    startTime: '2026-10-08',
    calculatedStartTime: '2026-10-08',
    calculateNeedsTime: '2026-10-08',
    planReadyDate: '2026-10-08',
    startTimeDelay: 60,
    calculatedStartTimeDelay: 60,
    workStartReadinessDelay: 60,
    marks: [{ id: 2 }],
    operationTime: { count: 999 },
    typeOperation: { users: [] }
  });
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(JSON.stringify({ id: 50, operations: freshOperations }), {
        headers: { 'Content-Type': 'application/json' }
      })
  );

  assert.equal(await page.refreshSelectedOperations(), false);
  assert.equal(page.isOperationsWithUsers(page.operations), true);
  assert.deepEqual(page.operations[0].productionOperatioins[0].selectedUsers, [
    7
  ]);
  assert.deepEqual(
    page.operations[0].productionOperatioins[0].selectedEquipments,
    [9]
  );
});

test('removing one operation preserves the remaining assignment and permits explicit save', async t => {
  const page = fixture();
  const freshOperations = structuredClone(page.originalOperations.slice(0, 1));
  let shouldConflict = true;
  const posts = [];
  t.mock.method(globalThis, 'fetch', async request => {
    if (request.method === 'GET') {
      return new Response(
        JSON.stringify({ id: 50, operations: freshOperations }),
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    posts.push(await request.json());
    return new Response(
      JSON.stringify(
        shouldConflict
          ? { message: conflictMessage }
          : { status: 'completed', data: { id: 77 } }
      ),
      {
        status: shouldConflict ? 409 : 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  });

  await page.saveProductionTask(true, page.operations);

  assert.equal(posts.length, 1, 'refresh never automatically creates a task');
  assert.deepEqual(page.notifications.at(-1), [
    '',
    remainingAssignmentsMessage,
    'w'
  ]);
  assert.equal(page.operations.length, 1);
  assert.deepEqual(page.operations[0].productionOperatioins[0].selectedUsers, [
    7
  ]);
  assert.deepEqual(
    page.operations[0].productionOperatioins[0].selectedEquipments,
    [9]
  );
  assert.equal(page.isOperationsWithUsers(page.operations), true);

  shouldConflict = false;
  await page.saveProductionTask(true, page.operations);
  assert.deepEqual(
    posts[1].productionOperationPos[0].expectedOperations,
    freshOperations
  );
  assert.deepEqual(posts[1].productionOperationPos[0].operationPositions, [
    { operationId: 11, employeeId: 7, equipmentId: 9 }
  ]);
});

test('adding an operation preserves both existing assignments', async t => {
  const page = fixture();
  const freshOperations = [
    ...structuredClone(page.originalOperations),
    { id: 13, tOperationId: 3, idx: 2 }
  ];
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(JSON.stringify({ id: 50, operations: freshOperations }), {
        headers: { 'Content-Type': 'application/json' }
      })
  );

  assert.equal(await page.refreshSelectedOperations(), true);

  assert.deepEqual(page.operations[0].productionOperatioins[0].selectedUsers, [
    7
  ]);
  assert.deepEqual(
    page.operations[0].productionOperatioins[0].selectedEquipments,
    [9]
  );
  assert.deepEqual(page.operations[1].productionOperatioins[0].selectedUsers, [
    7
  ]);
  assert.deepEqual(
    page.operations[1].productionOperatioins[0].selectedEquipments,
    [10]
  );
  assert.deepEqual(
    page.operations[2].productionOperatioins[0].selectedUsers,
    []
  );
  assert.deepEqual(
    page.operations[2].productionOperatioins[0].selectedEquipments,
    []
  );
});

test('same type across entities and within one entity preserves each unchanged operation separately', async t => {
  const page = fixture();
  page.originalOperations[1].tOperationId = 1;
  const second = structuredClone(page.state.selectedPositionPO[0]);
  second.id = 26;
  second.entity.techProcesses.id = 51;
  second.entity.techProcesses.operations = [
    { id: 21, tOperationId: 1, idx: 0, mainTime: 3 }
  ];
  page.state.selectedPositionPO.push(second);
  page.updateOperationList();
  for (const position of page.operations[0].productionOperatioins) {
    position.selectedUsers = [100 + position.operationId];
    position.selectedEquipments = [200 + position.operationId];
  }
  t.mock.method(
    globalThis,
    'fetch',
    async request =>
      new Response(
        JSON.stringify(
          request.url.endsWith('/50')
            ? {
                id: 50,
                operations: [
                  { ...page.originalOperations[0], mainTime: 30 },
                  page.originalOperations[1]
                ]
              }
            : second.entity.techProcesses
        ),
        { headers: { 'Content-Type': 'application/json' } }
      )
  );

  assert.equal(await page.refreshSelectedOperations(), true);

  assert.equal(page.operations.length, 1);
  const positions = page.operations[0].productionOperatioins;
  assert.equal(positions.length, 3);
  assert.deepEqual(
    positions.find(position => position.operationId === 11).selectedUsers,
    []
  );
  assert.deepEqual(
    positions.find(position => position.operationId === 11).selectedEquipments,
    []
  );
  for (const operationId of [12, 21]) {
    const position = positions.find(
      position => position.operationId === operationId
    );
    assert.deepEqual(position.selectedUsers, [100 + operationId]);
    assert.deepEqual(position.selectedEquipments, [200 + operationId]);
  }
});

test('extra fields absent from the initial abbreviated plan do not reset assignments', async t => {
  const page = fixture();
  const freshOperations = structuredClone(page.originalOperations);
  Object.assign(freshOperations[0], {
    full_name: 'Токарная',
    helperTime: 0,
    description: '',
    instrumentList: null,
    eqList: null,
    tech_process_id: 50
  });
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(JSON.stringify({ id: 50, operations: freshOperations }), {
        headers: { 'Content-Type': 'application/json' }
      })
  );

  assert.equal(await page.refreshSelectedOperations(), false);
  assert.deepEqual(page.operations[0].productionOperatioins[0].selectedUsers, [
    7
  ]);
  assert.deepEqual(
    page.operations[0].productionOperatioins[0].selectedEquipments,
    [9]
  );
});

test('live edits cannot cause a changed operation to retain its old assignment', async t => {
  const page = fixture();
  page.originalOperations[0].tOperationId = 3;
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(
        JSON.stringify({ id: 50, operations: page.originalOperations }),
        { headers: { 'Content-Type': 'application/json' } }
      )
  );

  assert.equal(await page.refreshSelectedOperations(), true);

  assert.deepEqual(
    page.operations[0].productionOperatioins[0].selectedUsers,
    []
  );
  assert.deepEqual(page.operations[1].productionOperatioins[0].selectedUsers, [
    7
  ]);
});
