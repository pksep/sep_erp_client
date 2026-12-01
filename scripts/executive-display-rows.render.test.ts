import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { getExecutiveDisplayRows } from '../src/components/ProductionTask/utils/executive-display-rows';

// Vue должен получить настоящий DOM до загрузки runtime-dom.
const dom = new JSDOM('<html><body></body></html>');

for (const key of [
  'window',
  'document',
  'Element',
  'HTMLElement',
  'SVGElement',
  'Node'
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: Reflect.get(dom.window, key)
  });
}

const { compile, defineComponent, h } = await import('vue');
const { mount } = await import('@vue/test-utils');
const { default: Draggable } = await import('vuedraggable');
const source = readFileSync(
  new URL(
    '../src/components/ProductionTask/ExecutiveContent.vue',
    import.meta.url
  ),
  'utf8'
);
// Проверяем настоящий item-slot общей таблицы вместе с настоящим vuedraggable.
const template = source.slice(
  source.indexOf('<Draggable'),
  source.indexOf('</Draggable>') + '</Draggable>'.length
);
const positions = [
  {
    id: 1,
    operationPositionId: 1,
    type: 'detal',
    startTimeValue: '2026-11-06T09:00:00Z'
  },
  {
    id: 2,
    operationPositionId: 2,
    type: 'detal',
    startTimeValue: '2026-11-06T11:00:00Z'
  }
];
const additionalRows = [{ id: 545, startTimeValue: '2026-11-06T10:00:00Z' }];

const Row = defineComponent({
  setup(_props, { slots }) {
    return () => h('tr', slots.default?.());
  }
});
const Cell = defineComponent({
  setup(_props, { slots }) {
    return () => h('td', slots.default?.());
  }
});
const Empty = defineComponent({
  setup() {
    return () => h('span');
  }
});

test('renders mixed rows inside the existing draggable body with one root per row', () => {
  const Table = defineComponent({
    directives: { queueStartBoundary: (): void => {} },
    components: {
      Draggable,
      YTableRow: Row,
      YTableTd: Cell,
      YIcon: Empty,
      YSkeleton: Empty,
      ActionPopover: Empty
    },
    render: compile(`<table>${template}</table>`),
    setup() {
      return {
        props: { queueBusy: false, resourceQueueEnabled: true },
        productionQueueDragOptions: {},
        productionQueueDragGroup: undefined,
        queueStartSlot: null,
        startQueueDrag: (): void => {},
        stopQueueDrag: (): void => {},
        canMoveQueuePosition: (): boolean => true,
        displayRows: getExecutiveDisplayRows(positions, additionalRows, true),
        dataTestid: 'Example',
        tableRef: null,
        IzdType: { detal: 'detal' },
        statePopover: { popoverOpen: {} },
        permissionsStore: { canRequirement: (): boolean => true },
        ORDERS_LIST_VIEW_POLICY: {},
        PRODUCTION_TASKS_VIEW_PERMISSION: {},
        sortedColgroupItems: [{ key: 'name' }],
        sortedColumnItems: [],
        sortedColumnItemsBody: [
          {
            render: ({
              position
            }: {
              position: { id: number };
            }): ReturnType<typeof h> => h('td', `ПЗ ${position.id}`)
          }
        ],
        getPositionKey: (row: { key: string }): string => row.key,
        canMoveDisplayRow: (): boolean => true,
        handleChangeOrder: (): void => {},
        getDecompositionOptions: (): never[] => [],
        getManualStartTimeOptions: (): never[] => []
      };
    }
  });
  const wrapper = mount(Table, {
    slots: {
      'additional-row': ({
        id,
        index
      }: {
        id: number;
        index: number;
      }): ReturnType<typeof h> => h('td', `Задача ${id}, строка ${index + 1}`)
    }
  });

  expect(
    wrapper.findAll('tbody > tr').map(row => row.attributes('data-row-key'))
  ).toEqual(['production:1:primary', 'additional:545', 'production:2:primary']);
  expect(wrapper.findAll('tbody > tr').map(row => row.text())).toEqual([
    'ПЗ 1',
    'Задача 545, строка 2',
    'ПЗ 2'
  ]);
  expect(wrapper.findAll('.drag-handle')).toHaveLength(2);
  expect(
    wrapper.find('[data-row-key="additional:545"] .drag-handle').exists()
  ).toBe(false);
  wrapper.unmount();
});
