import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { getTaskFieldPermissions } from '../src/views/TaskBoard/utils/task-field-permissions';
const task = { id: 151, createdById: 3, assigneeIds: ['5', '7'] };
describe('task controller permissions', () => {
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
