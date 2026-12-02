import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import { computed, reactive, ref } from 'vue';
import ts from 'typescript';
import { getTaskFieldPermissions } from '../src/views/TaskBoard/utils/task-field-permissions';

const script = parse(readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8'))
  .descriptor.scriptSetup!.content;

describe('project custom attribute permissions', () => {
  it('recomputes attributes for overlapping roles without granting controller management', (): void => {
    const state = reactive({
      canEditAttributes: false,
      actor: '7' as string | null
    });
    const task = {
      id: 1,
      controllerIds: ['3'],
      responsibleIds: ['7'],
      assigneeIds: ['7']
    };
    const access = computed(() =>
      getTaskFieldPermissions(task, state.actor, {
        assignee: { canEditAttributes: false },
        controller: { canEditAttributes: false },
        responsible: { canEditAttributes: state.canEditAttributes }
      })
    );

    expect(access.value.canEditAttributes).toBe(false);
    state.canEditAttributes = true;
    expect(access.value).toMatchObject({
      canEditFields: false,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDueDate: true,
      canEditStartDate: true
    });
    state.actor = null;
    expect(access.value.canEditAttributes).toBe(false);
    state.actor = '3';
    expect(access.value.canEditAttributes).toBe(false);
    expect(access.value.canEditFields).toBe(true);
  });
  it.each([false, true])(
    'sends standard and custom values without granting task management: %s',
    (allowed): void => {
      const start = script.indexOf('const getPendingTaskPatch =');
      const end = script.indexOf('/** Сравнивает выбранные даты', start);
      const actual = runInNewContext(
        ts.transpileModule(
          `${script.slice(start, end)}\ngetPendingTaskPatch();`,
          {}
        ).outputText,
        {
          props: { task: { id: 1 } },
          fieldPermissions: ref({
            canEditFields: false,
            canEditAssignees: false,
            canEditAttributes: allowed,
            canEditDescription: true,
            canEditStartDate: false
          }),
          canEditCustomAttributes: ref(allowed),
          state: {
            form: {
              customAttributeValues: { flag: true },
              priority: 'high',
              approvalStatus: 'yes',
              assigneeIds: ['9'],
              tags: ['4'],
              dueDate: '2026-10-28',
              linkedEntity: { id: 2, type: 'detal', name: 'Part' },
              title: 'Forbidden',
              controllerIds: ['7']
            }
          },
          lastSyncedTaskSnapshot: {
            id: 1,
            customAttributeValues: { flag: false },
            priority: 'low',
            approvalStatus: '',
            assigneeIds: [],
            tags: [],
            dueDate: '2026-10-27',
            linkedEntity: null,
            title: 'Original',
            controllerIds: ['3']
          },
          serializeTaskField: (_field: string, value: unknown): string =>
            JSON.stringify(value),
          cloneTaskField: (value: unknown): unknown => value
        }
      );
      expect(actual).toEqual(
        allowed
          ? {
              customAttributeValues: { flag: true },
              priority: 'high',
              approvalStatus: 'yes',
              tags: ['4'],
              dueDate: '2026-10-28',
              linkedEntity: { id: 2, type: 'detal', name: 'Part' }
            }
          : {}
      );
    }
  );
});
