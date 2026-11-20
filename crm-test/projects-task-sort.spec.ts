import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { BaseFilter, Icon } from '@pksep/yui';
import ProjectsTasksSection from '@/views/TaskBoard/ProjectsTasksSection.vue';

const { fetchPersonalTasks } = vi.hoisted(() => ({
  fetchPersonalTasks: vi.fn()
}));

vi.mock('@/api/board', () => ({
  default: () => ({ fetchPersonalTasks })
}));

vi.mock('@/stores/task-comment-counters', () => ({
  useTaskCommentCountersStore: () => ({
    state: { scopes: { created: { loaded: false } } },
    refresh: vi.fn()
  })
}));

enableAutoUnmount(afterEach);

describe('Personal tasks sort menu', () => {
  it('applies only a changed order, closes on selection and keeps the task section expanded', async (): Promise<void> => {
    fetchPersonalTasks.mockResolvedValue({
      ok: true,
      data: {
        items: [],
        offset: 0,
        total: 0,
        hasMore: false,
        columnOptions: [
          { id: 42, projectTitle: 'ERP', boardTitle: 'Доска', title: 'Работа' }
        ]
      }
    });
    const wrapper = mount(ProjectsTasksSection, {
      attachTo: document.body,
      props: { scope: 'created', title: 'Задачи, созданные мной' }
    });
    const dueTrigger = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-Sort"]'
    );
    const dueMenu = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-SortMenu-OptionsList"]'
    );
    const startTrigger = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-StartDateSort"]'
    );
    const startMenu = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-StartDateSortMenu-OptionsList"]'
    );
    await flushPromises();

    expect(wrapper.findAllComponents(BaseFilter)).toHaveLength(3);
    expect(fetchPersonalTasks).toHaveBeenNthCalledWith(
      1,
      'created',
      0,
      50,
      [],
      {
        field: 'startDate',
        descending: false
      },
      null
    );
    const sortIcons = wrapper
      .findAllComponents(Icon)
      .filter(icon => icon.classes().includes('projects-task-date-sort__icon'));
    expect(sortIcons.map(icon => icon.props('name'))).toEqual(['reset', 'asc']);

    await startTrigger.trigger('click');
    expect(startMenu.isVisible()).toBe(true);
    expect(startTrigger.attributes('aria-expanded')).toBe('true');
    const startOptions = startMenu.findAll('.filter__options-option');
    expect(startOptions).toHaveLength(2);
    expect(startOptions[0].classes()).toContain('active');
    expect(startMenu.find('.options__used').exists()).toBe(false);
    await startOptions[0].trigger('click');
    expect(startMenu.isVisible()).toBe(false);
    expect(fetchPersonalTasks).toHaveBeenCalledTimes(1);

    await startTrigger.trigger('click');
    await dueTrigger.trigger('click');
    expect(startMenu.isVisible()).toBe(false);
    expect(dueMenu.isVisible()).toBe(true);
    const dueOptions = dueMenu.findAll('.filter__options-option');
    expect(dueOptions).toHaveLength(2);
    await dueOptions[1].trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(fetchPersonalTasks).toHaveBeenNthCalledWith(
      2,
      'created',
      0,
      50,
      [],
      {
        field: 'dueDate',
        descending: true
      },
      null
    );
    expect(dueTrigger.attributes('aria-expanded')).toBe('false');
    expect(wrapper.get('details').attributes('open')).toBeDefined();
    expect(document.activeElement).toBe(dueTrigger.element);

    await dueTrigger.trigger('click');
    expect(dueOptions[1].classes()).toContain('active');
    expect(dueMenu.find('.options__used').exists()).toBe(false);
    expect(sortIcons.map(icon => icon.props('name'))).toEqual([
      'desc',
      'reset'
    ]);
    await dueOptions[1].trigger('keydown', { key: 'Escape' });
    expect(dueMenu.isVisible()).toBe(false);
    expect(document.activeElement).toBe(dueTrigger.element);
    expect(fetchPersonalTasks).toHaveBeenCalledTimes(2);

    const columnFilter = wrapper
      .findAllComponents(BaseFilter)
      .find(
        filter =>
          filter.props('dataTestid') ===
          'ProjectsPage-Tasks-created-ColumnFilter'
      )!;
    expect(columnFilter.props('options')).toEqual([
      { key: '42', value: 'Работа · ERP / Доска' }
    ]);
    columnFilter.vm.$emit('change', '42');
    await flushPromises();
    expect(fetchPersonalTasks).toHaveBeenLastCalledWith(
      'created',
      0,
      50,
      [],
      { field: 'dueDate', descending: true },
      42
    );
    columnFilter.vm.$emit('change', '');
    await flushPromises();
    expect(fetchPersonalTasks).toHaveBeenLastCalledWith(
      'created',
      0,
      50,
      [],
      { field: 'dueDate', descending: true },
      null
    );
  });
});
