import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
  IzdType,
  ProductionOperationType,
  tablesEnumConfig,
  WorkStartCalcType
} from '@pksep/zod-shared';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import type { IExecutiveContentItem } from '@/components/ProductionTask/interface';
import { ProductTypeEnum } from '@/utils/enums';

const access = vi.hoisted(() => ({ allowed: true }));

vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (): boolean => access.allowed
  })
}));

enableAutoUnmount(afterEach);

beforeEach((): void => {
  access.allowed = true;
  // Таблицы загружают справочник исполнителей; сохранение здесь проверяется через emit.
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json([]));
});

afterEach((): void => {
  vi.restoreAllMocks();
});

const stubs = {
  YTable: { template: '<table><slot name="body-group"/></table>' },
  YTableRow: { template: '<tr><slot/></tr>' },
  draggableComponent: {
    props: ['modelValue'],
    template:
      '<tbody><template v-for="(item, index) in modelValue"><slot name="item" :element="item" :index="index"/></template></tbody>'
  },
  ActionPopover: true,
  ModalCbed: true,
  ModalDetal: true,
  ModalProduct: true,
  ModalMark: true,
  ModalShipmentsToIzed: true,
  ModalInformation: true,
  ModalUserInfo: true,
  ModalOperationPathMetaloworking: true,
  ModalOperationPath: true,
  ModalOperationByPt: true,
  ModalProductionTaskByParents: true,
  teleport: true
};

/** Создаёт строку с долей, общей для таблиц пользователя и оборудования. */
const row = (
  type: IzdType,
  workStartCalcType: WorkStartCalcType
): IExecutiveContentItem => ({
  id: 1,
  numberTask: '11',
  dateExecution: '',
  type,
  entityId: 42,
  productionOperationType:
    type === IzdType.detal
      ? ProductionOperationType.metalworking
      : ProductionOperationType.assembly,
  shipmentId: 0,
  typeLabel: ProductTypeEnum[type],
  idxByCurrentUser: 1,
  designation: 'Тест',
  name: 'Операция',
  dateShipment: '',
  countByProductionTask: 2,
  remaining: 2,
  transferableQuantity: 2,
  parentProductionTaskId: null,
  timeToPrepare: '',
  operation: 7,
  operationArr: [],
  productionTaskId: 11,
  operationPosId: 71,
  startTime: '',
  startTimeValue: '2026-11-20T06:00:00Z',
  assignmentId: 82,
  isManualStartTime: false,
  workStartCalcType,
  deltaTime: '',
  marks: [],
  productionOperationpositionId: 51,
  operationPositionId: 71
});

describe.each(['user', 'equipment'])('Календарь в таблице %s', page => {
  it.each(
    Object.values(WorkStartCalcType).flatMap(calcType =>
      [IzdType.product, IzdType.cbed, IzdType.detal].map(type => ({
        calcType,
        type
      }))
    )
  )(
    'открывается для $type / $calcType и сохраняет адрес доли',
    async ({ type, calcType }): Promise<void> => {
      const item = row(type, calcType);
      const router = createRouter({
        history: createMemoryHistory(),
        routes: []
      });
      const global = { plugins: [router], renderStubDefaultSlot: true, stubs };
      const props = {
        manageManualStartTime: true,
        resourceQueueEnabled: true,
        sortArr: [tablesEnumConfig.startTime],
        selectedColumns: new Set<tablesEnumConfig>()
      };
      const wrapper =
        page === 'user'
          ? mount(ExecutiveContent, {
              props: { ...props, positions: [item] },
              global
            })
          : mount(ExecutiveEquipment, {
              props: {
                ...props,
                items: [{ ...item, attention: false, discontinued: false }]
              },
              global
            });
      await flushPromises();
      await wrapper.get('[data-testid$="-EditStartTime"]').trigger('click');
      expect(wrapper.emitted('unmount-edit-start-time')).toEqual([
        [
          71,
          item.startTimeValue,
          false,
          82,
          calcType === WorkStartCalcType.automatic &&
            (page === 'user' ? type !== IzdType.detal : type === IzdType.detal)
        ]
      ]);
      // Общее разрешение по-прежнему запрещает изменение во всех типах строк.
      access.allowed = false;
      await wrapper.setProps({ queueBusy: true });
      expect(
        wrapper.get('[data-testid$="-EditStartTime"]').attributes('disabled')
      ).toBeDefined();
    }
  );
});
