import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { IzdType, StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import ProductionScheduleNotice from '@/components/ProductionTask/ProductionScheduleNotice.vue';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';

const access = vi.hoisted(() => ({ production: true }));

vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (policy?: { resource?: string }): boolean =>
      !policy || (policy.resource === 'production.tasks' && access.production),
    $subscribe: (): (() => void) => (): void => {}
  })
}));

enableAutoUnmount(afterEach);

describe('schedule warning permissions', () => {
  it.each([true, false])(
    'keeps split permission independent of catalog access: %s',
    async (production): Promise<void> => {
      access.production = production;
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/', component: { template: '<div />' } }]
      });
      await router.push('/');
      const wrapper = mount(ExecutiveEquipment, {
        props: {
          items: [
            {
              id: 42,
              entityId: 3,
              type: IzdType.detal,
              name: 'Корпус',
              designation: 'Д-1',
              productionTaskId: 11,
              operationPosId: 71,
              productionOperationType: StockOrderType.metall,
              operationArr: [],
              marks: [],
              operation: 1,
              transferableQuantity: 0,
              scheduleWarning: {
                positionId: 71,
                assignmentId: null,
                latenessMinutes: 60,
                message: 'Операция опаздывает',
                candidateResource: 'equipment:2',
                candidateName: 'Станок 2',
                suggestedQuantity: 20,
                savedMinutes: 30
              }
            }
          ],
          allowOperationSplit: true,
          isTourEnabled: false,
          sortArr: [tablesEnumConfig.name]
        },
        global: {
          plugins: [router],
          directives: { permissionDisabled: vPermissionDisabled },
          stubs: {
            YTable: { template: '<table><slot name="body-group" /></table>' },
            YTableRow: { template: '<tr><slot /></tr>' },
            draggableComponent: {
              props: ['modelValue'],
              template:
                '<tbody><template v-for="(item, index) in modelValue"><slot name="item" :element="item" :index="index" /></template></tbody>'
            },
            teleport: true
          }
        }
      });
      const notice = wrapper.getComponent(ProductionScheduleNotice);
      expect(notice.text()).toContain('Операция опаздывает');
      // Catalog denial is restricted to the name and does not capture warning clicks.
      expect(notice.element.closest('[data-permission-disabled]')).toBeNull();
      expect(
        wrapper.find('.table-name-cell.permission-disabled').exists()
      ).toBe(true);
      const split = notice.find('button');
      expect(split.exists()).toBe(production);
      if (production) {
        await split.trigger('click');
        expect(wrapper.emitted('unmount-split-operation')).toEqual([
          [11, 42, 71]
        ]);
      } else {
        expect(wrapper.emitted('unmount-split-operation')).toBeUndefined();
      }
    }
  );
});
