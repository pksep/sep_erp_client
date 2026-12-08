import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { BaseFilter, Search } from '@pksep/yui';
import { useAuthStore } from '@/stores/auth';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import ProjectsTasksSection from '@/views/TaskBoard/ProjectsTasksSection.vue';
import TaskCardCounters from '@/views/TaskBoard/TaskCardCounters.vue';

const { fetchPersonalTasks } = vi.hoisted(() => ({
  fetchPersonalTasks: vi.fn()
}));

// Таблицы открыты на странице проектов без выбранной карточки в адресе.
vi.mock('vue-router', async importOriginal => ({
  ...(await importOriginal<typeof import('vue-router')>()),
  useRoute: (): { query: Record<string, string> } => ({ query: {} })
}));

vi.mock('@/api/board', () => ({
  default: () => ({ fetchPersonalTasks })
}));

vi.mock('@/stores/task-comment-counters', () => ({
  useTaskCommentCountersStore: () => ({
    state: {
      scopes: {
        created: { loaded: true, total: 12, unread: 2 },
        assigned: { loaded: true, total: 7, unread: 0 }
      }
    },
    taskCounter: () => ({ total: 4, unread: 1 }),
    refresh: vi.fn()
  })
}));

enableAutoUnmount(afterEach);
beforeEach((): void => localStorage.clear());

const project = {
  id: 1,
  title: 'ERP',
  prefix: 'ERP',
  createdById: 17,
  membersCount: 1,
  membersIds: ['17'],
  createdAt: '2026-11-23',
  isFavorite: false,
  description: '',
  tags: [],
  taskAttributeDefinitions: []
};

describe('Personal task tables', () => {
  it.each([
    { scope: 'created' as const, accessible: [42], expected: [42] },
    { scope: 'assigned' as const, accessible: [], expected: [] }
  ])(
    'removes unavailable saved columns from the $scope request and preferences',
    async ({ scope, accessible, expected }): Promise<void> => {
      const storageKey = `task-board-personal-filters:${useAuthStore().getAuth?.id}:${scope}`;
      const saved = { projectIds: [1], columnIds: [42, 43], assigneeIds: [17] };
      localStorage.setItem(storageKey, JSON.stringify(saved));
      const page = { items: [], offset: 0, total: 0, hasMore: false };
      const columnOptions = accessible.map(id => ({
        id,
        projectId: 1,
        projectTitle: 'ERP',
        boardTitle: 'Board',
        title: 'Work'
      }));
      fetchPersonalTasks
        .mockReset()
        .mockResolvedValueOnce({ ok: true, data: page })
        .mockResolvedValue({ ok: true, data: { ...page, columnOptions } });

      const props = { scope, title: 'Задачи' };
      const initial = mount(ProjectsTasksSection, { props });
      await flushPromises();
      expect(fetchPersonalTasks).toHaveBeenCalledTimes(1);
      expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual(saved);
      initial.unmount();

      const reopened = mount(ProjectsTasksSection, { props });
      await flushPromises();
      const corrected = { ...saved, columnIds: expected };
      expect(fetchPersonalTasks).toHaveBeenCalledTimes(3);
      expect(fetchPersonalTasks.mock.lastCall?.[3]).toMatchObject(corrected);
      expect(
        reopened.findAllComponents(BaseFilter)[1].props('modelValue')
      ).toEqual(expected.map(String));
      expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual(corrected);
      reopened.unmount();

      mount(ProjectsTasksSection, { props });
      await flushPromises();
      expect(fetchPersonalTasks).toHaveBeenCalledTimes(4);
      expect(fetchPersonalTasks.mock.lastCall?.[3]).toMatchObject(corrected);
    }
  );

  it('sorts by due date initially and combines all three multiple-choice filters with title search', async (): Promise<void> => {
    const store = useTaskBoardProjectsStore();
    store.projects = [
      project,
      { ...project, id: 2, title: 'Производство', membersIds: ['18'] }
    ];
    store.usersOptions = [17, 18].map(id => ({
      key: String(id),
      value: `Сотрудник ${id}`,
      fullName: `Сотрудник ${id}`,
      serviceNumber: String(id),
      hint: '',
      image: null
    }));
    fetchPersonalTasks.mockClear().mockResolvedValue({
      ok: true,
      data: {
        items: [],
        offset: 0,
        total: 0,
        hasMore: false,
        columnOptions: [
          {
            id: 42,
            projectId: 1,
            projectTitle: 'ERP',
            boardTitle: 'Доска',
            title: 'Работа'
          },
          {
            id: 43,
            projectId: 1,
            projectTitle: 'ERP',
            boardTitle: 'Планы',
            title: 'Работа'
          }
        ]
      }
    });
    const wrapper = mount(ProjectsTasksSection, {
      props: { scope: 'created', title: 'Задачи, созданные мной' }
    });
    await flushPromises();

    expect(wrapper.findAll('thead tr:first-child th')).toHaveLength(10);
    expect(wrapper.find('.projects-tasks-section__search input').exists()).toBe(
      true
    );
    expect(wrapper.findAll('tbody tr')).toHaveLength(0);

    const start = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-Sort-startDate"]'
    );
    const due = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-Sort-dueDate"]'
    );
    expect(due.attributes('aria-sort')).toBe('ascending');
    expect(start.attributes('aria-sort')).toBeUndefined();
    expect(fetchPersonalTasks).toHaveBeenNthCalledWith(1, 'created', 0, 50, {
      sort: { field: 'dueDate', descending: false },
      columnIds: [],
      projectIds: [],
      assigneeIds: [],
      search: ''
    });

    const delay = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-Sort-productionDelay"]'
    );
    await delay.trigger('click');
    await flushPromises();
    expect(delay.attributes('aria-sort')).toBe('ascending');
    expect(fetchPersonalTasks.mock.lastCall?.[3].sort).toEqual({
      field: 'productionDelay',
      descending: false
    });
    await delay.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(delay.attributes('aria-sort')).toBe('descending');
    expect(fetchPersonalTasks.mock.lastCall?.[3].sort).toEqual({
      field: 'productionDelay',
      descending: true
    });
    await delay.trigger('click');
    await flushPromises();
    expect(due.attributes('aria-sort')).toBe('ascending');

    await start.trigger('click');
    await flushPromises();
    expect(start.attributes('aria-sort')).toBe('descending');
    await due.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(due.attributes('aria-sort')).toBe('descending');
    expect(start.attributes('aria-sort')).toBeUndefined();

    const column = wrapper
      .findAllComponents(BaseFilter)
      .find(
        filter =>
          filter.props('dataTestid') ===
          'ProjectsPage-Tasks-created-ColumnFilter'
      )!;
    expect(column.props('options')).toEqual([
      { key: '42', value: 'Работа · ERP / Доска' },
      { key: '43', value: 'Работа · ERP / Планы' }
    ]);
    await column.get('.filter__header').trigger('click');
    /** Компонент может переставлять отмеченные пункты, поэтому находим их по подписи. */
    async function selectOption(label: string): Promise<void> {
      await column
        .findAll('.filter__options-option')
        .find(option => option.text().includes(label))!
        .trigger('click');
    }

    await selectOption('ERP / Доска');
    expect(column.props('modelValue')).toEqual(['42']);
    await selectOption('ERP / Планы');
    expect(column.props('modelValue')).toEqual(['42', '43']);
    await flushPromises();
    for (const [name, keys] of [
      ['ProjectFilter', ['1', '2']],
      ['AssigneeFilter', ['17', '18']]
    ] as const) {
      const filter = wrapper
        .findAllComponents(BaseFilter)
        .find(
          component =>
            component.props('dataTestid') ===
            `ProjectsPage-Tasks-created-${name}`
        )!;
      expect(filter.props('options').map(option => option.key)).toEqual(keys);
      filter.vm.$emit('update:modelValue', [...keys]);
      await flushPromises();
      expect(filter.props('modelValue')).toEqual(keys);
    }
    const search = wrapper
      .findAllComponents(Search)
      .find(
        component =>
          component.props('dataTestid') === 'ProjectsPage-Tasks-created-Search'
      )!;
    search.vm.$emit('enter', '  Сверка  ');
    await flushPromises();
    expect(fetchPersonalTasks).toHaveBeenLastCalledWith('created', 0, 50, {
      sort: { field: 'dueDate', descending: true },
      columnIds: [42, 43],
      projectIds: [1, 2],
      assigneeIds: [17, 18],
      search: 'Сверка'
    });
    await selectOption('ERP / Доска');
    expect(column.props('modelValue')).toEqual(['43']);
    await column.get('.filter__cross').trigger('click');
    await flushPromises();
    expect(column.props('modelValue')).toEqual([]);
    expect(fetchPersonalTasks).toHaveBeenLastCalledWith('created', 0, 50, {
      sort: { field: 'dueDate', descending: true },
      columnIds: [],
      projectIds: [1, 2],
      assigneeIds: [17, 18],
      search: 'Сверка'
    });
    expect(wrapper.get('details').attributes('open')).toBeDefined();
  });

  it.each(['created', 'assigned'] as const)(
    'shows project-specific column and assignee choices in the %s table, retaining overlapping choices on project change',
    async (scope): Promise<void> => {
      const store = useTaskBoardProjectsStore();
      store.projects = [
        { ...project, membersIds: ['17', '18'] },
        { ...project, id: 2, title: 'Производство', membersIds: ['18', '19'] }
      ];
      store.usersOptions = [17, 18, 19, 20].map(id => ({
        key: String(id),
        value: `Сотрудник ${id}`,
        fullName: `Сотрудник ${id}`,
        serviceNumber: String(id),
        hint: '',
        image: null
      }));
      fetchPersonalTasks.mockClear().mockResolvedValue({
        ok: true,
        data: {
          items: [],
          offset: 0,
          total: 0,
          hasMore: false,
          columnOptions: [
            {
              id: 42,
              projectId: 1,
              projectTitle: 'ERP',
              boardTitle: 'Доска',
              title: 'Работа'
            },
            {
              id: 43,
              projectId: 2,
              projectTitle: 'Производство',
              boardTitle: 'Доска',
              title: 'Работа'
            }
          ]
        }
      });
      const wrapper = mount(ProjectsTasksSection, {
        props: { scope, title: 'Задачи' }
      });
      await flushPromises();
      const [projects, columns, assignees] =
        wrapper.findAllComponents(BaseFilter);
      expect(
        [projects, columns, assignees].map(filter => filter.props('dataTestid'))
      ).toEqual(
        ['ProjectFilter', 'ColumnFilter', 'AssigneeFilter'].map(
          id => `ProjectsPage-Tasks-${scope}-${id}`
        )
      );

      projects.vm.$emit('update:modelValue', ['1', '2']);
      await flushPromises();
      expect(columns.props('options').map(option => option.key)).toEqual([
        '42',
        '43'
      ]);
      expect(assignees.props('options').map(option => option.key)).toEqual([
        '17',
        '18',
        '19'
      ]);
      columns.vm.$emit('update:modelValue', ['42', '43']);
      assignees.vm.$emit('update:modelValue', ['17', '18', '19']);
      await flushPromises();

      const requestCount = fetchPersonalTasks.mock.calls.length;
      projects.vm.$emit('update:modelValue', ['2']);
      await flushPromises();
      expect(columns.props('options').map(option => option.key)).toEqual([
        '43'
      ]);
      expect(assignees.props('options').map(option => option.key)).toEqual([
        '18',
        '19'
      ]);
      expect(columns.props('modelValue')).toEqual(['43']);
      expect(assignees.props('modelValue')).toEqual(['18', '19']);
      expect(fetchPersonalTasks.mock.calls).toHaveLength(requestCount + 1);
      expect(fetchPersonalTasks).toHaveBeenLastCalledWith(scope, 0, 50, {
        sort: { field: 'dueDate', descending: false },
        columnIds: [43],
        projectIds: [2],
        assigneeIds: [18, 19],
        search: ''
      });

      wrapper.unmount();
      fetchPersonalTasks.mockClear();
      const restored = mount(ProjectsTasksSection, {
        props: { scope, title: 'Задачи' }
      });
      await flushPromises();
      const [restoredProjects, restoredColumns, restoredAssignees] =
        restored.findAllComponents(BaseFilter);
      expect(fetchPersonalTasks).toHaveBeenNthCalledWith(1, scope, 0, 50, {
        sort: { field: 'dueDate', descending: false },
        columnIds: [43],
        projectIds: [2],
        assigneeIds: [18, 19],
        search: ''
      });
      expect(restoredProjects.props('modelValue')).toEqual(['2']);
      expect(restoredColumns.props('modelValue')).toEqual(['43']);
      expect(restoredAssignees.props('modelValue')).toEqual(['18', '19']);

      restoredProjects.vm.$emit('update:modelValue', []);
      await flushPromises();
      expect(
        restoredColumns.props('options').map(option => option.key)
      ).toEqual(['42', '43']);
      expect(
        restoredAssignees.props('options').map(option => option.key)
      ).toEqual(['17', '18', '19', '20']);
      expect(restoredColumns.props('modelValue')).toEqual(['43']);
    }
  );

  it.each(['created', 'assigned'] as const)(
    'shows shared task counters below the name in the %s table',
    async (scope): Promise<void> => {
      useTaskBoardProjectsStore().projects = [project];
      fetchPersonalTasks.mockResolvedValue({
        ok: true,
        data: {
          items: [
            {
              task: {
                id: 7,
                taskNumber: 17,
                title: 'Сверка',
                commentsCount: 4,
                parentTaskId: null,
                startDate: '2026-11-25T08:00:00+03:00',
                dueDate: '2026-11-25T09:00:00+03:00',
                timeNormMinutes: 120
              },
              projectId: 1,
              projectPrefix: 'ERP',
              subtaskCounter: { completed: 1, total: 2 }
            }
          ],
          offset: 1,
          total: 1,
          hasMore: false
        }
      });
      const wrapper = mount(ProjectsTasksSection, {
        props: { scope, title: 'Мои задачи' }
      });
      await flushPromises();

      const headers = wrapper.findAll('thead tr:first-child th');
      expect(headers).toHaveLength(10);
      const labels = headers.map(header => header.text());
      expect(labels).not.toContain('Статус');
      expect(labels).not.toContain('Комментарии');
      expect(labels).toContain('Норма времени, мин');
      expect(labels).toContain('Просрочка изготовления, ч');
      const cells = wrapper
        .findAll('.projects-tasks-section__row td')
        .map(cell => cell.text());
      expect(cells[6]).toBe('120');
      expect(cells[7]).toBe('-1.00');
      const nameCell = wrapper.get(
        '.projects-tasks-section__row td:nth-child(2)'
      );
      expect(nameCell.get('button.link').text()).toBe('Сверка');
      const counters = nameCell.getComponent(TaskCardCounters);
      expect(counters.get('.task-card__subtasks').text()).toBe('1/2');
      expect(counters.get('.comment-counter__total').text()).toBe('4');
      expect(counters.get('.comment-counter__unread').text()).toBe('+1');
      expect(wrapper.find('.projects-tasks-section__count').exists()).toBe(
        false
      );

      const sectionBadge = wrapper.find('.projects-tasks-section__comments');
      if (scope === 'created') {
        expect(sectionBadge.classes()).toContain('comment-counter');
        expect(sectionBadge.find('svg').exists()).toBe(true);
        expect(sectionBadge.attributes('aria-label')).toBe(
          'Новых комментариев: 2'
        );
        expect(sectionBadge.text()).toBe('+2');
        expect(sectionBadge.find('.comment-counter__total').exists()).toBe(
          false
        );
      } else {
        expect(sectionBadge.exists()).toBe(false);
      }
    }
  );
});
