import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { computed, reactive } from 'vue';
import ts from 'typescript';
import { parse } from '@vue/compiler-sfc';
import postcss from 'postcss';
import type { IBoardActionResult } from '../src/api/board';

describe('project management identity', () => {
  it('blocks opening project editing for another owner and for a role without update permission', (): void => {
    const source = readFileSync('src/views/TaskBoard/ProjectsPage.vue', 'utf8');
    const start = source.indexOf('const canEditProject =');
    const end = source.indexOf('/** Открывает редактирование проекта', start);
    let roleAllowed = true;
    const canEdit: (project: { createdById: number }) => boolean =
      runInNewContext(
        ts.transpileModule(`${source.slice(start, end)}\ncanEditProject;`, {
          compilerOptions: { target: ts.ScriptTarget.ES2022 }
        }).outputText,
        {
          taskBoardProjectsStore: { currentBoardUserId: '7' },
          usePermissionsStore: () => ({ canRequirement: () => roleAllowed }),
          PROJECTS_PERMISSIONS: {
            update: { resource: 'general.projects', action: 'update' }
          }
        }
      );

    expect(canEdit({ createdById: 8 })).toBe(false);
    expect(canEdit({ createdById: 7 })).toBe(true);
    roleAllowed = false;
    expect(canEdit({ createdById: 7 })).toBe(false);
  });

  it('loads shared modal sizing and spacing before local CSS rules', (): void => {
    const source = readFileSync('src/views/TaskBoard/ModalProject.vue', 'utf8');
    const { descriptor } = parse(source);
    const firstRule = postcss
      .parse(descriptor.styles[0].content)
      .nodes.find(node => node.type !== 'comment');

    expect(firstRule?.type).toBe('atrule');
    expect(firstRule && 'name' in firstRule ? firstRule.name : '').toBe(
      'import'
    );
    expect(
      firstRule && 'params' in firstRule ? firstRule.params : ''
    ).toContain('short-information.css');
  });

  it('shows the actual administrator and enables management only for that Board user', (): void => {
    const source = readFileSync('src/views/TaskBoard/ModalProject.vue', 'utf8');
    const start = source.indexOf('const canManageProject =');
    const end = source.indexOf('const createdDate =', start);
    const props = reactive({
      project: { createdById: 8 } as { createdById: number } | null,
      usersOptions: [{ key: '8', value: 'Создатель проекта' }]
    });
    const actor = reactive({ currentBoardUserId: '7' });
    const result = runInNewContext(
      ts.transpileModule(
        `${source.slice(start, end)}\n({canManageProject, adminName});`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      {
        computed,
        props,
        projectsStore: actor,
        authStore: { getAuth: { login: 'Перов Д.А.' } }
      }
    );

    expect(result.adminName.value).toBe('Создатель проекта');
    expect(result.canManageProject.value).toBe(false);
    actor.currentBoardUserId = '8';
    expect(result.adminName.value).toBe('Создатель проекта (Вы)');
    expect(result.canManageProject.value).toBe(true);
    props.project = null;
    expect(result.adminName.value).toBe('Перов Д.А. (Вы)');
    expect(result.canManageProject.value).toBe(true);
  });

  it('recognizes the Board creator even when their ERP ID differs and rejects a matching ERP ID of another Board user', (): void => {
    const source = readFileSync('src/views/TaskBoard/ProjectPage.vue', 'utf8');
    const start = source.indexOf('const canEditCurrentProject =');
    const end = source.indexOf('/** Разрешает операции drag-and-drop', start);
    const actor = reactive({ currentBoardUserId: '7' as string | null });
    const permissions = reactive({ update: true });
    const access = runInNewContext(
      ts.transpileModule(
        `${source.slice(start, end)}\ncanEditCurrentProject;`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      {
        computed,
        taskBoardProjectsStore: actor,
        permissionsStore: { canRequirement: (): boolean => permissions.update },
        PROJECTS_PERMISSIONS: {
          update: { resource: 'general.projects', action: 'update' }
        },
        authStore: { getAuth: { id: 1 } },
        currentProject: { value: { createdById: 7 } }
      }
    );
    expect(access.value).toBe(true);
    permissions.update = false;
    expect(access.value).toBe(false);
    permissions.update = true;
    expect(access.value).toBe(true);
    actor.currentBoardUserId = '1';
    expect(access.value).toBe(false);
    actor.currentBoardUserId = null;
    expect(access.value).toBe(false);
  });

  it('preserves a refused project and its real error, then removes it only after successful archiving', async (): Promise<void> => {
    const source = readFileSync('src/stores/task-board-projects.ts', 'utf8');
    const start = source.indexOf('    async deleteProject(');
    const end = source.indexOf(
      '    /** Сохраняет новый персональный порядок',
      start
    );
    const api = readFileSync('src/api/board.ts', 'utf8');
    const helper = api
      .slice(
        api.indexOf('export function extractBoardApiError'),
        api.indexOf('export function getBoardPayloadSize')
      )
      .replace('export function', 'function');
    let allowed = false;
    const archive: (
      this: { projects: { id: number }[] },
      id: number
    ) => Promise<IBoardActionResult> = runInNewContext(
      ts.transpileModule(
        `${helper}\nconst actions = {${source.slice(start, end)}}; actions.deleteProject;`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      {
        boardApi: {
          deleteProject: async (): Promise<object> => ({
            ok: allowed,
            data: { message: 'Архивирование запрещено для этой роли' }
          })
        }
      }
    );
    const store = { projects: [{ id: 7 }, { id: 8 }] };
    expect((await archive.call(store, 7)).message).toBe(
      'Архивирование запрещено для этой роли'
    );
    expect(store.projects.map(project => project.id)).toEqual([7, 8]);
    allowed = true;
    expect((await archive.call(store, 7)).message).toBe(
      'Проект перенесён в архив'
    );
    expect(store.projects.map(project => project.id)).toEqual([8]);
  });
});
