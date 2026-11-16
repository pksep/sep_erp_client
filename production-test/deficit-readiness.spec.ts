import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
  AssembleSchema,
  CbedSchema,
  IzdType,
  StatusScladWorking,
  StockOrderType,
  type ModelAssemble
} from '@pksep/zod-shared';
import type {
  IDeficitComponent,
  IDeficitResponse,
  IDeepDeficitResponse
} from '@/api/interface/deficit.interface';
import useDeficitComplectation from '@/components/Sclad/Complect/ModalsDeficit/extensions/use-deficit-complectation';
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';

const api = vi.hoisted(() => ({ short: vi.fn(), deep: vi.fn() }));

vi.mock('@/api/assemble', () => ({
  default: (): object => ({
    fetchDeficitComplectation: api.short,
    fetchDeepDeficit: api.deep
  })
}));
vi.mock('@/extensions/use-catalog-entity-permissions', () => ({
  useCatalogEntityPermissions: (): object => ({
    canViewCatalogEntity: (): boolean => true,
    getCatalogEntityViewPermission: (): string => ''
  })
}));

enableAutoUnmount(afterEach);

describe('Дефицит: покрытие в отображаемых строках сборок и деталей', (): void => {
  it.each([
    {
      title: 'краткий дефицит 95600',
      full: false,
      left: 32,
      controls: [
        { id: 1344, assembly: true, count: 49, kits: 7, norm: 1, percent: 100 },
        { id: 592, assembly: true, count: 19, kits: 7, norm: 1, percent: 38 },
        { id: 4199, assembly: false, count: 25, kits: 7, norm: 1, percent: 56 },
        { id: 3965, assembly: false, count: 69, kits: 7, norm: 1, percent: 100 }
      ]
    },
    {
      title: 'полный дефицит 95600',
      full: true,
      left: 32,
      controls: [
        { id: 1344, assembly: true, count: 49, kits: 7, norm: 1, percent: 100 },
        { id: 1900, assembly: true, count: 17, kits: 10, norm: 1, percent: 22 },
        { id: 592, assembly: true, count: 19, kits: 7, norm: 1, percent: 38 },
        { id: 4, assembly: false, count: 35, kits: 7, norm: 1, percent: 88 }
      ]
    },
    {
      title: 'краткий дефицит со скриншота: нормы 1, 4 и 2',
      full: false,
      left: 11,
      controls: [
        { id: 1, assembly: true, count: 10, kits: 0, norm: 1, percent: 91 },
        { id: 2, assembly: true, count: 62, kits: 0, norm: 4, percent: 100 },
        { id: 3, assembly: false, count: 17, kits: 0, norm: 2, percent: 77 },
        { id: 4, assembly: false, count: 0, kits: 0, norm: 1, percent: 0 }
      ]
    },
    ...[false, true].map(full => ({
      title: `${full ? 'полный' : 'краткий'} дефицит при нулевой потребности`,
      full,
      left: 0,
      controls: [
        { id: 1, assembly: true, count: 49, kits: 7, norm: 1, percent: 0 },
        { id: 2, assembly: false, count: 25, kits: 7, norm: 1, percent: 0 }
      ]
    }))
  ])('$title', async (scenario): Promise<void> => {
    const errors: unknown[] = [];
    const short: IDeficitResponse = {
      cbeds: [],
      detals: [],
      materials: [],
      pokDets: []
    };
    const deep: IDeepDeficitResponse = {
      cbeds: [],
      detals: [],
      materials: [],
      pokDets: []
    };

    for (const control of scenario.controls) {
      const component: IDeficitComponent = {
        id: control.id,
        name: `Компонент ${control.id}`,
        designation: `TEST-${control.id}`,
        quantity: control.count,
        in_kit: control.kits,
        deficit: 0,
        deficit_by_sclad: control.norm * scenario.left,
        attention: false,
        description: null,
        isOrderedByStockOrder: false,
        actual_shipment_id: null,
        // Нулевая производственная готовность не подменяет покрытие остатком.
        ...(control.assembly
          ? { assemble: [{ id: control.id, precentCreated: 0, operations: 0 }] }
          : {
              metaloworking: [
                { id: control.id, precentCreated: 0, operations: 0 }
              ]
            })
      };
      const key = control.assembly ? 'cbeds' : 'detals';
      short[key].push(component);
      deep[key].push({
        childId: control.id,
        childName: component.name,
        childDesignation: `TEST-${control.id}`,
        description: '',
        parentDesignation: '111.01-19.00СБ',
        parentName: 'Винт со штоком (600) СБ',
        relativeDescription: '',
        parendId: 1281,
        parentType: IzdType.cbed,
        needsBySpecification: control.norm,
        needsTotal: control.norm * scenario.left,
        freeQuantity: Math.max(control.count - control.kits, 0),
        quantity: control.count,
        inKit: control.kits,
        complectationDeficit: 0,
        parentCollected: 7,
        collected: 0,
        productionEntityType: control.assembly
          ? StockOrderType.ass
          : StockOrderType.metall,
        productionEntityID: control.id,
        productionOrdered: 0,
        percentCreated: 0,
        operations: 0,
        deficitBySclad: control.norm * scenario.left,
        totalDeficit: 0,
        attention: false,
        discontinued: false,
        relativeAttention: false,
        relativeDiscontinued: false,
        isOrderedByStockOrder: false,
        status: ''
      });
    }
    api.short.mockReset().mockResolvedValue(short);
    api.deep.mockReset().mockResolvedValue(deep);

    const assembly: ModelAssemble = {
      ...AssembleSchema.parse({
        id: 95600,
        type_izd: IzdType.cbed,
        number_order: 'TEST',
        kolvo_shipments: scenario.left + 12,
        kolvo_create: 5,
        submitted: 0,
        collected: 7,
        status: StatusScladWorking.performed
      }),
      cbed: CbedSchema.parse({
        id: 1281,
        name: 'Винт со штоком (600) СБ',
        designation: '111.01-19.00СБ',
        description: null,
        ava_path: null,
        parametrs: null,
        characteristic: null,
        responsibleId: null,
        assemble_id: null,
        materialList: [],
        listPokDet: [],
        listCbed: scenario.controls
          .filter(item => item.assembly)
          .map(item => ({ id: item.id, quantity: item.norm })),
        listDetal: scenario.controls
          .filter(item => !item.assembly)
          .map(item => ({ id: item.id, quantity: item.norm }))
      })
    };
    const calculation = useDeficitComplectation();
    const load = scenario.full
      ? calculation.setDeepComplectations
      : calculation.setComplectations;
    await load(assembly);
    expect(calculation.state.leftToDo).toBe(scenario.left);

    const wrapper = mount(DeficitComplectationTable, {
      props: {
        items: calculation.state.complectations,
        isFull: scenario.full,
        dataTestid: 'Deficit'
      },
      global: {
        plugins: [createRouter({ history: createMemoryHistory(), routes: [] })],
        directives: { 'permission-disabled': {}, 'number-colored': {} },
        config: {
          errorHandler: (error): void => {
            errors.push(error);
          }
        },
        stubs: {
          TableImage: true,
          ModalProduct: true,
          ModalCbed: true,
          ModalDetal: true,
          ModalMaterialInformation: true,
          ModalOperationPath: true,
          ModalOperationPathMetaloworking: true,
          AssemblyKitByParent: true,
          ModalNeedShipmentsToSclad: true
        }
      }
    });

    // Повторяем штатную подготовку строк с тем же ответом, как при обновлении.
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt) {
        calculation.resetComplectations();
        await load(assembly);
        await wrapper.setProps({ items: calculation.state.complectations });
      }
      await flushPromises();

      for (const control of scenario.controls) {
        const group = control.assembly ? 0 : 1;
        const prefix = `Deficit-TableRow${group}${control.id}`;
        const percent = wrapper.get(
          `[data-testid="${prefix}-Name-NameCell-FooterStatus-ReadinessWrapper-Inner"]`
        );
        expect(percent.isVisible()).toBe(true);
        expect(percent.text()).toBe(`${control.percent}%`);
        expect(wrapper.get(`[data-testid="${prefix}-FreeCount"]`).text()).toBe(
          String(Math.max(control.count - control.kits, 0))
        );
        expect(wrapper.get(`[data-testid="${prefix}-Demand"]`).text()).toBe(
          String(control.norm * scenario.left)
        );
      }
      expect(errors).toEqual([]);
    }
    expect(scenario.full ? api.deep : api.short).toHaveBeenCalledTimes(2);
  });
});
