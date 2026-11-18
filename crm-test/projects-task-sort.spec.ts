import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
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
      data: { items: [], offset: 0, total: 0, hasMore: false }
    });
    const wrapper = mount(ProjectsTasksSection, {
      attachTo: document.body,
      props: { scope: 'created', title: 'Задачи, созданные мной' }
    });
    const trigger = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-Sort"]'
    );
    const menu = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-SortMenu-OptionsList"]'
    );
    const startTrigger = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-StartDateSort"]'
    );
    const startMenu = wrapper.get(
      '[data-testid="ProjectsPage-Tasks-created-StartDateSortMenu-OptionsList"]'
    );
    await flushPromises();

    await trigger.trigger('click');
    expect(menu.isVisible()).toBe(true);
    expect(trigger.attributes('aria-expanded')).toBe('true');
    const options = menu.findAll('button');
    expect(options).toHaveLength(2);
    expect(options[0].attributes('aria-pressed')).toBe('true');
    await options[0].trigger('click');
    expect(menu.isVisible()).toBe(false);
    expect(fetchPersonalTasks).toHaveBeenCalledTimes(1);

    await trigger.trigger('click');
    await startTrigger.trigger('click');
    expect(menu.isVisible()).toBe(false);
    expect(startMenu.isVisible()).toBe(true);
    const startOptions = startMenu.findAll('button');
    expect(startOptions).toHaveLength(2);
    await startOptions[1].trigger('click');
    await flushPromises();
    expect(fetchPersonalTasks).toHaveBeenNthCalledWith(
      2,
      'created',
      0,
      50,
      [],
      {
        field: 'startDate',
        descending: true
      }
    );
    expect(startTrigger.attributes('aria-expanded')).toBe('false');
    expect(wrapper.get('details').attributes('open')).toBeDefined();
    expect(document.activeElement).toBe(startTrigger.element);

    await startTrigger.trigger('click');
    expect(startOptions[1].attributes('aria-pressed')).toBe('true');
    expect(options[0].attributes('aria-pressed')).toBe('false');
    await startOptions[1].trigger('keydown', { key: 'Escape' });
    expect(startMenu.isVisible()).toBe(false);
    expect(document.activeElement).toBe(startTrigger.element);
    expect(fetchPersonalTasks).toHaveBeenCalledTimes(2);
  });
});
