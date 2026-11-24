import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount
} from '@vue/test-utils';
import Draggable from 'vuedraggable';
import { defineComponent, h, nextTick, reactive, ref, type VNode } from 'vue';
import {
  IzdType,
  ProductionTaskSchema,
  StockOrderType,
  type ProductionTaskListItemZodType
} from '@pksep/zod-shared';
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';

const api = vi.hoisted(() => ({ fetchGetTechProcess: vi.fn() }));

vi.mock('@/api/tech-process', () => ({ default: (): object => api }));
enableAutoUnmount(afterEach);

const stubs = {
  Draggable: false,
  ModalRight: { template: '<div><slot/></div>' },
  YTable: defineComponent({
    name: 'YTable',
    setup(_props, { slots, expose }): () => VNode {
      const scroll = ref<HTMLElement | null>(null);
      expose({ scrollWrapperRef: reactive({ slotRef: scroll }) });

      return (): VNode =>
        h('div', { ref: scroll }, [
          h('table', [
            slots.head?.(),
            slots['body-group']?.(),
            h('tbody', slots.body?.())
          ])
        ]);
    }
  }),
  YTableRow: { template: '<tr><slot/></tr>' },
  YTableTd: { template: '<td><slot/></td>' }
};

/** Создаёт строку списка через действующую схему производственного задания. */
const task = (id: number, ban = false): ProductionTaskListItemZodType => ({
  ...ProductionTaskSchema.parse({
    id,
    ban,
    global_order_index: id,
    due_data: new Date(2026, 10, 24),
    working_type: StockOrderType.ass,
    details_filters: {}
  }),
  id
});

describe('перенос в общем списке производственных заданий', (): void => {
  it.each([
    { oldIndex: 0, newIndex: 2, source: 11, target: 13, placement: 'after' },
    { oldIndex: 2, newIndex: 0, source: 13, target: 11, placement: 'before' }
  ])(
    'сохраняет контракт $placement и исходный список до ответа сервера',
    async scenario => {
      const items = [task(11), task(12), task(13)];
      const wrapper = shallowMount(TaskTable, {
        props: { productionTasks: items, showStatus: false },
        global: {
          stubs,
          directives: { 'permission-disabled': {}, 'number-colored': {} }
        }
      });
      wrapper.findComponent(Draggable).vm.$emit('change', {
        moved: {
          oldIndex: scenario.oldIndex,
          newIndex: scenario.newIndex,
          element: items[scenario.oldIndex]
        }
      });
      await flushPromises();

      expect(wrapper.emitted('reorder-production-tasks')).toEqual([
        [
          {
            sourceProductionTaskId: scenario.source,
            targetProductionTaskId: scenario.target,
            placement: scenario.placement
          }
        ]
      ]);
      expect(items.map(item => item.id)).toEqual([11, 12, 13]);
    }
  );

  it('запрещает архивный источник, архивную цель и перенос в таблице выбора', async (): Promise<void> => {
    const active = task(11);
    const archived = task(12, true);
    const wrapper = shallowMount(TaskTable, {
      props: { productionTasks: [active, archived], showStatus: false },
      global: {
        stubs,
        directives: { 'permission-disabled': {}, 'number-colored': {} }
      }
    });
    const draggable = wrapper.findComponent(Draggable);
    const canMove = draggable.props('move');

    expect(
      canMove({
        draggedContext: { element: active },
        relatedContext: { element: archived }
      })
    ).toBe(false);
    expect(
      canMove({
        draggedContext: { element: archived },
        relatedContext: { element: active }
      })
    ).toBe(false);
    draggable.vm.$emit('change', {
      moved: { oldIndex: 0, newIndex: 1, element: active }
    });
    await flushPromises();
    expect(wrapper.emitted('reorder-production-tasks')).toBeUndefined();

    await wrapper.setProps({
      inModal: true,
      productionTasks: [active, task(13)]
    });
    expect(draggable.vm.$attrs.disabled).toBe(true);
    draggable.vm.$emit('change', {
      moved: { oldIndex: 0, newIndex: 1, element: active }
    });
    await flushPromises();
    expect(wrapper.emitted('reorder-production-tasks')).toBeUndefined();
  });

  it('сохраняет выбор строки и отделяет строку пагинации от сортируемых ПЗ', async (): Promise<void> => {
    const items = [task(11), task(12)];
    const wrapper = shallowMount(TaskTable, {
      props: { productionTasks: items, showStatus: false, isPaginating: true },
      global: {
        stubs,
        directives: { 'permission-disabled': {}, 'number-colored': {} }
      }
    });
    await wrapper.find('[data-testid="TaskTable-Tbody-Tr"]').trigger('click');
    expect(wrapper.emitted('unmount-click')?.[0]).toEqual([items[0]]);
    expect(wrapper.findComponent(Draggable).props('modelValue')).toEqual(items);
    expect(
      wrapper
        .findComponent(Draggable)
        .find('[data-testid="TaskTable-Tbody-PaginationSkeletonRow"]')
        .exists()
    ).toBe(false);
    expect(
      wrapper
        .find('[data-testid="TaskTable-Tbody-PaginationSkeletonRow"]')
        .exists()
    ).toBe(true);

    await wrapper.setProps({ isLoading: true });
    expect(wrapper.findComponent(Draggable).exists()).toBe(false);
    expect(
      wrapper.findAll('[data-testid="TaskTable-Tbody-SkeletonRow"]')
    ).toHaveLength(25);
  });
});

describe('подключение переноса к выбранным позициям и техпроцессу', (): void => {
  it('включает новое поведение CommonTable только при разрешённом изменении порядка', async (): Promise<void> => {
    const wrapper = shallowMount(CommonTable, {
      props: {
        items: [],
        typeWorking: StockOrderType.ass,
        changePrioryIdx: false
      },
      global: {
        stubs,
        directives: { 'permission-disabled': {}, 'number-colored': {} }
      }
    });
    expect(
      wrapper.findComponent(Draggable).vm.$attrs.forceFallback
    ).toBeUndefined();
    await wrapper.setProps({ changePrioryIdx: true });
    expect(wrapper.findComponent(Draggable).vm.$attrs.forceFallback).toBe(true);
  });

  it('сохраняет защиту первой операции сборки и права редактирования техпроцесса', async (): Promise<void> => {
    api.fetchGetTechProcess.mockResolvedValue({
      operations: [],
      description: '',
      isCanUpdated: true
    });
    const wrapper = shallowMount(ModalTechProcess, {
      props: { open: true, techProcessId: 31, entityType: IzdType.cbed },
      global: {
        stubs,
        directives: { 'permission-disabled': {}, 'number-colored': {} }
      }
    });
    await flushPromises();
    const draggable = wrapper.findComponent(Draggable);
    const canMove = draggable.props('move');
    expect(draggable.vm.$attrs.forceFallback).toBe(true);
    expect(
      canMove({ draggedContext: { index: 0 }, relatedContext: { index: 1 } })
    ).toBe(false);
    expect(
      canMove({ draggedContext: { index: 1 }, relatedContext: { index: 0 } })
    ).toBe(false);
    expect(
      canMove({ draggedContext: { index: 1 }, relatedContext: { index: 2 } })
    ).toBe(true);
    await wrapper.setProps({ entityType: IzdType.detal });
    expect(
      canMove({ draggedContext: { index: 0 }, relatedContext: { index: 1 } })
    ).toBe(true);

    await wrapper.setProps({ open: false });
    expect(draggable.vm.$attrs.forceFallback).toBeUndefined();
  });
});

describe('пагинация при отмене переноса', (): void => {
  it.each(['tasks', 'common'])(
    '$0: не подгружает данные при захвате, отмене и возврате прокрутки',
    async mode => {
      vi.useFakeTimers();
      const global = {
        stubs,
        directives: { 'permission-disabled': {}, 'number-colored': {} }
      };
      const wrapper =
        mode === 'tasks'
          ? shallowMount(TaskTable, {
              props: { productionTasks: [task(11)], showStatus: false },
              global
            })
          : shallowMount(CommonTable, {
              props: {
                items: [
                  {
                    id: 11,
                    entity: { name: 'Позиция' },
                    myQuantity: 1,
                    isSelected: true,
                    maxAvailable: 1
                  }
                ],
                typeWorking: StockOrderType.ass,
                changePrioryIdx: true,
                deletePosition: true
              },
              global
            });

      try {
        await nextTick();
        const table = wrapper.findComponent({ name: 'YTable' });
        const row = wrapper.findComponent(Draggable).get('tr').element;
        const scrollEvent = new Event('scroll');
        row.dispatchEvent(
          Object.assign(new Event('choose', { bubbles: true }), {
            item: row,
            oldIndex: 0
          })
        );
        table.vm.$emit('unmount-scroll', scrollEvent);
        table.vm.$emit('unmount-paginate', true);
        expect(
          wrapper.emitted(mode === 'tasks' ? 'unmount-scroll' : 'scroll')
        ).toBeUndefined();
        expect(wrapper.emitted('unmount-paginate')).toBeUndefined();

        document.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Escape',
            bubbles: true,
            cancelable: true
          })
        );
        await nextTick();
        table.vm.$emit('unmount-scroll', scrollEvent);
        table.vm.$emit('unmount-paginate', true);
        expect(
          wrapper.emitted(mode === 'tasks' ? 'unmount-scroll' : 'scroll')
        ).toBeUndefined();
        expect(wrapper.emitted('unmount-paginate')).toBeUndefined();
        expect(wrapper.findComponent(Draggable).get('tr').element).toBe(row);

        window.dispatchEvent(new MouseEvent('mouseup'));
        await vi.advanceTimersByTimeAsync(60);
        table.vm.$emit('unmount-scroll', scrollEvent);
        expect(
          wrapper.emitted(mode === 'tasks' ? 'unmount-scroll' : 'scroll')
        ).toEqual([[scrollEvent]]);
        if (mode === 'tasks') {
          table.vm.$emit('unmount-paginate', true);
          expect(wrapper.emitted('unmount-paginate')).toEqual([[true]]);
        }
      } finally {
        wrapper.unmount();
        vi.useRealTimers();
      }
    }
  );
});
