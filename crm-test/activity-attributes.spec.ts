import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, type VNode } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { crmCatalog, type CrmField } from '@pksep/crm-contracts';
import CrmComments from '@/views/CRM/CrmComments.vue';
import CrmHistoryFeed from '@/views/CRM/CrmHistoryFeed.vue';
import CrmAttributeControl from '@/views/CRM/CrmAttributeControl.vue';
import TaskComments from '@/views/TaskBoard/TaskComments.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import TaskHistory from '@/views/TaskBoard/TaskHistory.vue';
import ModalTaskTime from '@/views/TaskBoard/ModalTaskTime.vue';
import { useCommentEntityStore } from '@/stores/comment-entity';

const {
  refresh,
  historyRequest,
  fetchTaskTimeEntries,
  createTaskTimeEntry,
  markTaskRead,
  commentState
} = vi.hoisted(() => ({
  refresh: vi.fn(),
  historyRequest: vi.fn(),
  fetchTaskTimeEntries: vi.fn(),
  createTaskTimeEntry: vi.fn(),
  markTaskRead: vi.fn(),
  commentState: {
    getCommentEntities: [{ id: 'existing', replies_count: 0, replies: [] }],
    _commentEntityContextKey: 'tasks:64'
  }
}));

vi.mock('@/stores/comment-entity', async () => {
  const { reactive } = await import('vue');
  const store = reactive({ refreshCommentEntities: refresh, ...commentState });

  return { useCommentEntityStore: () => store };
});
vi.mock('@/stores/task-comment-counters', () => ({
  useTaskCommentCountersStore: () => ({ markTaskRead })
}));
vi.mock('@/api/board', () => ({
  default: () => ({
    getTaskHistory: historyRequest,
    fetchTaskTimeEntries,
    createTaskTimeEntry
  })
}));
vi.mock('@/components/Comments/CommentsPanel.vue', async () => {
  const { defineComponent, h, ref } = await import('vue');

  return {
    default: defineComponent({
      inheritAttrs: false,
      props: ['entityId', 'entityType', 'readOnly'],
      setup(props): () => VNode {
        const draft = ref('');

        return (): VNode =>
          h('input', {
            'data-testid': 'NativeCommentDraft',
            'data-entity-type': props.entityType,
            'data-entity-id': props.entityId,
            readonly: props.readOnly,
            value: draft.value,
            onInput: (event: Event): void => {
              if (event.target instanceof HTMLInputElement)
                draft.value = event.target.value;
            }
          });
      }
    })
  };
});

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

/** Берёт настройки полей из того же контракта, который обслуживает сервер. */
function field(name: string): CrmField {
  const result = crmCatalog.modules
    .find(item => item.id === 'Potentials')
    ?.fields.find(item => item.name === name);
  if (!result) throw new Error(`Missing field ${name}`);

  return result;
}

/** Открывает блок с настоящим переключателем Проектов в контексте CRM. */
async function activity(): Promise<ReturnType<typeof mount>> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/crm/deals', component: { render: (): null => null } }]
  });
  await router.push('/crm/deals?deal=64');
  await router.isReady();

  return mount(CrmComments, {
    props: { recordId: 64, editable: true },
    slots: {
      history: defineComponent({
        render: (): VNode =>
          h('div', { 'data-testid': 'HistorySlot' }, 'Сумма: 10 → 20')
      })
    },
    global: { plugins: [router] }
  });
}

describe('CRM project attributes and activity', () => {
  it('uses project tabs, preserves the comment draft through history, and keeps CRM entity isolation', async (): Promise<void> => {
    const wrapper = await activity();
    useCommentEntityStore().getCommentEntities[0].replies_count++;
    await flushPromises();
    expect(markTaskRead).not.toHaveBeenCalled();
    const comments = wrapper.getComponent(TaskComments);
    expect(comments.props('showTime')).toBe(false);
    expect(wrapper.text()).not.toContain('Время');
    expect(fetchTaskTimeEntries).not.toHaveBeenCalled();
    const draft = wrapper.get('[data-testid="NativeCommentDraft"]');
    await draft.setValue('Несохранённый комментарий');
    expect(draft.attributes('data-entity-type')).toBe(
      ActionEntityTypes.crm_deal
    );
    expect(draft.attributes('data-entity-id')).toBe('64');
    const switchComponent = comments.findComponent({ name: 'Switch' });
    expect(switchComponent.exists()).toBe(true);
    switchComponent.vm.$emit('change', { value: 'История' });
    await flushPromises();
    expect(wrapper.find('[data-testid="HistorySlot"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="NativeCommentDraft"]').exists()).toBe(
      false
    );
    switchComponent.vm.$emit('change', { value: 'Комментарии' });
    await flushPromises();
    expect(wrapper.get('[data-testid="NativeCommentDraft"]').element).toBe(
      draft.element
    );
    expect((draft.element as HTMLInputElement).value).toBe(
      'Несохранённый комментарий'
    );
    expect(historyRequest).not.toHaveBeenCalled();
  });

  it('preserves the original task tabs and displays the CRM history through the native event feed without a board request', async (): Promise<void> => {
    const wrapper = mount(CrmHistoryFeed, {
      props: {
        recordId: 64,
        entries: [
          {
            id: 1,
            createdAt: '2026-10-19T12:00:00Z',
            actorLabel: 'Анна',
            lines: ['Сумма: 10 → 20']
          }
        ]
      }
    });
    await flushPromises();
    expect(wrapper.findComponent(TaskHistory).exists()).toBe(true);
    expect(wrapper.text()).toContain('Анна');
    expect(wrapper.text()).toContain('Сумма: 10 → 20');
    expect(historyRequest).not.toHaveBeenCalled();
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { render: (): null => null } }]
    });
    await router.push('/');
    const original = mount(TaskComments, { global: { plugins: [router] } });
    expect(original.text()).toContain('Время');
    expect(original.props('entityType')).toBe(ActionEntityTypes.tasks);
  });

  it('shows the full task time before switching tabs and updates it after saving', async (): Promise<void> => {
    const entry = {
      id: 2,
      actor: { login: 'Анна' },
      createdAt: '2026-11-17T16:00:00Z',
      durationMinutes: 60
    };
    fetchTaskTimeEntries.mockResolvedValueOnce({
      ok: true,
      data: { items: [entry], nextCursor: 2, totalMinutes: 350 }
    });
    createTaskTimeEntry.mockResolvedValueOnce({
      ok: true,
      data: { ...entry, id: 3, durationMinutes: 15 }
    });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { render: (): null => null } }]
    });
    await router.push('/?task=64');
    const wrapper = mount(TaskComments, {
      attachTo: document.body,
      props: { taskId: 64 },
      global: {
        plugins: [router],
        stubs: { ModalTaskTime: true },
        directives: { 'permission-disabled': {} }
      }
    });
    await flushPromises();

    const timeTab = wrapper.get('[data-testid="TaskComments-Switch-Item2"]');
    expect(timeTab.text()).toBe('Время (5ч 50м)');
    expect(wrapper.get('[data-testid="NativeCommentDraft"]').isVisible()).toBe(
      true
    );
    expect(wrapper.get('[data-testid="TaskComments-Time"]').isVisible()).toBe(
      false
    );

    await timeTab.trigger('click');
    expect(wrapper.get('[data-testid="TaskComments-Time"]').isVisible()).toBe(
      true
    );
    expect(fetchTaskTimeEntries).toHaveBeenCalledTimes(1);
    expect(fetchTaskTimeEntries).toHaveBeenCalledWith(64, null);
    await wrapper
      .get('[data-testid="TaskComments-Time-AddBtn"]')
      .trigger('click');
    wrapper.getComponent(ModalTaskTime).vm.$emit('unmount-save', {
      durationMinutes: 15
    });
    await flushPromises();

    expect(timeTab.text()).toBe('Время (6ч 5м)');
    expect(timeTab.classes()).toContain('switch-yui-kit-active');
    expect(
      wrapper.get('[data-testid="TaskComments-Time-Item-3"]').isVisible()
    ).toBe(true);
  });

  it('changes a stage through the real project tag picker and prevents clearing a required stage', async (): Promise<void> => {
    const stage = field('sales_stage');
    const wrapper = mount(CrmAttributeControl, {
      props: {
        field: stage,
        modelValue: 'Prospecting',
        options: stage.options || []
      }
    });
    const tags = wrapper.getComponent(TaskTagsSelect);
    await tags.get('button').trigger('click');
    const selected = tags
      .findAll('li')
      .find(item => item.text() === 'Закрыта удачно');
    if (!selected) throw new Error('Missing stage');
    await selected.trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Closed Won']);
    tags.vm.$emit('update:modelValue', []);
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
  });

  it('preserves the ordinary project multi-tag selection and clearing defaults', async (): Promise<void> => {
    const wrapper = mount(TaskTagsSelect, {
      props: {
        modelValue: ['one'],
        options: [
          { value: 'one', label: 'Первый', color: 'blue', bg: 'white' },
          { value: 'two', label: 'Второй', color: 'blue', bg: 'white' }
        ]
      }
    });
    await wrapper.get('button').trigger('click');
    await wrapper.get('[data-testid="TagsSelect-Option-two"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['one', 'two']]);
    await wrapper.setProps({ modelValue: ['one', 'two'] });
    await wrapper.get('.tags-select__mini-remove').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['one']]);
    await wrapper.get('.tags-select__clear').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[2]).toEqual([[]]);
  });

  it('keeps a single owner and uses the ERP reference picker without changing readonly values', async (): Promise<void> => {
    const wrapper = mount(CrmAttributeControl, {
      props: {
        field: field('assigned_user_id'),
        modelValue: '17',
        options: [
          { value: '17', label: 'Анна' },
          { value: '18', label: 'Иван' }
        ]
      }
    });
    wrapper
      .getComponent(BoardUserFilter)
      .vm.$emit('update:modelValue', ['17', '18']);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['18']);
    await wrapper.setProps({
      field: field('related_to'),
      modelValue: '100',
      options: [{ value: '100', label: 'Контакт' }]
    });
    await wrapper.getComponent(TaskTagsSelect).get('button').trigger('click');
    expect(wrapper.emitted('pick')).toHaveLength(1);
    expect(wrapper.find('.tags-select__dropdown').exists()).toBe(false);
    await wrapper.setProps({ disabled: true });
    wrapper.getComponent(TaskTagsSelect).vm.$emit('update:modelValue', ['101']);
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
  });

  it('keeps calendar days in the CRM contract format and respects readonly dates', async (): Promise<void> => {
    const wrapper = mount(CrmAttributeControl, {
      props: { field: field('cf_935'), modelValue: '2026-10-08', options: [] }
    });
    const calendar = wrapper.findComponent({ name: 'Calendar' });
    expect(calendar.exists()).toBe(true);
    const selected = calendar.props('setDate') as Date;
    expect([
      selected.getFullYear(),
      selected.getMonth(),
      selected.getDate()
    ]).toEqual([2026, 9, 8]);
    calendar.vm.$emit('change', new Date(2026, 9, 20));
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['2026-10-20']);
    await wrapper.setProps({ disabled: true });
    calendar.vm.$emit('change', new Date(2026, 9, 21));
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
  });
});
