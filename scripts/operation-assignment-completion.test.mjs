import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';

/**
 * Executes the real component handler with controlled API and UI dependencies.
 * @param {string} component Component file name.
 * @param {string} name Handler name.
 * @param {Record<string, unknown>} bindings Setup dependencies.
 * @returns {Function} Compiled handler.
 */
function loadHandler(component, name, bindings) {
  const url = new URL(
    `../src/components/Production/${component}.vue`,
    import.meta.url
  );
  const { descriptor } = parse(readFileSync(url, 'utf8'));
  const source = ts.createSourceFile(
    component,
    descriptor.scriptSetup.content,
    ts.ScriptTarget.Latest,
    true
  );
  let handler;

  // Read the production handler itself rather than reproducing its implementation in the test.
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === name)
      handler = statement;
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (declaration.name.getText(source) === name)
          handler = declaration.initializer;
      }
    }
  }

  assert.ok(handler, `${component}.${name} was not found`);
  const { outputText } = ts.transpileModule(
    `const handler = ${handler.getText(source)};`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext
      }
    }
  );

  return new Function(
    ...Object.keys(bindings),
    `${outputText}\nreturn handler;`
  )(...Object.values(bindings));
}

/** @returns {object} Controlled completion chain of the form, modal and parent card. */
function createScenario() {
  const events = [];
  const notices = [];
  const saving = { value: false };
  const isOpen = { value: true };
  const selectedOperationId = { value: 101 };
  const selectedOperationSplitPositionId = { value: 11 };
  const state = { loader: false, task: { id: 902, quantity: 4 } };
  const props = { id: 902, open: true };
  const refreshedTask = { id: 902, quantity: 4, assignments: [3, 1] };
  const scenario = {
    events,
    notices,
    saving,
    isOpen,
    selectedOperationId,
    state,
    props,
    refreshedTask,
    calls: 0,
    refresh: null,
    failRefresh: false
  };
  let resolvePost;
  let rejectPost;
  const post = new Promise((resolve, reject) => {
    resolvePost = resolve;
    rejectPost = reject;
  });
  scenario.resolvePost = resolvePost;
  scenario.rejectPost = rejectPost;

  const refreshCard = loadHandler(
    'ModalOneProductionTaskNew',
    'handleOperationAssignmentsUpdated',
    {
      selectedOperationSplitPositionId,
      props,
      state,
      fetchProductionTaskById: async id => {
        events.push(['get', id]);
        if (scenario.failRefresh) throw new Error('GET failed');
        if (scenario.delayedRefresh) await scenario.delayedRefresh;
        return refreshedTask;
      },
      init: async task => {
        state.task = task;
        events.push(['apply', task.id]);
      },
      emit: event => events.push([event]),
      showMessage: (...args) => notices.push(args)
    }
  );

  const completeModal = loadHandler(
    'ModalSplitProductionTaskOperation',
    'handleSplitCompleted',
    {
      saving,
      isOpen,
      emit: event => {
        events.push([event]);
        if (event === 'unmount-close')
          selectedOperationSplitPositionId.value = null;
        if (event === 'unmount-split-completed')
          scenario.refresh = refreshCard();
      }
    }
  );

  scenario.closeModal = loadHandler(
    'ModalSplitProductionTaskOperation',
    'closeModal',
    {
      saving,
      isOpen,
      emit: event => events.push([event])
    }
  );

  scenario.submit = loadHandler(
    'ProductionTaskOperationAssignments',
    'submitSplit',
    {
      saving,
      selectedOperationId,
      canSave: { value: true },
      removedAssignmentIds: { value: [] },
      getSplitPayload: () => ({ userId: 2, equipmentId: null, quantity: 1 }),
      userId: { value: 2 },
      equipmentId: { value: null },
      quantity: { value: 1 },
      sourceAssignmentId: { value: null },
      fetchSplitOperationPosition: async (id, payload) => {
        scenario.calls += 1;
        events.push(['post', id, payload]);
        await post;
      },
      emit: (event, value) => {
        events.push([event, value, saving.value]);
        if (event === 'updated') completeModal();
      },
      showMessage: (...args) => notices.push(args),
      isClientError: () => true
    }
  );

  return scenario;
}

test('successful split releases saving, closes modal and reloads the same card once', async () => {
  const scenario = createScenario();
  const first = scenario.submit();
  await scenario.submit();
  scenario.closeModal();
  assert.equal(scenario.calls, 1);
  assert.equal(scenario.saving.value, true);
  assert.equal(scenario.isOpen.value, true);
  assert.equal(scenario.refresh, null);

  scenario.resolvePost();
  await first;
  await scenario.refresh;
  assert.equal(scenario.saving.value, false);
  assert.equal(scenario.isOpen.value, false);
  assert.equal(scenario.state.task, scenario.refreshedTask);
  assert.equal(scenario.state.loader, false);
  assert.deepEqual(
    scenario.events.filter(event =>
      [
        'updated',
        'unmount-close',
        'unmount-split-completed',
        'get',
        'apply',
        'unmount-updated'
      ].includes(event[0])
    ),
    [
      ['updated', undefined, false],
      ['unmount-close'],
      ['unmount-split-completed'],
      ['get', 902],
      ['apply', 902],
      ['unmount-updated']
    ]
  );
});

test('failed POST retains form values and never closes or reloads the card', async () => {
  const scenario = createScenario();
  const submit = scenario.submit();
  scenario.rejectPost(new Error('POST failed'));
  await submit;
  assert.equal(scenario.isOpen.value, true);
  assert.equal(scenario.selectedOperationId.value, 101);
  assert.equal(scenario.saving.value, false);
  assert.equal(scenario.refresh, null);
  assert.equal(scenario.notices[0][1], 'POST failed');
});

test('failed refresh keeps the committed split closed and releases the card loader', async () => {
  const scenario = createScenario();
  scenario.failRefresh = true;
  const submit = scenario.submit();
  scenario.resolvePost();
  await submit;
  await scenario.refresh;
  assert.equal(scenario.isOpen.value, false);
  assert.equal(scenario.state.loader, false);
  assert.equal(scenario.calls, 1);
  assert.equal(scenario.notices.filter(notice => notice[2] === 'w').length, 1);
  assert.equal(
    scenario.events.filter(event => event[0] === 'unmount-updated').length,
    1
  );
});

test('a card closed during GET does not receive a stale refresh result', async () => {
  const scenario = createScenario();
  const originalTask = scenario.state.task;
  let resolveRefresh;
  scenario.delayedRefresh = new Promise(resolve => {
    resolveRefresh = resolve;
  });
  const submit = scenario.submit();
  scenario.resolvePost();
  await submit;
  scenario.props.open = false;
  resolveRefresh();
  await scenario.refresh;
  assert.equal(scenario.state.task, originalTask);
  assert.equal(scenario.state.loader, false);
  assert.equal(scenario.events.filter(event => event[0] === 'apply').length, 0);
});

/** @returns {object} Draft handlers from the real form with reactive computations. */
function createDraftScenario() {
  const bindings = {
    props: { modalForm: true, disabled: false, task: { working_type: 'ass' } },
    drafts: { value: [] },
    removedAssignmentIds: { value: [] },
    selectedRow: { value: { operation: { id: 101, is_relevance: true } } },
    currentAssignments: { value: [{ id: 101, quantity: 6, count_created: 1 }] },
    saving: { value: false },
    canSubmit: { value: true },
    userId: { value: 2 },
    sourceAssignmentId: { value: null },
    equipmentId: { value: null },
    quantity: { value: 2 },
    StockOrderType: { ass: 'ass', metall: 'metall' },
    computed: getter => ({
      get value() {
        return getter();
      }
    }),
    draftKey: 0
  };
  for (const name of [
    'getDraftQuantity',
    'getDraftLimit',
    'addDraft',
    'removeDraft',
    'draftsValid',
    'getSplitPayload'
  ]) {
    bindings[name] = loadHandler(
      'ProductionTaskOperationAssignments',
      name,
      bindings
    );
  }
  // Handler closures see the same references; counters need only be stable for these independent scenarios.
  return bindings;
}

test('adding and removing a draft changes the preview only and restores the source budget', () => {
  const scenario = createDraftScenario();
  scenario.addDraft();
  assert.equal(scenario.drafts.value.length, 1);
  assert.equal(scenario.quantity.value, 0);
  assert.equal(scenario.userId.value, null);
  assert.equal(scenario.getDraftQuantity(101), 2);
  assert.equal(scenario.draftsValid.value, true);
  scenario.drafts.value[0].quantity = 6;
  assert.equal(scenario.draftsValid.value, false);
  scenario.removeDraft(scenario.drafts.value[0].key);
  assert.equal(scenario.getDraftQuantity(101), 0);
});

test('save payload preserves draft order and includes a filled unadded row', () => {
  const scenario = createDraftScenario();
  scenario.drafts.value = [
    { key: 1, userId: 2, equipmentId: null, quantity: 2 }
  ];
  scenario.userId.value = 3;
  scenario.quantity.value = 1;
  assert.deepEqual(scenario.getSplitPayload(), {
    userId: 2,
    equipmentId: null,
    quantity: 2,
    additionalAssignments: [{ userId: 3, equipmentId: null, quantity: 1 }]
  });
});

test('draft validation rejects duplicate users and cumulative over-transfer', () => {
  const scenario = createDraftScenario();
  scenario.drafts.value = [
    { key: 1, userId: 2, equipmentId: null, quantity: 3 },
    { key: 2, userId: 3, equipmentId: null, quantity: 3 }
  ];
  assert.equal(scenario.draftsValid.value, false);
  scenario.drafts.value[1].quantity = 2;
  assert.equal(scenario.draftsValid.value, true);
  scenario.drafts.value[1].userId = 2;
  assert.equal(scenario.draftsValid.value, false);
});

test('API preserves a single split and makes a batch rejectable by the legacy server', async () => {
  const source = ts.createSourceFile(
    'production-task.ts',
    readFileSync(
      new URL('../src/api/production-task.ts', import.meta.url),
      'utf8'
    ),
    ts.ScriptTarget.Latest,
    true
  );
  let handler;

  /** @param {object} node AST node. @returns {void} */
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText(source) === 'fetchSplitOperationPosition'
    )
      handler = node.initializer;
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.ok(handler);
  const { outputText } = ts.transpileModule(
    `const handler = ${handler.getText(source)};`,
    { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
  );
  const calls = [];
  const send = new Function('serverApi', `${outputText}\nreturn handler;`)({
    post: async (...args) => calls.push(args)
  });
  const first = { userId: 2, equipmentId: null, quantity: 2 };
  const second = { userId: 3, equipmentId: null, quantity: 1 };
  await send(101, first);
  await send(101, { ...first, additionalAssignments: [second] });
  await send(101, { assignments: [], removeAssignmentIds: [12] });
  await send(101, { assignments: [first], removeAssignmentIds: [12] });
  assert.deepEqual(calls[0][1], first);
  assert.deepEqual(calls[1][1], { assignments: [first, second] });
  // Старый сервер требует userId и quantity на верхнем уровне запроса.
  assert.equal('userId' in calls[1][1], false);
  assert.equal('quantity' in calls[1][1], false);
  assert.deepEqual(calls[2][1], { assignments: [], removeAssignmentIds: [12] });
  assert.deepEqual(calls[3][1], {
    assignments: [first],
    removeAssignmentIds: [12]
  });
  assert.equal('userId' in calls[3][1], false);
});

test('removal returns full quantity to the first assignee and preserves the total marks in preview', () => {
  const scenario = createDraftScenario();
  scenario.PARALLEL_ASSIGNMENTS_ENABLED = true;
  scenario.selectedRow.value.operation.assignments = [1, 2, 3];
  scenario.savedAssignments = {
    value: [
      { id: 10, priority: 0, quantity: 4, count_created: 4 },
      { id: 11, priority: 1, quantity: 3, count_created: 2 },
      { id: 12, priority: 2, quantity: 3, count_created: 0 }
    ]
  };
  for (const name of [
    'currentAssignments',
    'canRemoveAssignment',
    'removeAssignment',
    'getDraftLimit',
    'canSave',
    'getSplitPayload'
  ]) {
    scenario[name] = loadHandler(
      'ProductionTaskOperationAssignments',
      name,
      scenario
    );
  }
  scenario.userId.value = null;
  scenario.canSubmit.value = false;
  scenario.sourceAssignmentId.value = 11;
  scenario.removeAssignment(10);
  assert.deepEqual(scenario.removedAssignmentIds.value, []);
  scenario.removeAssignment(11);
  assert.deepEqual(scenario.removedAssignmentIds.value, [11]);
  assert.equal(scenario.sourceAssignmentId.value, 10);
  assert.equal(scenario.currentAssignments.value[0].quantity, 7);
  assert.equal(scenario.currentAssignments.value[0].count_created, 6);
  assert.equal(scenario.savedAssignments.value[0].quantity, 4);
  assert.equal(scenario.canSave.value, true);
  assert.deepEqual(scenario.getSplitPayload(), {
    assignments: [],
    removeAssignmentIds: [11]
  });
  scenario.removeAssignment(11);
  assert.deepEqual(scenario.removedAssignmentIds.value, [11]);
  scenario.drafts.value = [
    {
      key: 1,
      sourceAssignmentId: 12,
      userId: 4,
      equipmentId: null,
      quantity: 1
    }
  ];
  scenario.removeAssignment(12);
  assert.deepEqual(scenario.removedAssignmentIds.value, [11]);
});
