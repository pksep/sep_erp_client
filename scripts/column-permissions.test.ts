import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { compileTemplate, parse } from '@vue/compiler-sfc';
import {
  canCreateProjectTask,
  canMoveProjectTask,
  getProjectTaskRoles
} from '../src/views/TaskBoard/utils/project-task-permissions';
import { getTaskFieldPermissions } from '../src/views/TaskBoard/utils/task-field-permissions';

describe('project task permission controls', () => {
  it('uses project rules instead of a column menu restriction', (): void => {
    const path = '../src/views/TaskBoard/ProjectPage.vue';
    const { descriptor } = parse(
      readFileSync(new URL(path, import.meta.url), 'utf8')
    );
    const template = descriptor.template!.content;
    expect(
      compileTemplate({
        filename: path,
        id: 'project-permissions',
        source: template
      }).errors
    ).toEqual([]);
    expect(template).not.toContain('ProjectPage-ColumnMovePermission');
    expect(template).toContain('ProjectPage-ColumnDelete');
    expect(template).toContain(':disabled="!canCreateInColumn(col.id)"');
  });

  it('combines directions independently and allows roles without a rule', (): void => {
    const task = {
      id: 1,
      createdById: 1,
      responsibleIds: ['4'],
      assigneeIds: ['4']
    };
    const policy = {
      assignee: { moveFromColumnIds: [8], moveToColumnIds: [] },
      responsible: { moveFromColumnIds: [], moveToColumnIds: [9] }
    };
    const roles = getProjectTaskRoles(task, '4');

    expect(canMoveProjectTask(policy, roles, 'moveFromColumnIds', 8)).toBe(
      true
    );
    expect(canMoveProjectTask(policy, roles, 'moveToColumnIds', 9)).toBe(true);
    expect(canMoveProjectTask(policy, roles, 'moveToColumnIds', 10)).toBe(
      false
    );
    expect(
      canMoveProjectTask(
        policy,
        getProjectTaskRoles(task, '3'),
        'moveToColumnIds',
        9
      )
    ).toBe(true);
  });

  it('uses other member permissions only without a task assignment or management role', (): void => {
    const task = {
      id: 1,
      createdById: 1,
      responsibleIds: ['2'],
      assigneeIds: ['4']
    };
    const policy = {
      assignee: { moveToColumnIds: [], canEditAttributes: false },
      otherMember: {
        moveToColumnIds: null,
        moveFromColumnIds: [8],
        canEditAttributes: true
      }
    };
    const member = getProjectTaskRoles(task, '3');
    const assignee = getProjectTaskRoles(task, '4');

    expect(member).toEqual(['otherMember']);
    expect(canMoveProjectTask(policy, member, 'moveFromColumnIds', 8)).toBe(
      true
    );
    expect(canMoveProjectTask(policy, member, 'moveFromColumnIds', 9)).toBe(
      false
    );
    expect(canMoveProjectTask(policy, member, 'moveToColumnIds', 9)).toBe(true);
    expect(canMoveProjectTask(policy, assignee, 'moveToColumnIds', 9)).toBe(
      false
    );
    expect(getProjectTaskRoles(task, '1')).toEqual(['controller']);
    expect(getProjectTaskRoles(task, '2')).toEqual(['responsible']);
    expect(getProjectTaskRoles(task, null)).toEqual([]);
    expect(getTaskFieldPermissions(task, '3', policy)).toMatchObject({
      canEditFields: false,
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true
    });
    expect(getTaskFieldPermissions(task, '4', policy).canEditAttributes).toBe(
      false
    );
  });

  it('allows all destinations by default and respects an explicit empty list', (): void => {
    expect(canMoveProjectTask(null, ['assignee'], 'moveToColumnIds', 9)).toBe(
      true
    );
    expect(
      canMoveProjectTask(
        { assignee: { moveToColumnIds: [] } },
        ['assignee'],
        'moveToColumnIds',
        9
      )
    ).toBe(false);
    expect(
      canMoveProjectTask(
        { assignee: { moveToColumnIds: [9] } },
        ['assignee'],
        'moveToColumnIds',
        9
      )
    ).toBe(true);
  });

  it('requires the user and column to be in the same creation group', (): void => {
    const policy = {
      createRules: [
        { userIds: [1, 2], columnIds: [10] },
        { userIds: [3], columnIds: [11] }
      ]
    };

    expect(canCreateProjectTask(policy, '2', 10)).toBe(true);
    expect(canCreateProjectTask(policy, '2', 11)).toBe(false);
    expect(canCreateProjectTask(policy, '3', 11)).toBe(true);
    expect(canCreateProjectTask({ createRules: [] }, '3', 11)).toBe(false);
    expect(canCreateProjectTask(null, '3', 11)).toBe(true);
  });

  it('allows selected creators in any column of the chosen scope', (): void => {
    const policy = { createUserIds: [2] };

    expect(canCreateProjectTask(policy, '2', 10)).toBe(true);
    expect(canCreateProjectTask(policy, '2', 11)).toBe(true);
    expect(canCreateProjectTask(policy, '3', 10)).toBe(false);
    expect(canCreateProjectTask({ createUserIds: [] }, '2', 10)).toBe(false);
    expect(canCreateProjectTask(null, '2', 10)).toBe(true);
  });
});
