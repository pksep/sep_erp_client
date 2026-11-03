import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import { computed, ref } from 'vue';
import ts from 'typescript';

const script = parse(readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8'))
  .descriptor.scriptSetup!.content;

describe('project custom attribute permissions', () => {
  it.each([
    [undefined, false, '7', false],
    [true, false, '7', false],
    [false, false, '7', true],
    [false, false, null, false],
    [true, true, '7', true]
  ])(
    'resolves setting %s and controller %s for actor %s',
    (setting, controller, actor, expected): void => {
      const start = script.indexOf('const canEditCustomAttributes =');
      const end = script.indexOf('const hasPersistedTask =', start);
      const actual = runInNewContext(
        ts.transpileModule(
          `${script.slice(start, end)}\ncanEditCustomAttributes.value;`,
          {}
        ).outputText,
        {
          computed,
          props: { attributesOwnerOnly: setting },
          fieldPermissions: ref({ canEditFields: controller }),
          projectsStore: { currentBoardUserId: actor }
        }
      );
      expect(actual).toBe(expected);
    }
  );

  it.each([false, true])(
    'sends custom values only when permitted: %s',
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
            canEditDescription: true,
            canEditStartDate: false
          }),
          canEditCustomAttributes: ref(allowed),
          state: {
            form: {
              customAttributeValues: { flag: true },
              title: 'Forbidden',
              controllerIds: ['7']
            }
          },
          lastSyncedTaskSnapshot: {
            id: 1,
            customAttributeValues: { flag: false },
            title: 'Original',
            controllerIds: ['3']
          },
          serializeTaskField: (_field: string, value: unknown): string =>
            JSON.stringify(value),
          cloneTaskField: (value: unknown): unknown => value
        }
      );
      expect(actual).toEqual(
        allowed ? { customAttributeValues: { flag: true } } : {}
      );
    }
  );
});
