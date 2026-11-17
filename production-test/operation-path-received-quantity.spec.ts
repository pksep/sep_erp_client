import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { ActionEntityTypes } from '@pksep/zod-shared';
import AssemblyPath from '@/components/Assembly/ModalOperationPath.vue';
import MetalPath from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import Information from '@/components/Assembly/Information.vue';
import OperationPathInfo from '@/components/Sclad/OperationPathInfo.vue';
import OperationPathTasks from '@/components/ProductionTask/OperationPathTasks.vue';

const api = vi.hoisted(() => ({ assembly: vi.fn(), metal: vi.fn() }));

vi.mock('@/api/assemble', () => ({
  default: (): object => ({ fetchAssembleById: api.assembly })
}));
vi.mock('@/api/metalloworking', () => ({
  default: (): object => ({ fetchById: api.metal })
}));
vi.mock('@/components/Assembly/extenstions/use-complectation-table', () => ({
  default: (): object => ({
    state: {},
    initComplectationTable: vi.fn(),
    resetComplectationTable: vi.fn()
  })
}));
vi.mock('@/extensions/excel-export/use-operation-path-excel-export', () => ({
  default: (): object => ({})
}));
vi.mock('@/UI/ModalRight.vue', () => ({
  default: { template: '<div><slot /></div>' }
}));
vi.mock('@/components/Assembly/Information.vue', () => ({
  default: {
    props: ['requiredQuantity', 'entity'],
    template: '<div><slot name="production-tasks" /></div>'
  }
}));
vi.mock('@/components/Sclad/OperationPathInfo.vue', () => ({
  default: {
    props: ['productionTaskQuantity', 'productionTaskId'],
    template: '<div />'
  }
}));
vi.mock('@/components/ProductionTask/OperationPathTasks.vue', () => ({
  default: { emits: ['unmount-select'], template: '<div />' }
}));
vi.mock(
  '@/components/ProductionTask/OperationPathAdditionalProcess.vue',
  () => ({ default: { template: '<div />' } })
);

enableAutoUnmount(afterEach);

beforeEach((): void => {
  api.assembly.mockReset();
  api.metal.mockReset();
});

describe.each(['assembly', 'metal'] as const)(
  'Оприходование в производственном пути: %s',
  kind => {
    it.each([
      [25, 15, 10],
      [25, 0, 25],
      [25, 25, 0],
      [25, 30, 0]
    ])(
      'использует остаток заказа %s − %s = %s для шапки и операций',
      async (ordered, received, remaining): Promise<void> => {
        const entity = { id: 4726, techProcesses: { id: 1, operations: [] } };
        const response = {
          id: 259446,
          number_order: '26-8326',
          type_izd: ActionEntityTypes.cbed,
          kolvo_shipments: ordered,
          kolvo_create: received,
          [kind === 'assembly' ? 'cbed' : 'detal']: entity
        };
        api[kind].mockImplementation(
          async (): Promise<object> => ({ ...response })
        );
        const wrapper = mount(kind === 'assembly' ? AssemblyPath : MetalPath, {
          props: {
            open: true,
            ...(kind === 'assembly'
              ? { assembleId: 259446 }
              : { metaloworkingId: 259446 })
          },
          global: {
            stubs: {
              Accordion: true,
              ModalMark: true,
              MiniLoader: true,
              HtmlTablePrintControl: true
            }
          }
        });
        await flushPromises();
        expect(
          wrapper.getComponent(Information).props('requiredQuantity')
        ).toBe(remaining);
        expect(
          wrapper
            .getComponent(OperationPathInfo)
            .props('productionTaskQuantity')
        ).toBe(remaining);

        // Выбранные ПЗ уже содержат актуальные 6 и 4 шт.; приход повторно не вычитается.
        for (const [id, quantity] of [
          [679, 6],
          [687, 4]
        ]) {
          wrapper
            .getComponent(OperationPathTasks)
            .vm.$emit('unmount-select', { id, quantity });
          await flushPromises();
          expect(
            wrapper.getComponent(Information).props('requiredQuantity')
          ).toBe(quantity);
          expect(
            wrapper
              .getComponent(OperationPathInfo)
              .props('productionTaskQuantity')
          ).toBe(quantity);
        }
        wrapper
          .getComponent(OperationPathTasks)
          .vm.$emit('unmount-select', null);
        await flushPromises();
        expect(
          wrapper.getComponent(Information).props('requiredQuantity')
        ).toBe(remaining);
      }
    );
  }
);
