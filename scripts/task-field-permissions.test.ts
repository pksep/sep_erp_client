import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { computed, nextTick, reactive, ref } from 'vue';
import { getTaskFieldPermissions } from '../src/views/TaskBoard/utils/task-field-permissions';
import { getGanttSelfUser } from '../src/views/TaskBoard/utils/projects-gantt';
import { normalizeTaskEntity } from '../src/views/TaskBoard/utils/task-entity';
import type { ITaskFieldPermissions } from '../src/views/TaskBoard/interface/task-field-permissions';

const task = { id: 151, createdById: 3, assigneeIds: ['5', '7'] };

describe('task controller permissions', () => {
  it('keeps every field read-only even for a controller, executor or open project attributes', (): void => {
    expect(
      Object.values(
        getTaskFieldPermissions(
          {
            ...task,
            controllerIds: ['5'],
            responsibleIds: ['5']
          },
          '5',
          null,
          true
        )
      )
    ).toEqual([false, false, false, false, false, false, false]);
  });
  it.each([{ ids: undefined }, { ids: [] }, { ids: ['9'] }])(
    'does not replace automatic controllers with an empty draft: %j',
    ({ ids }): void => {
      const script = parse(
        readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8')
      ).descriptor.scriptSetup!.content;
      const start = script.lastIndexOf('state.form.controllerIds = [');
      const end = script.indexOf('state.form.assigneeIds =', start);
      const form = { controllerIds: ['3'] };
      runInNewContext(
        ts.transpileModule(script.slice(start, end), {
          compilerOptions: { target: ts.ScriptTarget.ES2022 }
        }).outputText,
        { state: { form }, draft: { controllerIds: ids } }
      );
      expect(form.controllerIds).toEqual(ids?.length ? ids : ['3']);
    }
  );

  it('uses the existing user picker and refuses to remove the last controller', (): void => {
    const { descriptor } = parse(
      readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8')
    );
    const script = descriptor.scriptSetup!.content;
    const start = script.indexOf('const handleControllersChange =');
    const end = script.indexOf('const fieldPermissions =', start);
    const form = { controllerIds: ['3'] };
    const warnings: string[] = [];
    const change: (ids: string[]) => void = runInNewContext(
      ts.transpileModule(
        `${script.slice(start, end)}\nhandleControllersChange;`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      {
        state: { form },
        showWarning: (message: string): void => {
          warnings.push(message);
        }
      }
    );
    change([]);
    expect(form.controllerIds).toEqual(['3']);
    expect(warnings).toHaveLength(1);
    change(['3', '9']);
    expect(form.controllerIds).toEqual(['3', '9']);
    change(['9']);
    expect(form.controllerIds).toEqual(['9']);
    expect(descriptor.template!.content).toContain(
      '@update:model-value="handleControllersChange"'
    );
  });

  it('grants creator permissions only to current controllers and keeps executor date and shared description rules', (): void => {
    const controlled = { ...task, controllerIds: ['5', '9'] };
    expect(getTaskFieldPermissions(controlled, '3')).toEqual({
      canEditFields: false,
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    });
    expect(getTaskFieldPermissions(controlled, '9')).toEqual({
      canEditFields: true,
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    });
    expect(getTaskFieldPermissions(controlled, '7')).toEqual({
      canEditFields: false,
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    });
    expect(getTaskFieldPermissions(controlled, null).canEditFields).toBe(false);
    expect(
      getTaskFieldPermissions({ ...controlled, controllerIds: [] }, '3')
        .canEditFields
    ).toBe(false);
  });
});

/** Исполняет исходный выбор изменённых полей, а не тестовую копию фильтра. */
function patch(access: ITaskFieldPermissions): Record<string, unknown> {
  const script = parse(
    readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8')
  ).descriptor.scriptSetup!.content;
  const start = script.indexOf('const getPendingTaskPatch =');
  const end = script.indexOf('/** Сравнивает выбранные даты', start);

  return runInNewContext(
    ts.transpileModule(`${script.slice(start, end)}\ngetPendingTaskPatch();`, {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }).outputText,
    {
      props: { task },
      fieldPermissions: ref(access),
      canEditCustomAttributes: ref(false),
      state: {
        form: {
          title: 'Changed',
          description: '<p>Changed</p>',
          dueDate: '2026-10-22',
          startDate: '2026-10-12',
          priority: 'high'
        }
      },
      lastSyncedTaskSnapshot: {
        id: task.id,
        title: 'Original',
        description: '<p>Original</p>',
        dueDate: '2026-10-20',
        startDate: '2026-10-10',
        priority: 'low'
      },
      serializeTaskField: (_key: string, value: unknown): string =>
        JSON.stringify(value),
      cloneTaskField: (value: unknown): unknown => value
    }
  );
}

describe('task field permissions', () => {
  it('recognizes the Board actor on a direct board link without previously opening projects and clears access on account change', (): void => {
    const source = readFileSync('src/stores/task-board-projects.ts', 'utf8');
    const start = source.indexOf('currentBoardUserId(state)');
    const end = source.indexOf('favoriteProjects:', start);
    const users = [
      {
        key: '3',
        serviceNumber: '001',
        value: 'Self',
        fullName: 'Self',
        hint: 'Self',
        image: null
      }
    ];
    const state = { usersOptions: [] as typeof users };
    const board = { usersOptions: users };
    const auth = { getAuth: { id: 100, tabel: '001' } };
    const resolve: () => string | null = runInNewContext(
      ts.transpileModule(
        `const getters = {${source.slice(start, end)}};\n() => getters.currentBoardUserId(state);`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      {
        state,
        getGanttSelfUser,
        useAuthStore: (): typeof auth => auth,
        useTaskBoardStore: (): typeof board => board
      }
    );

    expect(resolve()).toBe('3');
    expect(getTaskFieldPermissions(task, resolve()).canEditFields).toBe(true);
    state.usersOptions = users;
    board.usersOptions = [];
    expect(resolve()).toBe('3');
    auth.getAuth.tabel = '002';
    expect(resolve()).toBeNull();
    expect(getTaskFieldPermissions(task, resolve()).canEditFields).toBe(false);
    state.usersOptions = [];
    expect(resolve()).toBeNull();
  });

  it('allows creators all fields even without assignment and does not confuse ERP and Board IDs', (): void => {
    expect(getTaskFieldPermissions(task, '3')).toEqual({
      canEditFields: true,
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    });
    expect(getTaskFieldPermissions(task, '1')).toEqual({
      canEditFields: false,
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    });
  });

  it('revokes only date editing on removal while keeping description editing for everyone', (): void => {
    const identity = reactive({ ...task, assigneeIds: [...task.assigneeIds] });
    const policy = {
      assignee: { canEditAttributes: false },
      otherMember: { canEditAttributes: false }
    };
    const access = computed(() =>
      getTaskFieldPermissions(identity, '5', policy)
    );
    expect(access.value).toEqual({
      canEditFields: false,
      canEditTaskManagers: false,
      canEditAssignees: false,
      canEditAttributes: false,
      canEditDescription: true,
      canEditDueDate: false,
      canEditStartDate: true
    });
    expect(getTaskFieldPermissions(task, '7', policy)).toEqual(access.value);
    identity.assigneeIds = ['7'];
    expect(access.value).toEqual({
      canEditFields: false,
      canEditTaskManagers: false,
      canEditAssignees: false,
      canEditAttributes: false,
      canEditDescription: true,
      canEditDueDate: false,
      canEditStartDate: false
    });
  });

  it('allows all viewers to edit subtask descriptions without granting task management', (): void => {
    const child = { id: 152, createdById: 7, assigneeIds: ['1'] };

    expect(getTaskFieldPermissions(task, '5').canEditDescription).toBe(true);
    expect(getTaskFieldPermissions(child, '5').canEditDescription).toBe(true);
    expect(getTaskFieldPermissions(child, '5').canEditFields).toBe(false);
    expect(getTaskFieldPermissions(child, '7').canEditDescription).toBe(true);
    expect(getTaskFieldPermissions(child, '1').canEditDescription).toBe(true);
    expect(getTaskFieldPermissions(child, '1').canEditFields).toBe(false);
  });

  it('enables descriptions for every viewer but keeps archives readonly', (): void => {
    const template = parse(
      readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8')
    ).descriptor.template!.content;
    const editor = template.match(/<TiptapEditor[\s\S]*?\/>/)![0];
    const expression = editor.match(/:editable="([^"]+)"/)![1];

    for (const userId of ['1', '3', '5', '7', null]) {
      for (const isArchived of [false, true]) {
        expect(
          runInNewContext(expression, {
            isArchived,
            fieldPermissions: getTaskFieldPermissions(task, userId)
          })
        ).toBe(!isArchived);
      }
    }
  });

  it('keeps protected fields closed during identity loading without restricting descriptions', (): void => {
    expect(getTaskFieldPermissions(task, null)).toEqual({
      canEditFields: false,
      canEditTaskManagers: false,
      canEditAssignees: false,
      canEditAttributes: false,
      canEditDescription: true,
      canEditDueDate: false,
      canEditStartDate: false
    });
    expect(
      getTaskFieldPermissions({ ...task, createdById: undefined }, '3')
        .canEditFields
    ).toBe(false);
    expect(getTaskFieldPermissions(null, null)).toEqual({
      canEditFields: true,
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    });
  });

  it('sends only the permitted patch, including if protected values were changed programmatically', (): void => {
    const policy = {
      assignee: { canEditAttributes: false },
      otherMember: { canEditAttributes: false }
    };
    expect(patch(getTaskFieldPermissions(task, '5', policy))).toEqual({
      description: '<p>Changed</p>',
      startDate: '2026-10-12'
    });
    expect(patch(getTaskFieldPermissions(task, '1', policy))).toEqual({
      description: '<p>Changed</p>'
    });
    expect(patch(getTaskFieldPermissions(task, '1'))).toEqual({
      description: '<p>Changed</p>',
      dueDate: '2026-10-22',
      startDate: '2026-10-12',
      priority: 'high'
    });
    expect(patch(getTaskFieldPermissions(task, '3'))).toEqual({
      title: 'Changed',
      description: '<p>Changed</p>',
      dueDate: '2026-10-22',
      startDate: '2026-10-12',
      priority: 'high'
    });
  });

  it('preserves description drafts after assignment removal but restores the protected date', async (): Promise<void> => {
    const script = parse(
      readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8')
    ).descriptor.scriptSetup!.content;
    const start = script.indexOf('const mergeRemoteTaskIntoForm =');
    const end = script.indexOf('const serializeTaskField =', start);
    const baseline = {
      id: task.id,
      controllerIds: ['3'],
      description: '<p>Server text</p>',
      responsibleIds: [],
      timeNormMinutes: null,
      assigneeIds: [...task.assigneeIds],
      dueDate: '2026-10-20T00:00:00.000Z',
      startDate: '2026-10-10T00:00:00.000Z',
      customAttributeValues: {},
      tags: []
    };

    for (const userId of ['3', '5', '7']) {
      const pendingDueDate = new Date('2026-10-25T00:00:00Z');
      const pendingStartDate = new Date('2026-10-12T00:00:00Z');
      const form = {
        ...baseline,
        description: '<p>Unsaved local text</p>',
        dueDate: pendingDueDate,
        startDate: pendingStartDate
      };

      await runInNewContext(
        ts.transpileModule(
          `${script.slice(start, end)}\nmergeRemoteTaskIntoForm(incomingSnapshot);`,
          { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
        ).outputText,
        {
          Date,
          props: { open: true, task },
          state: { form },
          projectsStore: { currentBoardUserId: userId },
          taskPermissions: ref({
            assignee: { canEditAttributes: false },
            otherMember: { canEditAttributes: false }
          }),
          getTaskFieldPermissions,
          normalizeTaskEntity,
          nextTick,
          incomingSnapshot: { ...baseline, assigneeIds: ['7'] },
          lastSyncedTaskSnapshot: baseline,
          isHydratingDraft: false,
          locationState: { columnId: '' },
          areTaskSyncArraysEqual: (left: string[], right: string[]): boolean =>
            JSON.stringify(left) === JSON.stringify(right),
          normalizeTaskSyncDate: (value: Date): string => value.toISOString(),
          selectConfiguredCustomAttributeValues: (
            values: Record<string, unknown>
          ): Record<string, unknown> => values
        }
      );

      expect(form.dueDate.toISOString()).toBe(
        userId === '3' ? pendingDueDate.toISOString() : baseline.dueDate
      );
      expect(form.startDate.toISOString()).toBe(
        userId === '5' ? baseline.startDate : pendingStartDate.toISOString()
      );
      expect(form.description).toBe('<p>Unsaved local text</p>');
    }
  });

  it('keeps the location picker outside restricted fields and preserves movement for noncreators', (): void => {
    const { descriptor } = parse(
      readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8')
    );
    const script = descriptor.scriptSetup!.content;
    const start = script.indexOf('const canChangeLocation =');
    const end = script.indexOf('const canCreateSubtasks =', start);

    for (const parentTaskId of [null, 42]) {
      expect(
        runInNewContext(
          ts.transpileModule(
            `${script.slice(start, end)}\ncanChangeLocation.value;`,
            { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
          ).outputText,
          {
            computed,
            props: { draftKind: 'task', task: { parentTaskId } },
            canChangeSubtaskColumn: ref(Boolean(parentTaskId)),
            fieldPermissions: ref({ canEditFields: false })
          }
        )
      ).toBe(true);
    }

    expect(
      descriptor.template!.content.indexOf('<TaskLocationPicker')
    ).toBeLessThan(
      descriptor.template!.content.indexOf('task-modal__creator-fields')
    );
  });

  it('places the deadline in creator attributes and the start date below the divider labelled for executors', (): void => {
    const source = readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8');
    const { descriptor } = parse(source);
    expect(
      compileTemplate({
        source: descriptor.template!.content,
        filename: 'ModalTask.vue',
        id: 'field-access'
      }).errors
    ).toEqual([]);
    expect(() =>
      compileScript(descriptor, { id: 'field-access' })
    ).not.toThrow();
    const template = descriptor.template!.content;
    expect(template.match(/-DueDate`/g)?.length).toBe(1);
    expect(template.match(/-StartDate`/g)?.length).toBe(1);
    expect(template.indexOf('task-modal__attributes-divider')).toBeGreaterThan(
      template.indexOf('<YInputNumber')
    );
    expect(template.indexOf('-DueDate`')).toBeLessThan(
      template.indexOf('task-modal__attributes-divider')
    );
    expect(template.indexOf('Требуемое время готовности')).toBeLessThan(
      template.indexOf('task-modal__attributes-divider')
    );
    expect(template.indexOf('Для исполнителя')).toBeGreaterThan(
      template.indexOf('task-modal__attributes-divider')
    );
    expect(template.indexOf('-StartDate`')).toBeGreaterThan(
      template.indexOf('Для исполнителя')
    );
    expect(source).toContain(':readonly="!fieldPermissions.canEditFields"');
    expect(source).toContain(
      ':editable="!isArchived && fieldPermissions.canEditDescription"'
    );
    expect(source).toContain(
      ':inert="!fieldPermissions.canEditStartDate || undefined"'
    );
    const card = readFileSync('src/views/TaskBoard/TaskCard.vue', 'utf8');
    const deadlineInert = card.match(
      /class="task-card__date"[\s\S]*?:inert="([^"]+)"/
    )?.[1];
    expect(deadlineInert).toBeDefined();
    // Строка личного списка не открывает редактор, даже если права разрешают правку.
    for (const test of [
      { readOnly: true, canEditDueDate: true, inert: true },
      { readOnly: false, canEditDueDate: false, inert: true },
      { readOnly: false, canEditDueDate: true, inert: undefined }
    ]) {
      expect(
        runInNewContext(deadlineInert!, {
          props: { readOnly: test.readOnly },
          fieldPermissions: { canEditDueDate: test.canEditDueDate }
        })
      ).toBe(test.inert);
    }
    expect(card).toContain('!fieldPermissions.canEditAttributes');
  });
});
