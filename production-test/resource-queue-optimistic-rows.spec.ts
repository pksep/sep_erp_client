import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  mount,
  shallowMount,
  flushPromises
} from '@vue/test-utils';
import { defineComponent, h, reactive, ref, type VNode } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import Draggable from 'vuedraggable';
import {
  IzdType,
  ProductionOperationType,
  StockOrderType,
  tablesEnumConfig,
  WorkStartCalcType
} from '@pksep/zod-shared';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import ExecutorBoardTaskRows from '@/views/Production/ProductionTask/ExecutorBoardTaskRows.vue';
import type {
  IExecutiveContentItem,
  IExecutiveTableItem
} from '@/components/ProductionTask/interface';
import type { IExecutiveDisplayRow } from '@/components/ProductionTask/interface/executive-display-rows';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import { usePermissionsStore } from '@/stores/permissions';
import { useUsersStore } from '@/stores/users';
import { ProductTypeEnum } from '@/utils/enums';

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.restoreAllMocks();
});

it('сохраняет разрешённую цель оборудования, когда итоговый индекс указывает на чужого исполнителя', async (): Promise<void> => {
  vi.spyOn(useUsersStore(), 'getAllUsers').mockResolvedValue([]);
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: ['production.tasks:view', 'production.tasks:update']
  });
  const items = [11, 12, 13, 14, 15].map(id => ({
    ...equipmentPosition(id),
    responsibleUser:
      id === 12 || id === 14 ? { id: 99, login: 'Другой' } : undefined
  }));
  const wrapper = shallowMount(ExecutiveEquipment, {
    props: {
      items,
      selectedColumns: new Set(),
      sortArr: [],
      resourceQueueEnabled: true,
      manageManualStartTime: true
    },
    global: {
      renderStubDefaultSlot: true,
      stubs,
      plugins: [
        createRouter({
          history: createMemoryHistory(),
          routes: [{ path: '/', component: { render: (): null => null } }]
        })
      ],
      directives: { 'permission-disabled': {}, 'number-colored': {} }
    }
  });
  const draggable = wrapper.findComponent(Draggable);
  const body = draggable.element;
  const rows = Array.from(body.children);
  const viewport = wrapper.get('.executive-table').element;
  let frame!: FrameRequestCallback;
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frame = callback;
    return 17;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((): void => {});
  vi.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(100, 100, 600, 500)
  );
  vi.spyOn(
    wrapper.get('.executive-table__row_result').element,
    'getBoundingClientRect'
  ).mockReturnValue(new DOMRect(100, 580, 600, 20));
  for (const row of rows) {
    vi.spyOn(row, 'getBoundingClientRect').mockImplementation(
      (): DOMRect =>
        new DOMRect(
          100,
          160 + Array.from(body.children).indexOf(row) * 48,
          600,
          48
        )
    );
  }
  draggable.vm.$emit('start', {
    item: rows[2],
    oldIndex: 2,
    originalEvent: new MouseEvent('mousemove', { clientX: 180, clientY: 272 })
  });
  document.dispatchEvent(
    new MouseEvent('mousemove', {
      clientX: 180,
      clientY: 230,
      buttons: 1,
      bubbles: true
    })
  );
  frame(16);
  expect(Array.from(body.children).indexOf(rows[2])).toBe(1);

  // Настоящий drop Sortable обновляет модель этим же порядком, затем сообщает moved.
  const moved = [items[0], items[2], items[1], items[3], items[4]];
  draggable.vm.$emit('unchoose');
  draggable.vm.$emit('update:modelValue', moved);
  await flushPromises();
  draggable.vm.$emit('change', {
    moved: { oldIndex: 2, newIndex: 1, element: items[2] }
  });
  expect(wrapper.emitted('resource-queue-move')).toEqual([
    [
      expect.objectContaining({
        source: { operationPositionId: 13, assignmentId: null },
        target: { operationPositionId: 11, assignmentId: null },
        placement: 'after'
      })
    ]
  ]);
});

/** Создаёт допустимую строку автоматической сборочной очереди с различимым временем. */
const position = (id: number): IExecutiveContentItem => ({
  id,
  numberTask: String(id),
  dateExecution: '',
  dateShipment: '',
  type: IzdType.cbed,
  typeLabel: ProductTypeEnum.cbed,
  entityId: id,
  productionOperationType: ProductionOperationType.assembly,
  shipmentId: id,
  designation: String(id),
  name: `Позиция ${id}`,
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
  startTimeValue: `2026-11-25T${String(id - 3).padStart(2, '0')}:00:00`,
  deltaTime: '',
  marks: []
});

/** Добавляет обязательные поля таблицы оборудования, сохраняя отдельную долю. */
const equipmentPosition = (id: number): IExecutiveTableItem => ({
  ...position(id),
  type: IzdType.detal,
  productionOperationType: ProductionOperationType.metalworking,
  attention: false,
  discontinued: false,
  mainShipment: null,
  operationPosId: id === 12 ? 11 : id,
  assignmentId: id === 12 ? 82 : null
});

const stubs = {
  Draggable: false,
  draggableComponent: false,
  YTable: defineComponent({
    name: 'YTable',
    setup(_props, { slots, expose }): () => VNode {
      const scroll = ref<HTMLElement | null>(null);
      expose({ scrollWrapperRef: reactive({ slotRef: scroll }) });

      return (): VNode =>
        h('div', { ref: scroll }, [h('table', slots['body-group']?.())]);
    }
  }),
  YTableRow: { template: '<tr><slot/></tr>' },
  YTableTd: { template: '<td><slot/></td>' },
  ActionPopover: true,
  ModalInformation: true,
  ModalCbed: true,
  ModalDetal: true,
  ModalProduct: true,
  ModalMark: true,
  ModalUserInfo: true,
  ModalOperationPathMetaloworking: true,
  ModalOperationPath: true,
  ModalShipmentsToIzed: true,
  ModalOperationByPt: true,
  ModalProductionTaskByParents: true
};

it('разрешает сборку перед деталью оборудования, сохраняя неактивную ручку детали и место после обновления', async (): Promise<void> => {
  vi.spyOn(useUsersStore(), 'getAllUsers').mockResolvedValue([]);
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: ['production.tasks:view', 'production.tasks:update']
  });
  const foreign = {
    ...position(11),
    isCnc: true,
    type: IzdType.detal,
    assignmentId: 81,
    startTimeValue: '2026-11-25T06:00:00'
  };
  const assembly = position(12);
  const wrapper = mount(ExecutiveContent, {
    props: {
      positions: [foreign, assembly],
      resourceQueueEnabled: true,
      sortByStartTime: true,
      selectedColumns: new Set(),
      sortArr: [tablesEnumConfig.name, tablesEnumConfig.startTime],
      queueStart: new Date('2026-11-25T08:30:00')
    },
    global: {
      renderStubDefaultSlot: true,
      stubs,
      plugins: [
        createRouter({
          history: createMemoryHistory(),
          routes: [{ path: '/', component: { render: (): null => null } }]
        })
      ],
      directives: { 'permission-disabled': {}, 'number-colored': {} }
    }
  });
  const draggable = wrapper.findComponent(Draggable);
  const initial: IExecutiveDisplayRow[] = draggable.props('modelValue');
  const canMove = draggable.props('move');
  expect(
    canMove({
      draggedContext: { element: initial[1] },
      relatedContext: { element: initial[0] }
    })
  ).toBe(true);
  expect(
    canMove({
      draggedContext: { element: initial[0] },
      relatedContext: { element: initial[1] }
    })
  ).toBe(false);
  const foreignHandle = wrapper.get(
    'tr[data-row-key="production:11:81"] .drag-handle'
  );
  expect(foreignHandle.attributes('aria-disabled')).toBe('true');
  // Дата детали 06:00 не притягивает линию: она стоит у пользовательской работы 09:00.
  expect(
    wrapper.get('[data-queue-start-edge]').attributes('data-row-key')
  ).toBe('production:12:primary');
  draggable.vm.$emit('update:modelValue', [initial[1], initial[0]]);
  await flushPromises();
  draggable.vm.$emit('change', {
    moved: { oldIndex: 1, newIndex: 0, element: initial[1] }
  });
  await flushPromises();
  expect(wrapper.emitted('resource-queue-move')?.[0]?.[0]).toMatchObject({
    source: { operationPositionId: 12, assignmentId: null },
    target: { operationPositionId: 11, assignmentId: 81 },
    externalTarget: true,
    placement: 'before'
  });
  const order = [
    { operationPositionId: 12, assignmentId: null },
    { operationPositionId: 11, assignmentId: 81 }
  ];
  await wrapper.setProps({
    queueOrder: order,
    positions: [{ ...foreign }, { ...assembly, name: 'Свежая сборка' }]
  });
  expect(
    draggable.props('modelValue').map((row: IExecutiveDisplayRow) => row.key)
  ).toEqual(['production:12:primary', 'production:11:81']);
  expect(foreign.startTimeValue).toBe('2026-11-25T06:00:00');
});

it.each(['user', 'equipment'])(
  'сохраняет серую иконку недоступной работы без разрешения перетаскивания: %s',
  async (kind): Promise<void> => {
    usePermissionsStore().$patch({
      _available: true,
      _permissionKeys: ['production.tasks:view', 'production.tasks:update']
    });
    const unavailable =
      kind === 'user'
        ? { ...position(11), isCnc: true }
        : {
            ...equipmentPosition(11),
            productionOperationType: ProductionOperationType.assembly
          };
    const allowed = kind === 'user' ? position(12) : equipmentPosition(12);
    const items = [unavailable, allowed];
    const wrapper = shallowMount(
      kind === 'user' ? ExecutiveContent : ExecutiveEquipment,
      {
        props: {
          ...(kind === 'user' ? { positions: items } : { items }),
          selectedColumns: new Set(),
          sortArr: [],
          resourceQueueEnabled: true,
          manageManualStartTime: true
        },
        global: {
          renderStubDefaultSlot: true,
          stubs,
          plugins: [
            createRouter({
              history: createMemoryHistory(),
              routes: [{ path: '/', component: { render: (): null => null } }]
            })
          ],
          directives: { 'permission-disabled': {}, 'number-colored': {} }
        }
      }
    );
    const handles = wrapper.findAll('.drag-handle');
    for (const handle of handles) {
      expect(handle.find('y-icon-stub[name="move"]').exists()).toBe(true);
      expect(handle.find('y-icon-stub[name="move"]').attributes('color')).toBe(
        'var(--text-light-color)'
      );
    }
    expect(handles[0].attributes('aria-disabled')).toBe('true');
    expect(handles[0].classes()).not.toContain('drag-handle_active');
    expect(handles[1].classes()).toContain('drag-handle_active');
    const draggable = wrapper.getComponent(Draggable);
    const model = draggable.props('modelValue');
    expect(
      draggable.props('move')({
        draggedContext: { element: model[0] },
        relatedContext: { element: model[1] }
      })
    ).toBe(false);
    await handles[0].trigger('click');
    expect(wrapper.emitted('resource-queue-move')).toBeUndefined();
  }
);

it.each(['user', 'equipment'])(
  'открывает только меню выбранной строки одинаковой сущности и её долей: %s',
  async (kind): Promise<void> => {
    const items = [71, 72, 71].map((operationPositionId, index) => ({
      ...(kind === 'user' ? position(11) : equipmentPosition(11)),
      id: 42,
      productionTaskId: 981,
      operationPositionId,
      operationPosId: operationPositionId,
      assignmentId: index === 2 ? 82 : null,
      transferableQuantity: 1
    }));
    const wrapper = mount(
      kind === 'user' ? ExecutiveContent : ExecutiveEquipment,
      {
        props: {
          ...(kind === 'user' ? { positions: items } : { items }),
          selectedColumns: new Set(),
          sortArr: [],
          allowOperationSplit: true
        },
        global: {
          renderStubDefaultSlot: true,
          stubs,
          plugins: [
            createRouter({
              history: createMemoryHistory(),
              routes: [{ path: '/', component: { render: (): null => null } }]
            })
          ],
          directives: { 'permission-disabled': {}, 'number-colored': {} }
        }
      }
    );
    const cells = wrapper.findAll('[data-testid$="-Popover"]');
    const menus = wrapper.findAllComponents(ActionPopover);

    /** Возвращает видимость каждого независимого меню строк таблицы. */
    const visible = (): boolean[] =>
      menus.map(menu => Boolean(menu.props('isShow')));

    expect(menus).toHaveLength(3);
    await cells[0].trigger('click');
    expect(visible()).toEqual([true, false, false]);
    await cells[1].trigger('click');
    expect(visible()).toEqual([false, true, false]);
    await cells[1].trigger('click');
    expect(visible()).toEqual([false, false, false]);
    await cells[2].trigger('click');
    expect(visible()).toEqual([false, false, true]);
    menus[2].vm.$emit('close');
    await flushPromises();
    expect(visible()).toEqual([false, false, false]);

    // Действие закрывает меню той же доли и передаёт прежние идентификаторы ПЗ.
    await cells[2].trigger('click');
    const split = menus[2].props('options')[2];
    expect(split.value).toBe('Разделить ПЗ');
    split.function();
    await flushPromises();
    expect(visible()).toEqual([false, false, false]);
    expect(wrapper.emitted('unmount-decompose')).toEqual([[981, 42]]);
  }
);

it.each(['user', 'equipment'])(
  'отмечает ячейку начала у ПЗ перед красной линией: %s',
  async (kind): Promise<void> => {
    const items = [11, 12].map(id =>
      kind === 'user' ? position(id) : equipmentPosition(id)
    );
    const wrapper = mount(
      kind === 'user' ? ExecutiveContent : ExecutiveEquipment,
      {
        props: {
          ...(kind === 'user' ? { positions: items } : { items }),
          selectedColumns: new Set(),
          sortArr: [tablesEnumConfig.startTime],
          queueStart: new Date('2026-11-25T08:30:00'),
          resourceQueueEnabled: true
        },
        global: {
          renderStubDefaultSlot: true,
          stubs,
          plugins: [
            createRouter({
              history: createMemoryHistory(),
              routes: [{ path: '/', component: { render: (): null => null } }]
            })
          ],
          directives: { 'permission-disabled': {}, 'number-colored': {} }
        }
      }
    );
    /** Считает ячейки начала ПЗ, получившие отметку фактической границы. */
    const marked = (): number =>
      wrapper.findAll(
        'tr[data-before-queue-start] > td.operation-path-work-start'
      ).length;

    await flushPromises();
    // 08:00 находится до границы, 09:00 — после неё, у обеих строк одна ячейка начала.
    expect(wrapper.findAll('td.operation-path-work-start')).toHaveLength(2);
    expect(marked()).toBe(1);
    await wrapper.setProps({ queueStart: new Date('2026-11-25T10:00:00') });
    expect(marked()).toBe(2);
    await wrapper.setProps({ queueStart: null });
    expect(marked()).toBe(0);
  }
);

it('показывает крестик выше линии только на производственных операциях', async (): Promise<void> => {
  const task = {
    id: 99,
    startTimeValue: '2026-11-25T07:30:00',
    cells: { [tablesEnumConfig.startTime]: '07:30' }
  };
  const wrapper = mount(ExecutiveContent, {
    props: {
      positions: [position(11), position(12)],
      additionalRows: [task],
      sortByStartTime: true,
      selectedColumns: new Set(),
      sortArr: [tablesEnumConfig.startTime],
      queueStart: new Date('2026-11-25T08:30:00'),
      resourceQueueEnabled: true
    },
    slots: {
      'additional-row': () =>
        h(ExecutorBoardTaskRows, {
          rows: [task],
          columns: [
            tablesEnumConfig.startTime,
            tablesEnumConfig.calculateNeedsTime
          ],
          selectedColumns: new Set(),
          offset: 0,
          executorId: 85,
          executorName: 'Исполнитель'
        })
    },
    global: {
      renderStubDefaultSlot: true,
      stubs,
      plugins: [
        createRouter({
          history: createMemoryHistory(),
          routes: [{ path: '/', component: { render: (): null => null } }]
        })
      ],
      directives: { 'permission-disabled': {}, 'number-colored': {} }
    }
  });
  await flushPromises();
  const row = wrapper.get('tr[data-row-key="additional:99"]');
  const crossSelector =
    'tr[data-before-queue-start] > td.operation-path-work-start';
  expect(row.findAll('td.operation-path-work-start')).toHaveLength(0);
  expect(
    row
      .get('.executor-board-task__start-time-cell')
      .attributes('data-excel-column')
  ).toBe(tablesEnumConfig.startTime);
  expect(row.attributes('data-before-queue-start')).toBeDefined();
  expect(wrapper.findAll(crossSelector)).toHaveLength(1);

  await wrapper.setProps({ queueStart: new Date('2026-11-25T07:00:00') });
  expect(row.attributes('data-before-queue-start')).toBeUndefined();
  expect(wrapper.findAll(crossSelector)).toHaveLength(0);

  await wrapper.setProps({ queueStart: new Date('2026-11-25T10:00:00') });
  expect(row.attributes('data-before-queue-start')).toBeDefined();
  expect(wrapper.findAll(crossSelector)).toHaveLength(2);
});

it.each(['user', 'user-detail', 'equipment'])(
  'передаёт закрытие работы после отметок 1 + 124 из формы: %s',
  async kind => {
    vi.spyOn(useUsersStore(), 'getAllUsers').mockResolvedValue([]);
    const row = {
      ...(kind === 'user' ? position(11) : equipmentPosition(11)),
      remaining: 125,
      currentOperation: { id: 7, idx: 2, name: 'Операция', typeOperationId: 7 }
    };
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { render: (): null => null } }]
    });
    const wrapper = mount(
      kind === 'equipment' ? ExecutiveEquipment : ExecutiveContent,
      {
        props: {
          ...(kind === 'equipment' ? { items: [row] } : { positions: [row] }),
          selectedColumns: new Set(),
          sortArr: [
            tablesEnumConfig.createMarkLabel,
            tablesEnumConfig.name,
            tablesEnumConfig.currentOperation
          ],
          resourceQueueEnabled: true
        },
        global: {
          renderStubDefaultSlot: true,
          stubs,
          plugins: [router],
          directives: { 'permission-disabled': {}, 'number-colored': {} }
        }
      }
    );
    await wrapper.get('.executive-table__button').trigger('click');
    await flushPromises();
    const modal = wrapper.getComponent({ name: 'ModalMark' });
    const partial = { id: 1, kol: 1, brak: false, ban: false };
    modal.vm.$emit('unmount', partial, []);
    expect(wrapper.emitted('queue-operation-completed')).toBeUndefined();

    // Вторая форма прочла первую отметку, хотя таблица ещё показывает остаток 125.
    modal.vm.$emit('unmount', { id: 2, kol: 124, brak: false }, [partial]);
    expect(wrapper.emitted('queue-operation-completed')).toEqual([
      [{ operationPositionId: 11, assignmentId: null }]
    ]);

    // Окно операций передаёт уже существующее событие изменения техпроцесса.
    wrapper.getComponent(TableNameCell).vm.$emit('unmount-click-operation');
    await flushPromises();
    const operationModal = wrapper.getComponent({
      name:
        kind === 'user'
          ? 'ModalOperationPath'
          : 'ModalOperationPathMetaloworking'
    });
    const event =
      kind === 'user' ? 'unmount-change-options' : 'unmount-change-operations';
    operationModal.vm.$emit(event, [{ id: 7, marks: [partial] }]);
    expect(wrapper.emitted('queue-operation-completed')).toHaveLength(1);
    operationModal.vm.$emit(event, [
      {
        id: 7,
        marks: [{ ...partial, kol: 125 }]
      }
    ]);
    expect(wrapper.emitted('queue-operation-completed')).toEqual([
      [{ operationPositionId: 11, assignmentId: null }],
      [{ operationPositionId: 11, assignmentId: null }]
    ]);

    wrapper
      .getComponent(TableTdOperationExtension)
      .vm.$emit('unmount-click', 7);
    await flushPromises();
    wrapper
      .getComponent(ModalOperationByPt)
      .vm.$emit('unmount-change-operations', [
        {
          id: 7,
          marks: [{ ...partial, kol: 125 }]
        }
      ]);
    expect(wrapper.emitted('queue-operation-completed')).toHaveLength(3);
  }
);

it.each([StockOrderType.ass, StockOrderType.metall])(
  'передаёт изменение отметок из окна выбранной операции %s',
  async (entityType): Promise<void> => {
    const wrapper = shallowMount(ModalOperationByPt, {
      props: { entityType, entityId: 11, operationId: 7, open: true }
    });
    const child = wrapper.getComponent({
      name:
        entityType === StockOrderType.ass
          ? 'ModalOperationPath'
          : 'ModalOperationPathMetaloworking'
    });
    const operations = [
      { id: 7, marks: [{ id: 1, kol: 125, brak: false, ban: false }] }
    ];
    child.vm.$emit(
      entityType === StockOrderType.ass
        ? 'unmount-change-options'
        : 'unmount-change-operations',
      operations
    );
    expect(wrapper.emitted('unmount-change-operations')).toEqual([
      [operations]
    ]);
  }
);

describe.each(['user', 'user-detail', 'equipment'])(
  'отображение переноса до ответа: %s',
  kind => {
    it('сразу сохраняет результат drop, блокирует повтор и возвращает подтверждённый порядок при ошибке', async (): Promise<void> => {
      vi.spyOn(useUsersStore(), 'getAllUsers').mockResolvedValue([]);
      usePermissionsStore().$patch({
        _available: true,
        _permissionKeys: [
          'production.tasks:view',
          'production.tasks:update',
          'general.projects:update'
        ]
      });
      const positions = [11, 12, 13].map(id => ({
        ...position(id),
        ...(kind === 'user-detail'
          ? {
              type: IzdType.detal,
              typeLabel: ProductTypeEnum.detal,
              productionOperationType: ProductionOperationType.metalworking,
              operationPositionId: id === 12 ? 11 : id,
              assignmentId: id === 12 ? 82 : null
            }
          : {})
      }));
      const equipment = [11, 12, 13].map(equipmentPosition);
      const options = {
        global: {
          renderStubDefaultSlot: true,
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
        kind !== 'equipment'
          ? (kind === 'user-detail' ? mount : shallowMount)(ExecutiveContent, {
              ...options,
              props: {
                positions,
                selectedColumns: new Set(),
                resourceQueueEnabled: true,
                sortArr: [tablesEnumConfig.name, tablesEnumConfig.startTime],
                sortByStartTime: true,
                queueOrder: null,
                additionalRows: [
                  {
                    id: 99,
                    startTimeValue: '2026-11-25T08:30:00',
                    isAutomaticStartTime: true,
                    canEditStartDate: true
                  }
                ]
              }
            })
          : shallowMount(ExecutiveEquipment, {
              ...options,
              props: {
                items: equipment,
                selectedColumns: new Set(),
                resourceQueueEnabled: true,
                manageManualStartTime: true,
                sortArr: [tablesEnumConfig.name, tablesEnumConfig.startTime],
                queueOrder: null
              }
            });
      const draggable = wrapper.findComponent(Draggable);
      const initial = [...draggable.props('modelValue')];
      const moved = [...initial.slice(1), initial[0]];
      const order: ResourceQueueRef[] =
        kind !== 'equipment'
          ? (moved as IExecutiveDisplayRow[]).map(row =>
              row.kind === 'production'
                ? {
                    operationPositionId: row.position.operationPositionId,
                    assignmentId: row.position.assignmentId ?? null
                  }
                : { taskId: row.row.id, assignmentId: null }
            )
          : (moved as IExecutiveTableItem[]).map(row => ({
              operationPositionId: row.operationPosId,
              assignmentId: row.assignmentId ?? null
            }));
      const keys = (): string[] =>
        draggable
          .findAll('tr')
          .map(row =>
            row.attributes(
              kind !== 'equipment' ? 'data-row-key' : 'data-testid'
            )
          );
      const originalKeys = keys();

      if (kind === 'equipment') {
        const source = {
          ...equipment[0],
          responsibleUser: { id: 12, login: 'Тест' },
          workStartCalcType: WorkStartCalcType.nextOperationWorkStart
        };
        const target = {
          ...equipment[1],
          responsibleUser: source.responsibleUser
        };
        const canMove = (row: typeof target): boolean =>
          draggable.props('move')({
            draggedContext: { element: source },
            relatedContext: { element: row }
          });
        expect(canMove(target)).toBe(true);
        expect(
          canMove({ ...target, responsibleUser: { id: 13, login: 'Другой' } })
        ).toBe(false);
      }

      if (kind !== 'equipment') {
        // Деталь, её доля и задача Board доступны как источник и цель одной очереди.
        const task = initial.find(row => row.kind === 'additional');
        for (const row of initial) {
          expect(
            draggable.props('move')({
              draggedContext: { element: row },
              relatedContext: { element: task }
            })
          ).toBe(true);
        }
      }

      // Эмиттер Draggable сначала обновляет модель, затем отправляет change на следующем тике.
      draggable.vm.$emit('update:modelValue', moved);
      await flushPromises();
      expect(keys()).toEqual([...originalKeys.slice(1), originalKeys[0]]);
      draggable.vm.$emit('change', {
        moved: { oldIndex: 0, newIndex: moved.length - 1, element: initial[0] }
      });
      await flushPromises();
      expect(wrapper.emitted('resource-queue-move')?.[0]?.[0]).toMatchObject({
        order
      });

      await wrapper.setProps({ queueOrder: order, queueBusy: true });
      expect(draggable.vm.$attrs.disabled).toBe(true);
      for (const handle of draggable.findAll('.drag-handle')) {
        expect(handle.classes()).toContain('drag-handle_disabled');
        expect(handle.classes()).not.toContain('drag-handle_active');
        expect(handle.attributes('aria-disabled')).toBe('true');
        expect(handle.attributes('title')).toBe('Сохраняется порядок позиций');
      }
      expect(
        draggable.props('move')({
          draggedContext: { element: initial[0] },
          relatedContext: { element: initial[initial.length - 1] }
        })
      ).toBe(false);
      draggable.vm.$emit('update:modelValue', initial);
      draggable.vm.$emit('change', {
        moved: { oldIndex: 0, newIndex: 1, element: initial[0] }
      });
      await flushPromises();
      expect(wrapper.emitted('resource-queue-move')).toHaveLength(1);
      expect(keys()).toEqual([...originalKeys.slice(1), originalKeys[0]]);

      // Ошибка снимает только локальную проекцию: исходные строки не были изменены.
      await wrapper.setProps({ queueOrder: null, queueBusy: false });
      expect(draggable.vm.$attrs.disabled).toBe(false);
      for (const handle of draggable.findAll('.drag-handle')) {
        expect(handle.classes()).not.toContain('drag-handle_disabled');
        expect(handle.classes()).toContain('drag-handle_active');
        expect(handle.attributes('aria-disabled')).toBeUndefined();
        expect(handle.attributes('title')).toBeUndefined();
      }
      expect(keys()).toEqual(originalKeys);
      expect(positions.map(row => row.id)).toEqual([11, 12, 13]);
      expect(equipment.map(row => row.id)).toEqual([11, 12, 13]);

      if (kind === 'user-detail') {
        // Календарь детали открывает ту же ёлочку; относительные типы остаются вне неё.
        await wrapper.setProps({ manageManualStartTime: true });
        await wrapper
          .get('.executive-table__start-time-button')
          .trigger('click');
        expect(wrapper.emitted('unmount-edit-start-time')?.at(-1)?.[5]).toBe(
          true
        );

        await wrapper.setProps({
          positions: positions.map(row => ({
            ...row,
            workStartCalcType: WorkStartCalcType.nextOperationWorkStart
          }))
        });
        await wrapper
          .get('.executive-table__start-time-button')
          .trigger('click');
        expect(wrapper.emitted('unmount-edit-start-time')?.at(-1)?.[5]).toBe(
          false
        );
        const relative = draggable.props('modelValue')[0];
        expect(
          draggable.props('move')({
            draggedContext: { element: relative },
            relatedContext: { element: draggable.props('modelValue')[1] }
          })
        ).toBe(true);
        const moves = wrapper.emitted('resource-queue-move')?.length;
        draggable.vm.$emit('change', {
          moved: { oldIndex: 0, newIndex: 0, element: relative }
        });
        await flushPromises();
        expect(wrapper.emitted('resource-queue-move')?.length).toBe(moves);
        expect(
          draggable.props('move')({
            draggedContext: { element: relative },
            relatedContext: { element: relative }
          })
        ).toBe(false);
      }
    });
  }
);

describe('доступность захвата задачи доски в очереди сотрудника', (): void => {
  it('отключает захват на время ожидания и возвращает его после ответа', async (): Promise<void> => {
    usePermissionsStore().$patch({
      _available: true,
      _permissionKeys: ['general.projects:update']
    });
    const wrapper = shallowMount(ExecutorBoardTaskRows, {
      props: {
        columns: [tablesEnumConfig.name, tablesEnumConfig.startTime],
        rows: [
          {
            id: 99,
            isAutomaticStartTime: true,
            isManualStartTime: false,
            canEditStartDate: true,
            canReadTask: true,
            timeNormMinutes: 60,
            cells: { [tablesEnumConfig.name]: 'Задача' }
          }
        ],
        selectedColumns: new Set(),
        offset: 0,
        executorId: 44,
        executorName: 'Сотрудник'
      },
      global: {
        stubs,
        plugins: [
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/', component: { render: (): null => null } }]
          })
        ]
      }
    });
    const handle = wrapper.get('.drag-handle');
    expect(handle.classes()).toContain('drag-handle_active');

    await wrapper.setProps({ queueBusy: true });
    expect(handle.classes()).toContain('drag-handle_disabled');
    expect(handle.classes()).not.toContain('drag-handle_active');
    expect(handle.attributes('aria-disabled')).toBe('true');
    expect(handle.attributes('title')).toBe('Сохраняется порядок позиций');

    await wrapper.setProps({ queueBusy: false });
    expect(handle.classes()).not.toContain('drag-handle_disabled');
    expect(handle.classes()).toContain('drag-handle_active');
    expect(handle.attributes('aria-disabled')).toBeUndefined();
    expect(wrapper.emitted()).toEqual({});

    const row = wrapper.props('rows')[0];
    await wrapper.setProps({ rows: [{ ...row, isManualStartTime: true }] });
    expect(wrapper.findAll('td.operation-path-work-start--other')).toHaveLength(
      1
    );
    expect(
      wrapper
        .get('td.operation-path-work-start--other')
        .attributes('data-excel-column')
    ).toBe(tablesEnumConfig.startTime);
    // Ручная дата не запрещает вернуть задачу в автоматическую очередь переносом.
    expect(handle.classes()).toContain('drag-handle_active');

    await wrapper.setProps({ rows: [{ ...row, isManualStartTime: false }] });
    expect(wrapper.find('td.operation-path-work-start--other').exists()).toBe(
      false
    );
    expect(handle.classes()).toContain('drag-handle_active');
  });
});
