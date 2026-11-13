import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { EntityTypes, WaybilTypeComingEnums } from '@pksep/zod-shared';
import ComingTable from '@/components/Sclad/ComingToSclad/ComingTable.vue';

vi.mock('@/extensions/use-catalog-entity-permissions', () => ({
  useCatalogEntityPermissions: (): object => ({
    canViewCatalogEntity: (): boolean => true,
    getCatalogEntityViewPermission: (): string => ''
  })
}));

enableAutoUnmount(afterEach);

describe('Приход МО: отображение готовности последней активной операции', (): void => {
  it.each([
    {
      name: 'Корпус подшипника (верхний)',
      designation: '111.01-02.07',
      id: 262713,
      ordered: 27,
      received: 0,
      completed: [[27], [13, 11]],
      expected: 89
    },
    {
      name: 'Маслобак КПН,КПП10 (750)',
      designation: '119.04-02.02.02',
      id: 254628,
      ordered: 15,
      received: 1,
      completed: [[2, 13], [15], [6]],
      expected: 43
    },
    {
      name: 'Последняя операция без годных отметок',
      designation: 'TEST-0',
      id: 1,
      ordered: 27,
      received: 0,
      completed: [[27], []],
      expected: 0
    },
    {
      name: 'Полностью выполнено',
      designation: 'TEST-100',
      id: 2,
      ordered: 27,
      received: 0,
      completed: [[27], [27]],
      expected: 100
    },
    {
      name: 'Превышение заказа',
      designation: 'TEST-CAP',
      id: 3,
      ordered: 27,
      received: 0,
      completed: [[27], [30]],
      expected: 100
    }
  ])(
    '$name: $expected% после повторного открытия',
    async (scenario): Promise<void> => {
      const errors: unknown[] = [];
      const coming = {
        id: scenario.id,
        entityId: scenario.id,
        type: EntityTypes.detal,
        name: scenario.name,
        designation: scenario.designation,
        kolvo_shipments: scenario.ordered,
        kolvo_create: scenario.received,
        maxCreateKol: scenario.completed
          .at(-1)
          .reduce((sum, kol) => sum + kol, 0),
        countParish: 0,
        isSelected: false,
        precentCreated: scenario.expected,
        detal: {
          techProcesses: {
            operations: scenario.completed.map((quantities, index) => ({
              idx: index + 1,
              ban: false,
              marks: quantities.map((kol, markIndex) => ({
                kol,
                // Уже оприходованная единица вычитается на первых операциях.
                quantity_shipped:
                  index < scenario.completed.length - 1 && markIndex === 0
                    ? scenario.received
                    : 0,
                ban: false,
                brak: false
              }))
            }))
          }
        }
      };

      // Брак, отменённые отметки и отменённая последующая операция не влияют на готовность.
      coming.detal.techProcesses.operations
        .at(-1)
        .marks.push(
          { kol: 100, quantity_shipped: 0, ban: true, brak: false },
          { kol: 100, quantity_shipped: 0, ban: false, brak: true }
        );
      coming.detal.techProcesses.operations.push({
        idx: 99,
        ban: true,
        marks: [{ kol: 0, quantity_shipped: 0, ban: false, brak: false }]
      });
      coming.detal.techProcesses.operations.reverse();

      // Повторный mount воспроизводит уничтожение таблицы при закрытии формы.
      for (let opening = 0; opening < 2; opening++) {
        const wrapper = mount(ComingTable, {
          props: {
            comings: [structuredClone(coming)],
            hideIds: [],
            type: WaybilTypeComingEnums.metal,
            dataTestid: 'Receipt'
          },
          global: {
            plugins: [
              createRouter({ history: createMemoryHistory(), routes: [] })
            ],
            directives: { 'permission-disabled': {}, 'number-colored': {} },
            config: {
              errorHandler: (error): void => {
                errors.push(error);
              }
            },
            stubs: {
              ActionPopover: true,
              TableImage: true,
              ModalShipmentsToIzed: true,
              ModalOperationPath: true,
              ModalOperationPathMetaloworking: true,
              ModalDetal: true,
              ModalProduct: true,
              ModalCbed: true
            }
          }
        });
        await flushPromises();

        const percent = wrapper.get(
          `[data-testid="Receipt-Row${scenario.id}-TdPercent"]`
        );
        expect(percent.isVisible()).toBe(true);
        expect(percent.text()).toBe(`${scenario.expected}%`);
        expect(
          wrapper.get(`[data-testid="Receipt-Row${scenario.id}-TdName"]`).text()
        ).toContain(scenario.name);
        expect(errors).toEqual([]);
        wrapper.unmount();
      }
    }
  );
});
