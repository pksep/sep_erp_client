import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { ref } from 'vue';
import { getTaskFieldPermissions } from '../src/views/TaskBoard/utils/task-field-permissions';
import type { ITaskApiPayload } from '../src/views/TaskBoard/interface/task-autosave';

const task = {
  id: 10,
  createdById: 1,
  controllerIds: ['1'],
  responsibleIds: ['2', '4'],
  assigneeIds: ['3']
};
const source = readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8');
const script = parse(source).descriptor.scriptSetup!.content;

describe('task responsibilities', () => {
  it.each([true, false])(
    'preserves role management independently of role attribute editing: %j',
    (ownerOnly): void => {
      const policy = {
        responsible: { canEditAttributes: !ownerOnly },
        assignee: { canEditAttributes: false },
        otherMember: { canEditAttributes: false }
      };
      expect(getTaskFieldPermissions(task, '1', policy)).toMatchObject({
        canEditFields: true,
        canEditAssignees: true
      });
      for (const actor of ['2', '4']) {
        expect(getTaskFieldPermissions(task, actor, policy)).toMatchObject({
          canEditFields: false,
          canEditAssignees: true,
          canEditTaskManagers: !ownerOnly,
          canEditAttributes: !ownerOnly
        });
      }
      for (const actor of ['3', '5', null]) {
        expect(getTaskFieldPermissions(task, actor, policy)).toMatchObject({
          canEditFields: false,
          canEditTaskManagers: false,
          canEditAssignees: false
        });
      }
    }
  );

  it.each(['1', '2', '3'])(
    'sends only authorized role changes for actor %s',
    (actor): void => {
      const start = script.indexOf('const getPendingTaskPatch =');
      const end = script.indexOf('/** Сравнивает выбранные даты', start);
      const patch = runInNewContext(
        ts.transpileModule(
          `${script.slice(start, end)}\ngetPendingTaskPatch();`,
          {}
        ).outputText,
        {
          props: { task },
          fieldPermissions: ref(
            getTaskFieldPermissions(task, actor, {
              responsible: { canEditAttributes: false },
              assignee: { canEditAttributes: false }
            })
          ),
          canEditCustomAttributes: ref(actor === '1'),
          state: {
            form: {
              controllerIds: ['4'],
              responsibleIds: ['5'],
              assigneeIds: ['5'],
              timeNormMinutes: 60
            }
          },
          lastSyncedTaskSnapshot: { ...task, timeNormMinutes: null },
          serializeTaskField: (_field: string, value: unknown): string =>
            JSON.stringify(value),
          cloneTaskField: (value: unknown): unknown => value
        }
      );
      expect(patch).toEqual(
        actor === '1'
          ? {
              controllerIds: ['4'],
              responsibleIds: ['5'],
              assigneeIds: ['5'],
              timeNormMinutes: 60
            }
          : actor === '2'
            ? { assigneeIds: ['5'] }
            : {}
      );
    }
  );

  it('keeps absent norms and responsible users out of partial updates, and explicitly clears them when requested', (): void => {
    const store = readFileSync('src/stores/task-board.ts', 'utf8');
    const start = store.indexOf('function buildTaskPayload(');
    const end = store.indexOf('function getColumnOrderStorageKey', start);
    const build = runInNewContext(
      ts.transpileModule(`${store.slice(start, end)}\nbuildTaskPayload;`, {})
        .outputText
    ) as (value: Record<string, unknown>) => ITaskApiPayload;
    expect(build({ priority: 'high' })).not.toHaveProperty('responsibleIds');
    expect(build({ priority: 'high' })).not.toHaveProperty('timeNormMinutes');
    expect(
      build({ responsibleIds: ['2', '4'], timeNormMinutes: 90 })
    ).toMatchObject({ responsibleIds: [2, 4], timeNormMinutes: 90 });
    expect(build({ responsibleIds: [], timeNormMinutes: null })).toMatchObject({
      responsibleIds: [],
      timeNormMinutes: null
    });
  });
});
