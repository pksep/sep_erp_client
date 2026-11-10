import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { WorkStartCalcType } from '@pksep/zod-shared';
import OperationPathStartTimeControl from '@/components/ProductionTask/OperationPathStartTimeControl.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import type { IOperationPathStartTimeOperation } from '@/components/ProductionTask/interface/operation-path-start-time';

const api = vi.hoisted(() => ({ save: vi.fn(), canUpdate: true }));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({ fetchSetOperationPositionStartTime: api.save })
}));

vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (): boolean => api.canUpdate
  })
}));

enableAutoUnmount(afterEach);

/** Формирует automatic-операцию существующего ПЗ без подмены её серверного id. */
const operation = (): IOperationPathStartTimeOperation => ({
  id: 10,
  idx: 2,
  name: 26,
  full_name: 'Токарная',
  ban: false,
  preTime: 0,
  helperTime: 0,
  mainTime: 10,
  generalCountTime: '',
  description: '',
  instrumentList: '',
  instrumentID: null,
  instrumentMerList: '',
  instrumentMerID: null,
  instrumentOsnList: '',
  instrumentOsnID: null,
  eqList: '',
  eqID: null,
  tOperationId: 26,
  tech_process_id: 3,
  workStartCalcType: WorkStartCalcType.automatic,
  operationPositionId: 71,
  isRelevance: true,
  isManualStartTime: false,
  startTime: '2026-10-29T08:00:00Z'
});

/** Монтирует реальный контрол календаря с изолированными транспортом и правами. */
const mountControl = (value = operation()): ReturnType<typeof mount> =>
  mount(OperationPathStartTimeControl, {
    props: { operation: value },
    global: { stubs: { teleport: true } }
  });

beforeEach((): void => {
  api.canUpdate = true;
  api.save.mockReset().mockResolvedValue(undefined);
});

describe('Рассчитанное начало работ в производственном пути', () => {
  it.each([true, false])(
    'не позволяет вручную менять начало независимо от права записи: %s',
    (canUpdate): void => {
      api.canUpdate = canUpdate;
      const wrapper = mountControl();

      expect(wrapper.find('button').exists()).toBe(false);
      expect(
        wrapper.findComponent({ name: 'ManualStartTimeModal' }).exists()
      ).toBe(false);
      expect(api.save).not.toHaveBeenCalled();
    }
  );

  it('показывает даты и ресурсы каждой доли без редактора', (): void => {
    const value = operation();
    value.startTimeAssignments = [
      {
        id: 81,
        quantity: 2,
        startTime: '2026-10-29T09:00:00Z',
        isManualStartTime: false,
        isRelevant: true,
        userLogin: 'Первый',
        equipmentName: null
      },
      {
        id: 82,
        quantity: 3,
        startTime: '2026-10-30T10:00:00Z',
        isManualStartTime: false,
        isRelevant: false,
        userLogin: 'Второй',
        equipmentName: 'Станок 2'
      }
    ];
    const wrapper = mountControl(value);
    const rows = wrapper.findAll(
      '.operation-path-start-time__target_assignment'
    );

    expect(rows).toHaveLength(2);
    for (const [index, assignment] of value.startTimeAssignments.entries()) {
      expect(rows[index].text()).toContain(
        `Доля ${index + 1}: ${assignment.quantity} шт.`
      );
      expect(rows[index].text()).toContain(assignment.userLogin);
      expect(rows[index].text()).toContain(
        getLocalDateAndTime(assignment.startTime, true)
      );
    }
    expect(rows[1].text()).toContain('Станок 2');
    expect(wrapper.find('button').exists()).toBe(false);
    expect(api.save).not.toHaveBeenCalled();
  });

  it('после отмены разделения убирает подпись доли, сохраняя обычный индикатор', async (): Promise<void> => {
    const value = operation();
    const assignment = {
      id: 81,
      quantity: 2,
      startTime: '2026-10-30T10:00:00Z',
      isManualStartTime: false,
      isRelevant: true,
      userLogin: 'Первый',
      equipmentName: 'Станок'
    };
    const wrapper = mountControl({
      ...value,
      startTimeAssignments: [assignment, { ...assignment, id: 82, quantity: 3 }]
    });
    expect(
      wrapper.findAll('.operation-path-start-time__target_assignment')
    ).toHaveLength(2);

    await wrapper.setProps({
      operation: {
        ...value,
        startTimeAssignments: [{ ...assignment, quantity: 5 }]
      }
    });
    expect(
      wrapper.find('.operation-path-start-time__assignment').exists()
    ).toBe(false);
    expect(wrapper.findAll('.operation-path-start-time__target')).toHaveLength(
      1
    );
    expect(wrapper.find('button').exists()).toBe(false);
    expect(api.save).not.toHaveBeenCalled();
  });

  it.each([
    { workStartCalcType: WorkStartCalcType.byStockOrderDate },
    { operationPositionId: null },
    { isRelevance: false }
  ])('оставляет позицию без ручного редактора: %j', (changes): void => {
    const wrapper = mountControl({ ...operation(), ...changes });

    expect(wrapper.find('button').exists()).toBe(false);
    expect(api.save).not.toHaveBeenCalled();
  });
});
