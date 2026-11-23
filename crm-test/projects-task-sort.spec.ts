import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { BaseFilter, Search } from '@pksep/yui';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import ProjectsTasksSection from '@/views/TaskBoard/ProjectsTasksSection.vue';
import TaskCardCounters from '@/views/TaskBoard/TaskCardCounters.vue';

const { fetchPersonalTasks } = vi.hoisted(() => ({
  fetchPersonalTasks: vi.fn()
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

describe('Personal task tables', () => {
  it('sorts on the date headers and combines column and title filters', async (): Promise<void> => {
    fetchPersonalTasks.mockClear().mockResolvedValue({
      ok: true,
      data: {
        items: [],
        offset: 0,
        total: 0,
        hasMore: false,
        columnOptions: [
          { id: 42, projectTitle: 'ERP', boardTitle: 'Доска', title: 'Работа' },
          { id: 43, projectTitle: 'ERP', boardTitle: 'Планы', title: 'Работа' }
        ]
      }
    });
    const wrapper = mount(ProjectsTasksSection, {
      props: { scope: 'created', title: 'Задачи, созданные мной' }
    });
    await flushPromises();

    expect(wrapper.findAll('thead tr:first-child th')).toHaveLength(9);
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
    expect(start.attributes('aria-sort')).toBe('ascending');
    expect(due.attributes('aria-sort')).toBeUndefined();
    expect(fetchPersonalTasks).toHaveBeenNthCalledWith(
      1,
      'created',
      0,
      50,
      [],
      { field: 'startDate', descending: false },
      [],
      ''
    );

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
    const search = wrapper
      .findAllComponents(Search)
      .find(
        component =>
          component.props('dataTestid') === 'ProjectsPage-Tasks-created-Search'
      )!;
    search.vm.$emit('enter', '  Сверка  ');
    await flushPromises();
    expect(fetchPersonalTasks).toHaveBeenLastCalledWith(
      'created',
      0,
      50,
      [],
      { field: 'dueDate', descending: true },
      [42, 43],
      'Сверка'
    );
    await selectOption('ERP / Доска');
    expect(column.props('modelValue')).toEqual(['43']);
    await column.get('.filter__cross').trigger('click');
    await flushPromises();
    expect(column.props('modelValue')).toEqual([]);
    expect(fetchPersonalTasks).toHaveBeenLastCalledWith(
      'created',
      0,
      50,
      [],
      { field: 'dueDate', descending: true },
      [],
      'Сверка'
    );
    expect(wrapper.get('details').attributes('open')).toBeDefined();
  });

  it.each(['created', 'assigned'] as const)(
    'shows shared task counters below the name in the %s table',
    async (scope): Promise<void> => {
      useTaskBoardProjectsStore().projects = [
        {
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
        }
      ];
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
                parentTaskId: null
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
      expect(headers).toHaveLength(9);
      expect(headers.map(header => header.text())).not.toContain('Комментарии');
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
