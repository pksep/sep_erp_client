import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { reactive } from 'vue';
import { BaseFilter, InputNumber, Textarea } from '@pksep/yui';
import ModalTaskTime from '@/views/TaskBoard/ModalTaskTime.vue';

const fixture = vi.hoisted(() => ({ store: vi.fn() }));

vi.mock('@/stores/task-board-projects', () => ({
  useTaskBoardProjectsStore: () => fixture.store()
}));

enableAutoUnmount(afterEach);

const users = [7, 19].map(id => ({
  key: String(id),
  value: `Сотрудник ${id}`,
  fullName: `Сотрудник ${id}`,
  hint: String(id),
  serviceNumber: `00${id}`,
  image: null
}));

beforeEach((): void => {
  fixture.store.mockReturnValue(
    reactive({
      currentBoardUserId: '7',
      usersOptions: users,
      loadUsers: vi.fn()
    })
  );
});

describe('Time entry employee selection', () => {
  it('defaults to the Board self ID and emits the chosen employee with duration and comment', async (): Promise<void> => {
    const wrapper = mount(ModalTaskTime, {
      props: { open: true },
      global: { directives: { 'permission-disabled': {} } }
    });
    await flushPromises();
    expect(wrapper.getComponent(BaseFilter).props('modelValue')).toBe('7');
    wrapper.getComponent(BaseFilter).vm.$emit('update:modelValue', '19');
    wrapper.findAllComponents(InputNumber)[0].vm.$emit('update:modelValue', 1);
    wrapper.findAllComponents(InputNumber)[1].vm.$emit('update:modelValue', 15);
    wrapper
      .getComponent(Textarea)
      .vm.$emit('update:modelValue', '  Помощь коллеге  ');
    await flushPromises();
    await wrapper.get('[data-testid="ModalTaskTime-SaveBtn"]').trigger('click');
    expect(wrapper.emitted('unmount-save')).toEqual([
      [{ userId: 19, durationMinutes: 75, comment: 'Помощь коллеге' }]
    ]);
  });

  it('prevents unknown employees and zero duration, resets to self when reopened', async (): Promise<void> => {
    const wrapper = mount(ModalTaskTime, {
      props: { open: true },
      global: { directives: { 'permission-disabled': {} } }
    });
    await flushPromises();
    expect(
      wrapper
        .get('[data-testid="ModalTaskTime-SaveBtn"]')
        .attributes('disabled')
    ).toBeDefined();
    wrapper.findAllComponents(InputNumber)[1].vm.$emit('update:modelValue', 30);
    wrapper.getComponent(BaseFilter).vm.$emit('update:modelValue', '999');
    await flushPromises();
    expect(
      wrapper
        .get('[data-testid="ModalTaskTime-SaveBtn"]')
        .attributes('disabled')
    ).toBeDefined();
    await wrapper.setProps({ open: false });
    await wrapper.setProps({ open: true });
    expect(wrapper.getComponent(BaseFilter).props('modelValue')).toBe('7');
    expect(wrapper.findAllComponents(InputNumber)[1].props('modelValue')).toBe(
      0
    );
    expect(wrapper.emitted('unmount-save')).toBeUndefined();
  });

  it('keeps project members as options and does not expose the full directory in a task', async (): Promise<void> => {
    const wrapper = mount(ModalTaskTime, {
      props: { open: true, users: [users[0]] },
      global: { directives: { 'permission-disabled': {} } }
    });
    expect(wrapper.getComponent(BaseFilter).props('options')).toEqual([
      users[0]
    ]);
  });

  it('uses the dedicated create permission for standalone entries', async (): Promise<void> => {
    const bindings: unknown[] = [];
    mount(ModalTaskTime, {
      props: { open: true, standalone: true },
      global: {
        directives: {
          'permission-disabled': {
            mounted: (_element, binding): void => {
              bindings.push(binding.value);
            }
          }
        }
      }
    });
    await flushPromises();
    expect(bindings).toContainEqual({
      resource: 'general.time-tracking',
      action: 'create'
    });
  });
});
