import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { compileStyle, compileTemplate, parse } from '@vue/compiler-sfc';
import postcss from 'postcss';
import ts from 'typescript';
import { nextTick, ref } from 'vue';
import type {
  IActivityVisibilityControls,
  IActivityVisibilityEntry
} from './interface/projects-activity-layout';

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
  it('uses centred borderless counters and anchors the larger badge on the card corner', (): void => {
    const counter = declarations(
      'views/TaskBoard/ActivityCounter.vue',
      '.activity-counter['
    );
    expect(counter.border).toBe('0');
    expect(counter.padding).toBe('0');
    expect(counter['align-items']).toBe('center');
    expect(counter['justify-content']).toBe('center');
    const badge = declarations(
      'views/TaskBoard/ProjectsPage.vue',
      '.project-card__counter['
    );
    expect(badge.position).toBe('absolute');
    expect(badge.top).toBe('0');
    expect(badge.right).toBe('0');
    expect(badge.transform).toBe('translate(50%, -50%)');
    expect(badge['z-index']).toBe('1');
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
      '.task-board-filters__filter['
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

  it('executes actual visibility handlers: groups tasks, ignores hidden entries and waits for rendered rows', async (): Promise<void> => {
    const script = parse(source('views/TaskBoard/ProjectsActivity.vue'))
      .descriptor.scriptSetup!.content;
    const start = script.indexOf('function readVisibleEntries(');
    const end = script.indexOf('\nwatch(', start);
    const logic = ts.transpileModule(
      `${script.slice(start, end)}\n({ readVisibleEntries, observeVisibleEvents });`,
      {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }
    );
    const calls: Array<[number, number]> = [];
    const rows = new Map([
      [7, { id: 7, taskId: 42, readAt: null }],
      [8, { id: 8, taskId: 42, readAt: null }],
      [10, { id: 10, taskId: 43, readAt: null }],
      [11, { id: 11, taskId: 44, readAt: '2026-10-09T12:00:00Z' }]
    ]);
    const route = { query: { task: undefined as string | undefined } };
    const document = { hidden: false };
    const unobserved: IActivityVisibilityEntry['target'][] = [];
    const observed: IActivityVisibilityEntry['target'][] = [];
    const roots: object[] = [];
    let disconnects = 0;
    const element = {
      querySelectorAll: (): IActivityVisibilityEntry['target'][] => [
        entry(7).target
      ]
    };
    const controls = runInNewContext(logic.outputText, {
      document,
      route,
      nextTick,
      content: ref(element),
      observationRevision: 0,
      visibilityObserver: {
        unobserve: (target: IActivityVisibilityEntry['target']): void => {
          unobserved.push(target);
        },
        disconnect: (): void => {
          disconnects += 1;
        }
      },
      findEvent: (id: number): unknown => rows.get(id),
      activity: {
        markTaskRead: async (
          taskId: number,
          through: number
        ): Promise<boolean> => {
          calls.push([taskId, through]);
          return true;
        }
      },
      IntersectionObserver: class {
        constructor(
          _callback: unknown,
          options: { root: object; threshold: number }
        ) {
          roots.push(options.root);
          expect(options.threshold).toBe(0.25);
        }

        observe(target: IActivityVisibilityEntry['target']): void {
          observed.push(target);
        }

        disconnect(): void {
          disconnects += 1;
        }
      }
    }) as IActivityVisibilityControls;

    /** Создаёт геометрию видимости без доступа к пользовательскому браузеру. */
    function entry(id: number, ratio = 1): IActivityVisibilityEntry {
      return {
        isIntersecting: ratio > 0,
        intersectionRatio: ratio,
        target: {
          getAttribute: (): string => `ProjectsActivity-History-Item-${id}`
        }
      };
    }

    controls.readVisibleEntries([
      entry(7),
      entry(8),
      entry(10, 0.1),
      entry(11),
      entry(99)
    ]);
    expect(calls).toEqual([[42, 8]]);
    expect(unobserved).toHaveLength(2);
    document.hidden = true;
    controls.readVisibleEntries([entry(10)]);
    route.query.task = '42';
    document.hidden = false;
    controls.readVisibleEntries([entry(10)]);
    expect(calls).toHaveLength(1);
    route.query.task = undefined;
    controls.readVisibleEntries([entry(10)]);
    expect(calls).toEqual([
      [42, 8],
      [43, 10]
    ]);
    await Promise.all([
      controls.observeVisibleEvents(),
      controls.observeVisibleEvents()
    ]);
    expect(roots).toHaveLength(1); // Запоздавшее ожидание DOM не создаёт второй observer.
    expect(observed).toHaveLength(1);
    expect(disconnects).toBeGreaterThan(0);
  });
});
