import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { compileStyle, compileTemplate, parse } from '@vue/compiler-sfc';
import postcss from 'postcss';
import ts from 'typescript';
import { effectScope, nextTick, reactive, ref, watch } from 'vue';
import type { ISwitchEmitItem } from '../src/extensions/interface/interface';
import type { ITaskHistoryEvent } from '../src/views/TaskBoard/interface/task-history';

/** Читает только проверяемую поверхность интерфейса. */
function source(path: string): string {
  return readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
}

/** Проверяет настоящий скомпилированный scoped CSS, не снимок строки селектора. */
function declarations(path: string, selector: string): Record<string, string> {
  const { descriptor } = parse(source(path));
  const compiled = compileStyle({
    filename: path,
    id: 'data-v-activity-layout-test',
    source: descriptor.styles[0].content,
    scoped: descriptor.styles[0].scoped
  });
  expect(compiled.errors).toEqual([]);
  const values: Record<string, string> = {};
  postcss.parse(compiled.code).walkRules(rule => {
    if (!rule.selector.includes(selector)) return;
    rule.walkDecls(declaration => {
      values[declaration.prop] = declaration.value;
    });
  });

  return values;
}

describe('projects activity layout and visible read state', () => {
  it('uses centred borderless activity counters and aligns comment badges in task sections', (): void => {
    const counter = declarations(
      'views/TaskBoard/ActivityCounter.vue',
      '.activity-counter['
    );
    expect(counter.border).toBe('0');
    expect(counter.padding).toBe('0');
    expect(counter['align-items']).toBe('center');
    expect(counter['justify-content']).toBe('center');
    const comments = declarations(
      'views/TaskBoard/ProjectsTasksSection.vue',
      '.projects-tasks-section__comments['
    );
    expect(comments['align-self']).toBe('center');
    expect(comments.border).toBeUndefined();
    expect(comments.padding).toBeUndefined();
  });

  it('places open activity and the task list in distinct rows on a narrow screen', (): void => {
    const path = 'views/TaskBoard/ProjectsPage.vue';
    const activity = declarations(
      path,
      '.projects-main-layout--activity-open .projects-history['
    );
    const projects = declarations(
      path,
      '.projects-main-layout--activity-open .projects-page['
    );

    expect(activity['grid-row']).toBe('1');
    expect(activity.position).toBeUndefined();
    expect(projects['grid-row']).toBe('2');
  });

  it('aligns activity entries with their title and removes only the final separator in the projects feed', (): void => {
    const item = declarations(
      'views/TaskBoard/ProjectsActivity.vue',
      '.task-history__item'
    );
    expect(item['padding-left']).toBe('0');
    const lastItem = declarations(
      'views/TaskBoard/ProjectsActivity.vue',
      '.task-history__item:last-child'
    );
    expect(lastItem['border-bottom']).toBe('0');
    const taskHistory = declarations(
      'views/TaskBoard/TaskHistory.vue',
      '.task-history__item['
    );
    expect(taskHistory.padding).toBe('16px');
    expect(taskHistory['border-bottom']).toBe(
      '1px solid var(--border-color, #e7e7e7)'
    );
  });

  it('limits only the projects page and scrolls both panels inside the available height', (): void => {
    const layout = source('layouts/MainLayout.vue');
    expect(layout).toContain(
      "'main-layout__content--projects': route.name === 'projects'"
    );
    const frame = declarations(
      'layouts/MainLayout.vue',
      '.main-layout__content--projects['
    );
    expect(frame.height).toBe('calc(100dvh - 40px)');
    expect(frame.overflow).toBe('hidden');
    const grid = declarations(
      'views/TaskBoard/ProjectsPage.vue',
      '.projects-main-layout['
    );
    expect(grid['min-height']).toBe('0');
    expect(grid.overflow).toBe('hidden');
    expect(grid['grid-template-columns']).toBe('minmax(0, 1fr) 40px');
    const railLabel = declarations(
      'views/TaskBoard/ProjectsPage.vue',
      '.projects-history__label['
    );
    expect(railLabel['writing-mode']).toBe('vertical-rl');
    for (const [path, selector] of [
      ['views/TaskBoard/ProjectsPage.vue', '.projects-page['],
      ['views/TaskBoard/ProjectsActivity.vue', '.projects-activity__content[']
    ]) {
      const panel = declarations(path, selector);
      expect(panel['min-height']).toBe('0');
      expect(panel['overflow-y']).toBe('auto');
    }
  });

  it('uses the standard skeleton and name-link without an unread dot or invented link styles', (): void => {
    for (const path of [
      'views/TaskBoard/ProjectsActivity.vue',
      'views/TaskBoard/TaskHistory.vue'
    ]) {
      const text = source(path);
      const { descriptor } = parse(text);
      const compiled = compileTemplate({
        filename: path,
        id: 'activity-layout',
        source: descriptor.template!.content
      });
      expect(compiled.errors).toEqual([]);
      expect(compiled.code).toContain('YSkeleton');
      expect(text).not.toContain('MiniLoader');
    }
    const activity = source('views/TaskBoard/ProjectsActivity.vue');
    expect(activity).toContain('<TableNameCell');
    expect(activity).toContain(':is-show-readness="false"');
    expect(activity).not.toContain('is-show-footer');
    expect(source('UI/Table/interface/index.ts')).toContain(
      'isShowReadness?: boolean'
    );
    expect(activity).toContain('<RouterLink');
    expect(activity).not.toContain('--unread');
    expect(activity).not.toContain('::before');
  });

  it('removes oversized header padding instead of hiding the filter borders', (): void => {
    const filter = declarations(
      'views/TaskBoard/TaskBoardFilters.vue',
      ' .task-board-filters__filter'
    );
    expect(filter['--filter-padding']).toBe('0 10px');
    expect(filter.height).toBe('40px');
    const header = declarations(
      'views/TaskBoard/TaskBoardFilters.vue',
      '.select-list-yui-kit__current.filter__header'
    );
    expect(header['padding-block']).toBe('0');
    expect(header['box-sizing']).toBe('border-box');
    expect(header.overflow).toBeUndefined();
  });

  it('uses only the standard notification for errors, without an inline error or retry button', async (): Promise<void> => {
    const text = source('views/TaskBoard/ProjectsActivity.vue');
    const { descriptor } = parse(text);
    expect(descriptor.template!.content).not.toContain('activity.error }}');
    expect(text).not.toContain('projects-activity__error');
    expect(descriptor.template!.content).not.toContain('Повторить');
    expect(text).toContain('useBoardNotifications');
    const script = descriptor.scriptSetup!.content;
    const start = script.indexOf('watch(');
    expect(start).toBeGreaterThan(0);
    const logic = ts.transpileModule(script.slice(start), {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    });
    const activity = reactive({ error: '', events: [{ id: 1 }] });
    const original = activity.events;
    const messages: string[] = [];
    const scope = effectScope();
    scope.run(() =>
      runInNewContext(logic.outputText, {
        watch,
        activity,
        showError: (message: string): void => {
          messages.push(message);
        }
      })
    );
    expect(messages).toEqual([]);
    activity.error = 'Не удалось загрузить историю изменений';
    await nextTick();
    expect(messages).toEqual([activity.error]);
    expect(activity.events).toBe(original);
    activity.error = 'Не удалось загрузить историю изменений';
    await nextTick();
    expect(messages).toHaveLength(1);
    activity.error = '';
    await nextTick();
    activity.error = 'Не удалось загрузить историю изменений';
    await nextTick();
    expect(messages).toHaveLength(2);
    scope.stop();
    activity.error = 'Другая ошибка';
    await nextTick();
    expect(messages).toHaveLength(2);
  });

  it('does not hide loaded rows while references for new actions are still pending', async (): Promise<void> => {
    const script = parse(
      source('views/TaskBoard/TaskHistory.vue').replace(/\r\n/g, '\n')
    ).descriptor.scriptSetup!.content;
    const start = script.indexOf(
      'watch(\n  [() => props.taskId, () => props.events]'
    );
    const end = script.indexOf('\nwatch(', start + 6);
    expect(start).toBeGreaterThan(0);
    const code = ts.transpileModule(
      `let historyRequestId = 0; let externalReferencesLoaded = false; const resolvedExternalEvents = new Set();\n${script.slice(start, end)}`,
      { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
    );
    const first: ITaskHistoryEvent = {
      id: 1,
      projectId: 1,
      entityId: '1',
      entityType: 'task',
      actionType: 'moved',
      actorUserId: null,
      actor: null,
      createdAt: '2026-10-13T12:00:00Z',
      metadata: {},
      changes: [{ field: 'columnId', before: 1, after: 2 }]
    };
    const props = { taskId: 0, events: [first] };
    const state = { isLoading: false, events: [], nextCursor: null, error: '' };
    let update: (
      values: unknown,
      previous?: [number, ITaskHistoryEvent[]]
    ) => void = (): void => {};
    let finish!: () => void;
    let requests = 0;
    runInNewContext(code.outputText, {
      props,
      state,
      watch: (_sources: unknown, callback: typeof update): void => {
        update = callback;
        update(undefined);
      },
      loadReferences: (): Promise<void> => {
        requests += 1;
        return new Promise(resolve => {
          finish = resolve;
        });
      }
    });
    expect(state.isLoading).toBe(true); // Только первоначальные справочники используют skeleton.
    finish();
    await nextTick();
    expect(state.isLoading).toBe(false);
    const previous = props.events;
    props.events = [{ ...first, id: 2 }, ...previous];
    update(undefined, [0, previous]);
    expect(requests).toBe(2);
    expect(state.isLoading).toBe(false); // Незавершённое фоновое чтение не скрывает список.
    const second = props.events;
    props.events = [
      {
        ...first,
        id: 3,
        changes: [{ field: 'priority', before: 'low', after: 'high' }]
      },
      ...second
    ];
    update(undefined, [0, second]);
    expect(requests).toBe(3); // Конкурентное событие не теряет незавершённые подписи id=2.
    expect(state.isLoading).toBe(false);
    finish();
    await nextTick();
    update(undefined, [0, props.events]);
    expect(requests).toBe(3); // Повтор того же снимка не загружает справочники заново.
    expect(state.isLoading).toBe(false);
  });

  it('loads a single page near the bottom without treating visible history as read', async (): Promise<void> => {
    const script = parse(source('views/TaskBoard/ProjectsActivity.vue'))
      .descriptor.scriptSetup!.content;
    expect(script).not.toContain('markTaskRead');
    expect(script).not.toContain('IntersectionObserver');
    const start = script.indexOf('async function handleScopeChange(');
    const end = script.indexOf('\nonMounted(', start);
    const logic = ts.transpileModule(
      `${script.slice(start, end)}\n({ handleScopeChange, loadVisiblePage });`,
      { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
    );
    let pages = 0;
    const scopes: string[] = [];
    const element = { scrollHeight: 2000, scrollTop: 0, clientHeight: 600 };
    const activity = {
      loading: false,
      error: '',
      nextCursor: 21 as number | null,
      loadMore: async (): Promise<void> => {
        pages += 1;
      },
      setScope: async (scope: string): Promise<void> => {
        scopes.push(scope);
      }
    };
    const controls = runInNewContext(logic.outputText, {
      nextTick,
      content: ref(element),
      activity
    }) as {
      loadVisiblePage: () => Promise<void>;
      handleScopeChange: (event: ISwitchEmitItem<string>) => Promise<void>;
    };
    await controls.loadVisiblePage();
    expect(pages).toBe(0);
    element.scrollTop = 1300;
    await controls.loadVisiblePage();
    expect(pages).toBe(1);
    activity.loading = true;
    await controls.loadVisiblePage();
    expect(pages).toBe(1);
    activity.loading = false;
    activity.nextCursor = null;
    await controls.loadVisiblePage();
    expect(pages).toBe(1);
    await controls.handleScopeChange({ index: 1, value: 'Общие' });
    await controls.handleScopeChange({ index: 0, value: 'Мои' });
    expect(scopes).toEqual(['all', 'mine']);
    expect(element.scrollTop).toBe(0);
    expect(source('views/TaskBoard/ProjectsActivity.vue')).toContain(
      '<YSwitch'
    );
  });
});
