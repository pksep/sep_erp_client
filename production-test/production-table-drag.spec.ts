import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount
} from '@vue/test-utils';
import Draggable from 'vuedraggable';
import { createMemoryHistory, createRouter } from 'vue-router';
import { defineComponent, h, nextTick, reactive, ref, type VNode } from 'vue';
import {
  IzdType,
  ProductionOperationType,
  ProductionTaskSchema,
  StockOrderType,
  WorkStartCalcType,
  type ProductionTaskListItemZodType
} from '@pksep/zod-shared';
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import type { IExecutiveContentItem } from '@/components/ProductionTask/interface';
import { usePermissionsStore } from '@/stores/permissions';
import { ProductTypeEnum } from '@/utils/enums';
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

/** Создаёт допустимую автоматическую позицию очереди сотрудника. */
const userPosition = (id: number): IExecutiveContentItem => ({
  id,
  numberTask: String(id),
  dateExecution: '',
  type: IzdType.cbed,
  typeLabel: ProductTypeEnum.cbed,
  entityId: id,
  productionOperationType: ProductionOperationType.assembly,
  shipmentId: id,
  idxByCurrentUser: id,
  designation: String(id),
  name: `Позиция ${id}`,
  dateShipment: '',
  countByProductionTask: 1,
  remaining: 1,
  transferableQuantity: 0,
  parentProductionTaskId: null,
  timeToPrepare: '',
  operation: 0,
  operationArr: [],
  productionTaskId: id,
  operationPosId: id,
  productionOperationpositionId: id,
  operationPositionId: id,
  workStartCalcType: WorkStartCalcType.automatic,
  startTime: '',
  deltaTime: '',
  marks: []
});

describe('перенос в общем списке производственных заданий', (): void => {
  it.each(['tasks', 'user'])(
    '%s: продолжает удерживаемый перенос после повторного рендера таблицы',
    async mode => {
      vi.useFakeTimers();
      const items = [task(11), task(12), task(13)];
      const positions = [userPosition(11), userPosition(12), userPosition(13)];
      usePermissionsStore().$patch({
        _available: true,
        _permissionKeys: ['production.tasks:view', 'production.tasks:update']
      });
      const options = {
        attachTo: document.body,
        global: {
          stubs,
          plugins: [
            createRouter({
              history: createMemoryHistory(),
              routes: [{ path: '/', component: { render: (): null => null } }]
            })
          ],
          directives: { 'permission-disabled': {}, 'number-colored': {} }
        }
      };
      const wrapper =
        mode === 'tasks'
          ? shallowMount(TaskTable, {
              ...options,
              props: { productionTasks: items, showStatus: false }
            })
          : shallowMount(ExecutiveContent, {
              ...options,
              props: {
                positions,
                selectedColumns: new Set(),
                sortArr: [],
                resourceQueueEnabled: true
              }
            });
      const draggable = wrapper.findComponent(Draggable);
      const body = draggable.element;
      const sourceHandle =
        mode === 'user'
          ? draggable.get('.drag-handle_active').element
          : draggable.get('.task-table__row_draggable').element;
      const rows = Array.from(body.children).filter(
        (element): element is HTMLElement => element instanceof HTMLElement
      );
      const elementFromPoint = Object.getOwnPropertyDescriptor(
        document,
        'elementFromPoint'
      );

      // Sortable читает живую геометрию DOM, включая перестановки до mouseup.
      if (mode === 'user') {
        const viewport = wrapper.get('.executive-table').element;
        vi.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(
          new DOMRect(100, 100, 600, 500)
        );
        vi.spyOn(
          wrapper.get('.executive-table__row_result').element,
          'getBoundingClientRect'
        ).mockReturnValue(new DOMRect(100, 580, 600, 20));
      }
      for (const row of rows) {
        vi.spyOn(row, 'getBoundingClientRect').mockImplementation(
          (): DOMRect =>
            new DOMRect(
              100,
              100 + Array.from(body.children).indexOf(row) * 80,
              600,
              80
            )
        );
      }
      Object.defineProperty(document, 'elementFromPoint', {
        configurable: true,
        value: (_x: number, y: number): Element | null => {
          const row = rows.find(element => {
            const bounds = element.getBoundingClientRect();

            return y > bounds.top && y < bounds.bottom;
          });

          return row?.firstElementChild ?? null;
        }
      });
      const hasPointerEvents = typeof window.PointerEvent === 'function';

      /** Продолжает тот же жест без отпускания кнопки мыши. */
      const move = async (clientY: number): Promise<void> => {
        document.dispatchEvent(
          new MouseEvent(hasPointerEvents ? 'pointermove' : 'mousemove', {
            buttons: 1,
            clientX: 120,
            clientY,
            bubbles: true,
            cancelable: true
          })
        );
        await vi.advanceTimersByTimeAsync(60);
        await nextTick();
      };

      try {
        sourceHandle.dispatchEvent(
          new MouseEvent(hasPointerEvents ? 'pointerdown' : 'mousedown', {
            button: 0,
            buttons: 1,
            clientX: 120,
            clientY: 130,
            bubbles: true,
            cancelable: true
          })
        );
        await move(145);
        await move(230);
        expect(Array.from(body.children).indexOf(rows[0])).toBe(1);

        // Обновление Vue не должно превратить исходную группу в чужую для Sortable.
        await wrapper.setProps({ searchValue: 'Обновление во время переноса' });
        await move(310);
        expect(Array.from(body.children).indexOf(rows[0])).toBe(2);
        expect(wrapper.emitted('reorder-production-tasks')).toBeUndefined();

        document.dispatchEvent(
          new MouseEvent('mouseup', {
            bubbles: true,
            clientX: 120,
            clientY: 310
          })
        );
        await vi.advanceTimersByTimeAsync(60);
        await nextTick();
        expect(
          wrapper.emitted(
            mode === 'tasks'
              ? 'reorder-production-tasks'
              : 'resource-queue-move'
          )
        ).toEqual([
          [
            mode === 'tasks'
              ? {
                  sourceProductionTaskId: 11,
                  targetProductionTaskId: 13,
                  placement: 'after'
                }
              : {
                  source: { operationPositionId: 11, assignmentId: null },
                  target: { operationPositionId: 13, assignmentId: null },
                  placement: 'after',
                  order: [12, 13, 11].map(operationPositionId => ({
                    operationPositionId,
                    assignmentId: null
                  }))
                }
          ]
        ]);
        expect(items.map(item => item.id)).toEqual([11, 12, 13]);
        expect(positions.map(item => item.id)).toEqual([11, 12, 13]);
      } finally {
        wrapper.unmount();
        if (elementFromPoint)
          Object.defineProperty(document, 'elementFromPoint', elementFromPoint);
        else Reflect.deleteProperty(document, 'elementFromPoint');
        vi.restoreAllMocks();
        vi.useRealTimers();
      }
    }
  );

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
