import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, shallowMount } from '@vue/test-utils';
import Draggable from 'vuedraggable';
import { StockOrderType, WorkingItemType } from '@pksep/zod-shared';
import FamilyTable from '@/components/Production/ProductionTaskFamilyPositionTable.vue';
import TableSettings from '@/UI/Table/TableSettings.vue';
import type { IProductionTaskFamilyPositionRow } from '@/components/Production/interface';

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.useRealTimers();
});

const global = {
  directives: { 'permission-disabled': {}, 'number-colored': {} },
  stubs: {
    Draggable: false,
    draggableComponent: false,
    YTable: { template: '<table><slot name="body-group"/></table>' },
    YTableRow: { template: '<tr><slot/></tr>' },
    YTableTd: { template: '<td><slot/></td>' },
    teleport: true
  }
};

/** Создаёт независимую позицию семейства с идентификатором родительского ПЗ. */
const row = (
  id: number,
  productionTaskId = 41
): IProductionTaskFamilyPositionRow => ({
  id: String(id),
  entityPositionId: id,
  productionTaskId,
  entityId: id,
  entityType: WorkingItemType.detal,
  stockOrderType: StockOrderType.metall,
  stockOrderId: id,
  idx: id,
  name: `Позиция ${id}`,
  image: '',
  designation: String(id),
  numberOrder: '',
  dateShipment: '',
  ordered: 1,
  planedByProductionTask: 1,
  accessPlaned: 1,
  operations: 1,
  readness: 0,
  deficit: 0,
  timeToProduction: '',
  myQuantity: 1,
  initialMyQuantity: 1,
  timeToProductionMyQuantity: '',
  ownTimeToProductionMyQuantity: '',
  isQuantityEditable: true,
  parentProductionTaskId: null,
  subtaskNumber: null,
  subtaskOrder: null,
  transferableQuantity: 1,
  children: []
});

describe('остальные таблицы с общим переносом', (): void => {
  it('выделяет только родителей по типу и каталожному id, сохраняя рамку после переноса', async (): Promise<void> => {
    const items = [
      row(1),
      { ...row(2), entityId: 1, entityType: WorkingItemType.cbed },
      row(3)
    ];
    const wrapper = shallowMount(FamilyTable, {
      props: {
        items,
        highlightedParents: [{ entityId: 1, entityType: 'cbed' }]
      },
      global
    });
    expect(
      wrapper
        .findAll('tbody > tr')
        .map(item => item.classes().includes('production-task-parent-row'))
    ).toEqual([false, true, false]);

    wrapper.findComponent(Draggable).vm.$emit('change', {
      moved: { element: items[1], oldIndex: 1, newIndex: 0 }
    });
    await wrapper.vm.$nextTick();
    expect(
      wrapper
        .findAll('tbody > tr')
        .map(item => item.classes().includes('production-task-parent-row'))
    ).toEqual([true, false, false]);

    await wrapper.setProps({ highlightedParents: [] });
    expect(wrapper.findAll('.production-task-parent-row')).toHaveLength(0);
    expect(items.map(item => item.entityPositionId)).toEqual([1, 2, 3]);
  });

  it.each(['button', 'svg'])(
    'переносит всю позицию при захвате %s и блокирует нативный перенос значка',
    async (target): Promise<void> => {
      vi.useFakeTimers();
      const items = [row(1), row(2)];
      const wrapper = shallowMount(FamilyTable, {
        props: { items },
        attachTo: document.body,
        global: {
          ...global,
          stubs: {
            ...global.stubs,
            YIcon: { template: '<svg><circle cx="8" cy="8" r="2"/></svg>' }
          }
        }
      });
      await wrapper.vm.$nextTick();
      const body = wrapper.get('tbody').element;
      const source = wrapper.get('tbody > tr').element;
      const handle = wrapper.get(
        `.production-task-family-position-table__drag-handle ${target === 'svg' ? 'svg' : ''}`.trim()
      ).element;
      const nativeDrag = new Event('dragstart', {
        bubbles: true,
        cancelable: true
      });
      handle.dispatchEvent(nativeDrag);
      expect(nativeDrag.defaultPrevented).toBe(true);
      expect(source.getAttribute('draggable')).not.toBe('true');

      // Настоящий Sortable должен выбрать строку даже при нажатии на SVG внутри кнопки.
      const chosen = vi.fn();
      body.addEventListener('choose', chosen);
      const hasPointerEvents = typeof window.PointerEvent === 'function';
      handle.dispatchEvent(
        new MouseEvent(hasPointerEvents ? 'pointerdown' : 'mousedown', {
          button: 0,
          buttons: 1,
          clientX: 30,
          clientY: 50,
          bubbles: true,
          cancelable: true
        })
      );
      document.dispatchEvent(
        new MouseEvent(hasPointerEvents ? 'pointermove' : 'mousemove', {
          buttons: 1,
          clientX: 30,
          clientY: 70,
          bubbles: true,
          cancelable: true
        })
      );
      await vi.advanceTimersByTimeAsync(1);
      await wrapper.vm.$nextTick();
      expect(chosen).toHaveBeenCalledOnce();
      expect(chosen.mock.calls[0][0].item).toBe(source);
      const preview = document.querySelector('.production-queue-drag-preview');
      expect(preview?.tagName).toBe('TR');
      expect(preview?.children.length).toBe(source.children.length);
      expect(wrapper.emitted('unmount-change-order')).toBeUndefined();

      // Подмена геометрии не нужна: DOM-перенос имитирует выбранное место вставки.
      body.append(source);
      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      await vi.advanceTimersByTimeAsync(60);
      await wrapper.vm.$nextTick();
      expect(wrapper.emitted('unmount-change-order')).toEqual([
        [
          [
            { id: 2, queue: 0 },
            { id: 1, queue: 1 }
          ],
          1
        ]
      ]);
      expect(
        document.querySelector('.production-queue-drag-preview')
      ).toBeNull();
      expect(items.map(item => item.entityPositionId)).toEqual([1, 2]);
      body.removeEventListener('choose', chosen);
      wrapper.unmount();
    }
  );

  it('передаёт прежние идентификаторы и очередь при переносе позиции внутри ПЗ', async (): Promise<void> => {
    const items = [row(1), row(2), row(3)];
    const wrapper = shallowMount(FamilyTable, { props: { items }, global });
    wrapper.findComponent(Draggable).vm.$emit('change', {
      moved: { element: items[0], oldIndex: 0, newIndex: 2 }
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted('unmount-change-order')).toEqual([
      [
        [
          { id: 2, queue: 0 },
          { id: 3, queue: 1 },
          { id: 1, queue: 2 }
        ],
        2
      ]
    ]);
    // Редактирование карточки остаётся локальным и не меняет исходные props.
    expect(items.map(item => item.entityPositionId)).toEqual([1, 2, 3]);
  });

  it('запрещает перенос позиции к другому ПЗ как в move, так и в обработчике change', async (): Promise<void> => {
    const items = [row(1), row(2, 42)];
    const wrapper = shallowMount(FamilyTable, { props: { items }, global });
    const draggable = wrapper.findComponent(Draggable);
    expect(
      draggable.props('move')({
        draggedContext: { element: items[0] },
        relatedContext: { element: items[1] }
      })
    ).toBe(false);
    draggable.vm.$emit('change', {
      moved: { element: items[0], oldIndex: 0, newIndex: 1 }
    });
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('unmount-change-order')).toBeUndefined();
  });

  it('сохраняет группы столбцов и запрещает переход через фиксированный столбец', (): void => {
    const wrapper = shallowMount(TableSettings, {
      props: {
        columns: [
          {
            field: 'fixed',
            label: 'Фиксированный',
            disabled: true,
            position: 0
          },
          { field: 'a', label: 'Группа A', rowspan: 2, position: 1 },
          { field: 'b', label: 'Группа B', position: 2 },
          { field: 'c', label: 'Столбец C', position: 3 }
        ]
      },
      global
    });
    const draggable = wrapper.findComponent(Draggable);
    const groups = draggable.props('list');
    expect(groups).toHaveLength(3);
    expect(groups[1].columns.map(column => column.field)).toEqual(['a', 'b']);
    const move = draggable.props('move');
    expect(
      move({
        draggedContext: { element: groups[1], index: 1, futureIndex: 0 },
        relatedContext: { index: 0 }
      })
    ).toBe(false);
    expect(
      move({
        draggedContext: { element: groups[1], index: 1, futureIndex: 2 },
        relatedContext: { index: 2 }
      })
    ).toBe(true);
    expect(draggable.vm.$attrs.forceFallback).toBe(true);
  });
});
