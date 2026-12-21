import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { h } from 'vue';
import { BaseFilter, Calendar, Tooltip } from '@pksep/yui';
import { KanbanColumnHeader, KanbanColumnSettings } from '@pksep/erp-widgets';
import TaskCard from '@/views/TaskBoard/TaskCard.vue';
import TaskPrioritySelect from '@/views/TaskBoard/TaskPrioritySelect.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import TaskBoardFilters from '@/views/TaskBoard/TaskBoardFilters.vue';
import { projectPageTour } from '@/views/TaskBoard/project-page.tour';
import type { ITask } from '@/views/TaskBoard/interface/task-card';

enableAutoUnmount(afterEach);

const task: ITask = {
  id: 7,
  taskNumber: 17,
  title: 'Подготовить отгрузку',
  description: '',
  assigneeIds: ['17'],
  priority: 'high',
  tags: ['shipment'],
  dueDate: new Date('2026-10-10T00:00:00Z'),
  startDate: new Date('2026-10-09T00:00:00Z'),
  customAttributeValues: {},
  approvalStatus: '',
  columnId: 1,
  order: 0,
  parentTaskId: null
};

const users = [
  {
    key: '17',
    value: 'Иван Петров',
    fullName: 'Иван Петров',
    hint: '',
    serviceNumber: '17',
    image: null
  }
];

describe('Original project components remain canonical', () => {
  it('recognizes saved column colors in the semantic palette and preserves action slots and readonly', async (): Promise<void> => {
    const color = 'var(--tag-pink, #FE3A8B)';
    const wrapper = mount(KanbanColumnSettings, {
      props: { color, colorTourId: 'ProjectPage-Button-DobavitKolonku-7' },
      slots: { default: '<span>Статус колонки</span><button>Удалить</button>' }
    });

    expect(wrapper.findAll('.column-popover__color')).toHaveLength(16);
    expect(wrapper.text()).toContain('Статус колонки');
    expect(wrapper.text()).toContain('Удалить');
    const selected = wrapper.get('button[aria-pressed="true"]');
    expect(selected.attributes('data-tour-id')).toBe(
      'ProjectPage-Button-DobavitKolonku-7'
    );
    await selected.trigger('click');
    expect(wrapper.emitted('color')).toEqual([[color]]);

    await wrapper.setProps({ disabled: true });
    await selected.trigger('click');
    expect(wrapper.emitted('color')).toHaveLength(1);
    expect(
      wrapper
        .findAll('.column-popover__color')
        .every(button => button.attributes('disabled') !== undefined)
    ).toBe(true);
  });

  it('reuses the tag editor for one required stage while preserving ordinary multiple tags', async (): Promise<void> => {
    const options = [
      { value: 'a', label: 'Переговоры', color: '#000', bg: '#fff' },
      { value: 'b', label: 'Предложение', color: '#000', bg: '#fff' }
    ];
    const required = mount(TaskTagsSelect, {
      props: { modelValue: ['a'], options, single: true, disallowNull: true }
    });
    await required.get('[data-testid="TagsSelect-Trigger"]').trigger('click');
    expect(required.find('[data-testid="TagsSelect-Clear"]').exists()).toBe(
      false
    );
    await required.get('[data-testid="TagsSelect-Option-a"]').trigger('click');
    expect(required.emitted('update:modelValue')).toBeUndefined();
    expect(required.find('[data-testid="TagsSelect-Dropdown"]').exists()).toBe(
      false
    );
    await required.get('[data-testid="TagsSelect-Trigger"]').trigger('click');
    await required.get('[data-testid="TagsSelect-Option-b"]').trigger('click');
    expect(required.emitted('update:modelValue')).toEqual([[['b']]]);
    await required.setProps({ disabled: true });
    expect(required.get('button').attributes('disabled')).toBeDefined();
    await required.get('button').trigger('click');
    expect(required.find('[data-testid="TagsSelect-Dropdown"]').exists()).toBe(
      false
    );

    const multiple = mount(TaskTagsSelect, {
      props: { modelValue: ['a'], options }
    });
    await multiple.get('[data-testid="TagsSelect-Trigger"]').trigger('click');
    await multiple.get('[data-testid="TagsSelect-Option-b"]').trigger('click');
    expect(multiple.emitted('update:modelValue')).toEqual([[['a', 'b']]]);
    expect(multiple.find('[data-testid="TagsSelect-Dropdown"]').exists()).toBe(
      true
    );
    await multiple.get('[data-testid="TagsSelect-Clear"]').trigger('click');
    expect(multiple.emitted('update:modelValue')?.at(-1)).toEqual([[]]);
  });

  it('keeps assignee avatars in numeric user order across board refreshes', async (): Promise<void> => {
    const ids = ['19', '17', '3'];
    const wrapper = mount(TaskCard, {
      props: { task: { ...task, assigneeIds: ids }, users }
    });
    const filter = wrapper.getComponent(BoardUserFilter);

    expect(filter.props('modelValue')).toEqual(['3', '17', '19']);
    expect(ids).toEqual(['19', '17', '3']);
    await wrapper.setProps({
      task: { ...task, assigneeIds: ['17', '3', '19'] }
    });
    expect(filter.props('modelValue')).toEqual(['3', '17', '19']);
  });

  it('keeps project fields, edits, list and Gantt summary in the same TaskCard', async (): Promise<void> => {
    const wrapper = mount(TaskCard, {
      props: {
        task,
        users,
        prefix: 'ERP',
        tagOptions: [
          { value: 'shipment', label: 'Отгрузка', color: '#000', bg: '#fff' }
        ]
      }
    });

    expect(wrapper.get('.task-card__number').text()).toBe('ERP-17');
    expect(wrapper.get('.task-card__title').text()).toBe(task.title);
    expect(wrapper.getComponent(BoardUserFilter).props('modelValue')).toEqual([
      '17'
    ]);
    expect(wrapper.getComponent(TaskTagsSelect).props('modelValue')).toEqual([
      'shipment'
    ]);
    wrapper
      .getComponent(TaskPrioritySelect)
      .vm.$emit('update:modelValue', 'urgent');
    wrapper
      .getComponent(TaskTagsSelect)
      .vm.$emit('update:modelValue', ['shipment', 'new']);
    wrapper.getComponent(Calendar).vm.$emit('change', null);
    wrapper.getComponent(BoardUserFilter).vm.$emit('update:modelValue', ['19']);

    expect(wrapper.emitted('update:priority')).toEqual([['urgent']]);
    expect(wrapper.emitted('update:tags')).toEqual([[['shipment', 'new']]]);
    expect(wrapper.emitted('update:dueDate')).toEqual([[null]]);
    expect(wrapper.emitted('update:assigneeIds')).toEqual([[['19']]]);
    await wrapper.setProps({ view: 'list', readOnly: true });
    expect(wrapper.classes()).toContain('task-card--list');
    // Подсказки доступны в строке просмотра, но сами редакторы остаются заблокированы.
    expect(
      wrapper.get('.task-card__bottom').attributes('inert')
    ).toBeUndefined();
    expect(
      wrapper.get('.task-card__priority').attributes('inert')
    ).toBeDefined();
    expect(wrapper.get('.task-card__tags').attributes('inert')).toBeDefined();
    expect(wrapper.findComponent(Calendar).exists()).toBe(false);
    expect(wrapper.getComponent(BoardUserFilter).props('readOnly')).toBe(true);
    const hints = wrapper.findAllComponents(Tooltip);
    expect(hints.map(hint => hint.props('hint'))).toEqual([
      'Требуемое время готовности',
      'Исполнители: Иван Петров',
      'Комментарии: 0, новых: 0'
    ]);
    expect(hints.every(hint => hint.props('type') === 'black')).toBe(true);
    expect(hints[2].classes()).toContain('task-card__comments');
    await wrapper.setProps({ summaryOnly: true });
    expect(wrapper.findComponent(BoardUserFilter).exists()).toBe(false);
    expect(wrapper.findComponent(TaskTagsSelect).exists()).toBe(false);
    expect(wrapper.findComponent(Calendar).exists()).toBe(false);
    expect(wrapper.findComponent(TaskPrioritySelect).exists()).toBe(true);
  });

  it('shows the deadline in the header and keeps zero comments visible', async (): Promise<void> => {
    const wrapper = mount(TaskCard, { props: { task, users } });

    expect(
      wrapper.get('.task-card__top').findComponent(Calendar).exists()
    ).toBe(true);
    expect(
      wrapper.get('.task-card__bottom').findComponent(Calendar).exists()
    ).toBe(false);
    expect(wrapper.findAllComponents(Calendar)).toHaveLength(1);
    expect(wrapper.get('.task-card__comments').text()).toBe('0');
    expect(wrapper.find('.task-card__subtasks').exists()).toBe(false);

    // Перенесённая дата сохраняет запрет редактирования архивной карточки.
    await wrapper.setProps({ readOnly: true });
    expect(wrapper.get('.task-card__date').attributes('inert')).toBeDefined();
    await wrapper.setProps({ task: { ...task, dueDate: null } });
    expect(wrapper.findComponent(Calendar).exists()).toBe(false);
    expect(wrapper.get('.task-card__comments').text()).toBe('0');
    await wrapper.setProps({ hideBottom: true });
    expect(wrapper.find('.task-card__comments').exists()).toBe(false);
  });

  it('updates subtask progress and uses an icon alone for a separately displayed subtask', async (): Promise<void> => {
    const wrapper = mount(TaskCard, {
      props: {
        task: { ...task, commentsCount: 7 },
        subtaskCounter: { completed: 2, total: 10 },
        commentCounter: { total: 99, unread: 1 }
      }
    });

    expect(wrapper.get('.task-card__subtasks').text()).toBe('2/10');
    expect(wrapper.get('.task-card__subtasks').attributes('aria-label')).toBe(
      'Подзадачи: выполнено 2 из 10'
    );
    expect(wrapper.get('.comment-counter__total').text()).toBe('7');
    // Ноль из ответа задачи не подменяется старым отдельным счётчиком.
    await wrapper.setProps({ task: { ...task, commentsCount: 0 } });
    expect(wrapper.get('.comment-counter__total').text()).toBe('0');
    expect(
      wrapper.get('.task-card__bottom-right').findAll('[role="img"]')
    ).toHaveLength(2);

    await wrapper.setProps({ subtaskCounter: { completed: 3, total: 10 } });
    expect(wrapper.get('.task-card__subtasks').text()).toBe('3/10');
    await wrapper.setProps({ task: { ...task, parentTaskId: 42 } });
    expect(wrapper.get('.task-card__subtasks').text()).toBe('');
    expect(wrapper.get('.task-card__subtasks').attributes('aria-label')).toBe(
      'Подзадача'
    );
    expect(wrapper.get('.task-card__subtasks svg').exists()).toBe(true);

    await wrapper.setProps({ view: 'list' });
    expect(wrapper.get('.task-card__subtasks').attributes('aria-label')).toBe(
      'Подзадача'
    );
    await wrapper.setProps({ summaryOnly: true });
    expect(wrapper.find('.task-card__subtasks').exists()).toBe(false);
    expect(wrapper.find('.task-card__comments').exists()).toBe(false);
  });

  it('restores and clears the original project filters and storage', async (): Promise<void> => {
    localStorage.setItem(
      'task-board-filters:7',
      JSON.stringify({
        search: 'склад',
        activeFilters: ['priority'],
        priorities: ['high'],
        dateRange: { start: null, end: null },
        archive: 'active',
        assigneeIds: [],
        creatorIds: [],
        tagIds: [],
        showSubtasks: false
      })
    );
    const wrapper = mount(TaskBoardFilters, {
      props: {
        search: '',
        projectId: '7',
        projectOptions: [{ key: '7', value: 'Проект' }]
      }
    });
    await flushPromises();

    expect(wrapper.emitted('update:search')).toContainEqual(['склад']);
    expect(
      wrapper.get('[data-testid="TaskBoardFilters-Project"]').exists()
    ).toBe(true);
    expect(
      wrapper.get('[data-testid="TaskBoardFilters-Priority"]').exists()
    ).toBe(true);
    await wrapper
      .get('button[aria-label="Убрать фильтр «Приоритет»"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.emitted('update:priorities')).toContainEqual([[]]);
    expect(
      JSON.parse(localStorage.getItem('task-board-filters:7') || '{}')
        .activeFilters
    ).toEqual([]);
    localStorage.removeItem('task-board-filters:7');
  });

  it('renders board tour anchors for the search, view and each available filter', async (): Promise<void> => {
    const wrapper = mount(TaskBoardFilters, {
      props: {
        search: '',
        canEditProject: true,
        viewTourId: 'TaskBoardViewSwitch-Mode'
      }
    });
    await flushPromises();

    const steps = projectPageTour.filter(({ attachTo }) =>
      /^\[data-tour-id="TaskBoard(?:Filters|ViewSwitch)-/.test(attachTo.element)
    );

    /** Возвращает заголовки шагов, цели которых уже появились на панели. */
    const availableSteps = (): string[] =>
      steps
        .filter(({ attachTo }) => wrapper.find(attachTo.element).exists())
        .map(({ content }) => content.title);

    expect(availableSteps()).toEqual([
      'Поиск',
      'Настройки проекта',
      'Вид задач',
      'Добавить фильтр',
      'Проект'
    ]);

    // Добавляем каждый фильтр штатной кнопкой, чтобы проверить реальные DOM-цели.
    for (const label of [
      'Архив',
      'Исполнитель',
      'Создатель',
      'Приоритет',
      'Тег',
      'Даты',
      'Подзадачи'
    ]) {
      await wrapper
        .get('[data-tour-id="TaskBoardFilters-AddFilter"]')
        .trigger('click');
      const option = wrapper
        .findAll('button')
        .find(button => button.text() === label);

      expect(option).toBeDefined();
      await option?.trigger('click');
    }

    expect(availableSteps()).toEqual([
      'Поиск',
      'Настройки проекта',
      'Вид задач',
      'Добавить фильтр',
      'Проект',
      'Исполнители',
      'Создатели',
      'Приоритет',
      'Тег',
      'Даты',
      'Архив',
      'Подзадачи'
    ]);
  });

  it('uses the same add/remove controls for CRM without reading or writing project settings', async (): Promise<void> => {
    const original = JSON.stringify({
      search: 'project search',
      activeFilters: ['priority']
    });
    localStorage.setItem('task-board-filters:', original);
    const wrapper = mount(TaskBoardFilters, {
      props: {
        search: 'CRM search',
        actionsRight: true,
        customFilters: [
          { key: 'owner', label: 'Ответственный' },
          { key: 'stage', label: 'Стадия' }
        ],
        initialCustomFilters: ['owner']
      },
      slots: {
        filter: ({ filter }): ReturnType<typeof h> =>
          h(BaseFilter, {
            modelValue: '',
            options: [],
            title: filter,
            class: 'task-board-filters__filter'
          })
      }
    });
    await flushPromises();

    expect(wrapper.emitted('update:search')).toBeUndefined();
    expect(
      wrapper.find('[data-testid="TaskBoardFilters-Project"]').exists()
    ).toBe(false);
    await wrapper
      .get('button[aria-label="Убрать фильтр «Ответственный»"]')
      .trigger('click');
    expect(wrapper.emitted('remove-filter')).toEqual([['owner']]);
    await wrapper
      .get('.task-board-filters__add-filter-button')
      .trigger('click');
    await wrapper.get('.task-board-filters__add-option').trigger('click');
    expect(
      wrapper
        .find('button[aria-label="Убрать фильтр «Ответственный»"]')
        .exists()
    ).toBe(true);
    expect(localStorage.getItem('task-board-filters:')).toBe(original);
    localStorage.removeItem('task-board-filters:');
  });

  it('renders column titles once and preserves project edit and action slots', async (): Promise<void> => {
    const wrapper = mount(KanbanColumnHeader, {
      props: { title: 'Переговоры', count: 12 },
      slots: {
        leading: '<span>move</span>',
        editor: '<input value="Новое" />',
        actions: '<button>Добавить</button>'
      }
    });
    expect(wrapper.get('.board-column__title').text()).toBe('Переговоры');
    expect(wrapper.get('.board-column__tasks-count').text()).toBe('12');
    await wrapper.get('.board-column__title').trigger('click');
    expect(wrapper.emitted('title-click')).toHaveLength(1);
    await wrapper.setProps({ editing: true });
    expect(wrapper.find('.board-column__title').exists()).toBe(false);
    expect(wrapper.find('.board-column__tasks-count').exists()).toBe(false);
    expect(wrapper.get('input').element.value).toBe('Новое');
    expect(wrapper.get('button').text()).toBe('Добавить');
  });
});
