import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue';
import {
  createMemoryHistory,
  createRouter,
  type LocationQuery,
  type Router
} from 'vue-router';
import type { ISwitchEmitItem } from '../src/extensions/interface/interface';
import { resolveProjectsView } from '../src/views/TaskBoard/utils/projects-view';
import type {
  IProjectsViewPreferenceAccount,
  IProjectsViewPreferencePage
} from './interface/projects-view-preference';

const source = readFileSync(
  new URL('../src/views/TaskBoard/ProjectsPage.vue', import.meta.url),
  'utf8'
);
const { descriptor, errors } = parse(source);
const script = descriptor.scriptSetup!.content;
const preferenceStart = script.indexOf('const viewStorageKey =');
const preferenceEnd = script.indexOf(
  'const state = reactive(',
  preferenceStart
);

/** Монтирует штатную логику страницы с настоящими Vue и маршрутизатором. */
function mountPreference(
  router: Router,
  authStore: IProjectsViewPreferenceAccount,
  storage: Pick<Storage, 'getItem' | 'setItem'>
): IProjectsViewPreferencePage {
  expect(errors).toEqual([]);
  expect(preferenceStart).toBeGreaterThan(-1);
  expect(preferenceEnd).toBeGreaterThan(preferenceStart);

  const scope = effectScope();
  const route = reactive({
    get query(): LocationQuery {
      return router.currentRoute.value.query;
    }
  });
  const compiled = ts.transpileModule(
    `${script.slice(preferenceStart, preferenceEnd)}\n({ activeView, handleViewChange });`,
    { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
  );
  const result: unknown = scope.run((): unknown =>
    runInNewContext(
      compiled.outputText,
      {
        computed,
        ref,
        watch,
        route,
        router,
        authStore,
        resolveProjectsView,
        window: { localStorage: storage }
      },
      { timeout: 1000 }
    )
  );

  if (!result || typeof result !== 'object') {
    throw new Error('Preference logic returned no state');
  }

  const page = result as Omit<IProjectsViewPreferencePage, 'dispose'>;

  return { ...page, dispose: (): void => scope.stop() };
}

/** Создаёт браузерную историю в памяти, не обращаясь к рабочему сайту. */
async function createTestRouter(path = '/projects'): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/projects', component: {} },
      { path: '/other', component: {} }
    ]
  });

  await router.push(path);

  return router;
}

/** Предоставляет только используемые страницей методы постоянного хранилища. */
function storageFor(
  values: Map<string, string>
): Pick<Storage, 'getItem' | 'setItem'> {
  return {
    getItem: (key: string): string | null => values.get(key) ?? null,
    setItem: (key: string, value: string): void => {
      values.set(key, value);
    }
  };
}

/** Дожидается перехода, запущенного самим обработчиком переключателя. */
async function changeView(
  page: IProjectsViewPreferencePage,
  router: Router,
  event: ISwitchEmitItem<string>
): Promise<void> {
  await new Promise<void>(resolve => {
    const removeHook = router.afterEach(() => {
      removeHook();
      resolve();
    });

    page.handleViewChange(event);
  });

  await nextTick();
}

describe('projects view preference across visits', () => {
  it('restores diagram after leaving and returning without a view in the URL', async (): Promise<void> => {
    const router = await createTestRouter();
    const values = new Map<string, string>();
    const account = reactive({ getAuth: { id: 1 } });
    let page = mountPreference(router, account, storageFor(values));

    try {
      await changeView(page, router, { index: 1, value: 'Диаграмма' });
      expect(values.get('task-board-projects-view:1')).toBe('gantt');
      page.dispose();

      await router.push('/other');
      await router.push('/projects');
      page = mountPreference(router, account, storageFor(values));

      expect(router.currentRoute.value.query.view).toBeUndefined();
      expect(page.activeView.value).toBe('Диаграмма');
    } finally {
      page.dispose();
    }
  });

  it('restores diagram in a new page instance and browser history', async (): Promise<void> => {
    const values = new Map([['task-board-projects-view:1', 'gantt']]);
    const router = await createTestRouter();
    const page = mountPreference(
      router,
      { getAuth: { id: 1 } },
      storageFor(values)
    );

    try {
      expect(page.activeView.value).toBe('Диаграмма');
    } finally {
      page.dispose();
    }
  });

  it('remembers switching back to main view for the next visit', async (): Promise<void> => {
    const router = await createTestRouter();
    const values = new Map([['task-board-projects-view:1', 'gantt']]);
    const account = { getAuth: { id: 1 } };
    let page = mountPreference(router, account, storageFor(values));

    try {
      await changeView(page, router, { index: 0, value: 'Основной вид' });
      expect(values.get('task-board-projects-view:1')).toBe('main');
      page.dispose();

      await router.push('/other');
      await router.push('/projects');
      page = mountPreference(router, account, storageFor(values));
      expect(page.activeView.value).toBe('Основной вид');
    } finally {
      page.dispose();
    }
  });

  it('keeps separate preferences when each account enters without a view parameter', async (): Promise<void> => {
    const values = new Map([
      ['task-board-projects-view:1', 'gantt'],
      ['task-board-projects-view:2', 'main']
    ]);
    const router = await createTestRouter();
    const account = reactive<IProjectsViewPreferenceAccount>({
      getAuth: { id: 1 }
    });
    const page = mountPreference(router, account, storageFor(values));

    try {
      expect(page.activeView.value).toBe('Диаграмма');
      account.getAuth = { id: 2 };
      await nextTick();
      expect(page.activeView.value).toBe('Основной вид');
      account.getAuth = { id: 1 };
      await nextTick();
      expect(page.activeView.value).toBe('Диаграмма');
      expect(values.get('task-board-projects-view:2')).toBe('main');
    } finally {
      page.dispose();
    }
  });

  it.each(['main', 'gantt'])(
    'preserves explicit %s URLs and remembers their view',
    async view => {
      const router = await createTestRouter(`/projects?view=${view}`);
      const values = new Map([
        ['task-board-projects-view:1', view === 'main' ? 'gantt' : 'main']
      ]);
      const page = mountPreference(
        router,
        { getAuth: { id: 1 } },
        storageFor(values)
      );

      try {
        expect(page.activeView.value).toBe(
          view === 'gantt' ? 'Диаграмма' : 'Основной вид'
        );
        expect(values.get('task-board-projects-view:1')).toBe(view);
      } finally {
        page.dispose();
      }
    }
  );

  it('keeps the default for a missing or corrupted preference', async (): Promise<void> => {
    const router = await createTestRouter();
    const values = new Map([['task-board-projects-view:1', 'invalid']]);
    const page = mountPreference(
      router,
      { getAuth: { id: 1 } },
      storageFor(values)
    );

    try {
      expect(page.activeView.value).toBe('Основной вид');
    } finally {
      page.dispose();
    }
  });

  it('still switches views when browser storage is unavailable', async (): Promise<void> => {
    const router = await createTestRouter();
    const page = mountPreference(
      router,
      { getAuth: { id: 1 } },
      {
        getItem: (): never => {
          throw new Error('Storage denied');
        },
        setItem: (): never => {
          throw new Error('Storage denied');
        }
      }
    );

    try {
      expect(page.activeView.value).toBe('Основной вид');
      await changeView(page, router, { index: 1, value: 'Диаграмма' });
      expect(page.activeView.value).toBe('Диаграмма');
    } finally {
      page.dispose();
    }
  });
});
