import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, nextTick } from 'vue';
import {
  ActionEntityTypes,
  EntityTypes,
  IzdType,
  SpetificationEntityKeys
} from '@pksep/zod-shared';
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';
import { DeficitComplectationEnum } from '@/components/Sclad/Complect/ModalsDeficit/enum';
import type {
  IDeficitCompectationItem,
  IDeficitObjectItem
} from '@/components/Sclad/Complect/ModalsDeficit/interface';

const mocks = vi.hoisted(() => ({ showMessage: vi.fn() }));

vi.mock('@/utils', () => ({ showMessage: mocks.showMessage }));
vi.mock('vue-router', () => ({ useRouter: (): object => ({}) }));
vi.mock('@/extensions/use-catalog-entity-permissions', () => ({
  useCatalogEntityPermissions: (): object => ({
    canViewCatalogEntity: (): boolean => true,
    getCatalogEntityViewPermission: (): undefined => undefined
  })
}));

vi.mock('@/components/Assembly/ModalOperationPath.vue', () => ({
  default: {
    name: 'ModalOperationPath',
    props: ['open', 'assembleId'],
    emits: ['unmount-close'],
    template: '<div />'
  }
}));
vi.mock(
  '@/components/Metalloworking/ModalOperationPathMetaloworking.vue',
  () => ({
    default: {
      name: 'ModalOperationPathMetaloworking',
      props: ['open', 'metaloworkingId'],
      emits: ['unmount-close'],
      template: '<div />'
    }
  })
);
vi.mock('@/components/BaseProduct/ModalProduct.vue', () => ({ default: {} }));
vi.mock('@/components/CbEd/ModalCbed.vue', () => ({ default: {} }));
vi.mock('@/components/BaseDetal/ModalDetal.vue', () => ({ default: {} }));
vi.mock('@/components/Materials/ModalMaterialInformation.vue', () => ({
  default: {}
}));
vi.mock('@/components/Assembly/AssemblyKitByParent.vue', () => ({
  default: {}
}));
vi.mock('@/components/Sclad/ModalNeedShipmentsToSclad.vue', () => ({
  default: {}
}));

enableAutoUnmount(afterEach);

const slotStub = defineComponent({
  template: '<div><slot name="head" /><slot name="body" /><slot /></div>'
});
const global = {
  stubs: {
    YTable: slotStub,
    YHeadTableRow: slotStub,
    YTableRow: slotStub,
    YTableTh: slotStub,
    YTableTd: slotStub,
    YTooltip: slotStub,
    YIcon: true,
    YCircularProgress: true,
    TableImage: true,
    ModalProduct: true,
    ModalCbed: true,
    ModalDetal: true,
    ModalMaterialInformation: true,
    AssemblyKitByParent: true,
    ModalNeedShipmentsToSclad: true,
    teleport: true
  },
  directives: { 'permission-disabled': {}, 'number-colored': {} }
};

beforeEach((): void => {
  mocks.showMessage.mockClear();
});

/** Создаёт строку с различающимися идентификаторами базы и производства. */
function componentItem(
  type: SpetificationEntityKeys,
  operations = 4
): IDeficitCompectationItem {
  return {
    id: 2,
    type,
    entityType: ActionEntityTypes.cbed,
    name: 'Компонент',
    designation: 'СБ-2',
    assembleId: 20,
    metalloworkingId: 30,
    operations,
    ei: 'шт',
    countPerUnit: 1,
    demand: 10,
    deficitByComplectation: 5,
    totalDemand: 10,
    totalDeficit: 5,
    freeCount: 5,
    count: 5,
    inKits: 0,
    pleace: 0,
    status: '',
    statusType: 'green',
    orderedOnProduction: 10,
    reandess: 20
  };
}

describe('Производственный путь из таблиц дефицита', () => {
  it.each([IzdType.cbed, IzdType.product])(
    'открывает путь объекта %s по assemblyId и сохраняет закрытие',
    async (type): Promise<void> => {
      const item: IDeficitObjectItem = {
        id: 1,
        assemblyId: 10,
        type,
        name: 'Объект',
        image: '',
        designation: 'СБ-1',
        dateShipment: '',
        requiredKits: 5,
        operations: 3
      };
      const wrapper = mount(DeficitObjectTable, { props: { item }, global });

      // Клик по иконке не должен открывать карточку каталога.
      const action = wrapper.get('[data-testid$="-Operations"]');
      expect(action.text()).toBe('3');
      await action.trigger('click');

      const modal = wrapper.findComponent({ name: 'ModalOperationPath' });
      expect(modal.props()).toMatchObject({ open: true, assembleId: 10 });
      expect(
        wrapper.findComponent({ name: 'ModalCbed' }).attributes('open')
      ).toBe('false');
      expect(
        wrapper.findComponent({ name: 'ModalProduct' }).attributes('open')
      ).toBe('false');

      modal.vm.$emit('unmount-close');
      await nextTick();
      expect(
        wrapper.findComponent({ name: 'ModalOperationPath' }).props('open')
      ).toBe(false);
    }
  );

  it.each([
    [SpetificationEntityKeys.listCbed, 'ModalOperationPath', 'assembleId', 20],
    [
      SpetificationEntityKeys.listDetal,
      'ModalOperationPathMetaloworking',
      'metaloworkingId',
      30
    ]
  ] as const)(
    'открывает путь %s по идентификатору производства, включая нулевой счётчик',
    async (type, name, idProp, id): Promise<void> => {
      const wrapper = mount(DeficitComplectationTable, {
        props: {
          items: [
            {
              label: DeficitComplectationEnum.cbed,
              items: [componentItem(type, 0)]
            }
          ]
        },
        global
      });

      await nextTick();

      // После переноса перехода в ячейку имени колонка действий не нужна.
      expect(wrapper.find('[data-testid$="-HeadRow-Popover"]').exists()).toBe(
        false
      );
      expect(wrapper.find('[data-testid$="-TdPopover"]').exists()).toBe(false);
      expect(
        wrapper.get('[data-testid$="-RowTitle0-TdTitle"]').attributes('colspan')
      ).toBe('14');

      const action = wrapper.get('[data-testid$="-Operations"]');
      expect(action.text()).toBe('0');
      await action.trigger('click');

      expect(wrapper.findComponent({ name }).props()).toMatchObject({
        open: true,
        [idProp]: id
      });
    }
  );

  it('открывает собственный путь принадлежности, сохраняя путь дочерней строки', async (): Promise<void> => {
    const item = componentItem(SpetificationEntityKeys.listDetal);
    item.parent = {
      id: 1,
      type: EntityTypes.product,
      name: 'Родитель',
      designation: 'ИЗД-1',
      assembleId: 10,
      operations: 7
    };
    const wrapper = mount(DeficitComplectationTable, {
      props: {
        isFull: true,
        items: [{ label: DeficitComplectationEnum.detal, items: [item] }]
      },
      global
    });

    await nextTick();

    // Полное представление сохраняет три дополнительные колонки.
    expect(
      wrapper.get('[data-testid$="-RowTitle0-TdTitle"]').attributes('colspan')
    ).toBe('17');

    const actions = wrapper.findAll('[data-testid$="-Operations"]');
    expect(actions.map(action => action.text())).toEqual(['7', '4']);
    await actions[0].trigger('click');

    expect(
      wrapper.findComponent({ name: 'ModalOperationPath' }).props()
    ).toMatchObject({ open: true, assembleId: 10 });
    expect(
      wrapper
        .findComponent({ name: 'ModalOperationPathMetaloworking' })
        .props('open')
    ).toBe(false);
  });

  it.each([
    SpetificationEntityKeys.materialList,
    SpetificationEntityKeys.listPokDet
  ])('скрывает операции у %s', async (type): Promise<void> => {
    const wrapper = mount(DeficitComplectationTable, {
      props: {
        items: [
          {
            label: DeficitComplectationEnum.material,
            items: [componentItem(type)]
          }
        ]
      },
      global
    });

    await nextTick();

    expect(wrapper.find('[data-testid$="-Operations"]').exists()).toBe(false);
  });

  it('сохраняет сообщение об отсутствии производства', async (): Promise<void> => {
    const item = componentItem(SpetificationEntityKeys.listCbed);
    item.assembleId = undefined;
    const wrapper = mount(DeficitComplectationTable, {
      props: {
        items: [{ label: DeficitComplectationEnum.cbed, items: [item] }]
      },
      global
    });

    await nextTick();

    await wrapper.get('[data-testid$="-Operations"]').trigger('click');

    expect(mocks.showMessage).toHaveBeenCalledWith(
      '',
      'Сборка не отправлена на сборку',
      'i'
    );
    expect(
      wrapper.findComponent({ name: 'ModalOperationPath' }).props('open')
    ).toBe(false);
  });
});
