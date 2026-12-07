import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, shallowMount } from '@vue/test-utils';
import { StockOrderType } from '@pksep/zod-shared';
import { ClientError } from '@pksep/reqi';
import { useMainCreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/extenstions/use-main-create-production-task';
import TaskModal from '@/components/Production/ModalOneProductionTaskNew.vue';
import type { IUniqueOperation } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/production-task-extenstions';

const calls = vi.hoisted(() => ({
  create: vi.fn(),
  split: vi.fn(),
  getTask: vi.fn(),
  add: vi.fn(),
  message: vi.fn()
}));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({
    fetchSplitProductionTask: calls.split,
    fetchProductionTaskById: calls.getTask,
    fetchAddingProductionTaskPosition: calls.add
  })
}));
vi.mock('@/stores/production-task', () => ({
  useProductionTaskStore: (): object => ({
    fetchCreateProductionTask: calls.create,
    fetchProductionTaskById: calls.getTask
  })
}));
vi.mock('@/extensions/filters/use-filter', () => ({
  default: (): object => ({ setQueries: vi.fn() })
}));
vi.mock('@/stores/users', () => ({
  useUsersStore: (): object => ({ getUsers: [], getAllUsers: vi.fn() })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({ canRequirement: (): boolean => true })
}));
vi.mock('@/stores/production-task-display-number', () => ({
  useProductionTaskDisplayNumberStore: (): object => ({
    displayNumberById: {},
    ensureDisplayNumber: vi.fn(),
    refreshDisplayNumbers: vi.fn()
  })
}));
vi.mock('@/utils/helpers/show-message', async importOriginal => ({
  ...(await importOriginal<object>()),
  showMessage: calls.message
}));

/** Подготавливает выбранную позицию с корректным назначением одной операции. */
const prepareCreate = (): {
  page: ReturnType<typeof useMainCreateProductionTask>;
  operations: IUniqueOperation[];
} => {
  const page = useMainCreateProductionTask({
    props: { productionOperationType: StockOrderType.ass },
    emits: vi.fn()
  });
  const position = {
    id: 100,
    myQuantity: 2,
    entity: { techProcesses: { operations: [{ id: 7 }] } },
    operationId: 7,
    selectedUsers: [2],
    selectedEquipments: []
  };
  page.state.selectedPositionPO = [position];

  return {
    page,
    operations: [
      { tOperationId: 3, counts: 1, productionOperatioins: [position] }
    ]
  };
};

beforeEach((): void => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  calls.getTask.mockResolvedValue({
    id: 1173,
    working_type: StockOrderType.ass,
    due_data: '2026-12-07T08:00:00.000Z',
    workingPosition: [],
    production_operation_pos: [],
    children: []
  });
});

afterEach((): void => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('Отправка производственного задания', (): void => {
  it('отправляет создание один раз при быстрых кликах и после успеха до reload', async (): Promise<void> => {
    const { page, operations } = prepareCreate();
    let finish = (): void => {};
    calls.create.mockImplementation(
      () => new Promise(resolve => (finish = (): void => resolve({ id: 1182 })))
    );

    const first = page.createProductionTask(operations);
    await page.createProductionTask(operations);
    expect(calls.create).toHaveBeenCalledTimes(1);
    finish();
    await first;
    await page.createProductionTask(operations);

    expect(calls.create).toHaveBeenCalledTimes(1);
    expect(page.state.isFectching).toBe(true);
    expect(page.state.loader).toBe(true);
  });

  it('разрешает повторное создание после ошибки и сохраняет назначения', async (): Promise<void> => {
    const { page, operations } = prepareCreate();
    calls.create.mockRejectedValueOnce(new Error('Ошибка сохранения'));
    calls.create.mockResolvedValueOnce({ id: 1182 });

    await page.createProductionTask(operations);
    expect(page.state.isFectching).toBe(false);
    expect(page.state.loader).toBe(false);
    expect(page.state.selectedPositionPO[0].selectedUsers).toEqual([2]);
    await page.createProductionTask(operations);

    expect(calls.create).toHaveBeenCalledTimes(2);
    expect(page.state.isFectching).toBe(true);
  });

  it('игнорирует повторные события разделения до ответа и снимает блокировку после ошибки', async (): Promise<void> => {
    const wrapper = shallowMount(TaskModal, {
      props: { open: true, id: 1173 },
      global: {
        stubs: {
          teleport: true,
          RouterLink: true,
          ModalPTSort: {
            name: 'ModalPTSort',
            props: ['submitting'],
            template: '<div />'
          }
        },
        directives: { 'permission-disabled': {} }
      }
    });
    await flushPromises();
    let wizard = wrapper.findComponent({ name: 'ModalPTSort' });
    expect(wizard.exists()).toBe(true);
    let fail = (): void => {};
    calls.split.mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          fail = (): void =>
            reject(new ClientError(409, 'Повторите разделение'));
        })
    );
    const payload = {
      positions: [
        { productionOperationPosId: 10, quantity: 1, operationAssignments: [] }
      ]
    };

    wizard.vm.$emit('unmount-decomposition', payload);
    wizard.vm.$emit('unmount-decomposition', payload);
    await flushPromises();
    expect(calls.split).toHaveBeenCalledTimes(1);
    wizard = wrapper.getComponent({ name: 'ModalPTSort' });
    expect(wizard.props('submitting')).toBe(true);
    fail();
    await flushPromises();
    wizard = wrapper.getComponent({ name: 'ModalPTSort' });
    expect(wizard.props('submitting')).toBe(false);
    expect(calls.message).toHaveBeenCalledWith('', 'Повторите разделение', 'e');

    calls.split.mockResolvedValueOnce({ id: 1182 });
    wizard.vm.$emit('unmount-decomposition', payload);
    wizard.vm.$emit('unmount-decomposition', payload);
    await flushPromises();
    expect(calls.split).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('unmount-decomposed')).toHaveLength(1);
    wrapper.unmount();
  });
});
