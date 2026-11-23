import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { reactive, ref } from 'vue';
import { createPinia, getActivePinia, setActivePinia } from 'pinia';
import { useNotificationsStore } from '../src/stores/notifications';
import { useBoardNotifications } from '../src/views/TaskBoard/composables/useBoardNotifications';
import type {
  ITaskAutosaveHarness,
  ITaskDateValidationHarness
} from './interface/task-date-validation';

const source = readFileSync(
  new URL('../src/views/TaskBoard/ModalTask.vue', import.meta.url),
  'utf8'
);
const { descriptor, errors } = parse(source);
const script = descriptor.scriptSetup!.content;
const ast = ts.createSourceFile(
  'ModalTask.vue.ts',
  script,
  ts.ScriptTarget.Latest,
  true
);

/** Исполняет настоящий обработчик компонента с управляемыми зависимостями. */
function initializer<T>(
  name: string,
  dependencies: Record<string, unknown>
): T {
  let expression = '';

  ast.forEachChild(node => {
    if (!ts.isVariableStatement(node)) return;

    for (const declaration of node.declarationList.declarations) {
      if (declaration.name.getText(ast) === name) {
        expression = declaration.initializer!.getText(ast);
      }
    }
  });

  if (!expression) throw new Error(`Missing component handler: ${name}`);

  const compiled = ts.transpileModule(`const result = ${expression}; result;`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  });
  const result: unknown = runInNewContext(compiled.outputText, dependencies, {
    timeout: 1000
  });

  if (typeof result !== 'function') throw new Error(`Invalid handler: ${name}`);

  return result as T;
}

/** Создаёт карточку без серверных записей, сохраняя реальные Vue-состояния. */
function createHarness(
  startDate = new Date('2026-10-07T00:00:00Z')
): ITaskDateValidationHarness {
  const harness: ITaskDateValidationHarness = {
    props: reactive({ open: true, isSaving: false, task: { id: 29 } }),
    form: reactive({
      startDate,
      dueDate: new Date('2026-10-08T00:00:00Z')
    }),
    isArchived: ref(false),
    isClosing: ref(false),
    messages: [],
    events: [],
    flushCalls: 0,
    draftSaveCalls: 0,
    flushChanges: async (): Promise<boolean> => true,
    close: async (): Promise<void> => {},
    validateDates: (): boolean => true
  };
  const initialDueDate = harness.form.dueDate?.getTime();
  const dependencies = {
    props: harness.props,
    state: { form: harness.form },
    getPendingTaskPatch: (): Partial<ITaskDateValidationHarness['form']> =>
      harness.form.dueDate?.getTime() === initialDueDate
        ? {}
        : { dueDate: harness.form.dueDate },
    isArchived: harness.isArchived,
    fieldPermissions: ref({
      canEditFields: true,
      canEditDueDate: true,
      canEditStartDate: true
    }),
    isClosing: harness.isClosing,
    showError: (message: string): void => {
      harness.messages.push(message);
    },
    flushChanges: (): Promise<boolean> => {
      harness.flushCalls += 1;

      return harness.flushChanges();
    },
    emit: (event: string): void => {
      harness.events.push(event);
    },
    draftSaveTimer: null,
    persistDraftNow: async (): Promise<void> => {
      harness.draftSaveCalls += 1;
    }
  };

  const isTaskDateOrderInvalid = initializer<() => boolean>(
    'isTaskDateOrderInvalid',
    dependencies
  );

  harness.validateDates = initializer('validateRequiredTaskDates', {
    ...dependencies,
    isTaskDateOrderInvalid
  });
  harness.close = initializer('handleCancel', {
    ...dependencies,
    validateRequiredTaskDates: (): boolean => harness.validateDates()
  });

  return harness;
}

/** Исполняет реальную очередь сохранения и закрытие с задержанными ответами. */
function createAutosaveHarness(
  field: 'dueDate' | 'startDate' = 'dueDate',
  startDate?: Date
): ITaskAutosaveHarness {
  const harness = createHarness(startDate);
  let confirmedDate = harness.form[field];
  let confirmUpdate: (ok: boolean) => void = (): void => {};
  let finishDraft: () => void = (): void => {};
  let releaseCleanup: () => void = (): void => {};
  let failCleanup: () => void = (): void => {};
  let cleanupCalls = 0;
  const requests: (Date | null)[] = [];
  const pendingDraft = new Promise<void>(resolve => {
    finishDraft = resolve;
  });
  const pendingCleanup = new Promise<void>((resolve, reject) => {
    releaseCleanup = resolve;
    failCleanup = (): void => reject(new Error('Local storage unavailable'));
  });
  const dependencies: Record<string, unknown> = {
    props: harness.props,
    state: { form: harness.form },
    isArchived: harness.isArchived,
    autosaveTimer: null,
    autosaveInFlight: null,
    isHydratingDraft: false,
    isTextComposing: ref(false),
    isTaskContentUploading: ref(false),
    canChangeLocation: ref(false),
    saveStatus: ref('pending'),
    saveError: ref(''),
    lastSyncedTaskSnapshot: null,
    getPendingTaskPatch: (): Partial<ITaskDateValidationHarness['form']> =>
      harness.form[field]?.getTime() === confirmedDate?.getTime()
        ? {}
        : { [field]: harness.form[field] },
    resolveLocation: (): object => ({
      location: { columnId: 7 },
      isIncompleteChange: false
    }),
    showError: (message: string): void => {
      harness.messages.push(message);
    },
    persistDraftNow: (): Promise<void> => {
      harness.draftSaveCalls += 1;
      return pendingDraft;
    },
    deleteTaskDraft: (): Promise<void> => {
      cleanupCalls += 1;
      return pendingCleanup;
    },
    getDraftContext: (): object => ({ taskId: 29 }),
    createTaskSyncSnapshot: (): null => null,
    nextTick: async (): Promise<void> => {},
    emit: (event: string): void => {
      harness.events.push(event);
    },
    autosaveStore: {
      updateTask: (
        _id: number,
        patch: Partial<ITaskDateValidationHarness['form']>
      ): Promise<object> => {
        const date = patch[field] ?? null;
        requests.push(date);
        return new Promise(resolve => {
          confirmUpdate = (ok: boolean): void => {
            if (ok) confirmedDate = date;
            resolve({
              ok,
              data: ok ? {} : null,
              message: 'Срок был отклонён сервером'
            });
          };
        });
      }
    }
  };
  dependencies.isTaskDateOrderInvalid = initializer(
    'isTaskDateOrderInvalid',
    dependencies
  );
  harness.validateDates = initializer(
    'validateRequiredTaskDates',
    dependencies
  );
  harness.flushChanges = initializer('flushChanges', dependencies);
  dependencies.flushChanges = harness.flushChanges;

  return {
    ...harness,
    requests,
    confirmUpdate: (ok: boolean): void => confirmUpdate(ok),
    finishDraft: (): void => finishDraft(),
    releaseCleanup: (): void => releaseCleanup(),
    failCleanup: (): void => failCleanup(),
    cleanupCalls: (): number => cleanupCalls
  };
}

/** Пропускает ограниченное число микрозадач без ожидания сети или локальной базы. */
async function settleAutosave(): Promise<void> {
  for (let index = 0; index < 20; index += 1) await Promise.resolve();
}

describe('task autosave recovery', () => {
  it('saves unrelated fields of a late-start task while keeping description pauses in the draft', async (): Promise<void> => {
    const form: Record<string, string | Date> = {
      description: 'Before',
      priority: '',
      startDate: new Date('2026-10-09T00:00:00Z'),
      dueDate: new Date('2026-10-08T00:00:00Z')
    };
    const baseline = { ...form };
    const requests: Record<string, string | Date>[] = [];
    const timers: (() => void)[] = [];
    let draftSaves = 0;
    let draftDeletes = 0;
    const dependencies: Record<string, unknown> = {
      props: { open: true, task: { id: 29 } },
      state: { form },
      lastSyncedTaskSnapshot: null,
      isArchived: ref(false),
      isHydratingDraft: false,
      isTextComposing: ref(false),
      isTaskContentUploading: ref(false),
      autosaveTimer: null,
      autosaveInFlight: null,
      saveStatus: ref('pending'),
      saveError: ref(''),
      canChangeLocation: ref(false),
      getPendingTaskPatch: (): Record<string, string | Date> =>
        Object.fromEntries(
          Object.entries(form).filter(([key, value]) => baseline[key] !== value)
        ),
      resolveLocation: (): object => ({
        location: { columnId: 7 },
        isIncompleteChange: false
      }),
      setTimeout: (callback: () => void): number => {
        timers.push(callback);

        return timers.length;
      },
      clearTimeout: (): void => {},
      createTaskSyncSnapshot: (): null => null,
      nextTick: async (): Promise<void> => {},
      persistDraftNow: async (): Promise<void> => {
        draftSaves += 1;
      },
      deleteTaskDraft: async (): Promise<void> => {
        draftDeletes += 1;
      },
      getDraftContext: (): object => ({ taskId: 29 }),
      autosaveStore: {
        updateTask: async (
          _taskId: number,
          patch: Record<string, string | Date>
        ): Promise<object> => {
          requests.push({ ...patch });
          Object.assign(baseline, patch);

          return { ok: true, data: {} };
        }
      }
    };
    dependencies.isTaskDateOrderInvalid = initializer(
      'isTaskDateOrderInvalid',
      dependencies
    );
    const flush = initializer<
      (includeDescription?: boolean) => Promise<boolean>
    >('flushChanges', dependencies);
    dependencies.flushChanges = flush;
    const schedule = initializer<() => void>(
      'scheduleTaskAutosave',
      dependencies
    );

    for (const description of ['One', 'One new', 'One new sentence.']) {
      form.description = description;
      schedule();
      await settleAutosave();
    }

    expect(timers).toHaveLength(0);
    expect(requests).toHaveLength(0);

    form.priority = 'high';
    schedule();
    timers.shift()!();
    await settleAutosave();

    expect(requests).toEqual([{ priority: 'high' }]);
    expect(form.description).toBe('One new sentence.');
    expect(draftSaves).toBe(1);
    expect(draftDeletes).toBe(0);

    expect(await flush()).toBe(true);
    expect(requests).toEqual([
      { priority: 'high' },
      { description: 'One new sentence.' }
    ]);
    expect(draftDeletes).toBe(1);

    expect(await flush()).toBe(true);
    expect(requests).toHaveLength(2);
  });

  it('saves a late start and closes after confirmation without changing the deadline', async (): Promise<void> => {
    const test = createAutosaveHarness('startDate');
    const deadline = test.form.dueDate?.getTime();
    test.form.startDate = new Date('2026-10-09T00:00:00Z');

    void test.flushChanges();
    await settleAutosave();

    expect(test.messages).toEqual([]);
    void test.close();
    await settleAutosave();

    expect(test.requests.map(date => date?.toISOString())).toEqual([
      '2026-10-09T00:00:00.000Z'
    ]);
    expect(test.events).toEqual([]);

    test.confirmUpdate(true);
    await settleAutosave();

    expect(test.events).toEqual(['unmount-close']);
    expect(test.form.dueDate?.getTime()).toBe(deadline);
    test.finishDraft();
    test.releaseCleanup();
  });

  it('closes an already saved late-start task without a request', async (): Promise<void> => {
    const test = createAutosaveHarness(
      'startDate',
      new Date('2026-10-09T00:00:00Z')
    );

    await test.close();

    expect(test.messages).toEqual([]);
    expect(test.requests).toEqual([]);
    expect(test.events).toEqual(['unmount-close']);
    test.finishDraft();
    test.releaseCleanup();
  });

  it('saves the corrected date and closes without waiting for blocked local draft storage', async (): Promise<void> => {
    const test = createAutosaveHarness();
    test.form.dueDate = new Date('2026-10-06T00:00:00Z');
    let invalidFinished = false;
    void test.flushChanges().then(() => {
      invalidFinished = true;
    });
    await settleAutosave();
    expect(test.messages).toHaveLength(1);
    expect(test.requests).toHaveLength(0);
    expect(invalidFinished).toBe(true);
    test.form.dueDate = new Date('2026-10-09T00:00:00Z');
    void test.close();
    await settleAutosave();
    expect(test.requests).toHaveLength(1);
    expect(test.events).toEqual([]);
    test.confirmUpdate(true);
    await settleAutosave();
    expect(test.cleanupCalls()).toBe(1);
    expect(test.events).toEqual(['unmount-close']);
    test.finishDraft();
    test.failCleanup();
    await settleAutosave();
    expect(test.messages).toHaveLength(1);
  });

  it('rechecks a corrected date after an older in-flight request fails', async (): Promise<void> => {
    const test = createAutosaveHarness();
    test.form.dueDate = new Date('2026-10-09T00:00:00Z');
    void test.flushChanges();
    await settleAutosave();
    test.form.dueDate = new Date('2026-10-10T00:00:00Z');
    void test.close();
    test.confirmUpdate(false);
    test.finishDraft();
    test.releaseCleanup();
    await settleAutosave();
    expect(test.requests.map(date => date?.toISOString())).toEqual([
      '2026-10-09T00:00:00.000Z',
      '2026-10-10T00:00:00.000Z'
    ]);
    expect(test.events).toEqual([]);
    test.confirmUpdate(true);
    await settleAutosave();
    expect(test.events).toEqual(['unmount-close']);
  });

  it('does not automatically repeat an unchanged failed request or close without server confirmation', async (): Promise<void> => {
    const test = createAutosaveHarness();
    test.form.dueDate = new Date('2026-10-09T00:00:00Z');
    void test.flushChanges();
    await settleAutosave();
    void test.close();
    test.confirmUpdate(false);
    test.finishDraft();
    await settleAutosave();
    expect(test.requests).toHaveLength(1);
    expect(test.events).toEqual([]);
    test.releaseCleanup();
  });

  it('keeps later edits queued after a successful response and closes only after their confirmation', async (): Promise<void> => {
    const test = createAutosaveHarness();
    test.form.dueDate = new Date('2026-10-09T00:00:00Z');
    void test.flushChanges();
    await settleAutosave();
    test.form.dueDate = new Date('2026-10-11T00:00:00Z');
    void test.close();
    test.confirmUpdate(true);
    await settleAutosave();
    expect(test.requests).toHaveLength(2);
    expect(test.events).toEqual([]);
    test.confirmUpdate(true);
    await settleAutosave();
    expect(test.events).toEqual(['unmount-close']);
    test.finishDraft();
    test.releaseCleanup();
  });

  it('does not save a corrected draft into a different task after the old request fails', async (): Promise<void> => {
    const test = createAutosaveHarness();
    test.form.dueDate = new Date('2026-10-09T00:00:00Z');
    void test.flushChanges();
    await settleAutosave();
    test.form.dueDate = new Date('2026-10-10T00:00:00Z');
    const waiting = test.flushChanges();
    test.props.task = { id: 30 };
    test.confirmUpdate(false);
    expect(await waiting).toBe(false);
    expect(test.requests).toHaveLength(1);
    expect(test.events).toEqual([]);
    test.finishDraft();
    test.releaseCleanup();
  });
});

describe('task date order', () => {
  it.each([false, true])(
    'does not trap a read-only viewer/executor when legacy dates are missing (start editing=%s)',
    async (canEditStartDate): Promise<void> => {
      const harness = createHarness();
      harness.form.startDate = null;
      harness.form.dueDate = null;
      const close = initializer<() => Promise<void>>('handleCancel', {
        props: harness.props,
        isArchived: harness.isArchived,
        isClosing: harness.isClosing,
        fieldPermissions: ref({
          canEditFields: false,
          canEditDueDate: false,
          canEditStartDate
        }),
        validateRequiredTaskDates: (): boolean => {
          throw new Error('Read-only dates must not block closing');
        },
        flushChanges: async (): Promise<boolean> => true,
        emit: (event: string): void => {
          harness.events.push(event);
        }
      });
      await close();
      expect(harness.events).toEqual(['unmount-close']);
    }
  );
  it('rejects a newly selected deadline before the start on every close', async (): Promise<void> => {
    const harness = createHarness();
    harness.form.dueDate = new Date('2026-10-06T00:00:00Z');

    await harness.close();
    await harness.close();

    expect(harness.messages).toEqual([
      'Требуемое время готовности не может быть раньше даты начала работ',
      'Требуемое время готовности не может быть раньше даты начала работ'
    ]);
    expect(harness.events).toEqual([]);
    expect(harness.flushCalls).toBe(0);

    harness.form.dueDate = new Date(harness.form.startDate!);
    await harness.close();

    expect(harness.flushCalls).toBe(1);
    expect(harness.events).toEqual(['unmount-close']);
  });

  it.each([
    ['2026-10-07T00:00:00Z', '2026-10-07T00:00:00Z'],
    ['2026-10-07T00:00:00+03:00', '2026-10-06T21:00:00Z'],
    ['2026-10-07T00:00:00-04:00', '2026-10-08T00:00:00-04:00']
  ])(
    'allows equal or increasing dates regardless of ISO offset',
    async (start, due) => {
      const harness = createHarness();
      harness.form.startDate = new Date(start);
      harness.form.dueDate = new Date(due);

      await harness.close();

      expect(harness.messages).toEqual([]);
      expect(harness.events).toEqual(['unmount-close']);
    }
  );

  it('does not emit creation of a task or subtask with a reversed range', (): void => {
    const harness = createHarness();
    harness.props.task = null;
    harness.form.dueDate = new Date('2026-10-06T00:00:00Z');
    const save = initializer<() => void>('handleSave', {
      props: harness.props,
      state: { form: { ...harness.form, title: 'Новая подзадача' } },
      isTaskContentUploading: ref(false),
      validateRequiredTaskDates: harness.validateDates,
      emit: (event: string): void => {
        harness.events.push(event);
      }
    });

    save();

    expect(harness.events).toEqual([]);
    expect(harness.messages).toEqual([
      'Требуемое время готовности не может быть раньше даты начала работ'
    ]);
  });

  it('blocks autosave before sending an invalid date patch and keeps the draft', async (): Promise<void> => {
    const harness = createHarness();
    harness.form.dueDate = new Date('2026-10-06T00:00:00Z');
    let updateCalls = 0;
    const dependencies = {
      props: harness.props,
      state: { form: harness.form },
      isArchived: harness.isArchived,
      autosaveTimer: null,
      autosaveInFlight: null,
      isHydratingDraft: false,
      isTextComposing: ref(false),
      isTaskContentUploading: ref(false),
      getPendingTaskPatch: (): { dueDate: Date | null } => ({
        dueDate: harness.form.dueDate
      }),
      resolveLocation: (): {
        location: { columnId: number };
        isIncompleteChange: boolean;
      } => ({ location: { columnId: 7 }, isIncompleteChange: false }),
      canChangeLocation: ref(false),
      saveStatus: ref('pending'),
      saveError: ref(''),
      showError: (message: string): void => {
        harness.messages.push(message);
      },
      persistDraftNow: async (): Promise<void> => {
        harness.draftSaveCalls += 1;
      },
      autosaveStore: {
        updateTask: async (): Promise<void> => {
          updateCalls += 1;
        }
      }
    };
    const isTaskDateOrderInvalid = initializer<() => boolean>(
      'isTaskDateOrderInvalid',
      dependencies
    );
    const flush = initializer<() => Promise<boolean>>('flushChanges', {
      ...dependencies,
      isTaskDateOrderInvalid
    });

    expect(await flush()).toBe(false);
    expect(updateCalls).toBe(0);
    expect(harness.draftSaveCalls).toBe(1);
    expect(harness.messages).toEqual([
      'Требуемое время готовности не может быть раньше даты начала работ'
    ]);
    expect(harness.form.dueDate?.toISOString()).toBe(
      '2026-10-06T00:00:00.000Z'
    );
  });
});

describe('required task dates on explicit close', () => {
  it.each([
    ['startDate', 'Укажите дату начала работ'],
    ['dueDate', 'Укажите требуемое время готовности'],
    ['both', 'Укажите дату начала работ и требуемое время готовности']
  ])(
    'keeps the task open and identifies missing %s on every close',
    async (field, message) => {
      const harness = createHarness();
      if (field === 'startDate' || field === 'both')
        harness.form.startDate = null;
      if (field === 'dueDate' || field === 'both') harness.form.dueDate = null;

      // Ошибка фоновой записи не должна поглотить следующее явное закрытие.
      await harness.close();
      await harness.close();

      expect(harness.messages).toEqual([message, message]);
      expect(harness.events).toEqual([]);
      expect(harness.flushCalls).toBe(0);
      expect(harness.isClosing.value).toBe(false);
    }
  );

  it('closes normally after both missing dates are filled', async (): Promise<void> => {
    const harness = createHarness();
    harness.form.startDate = null;
    harness.form.dueDate = null;
    await harness.close();

    harness.form.startDate = new Date('2026-10-07T00:00:00Z');
    harness.form.dueDate = new Date('2026-10-08T00:00:00Z');
    await harness.close();

    expect(harness.messages).toHaveLength(1);
    expect(harness.flushCalls).toBe(1);
    expect(harness.events).toEqual(['unmount-close']);
  });

  it.each([
    ['startDate', 'Укажите дату начала работ'],
    ['dueDate', 'Укажите требуемое время готовности'],
    ['both', 'Укажите дату начала работ и требуемое время готовности']
  ])(
    'blocks creation with missing %s using the same validation',
    (field, message) => {
      const harness = createHarness();
      harness.props.task = null;
      if (field === 'startDate' || field === 'both')
        harness.form.startDate = null;
      if (field === 'dueDate' || field === 'both') harness.form.dueDate = null;
      const save = initializer<() => void>('handleSave', {
        props: harness.props,
        state: { form: { ...harness.form, title: 'Новая задача' } },
        isTaskContentUploading: ref(false),
        validateRequiredTaskDates: harness.validateDates,
        emit: (event: string): void => {
          harness.events.push(event);
        }
      });

      save();
      expect(harness.messages).toEqual([message]);
      expect(harness.events).toEqual([]);
    }
  );

  it('shows the missing date again after autosave already reported and deduplicated it', async (): Promise<void> => {
    const harness = createHarness();
    harness.form.dueDate = null;
    const saveError = ref('');
    const flush = initializer<() => Promise<boolean>>('flushChanges', {
      props: harness.props,
      isArchived: harness.isArchived,
      autosaveTimer: null,
      autosaveInFlight: null,
      isHydratingDraft: false,
      isTextComposing: ref(false),
      isTaskContentUploading: ref(false),
      getPendingTaskPatch: (): { dueDate: null } => ({ dueDate: null }),
      resolveLocation: (): {
        location: { columnId: number };
        isIncompleteChange: boolean;
      } => ({
        location: { columnId: 7 },
        isIncompleteChange: false
      }),
      canChangeLocation: ref(false),
      saveStatus: ref('pending'),
      saveError,
      showError: (message: string): void => {
        harness.messages.push(message);
      },
      persistDraftNow: async (): Promise<void> => {}
    });

    expect(await flush()).toBe(false);
    expect(await flush()).toBe(false);
    expect(harness.messages).toEqual([
      'Укажите требуемое время готовности. Изменения пока не сохранены'
    ]);
    expect(saveError.value).toBe(harness.messages[0]);

    await harness.close();
    await harness.close();
    expect(harness.messages.slice(1)).toEqual([
      'Укажите требуемое время готовности',
      'Укажите требуемое время готовности'
    ]);
    expect(harness.events).toEqual([]);
  });

  it('recreates the standard notification after the previous toast disappeared', async (): Promise<void> => {
    const previousPinia = getActivePinia();
    setActivePinia(createPinia());

    try {
      const notifications = useNotificationsStore();
      const { showError } = useBoardNotifications();
      const harness = createHarness();
      harness.form.dueDate = null;
      const validateRequiredTaskDates = initializer<() => boolean>(
        'validateRequiredTaskDates',
        {
          state: { form: harness.form },
          showError
        }
      );
      const close = initializer<() => Promise<void>>('handleCancel', {
        props: harness.props,
        isArchived: harness.isArchived,
        fieldPermissions: ref({ canEditFields: true, canEditDueDate: true }),
        isClosing: harness.isClosing,
        validateRequiredTaskDates
      });

      await close();
      expect(notifications.getUserActionNotified).toHaveLength(1);
      const firstToastId = notifications.getUserActionNotified[0].id;
      notifications.removeAllUserActionNotified();

      await close();
      expect(notifications.getUserActionNotified).toHaveLength(1);
      expect(notifications.getUserActionNotified[0]).toMatchObject({
        title: 'Ошибка',
        message: 'Укажите требуемое время готовности',
        type: 'e'
      });
      expect(notifications.getUserActionNotified[0].id).toBeGreaterThan(
        firstToastId
      );
    } finally {
      setActivePinia(previousPinia);
    }
  });

  it('waits for saving and ignores a second close while it is in flight', async (): Promise<void> => {
    const harness = createHarness();
    let finishSaving!: (saved: boolean) => void;
    harness.flushChanges = (): Promise<boolean> =>
      new Promise(resolve => {
        finishSaving = resolve;
      });

    const closing = harness.close();
    expect(harness.isClosing.value).toBe(true);
    await harness.close();
    expect(harness.flushCalls).toBe(1);
    expect(harness.events).toEqual([]);

    finishSaving(true);
    await closing;
    expect(harness.isClosing.value).toBe(false);
    expect(harness.events).toEqual(['unmount-close']);
    expect(harness.messages).toEqual([]);
  });

  it('does not close when the existing save operation fails', async (): Promise<void> => {
    const harness = createHarness();
    harness.flushChanges = async (): Promise<boolean> => false;
    await harness.close();

    expect(harness.events).toEqual([]);
    expect(harness.isClosing.value).toBe(false);
  });

  it('still allows closing read-only archived tasks without dates', async (): Promise<void> => {
    const harness = createHarness();
    harness.isArchived.value = true;
    harness.form.startDate = null;
    harness.form.dueDate = null;
    await harness.close();

    expect(harness.events).toEqual(['unmount-close']);
    expect(harness.messages).toEqual([]);
  });

  it('keeps cancellation and local draft persistence for a new task', async (): Promise<void> => {
    const harness = createHarness();
    harness.props.task = null;
    harness.form.startDate = null;
    harness.form.dueDate = null;
    await harness.close();

    expect(harness.draftSaveCalls).toBe(1);
    expect(harness.flushCalls).toBe(0);
    expect(harness.events).toEqual(['unmount-close']);
    expect(harness.messages).toEqual([]);
  });

  it.each(['closed', 'saving'])(
    'preserves the %s modal guard',
    async status => {
      const harness = createHarness();
      harness.props.open = status !== 'closed';
      harness.props.isSaving = status === 'saving';
      harness.form.dueDate = null;
      await harness.close();

      expect(harness.messages).toEqual([]);
      expect(harness.events).toEqual([]);
      expect(harness.flushCalls).toBe(0);
    }
  );

  it('connects close and Escape to the same guard and reuses validation on creation', (): void => {
    expect(errors).toEqual([]);
    expect(descriptor.template!.content).toContain(
      '@unmount-close="handleCancel"'
    );
    expect(script).toContain('void handleCancel();');
    const saveHandler = script.slice(
      script.indexOf('const handleSave ='),
      script.indexOf('const handleSaveShortcut =')
    );
    expect(saveHandler).toContain('if (!validateRequiredTaskDates()) return;');

    const compiled = compileTemplate({
      filename: 'ModalTask.vue',
      id: 'data-v-required-task-dates',
      source: descriptor.template!.content
    });
    expect(compiled.errors).toEqual([]);
    expect(() =>
      compileScript(descriptor, { id: 'required-task-dates' })
    ).not.toThrow();
  });
});
