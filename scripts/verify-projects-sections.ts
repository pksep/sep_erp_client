import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { mock } from 'bun:test';
import { JSDOM } from 'jsdom';
import { compile } from '@vue/compiler-dom';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import type { ComputedRef, RenderFunction } from 'vue';
import type { IProjectsSection } from '../src/views/TaskBoard/interface/projects-section';
import type {
  IBoardProjectItem,
  IBoardUserOption
} from '../src/stores/task-board-projects';

// Только тестовый DOM в памяти: браузер, рабочая сессия и сеть не затрагиваются.
const dom = new JSDOM('<div id="app"></div>', {
  url: 'http://isolated-projects.invalid/'
});
for (const key of [
  'window',
  'document',
  'Element',
  'HTMLElement',
  'SVGElement',
  'Node',
  'Document',
  'CSSStyleSheet',
  'ShadowRoot',
  'customElements',
  'MutationObserver',
  'navigator',
  'NodeList',
  'CustomEvent',
  'File',
  'HTMLInputElement',
  'HTMLDetailsElement',
  'getComputedStyle'
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: dom.window[key]
  });
}
// sep-yui также экспортирует PDF-компонент; используем его установленный Canvas polyfill.
const { DOMMatrix } = await import('@napi-rs/canvas');
Object.defineProperty(globalThis, 'DOMMatrix', { value: DOMMatrix });

/** Неиспользуемый запрос эмодзи: инициализация пакета не открывает рабочее хранилище. */
class UnopenedEmojiRequest extends dom.window.EventTarget {}

Object.defineProperty(globalThis, 'IDBRequest', {
  value: UnopenedEmojiRequest
});
Object.defineProperty(globalThis, 'indexedDB', {
  value: {
    /** Удерживает чтение неиспользуемого эмодзи-кэша без таймеров и внешних ресурсов. */
    open(): UnopenedEmojiRequest {
      return new UnopenedEmojiRequest();
    }
  }
});

const Vue = await import('vue');
const { computed, reactive, nextTick, defineComponent, h, createApp } = Vue;
const { createPinia, setActivePinia, storeToRefs } = await import('pinia');
const auth = reactive({ getAuth: { id: 100, tabel: '001' } });
let savedOrder: number[] = [];
let rejectReorder = false;

mock.module('../src/stores/auth', () => ({ useAuthStore: () => auth }));
mock.module('../src/api/board', () => ({
  default: () => ({
    toggleFavorite: async (id: number): Promise<unknown> => ({
      ok: true,
      data: {
        isFavorite: !store.projects.find(project => project.id === id)
          ?.isFavorite
      }
    }),
    reorderProjects: async (ids: number[]): Promise<unknown> => {
      savedOrder = ids;

      return { ok: !rejectReorder, data: {} };
    }
  }),
  extractBoardApiError: (): string => 'Isolated error',
  /** Проверка полей не отправляет и не измеряет payload в этом сценарии. */
  ensureBoardPayloadWithinLimit: (): never => {
    throw new Error('Unexpected task write in project sections check');
  }
}));
const { useTaskBoardProjectsStore } = await import(
  '../src/stores/task-board-projects'
);
const { useTaskBoardStore } = await import('../src/stores/task-board');
setActivePinia(createPinia());
const store = useTaskBoardProjectsStore();
const boardStore = useTaskBoardStore();

/** Создаёт карточку без ссылок на рабочие данные. */
function project(
  id: number,
  owner: number,
  favorite = false
): IBoardProjectItem {
  return {
    id,
    title: `Project ${id}`,
    prefix: 'QA',
    createdById: owner,
    membersCount: 1,
    membersIds: [String(owner)],
    createdAt: '2026-10-01',
    isFavorite: favorite,
    description: '',
    tags: [],
    taskAttributeDefinitions: []
  };
}

/** Возвращает пользователя доски, ID которого не совпадает с ID ERP. */
function user(key: string, tabel: string): IBoardUserOption {
  return {
    key,
    serviceNumber: tabel,
    value: key,
    hint: key,
    fullName: key,
    image: null
  };
}

/** Восстанавливает доступный снимок, не выполняя вход и сетевые чтения. */
function reset(): void {
  auth.getAuth = { id: 100, tabel: '001' };
  store.projects = [project(1, 7, true), project(2, 7), project(3, 100)];
  store.usersOptions = [user('7', '001'), user('100', '002')];
  boardStore.usersOptions = [];
  rejectReorder = false;
}

let passed = 0;

/** Выполняет сценарий и печатает только итог. */
async function check(
  name: string,
  scenario: () => void | Promise<void>
): Promise<void> {
  reset();
  await scenario();
  passed += 1;
  console.log(`PASS ${name}`);
}

await check('ownership uses Board identity and includes own favourites', () => {
  assert.deepEqual(
    store.myProjects.map(project => project.id),
    [1, 2]
  );
  assert.deepEqual(
    store.favoriteProjects.map(project => project.id),
    [1]
  );
  assert.deepEqual(
    store.projects.map(project => project.id),
    [1, 2, 3]
  );
});

await check(
  'loading users later resolves ownership without guessing ERP ID',
  () => {
    store.usersOptions = [];
    assert.deepEqual(store.myProjects, []);
    assert.equal(store.currentBoardUserId, null);
    boardStore.usersOptions = [user('7', '001')];
    assert.equal(store.currentBoardUserId, '7');
    store.usersOptions = [user('7', '001')];
    boardStore.usersOptions = [];
    assert.equal(store.currentBoardUserId, '7');
    assert.deepEqual(
      store.myProjects.map(project => project.id),
      [1, 2]
    );
  }
);

await check(
  'account changes and leading zeros do not expose another owner',
  () => {
    auth.getAuth = { id: 7, tabel: '002' };
    assert.deepEqual(
      store.myProjects.map(project => project.id),
      [3]
    );
    auth.getAuth.tabel = '1';
    assert.deepEqual(store.myProjects, []);
    auth.getAuth.tabel = '';
    assert.deepEqual(store.myProjects, []);
    assert.equal(store.currentBoardUserId, null);
  }
);

await check('ambiguous or malformed identity does not claim ownership', () => {
  store.usersOptions.push(user('100', '001'));
  assert.deepEqual(store.myProjects, []);
  for (const invalid of ['0', '-1', '7.1', 'invalid']) {
    store.usersOptions = [user(invalid, '001')];
    assert.deepEqual(store.myProjects, []);
  }
});

await check(
  'favourite toggles do not move a project out of owned/all lists',
  async () => {
    assert.equal((await store.toggleFavorite(1)).ok, true);
    assert.deepEqual(store.favoriteProjects, []);
    assert.deepEqual(
      store.myProjects.map(project => project.id),
      [1, 2]
    );
    assert.equal((await store.toggleFavorite(3)).ok, true);
    assert.deepEqual(
      store.favoriteProjects.map(project => project.id),
      [3]
    );
    assert.deepEqual(
      store.myProjects.map(project => project.id),
      [1, 2]
    );
    assert.equal(store.projects.length, 3);
  }
);

await check(
  'personal order remains canonical and rolls back on failure',
  async () => {
    assert.equal((await store.reorderProjects(2, 1)).ok, true);
    assert.deepEqual(savedOrder, [2, 1, 3]);
    assert.deepEqual(
      store.myProjects.map(project => project.id),
      [2, 1]
    );
    rejectReorder = true;
    assert.equal((await store.reorderProjects(1, 3)).ok, false);
    assert.deepEqual(
      store.projects.map(project => project.id),
      [2, 1, 3]
    );
  }
);

await check(
  'one list pins favourites without duplicates or changing saved order',
  async () => {
    const source = readFileSync('src/views/TaskBoard/ProjectsPage.vue', 'utf8');
    const script = parse(source).descriptor.scriptSetup!.content;
    const start = script.indexOf('const projectSections =');
    const end = script.indexOf('const { showError', start);
    assert.ok(start > 0 && end > start);
    const { projects } = storeToRefs(store);
    const code = ts.transpileModule(
      `${script.slice(start, end)}\nprojectSections;`,
      {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }
    );
    const sections: ComputedRef<IProjectsSection[]> = runInNewContext(
      code.outputText,
      {
        computed,
        projects
      }
    );
    assert.deepEqual(
      Array.from(sections.value, section => section.title),
      ['Все проекты']
    );
    assert.deepEqual(
      Array.from(sections.value, section => section.id),
      ['AllProjects']
    );
    store.projects = [
      project(2, 7),
      project(1, 7, true),
      project(3, 100),
      project(4, 100, true)
    ];
    assert.deepEqual(
      Array.from(sections.value[0].projects, item => item.id),
      [1, 4, 2, 3]
    );
    assert.deepEqual(
      store.projects.map(item => item.id),
      [2, 1, 3, 4]
    );
    await store.toggleFavorite(3);
    assert.deepEqual(
      Array.from(sections.value[0].projects, item => item.id),
      [1, 3, 4, 2]
    );
    await store.toggleFavorite(1);
    assert.deepEqual(
      Array.from(sections.value[0].projects, item => item.id),
      [3, 4, 2, 1]
    );
    await store.reorderProjects(4, 3);
    assert.deepEqual(
      Array.from(sections.value[0].projects, item => item.id),
      [4, 3, 2, 1]
    );
    store.projects.forEach(item => {
      item.isFavorite = false;
    });
    assert.deepEqual(
      Array.from(sections.value[0].projects, item => item.id),
      store.projects.map(item => item.id)
    );
    store.projects = [];
    assert.equal(sections.value.length, 1);
    assert.ok(sections.value.every(section => section.projects.length === 0));
  }
);

await check(
  'project editor preserves the saved production visibility setting',
  () => {
    const source = readFileSync('src/views/TaskBoard/ProjectsPage.vue', 'utf8');
    const script = parse(source).descriptor.scriptSetup!.content;
    const start = script.indexOf('const openEditModal =');
    const end = script.indexOf('const closeModal =', start);
    assert.ok(start > 0 && end > start);
    const state = reactive({
      editingProject: null as IBoardProjectItem | null,
      isModalOpen: false
    });
    const openEditModal: (project: IBoardProjectItem) => void = runInNewContext(
      ts.transpileModule(`${script.slice(start, end)}\nopenEditModal;`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      { state, canEditProject: (): boolean => true }
    );
    const savedProject = {
      ...project(7, 7),
      showInProduction: true
    };

    openEditModal(savedProject);

    assert.equal(state.editingProject?.showInProduction, true);
    assert.equal(state.isModalOpen, true);
  }
);

await check(
  'real sep-yui panels collapse independently and stay collapsed after card updates',
  async () => {
    const source = readFileSync('src/views/TaskBoard/ProjectsPage.vue', 'utf8');
    const { descriptor } = parse(source);
    const code = compile(descriptor.template!.content, {
      mode: 'function',
      prefixIdentifiers: true
    }).code;
    const render: RenderFunction = runInNewContext(
      `(function () { ${code} })()`,
      { Vue }
    );
    const script = descriptor.scriptSetup!.content;
    const start = script.indexOf('const projectSections =');
    const end = script.indexOf('const { showError', start);
    const refs = storeToRefs(store);
    const sections: ComputedRef<IProjectsSection[]> = runInNewContext(
      ts.transpileModule(`${script.slice(start, end)}\nprojectSections;`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      { computed, ...refs }
    );
    const opened: number[] = [];
    let favoriteUpdate: Promise<unknown> | null = null;
    const accessStart = script.indexOf('const canEditProject =');
    const accessEnd = script.indexOf(
      '/** Открывает редактирование проекта',
      accessStart
    );
    const canEditProject: (project: IBoardProjectItem) => boolean =
      runInNewContext(
        ts.transpileModule(
          `${script.slice(accessStart, accessEnd)}\ncanEditProject;`,
          {
            compilerOptions: { target: ts.ScriptTarget.ES2022 }
          }
        ).outputText,
        {
          taskBoardProjectsStore: store,
          usePermissionsStore: () => ({ canRequirement: (): boolean => true }),
          PROJECTS_PERMISSIONS: {
            update: { resource: 'general.projects', action: 'update' }
          }
        }
      );

    const page = defineComponent({
      render,
      setup: () => ({
        ...refs,
        taskBoardProjectsStore: store,
        projectCreators: new Map(),
        projectSections: sections,
        mainTaskContext: null,
        activityStore: { counts: { projects: {} } },
        sectionPreferences: {
          isOpen: (): boolean => true,
          remember: (): void => {}
        },
        activeView: 'Основной вид',
        state: {
          isProjectsLoading: false,
          isUsersLoading: false,
          draggedProjectId: null,
          projectDropTargetId: null
        },
        openProject: (project: IBoardProjectItem): void => {
          opened.push(project.id);
        },
        toggleFavorite: (project: IBoardProjectItem): Promise<unknown> => {
          favoriteUpdate = store.toggleFavorite(project.id);

          return favoriteUpdate;
        },
        formatDate: (): string => 'Oct 1',
        openCreateModal: (): void => {},
        openEditModal: (): void => {},
        canEditProject,
        startThisTour: (): void => {},
        handleViewChange: (): void => {},
        onProjectDragStart: (): void => {},
        onProjectDragOver: (): void => {},
        onProjectDragEnd: (): void => {},
        onProjectDrop: (): void => {},
        openActivityTask: (): void => {},
        openPersonalTask: (): void => {},
        handleActivityTaskOpened: (): void => {},
        closeModal: (): void => {},
        handleSaveProject: (): void => {},
        handleDeleteProject: (): void => {}
      })
    });
    const app = createApp(page);
    // Используем настоящие компоненты; не запускаем лишние плагины библиотеки в тестовом DOM.
    const { Accordion, Switch, Icon } = await import('@pksep/yui');
    app.component('YAccordion', Accordion);
    app.component('YSwitch', Switch);
    app.component('YIcon', Icon);
    app.directive('permission-disabled', {});
    app.config.globalProperties.$tt = (): string => 'Проекты';
    app.component(
      'BasePage',
      defineComponent({
        setup:
          (_props, { slots }) =>
          (): ReturnType<typeof h> =>
            h('div', slots.default?.())
      })
    );
    for (const name of [
      'Loader',
      'ProjectPage',
      'ProjectsGantt',
      'ProjectsActivity',
      'ModalProject',
      'ProjectMembersBadge',
      'AccordionButton',
      'ActivityCounter',
      'BoardUserAvatar',
      'YBaseFilter',
      'YTooltip'
    ]) {
      app.component(
        name,
        defineComponent({ render: (): ReturnType<typeof h> => h('div') })
      );
    }
    app.component(
      'YSkeleton',
      defineComponent({ render: (): ReturnType<typeof h> => h('div') })
    );
    app.component(
      'YTable',
      defineComponent({ render: (): ReturnType<typeof h> => h('div') })
    );
    const taskTemplate = parse(
      readFileSync('src/views/TaskBoard/ProjectsTasksSection.vue', 'utf8')
    ).descriptor.template!.content;
    const taskRender: RenderFunction = runInNewContext(
      `(function () { ${compile(taskTemplate, { mode: 'function', prefixIdentifiers: true }).code} })()`,
      { Vue }
    );
    app.component(
      'ProjectsTasksSection',
      defineComponent({
        props: { scope: String, title: String },
        render: taskRender,
        setup: (props, { emit }) => ({
          selectedFilters: { columnIds: [] },
          filterGroups: [
            {
              field: 'columnIds',
              testId: 'ColumnFilter',
              label: 'Все колонки',
              options: []
            }
          ],
          setFilter: (): void => {},
          sectionComments: { loaded: false },
          tableColumns: [],
          visibleItems: [],
          state: { loading: false, hasMore: false, total: null },
          sectionPreferences: {
            isOpen: (): boolean => true,
            remember: (): void => {}
          },
          commentCounters: {
            state: {
              scopes: {
                created: { loaded: false },
                assigned: { loaded: false }
              }
            },
            taskCounter: (): undefined => undefined
          },
          handleToggle: (): void => {},
          loadVisiblePage: (): void => {},
          projectUsers: (): never[] => [],
          projectTags: (): never[] => [],
          emit
        })
      })
    );
    app.mount('#app');
    const created = dom.window.document.querySelector<HTMLDetailsElement>(
      '[data-testid="ProjectsPage-Tasks-created"]'
    )!;
    const assigned = dom.window.document.querySelector<HTMLDetailsElement>(
      '[data-testid="ProjectsPage-Tasks-assigned"]'
    )!;
    assert.equal(created.tagName, 'DETAILS');
    assert.equal(created.open, true);
    assert.equal(assigned.open, true);
    // Нажатие на фильтр не должно сворачивать блок задач.
    created
      .querySelector<HTMLElement>('.projects-tasks-section__filter')!
      .click();
    assert.equal(created.open, true);
    assert.equal(assigned.open, true);
    assert.equal(
      created
        .querySelector('.projects-tasks-section__title')!
        .textContent!.trim(),
      'Задачи, созданные мной'
    );
    assert.equal(
      assigned
        .querySelector('.projects-tasks-section__title')!
        .textContent!.trim(),
      'Задачи для меня'
    );
    created.querySelector('summary')!.click();
    assert.equal(created.open, false);
    assert.equal(assigned.open, true);
    const all = dom.window.document.querySelector<HTMLDetailsElement>(
      '[data-testid="ProjectsPage-AllProjects"]'
    )!;
    assert.equal(
      dom.window.document.querySelector(
        '[data-testid="ProjectsPage-MyProjects"]'
      ),
      null
    );
    assert.equal(
      dom.window.document.querySelector(
        '[data-testid="ProjectsPage-Favorites"]'
      ),
      null
    );
    assert.ok(all.closest('.projects-page__sections'));
    assert.ok(created.closest('.projects-page__sections'));
    assert.ok(assigned.closest('.projects-page__sections'));
    const scrollingPage = all.closest('.projects-page');
    assert.ok(scrollingPage);
    for (const section of [all, created, assigned]) {
      assert.equal(section.closest('.projects-page'), scrollingPage);
    }
    assert.deepEqual(
      Array.from(
        dom.window.document.querySelectorAll('.projects-section'),
        section => section.getAttribute('data-testid')
      ),
      ['ProjectsPage-AllProjects']
    );
    assert.equal(all.tagName, 'DETAILS');
    assert.equal(all.open, true);
    assert.equal(
      all.querySelectorAll('.project-card:not(.project-card--new)').length,
      3
    );
    assert.equal(all.querySelectorAll('.project-card').length, 4);
    assert.equal(
      dom.window.document.querySelectorAll(
        '[data-testid="ProjectsPage-NewCard"]'
      ).length,
      1
    );
    all.querySelector('summary')!.click();
    assert.equal(all.open, false);
    store.projects[0].title = 'Updated card';
    await nextTick();
    assert.equal(all.open, false);
    assert.equal(created.open, false);
    assert.equal(assigned.open, true);
    all.querySelector('summary')!.click();
    all
      .querySelector<HTMLElement>('[data-testid="ProjectsPage-ProjectCard"]')!
      .click();
    assert.deepEqual(opened, [1]);
    all
      .querySelector<HTMLButtonElement>(
        '[data-testid="ProjectsPage-StarToggle"]'
      )!
      .click();
    await favoriteUpdate;
    await nextTick();
    assert.deepEqual(opened, [1]);
    assert.equal(
      dom.window.document.querySelector(
        '[data-testid="ProjectsPage-Favorites"]'
      ),
      null
    );
    assert.equal(all.open, true);
    const cards = all.querySelectorAll<HTMLElement>(
      '[data-testid="ProjectsPage-ProjectCard"]'
    );
    assert.equal(cards.length, 3);
    // Звезда меняется в той же карточке; новая отдельная лента не появляется.
    assert.equal(cards[0].querySelector('img')!.alt, 'Добавить в избранное');
    cards[2]
      .querySelector<HTMLButtonElement>(
        '[data-testid="ProjectsPage-StarToggle"]'
      )!
      .click();
    await favoriteUpdate;
    await nextTick();
    assert.match(
      all.querySelector(
        '[data-testid="ProjectsPage-ProjectCard"] .project-card__name'
      )!.textContent!,
      /Project 3/
    );
    assert.equal(
      all.querySelectorAll('[data-testid="ProjectsPage-ProjectCard"]').length,
      3
    );
    assert.equal(
      dom.window.document.querySelectorAll(
        '[data-testid="ProjectsPage-NewCard"]'
      ).length,
      1
    );
    app.unmount();
  }
);

console.log(`Project sections: ${passed} passed, 0 failed`);
