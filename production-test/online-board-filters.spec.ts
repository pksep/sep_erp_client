import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, shallowMount } from '@vue/test-utils';
import { StockOrderType } from '@pksep/zod-shared';
import BoardFilters from '@/components/OnlineBoard/BoardFilters.vue';
import { OnlineBoardEnum } from '@/utils/enums';

const {
  getAllUsers,
  fetchGetUserById,
  getAllTypeOperationsStatic,
  showMessage
} = vi.hoisted(() => ({
  getAllUsers: vi.fn(),
  fetchGetUserById: vi.fn(),
  getAllTypeOperationsStatic: vi.fn(),
  showMessage: vi.fn()
}));

vi.mock('vue-router', () => ({ useRoute: () => ({ query: {} }) }));
vi.mock('@/stores/production-task', () => ({
  useProductionTaskStore: () => ({})
}));
vi.mock('@/stores/users', () => ({
  useUsersStore: () => ({
    getAllUsers,
    getUsers: [{ id: 17, login: 'employee' }]
  })
}));
vi.mock('@/api/users', () => ({ default: () => ({ fetchGetUserById }) }));
vi.mock('@/stores/operation', () => ({
  useOperationStore: () => ({ getAllTypeOperationsStatic })
}));
vi.mock('@/utils/helpers/show-message', () => ({ showMessage }));
vi.mock('@/UI/OrderFilter/OrderFilter.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('@/UI/ParentFilter.vue', () => ({ default: { template: '<div />' } }));
vi.mock('@/components/OnlineBoard/ProductionFilter.vue', () => ({
  default: { template: '<div />' }
}));

describe('Инициализация фильтров табло', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('передаёт фильтры таблице и запускает все справочники до первого ответа', async () => {
    const user = Promise.withResolvers<{ id: number }>();
    const employees = Promise.withResolvers<never[]>();
    const operations = Promise.withResolvers<{ id: number; name: string }[]>();
    fetchGetUserById.mockReturnValue(user.promise);
    getAllUsers.mockReturnValue(employees.promise);
    getAllTypeOperationsStatic.mockReturnValue(operations.promise);

    const initialFilters = {
      employeIds: [17],
      typeOperationIds: [29],
      childrenByProductionTaskIds: [35],
      userByProductioinTask: {
        filterIt: true,
        userId: 17,
        productionTaskIds: []
      },
      isReadnessToComplectation: true
    };

    const wrapper = shallowMount(BoardFilters, {
      props: {
        type: OnlineBoardEnum.onlineBoard,
        workingType: StockOrderType.ass,
        tooltipTextDate: '',
        initialFilters
      }
    });

    expect(wrapper.emitted('unmount')).toEqual([
      [expect.objectContaining(initialFilters)]
    ]);
    expect(fetchGetUserById).toHaveBeenCalledWith(
      expect.objectContaining({ id: 17 })
    );
    expect(getAllUsers).toHaveBeenCalledWith({
      light: true,
      checkedCache: false
    });
    expect(getAllTypeOperationsStatic).toHaveBeenCalledWith({
      forWorking: StockOrderType.ass
    });

    operations.resolve([{ id: 29, name: 'Сборка' }]);
    await flushPromises();

    expect(
      wrapper.getComponent('#board-filter-operations').props('modelValue')
    ).toEqual(['Сборка']);

    user.resolve({ id: 17 });
    employees.resolve([]);
    await flushPromises();

    expect(
      wrapper.getComponent('#board-filter-employees').props('modelValue')
    ).toEqual(['employee']);
    expect(wrapper.emitted('unmount')).toHaveLength(1);
    wrapper.unmount();
  });

  it('сохраняет ID операций при null и при ошибке после смены вида работ', async () => {
    getAllUsers.mockResolvedValue([]);
    getAllTypeOperationsStatic
      .mockResolvedValueOnce(null)
      .mockRejectedValueOnce(new Error('HTTP 503'));

    const wrapper = shallowMount(BoardFilters, {
      props: {
        type: OnlineBoardEnum.onlineBoard,
        workingType: StockOrderType.metall,
        tooltipTextDate: '',
        initialFilters: { typeOperationIds: [29] }
      }
    });

    await flushPromises();
    expect(
      wrapper.getComponent('#board-filter-operations').props('options')
    ).toEqual([]);
    expect(fetchGetUserById).not.toHaveBeenCalled();

    await wrapper.setProps({ workingType: StockOrderType.ass });
    await flushPromises();

    expect(showMessage).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('unmount')).toEqual([
      [expect.objectContaining({ typeOperationIds: [29] })]
    ]);
    wrapper.unmount();
  });

  it('игнорирует запоздавшие операции и восстанавливает сотрудников при сбое запроса профиля', async () => {
    const oldOperations =
      Promise.withResolvers<{ id: number; name: string }[]>();
    getAllUsers.mockResolvedValue([]);
    fetchGetUserById.mockRejectedValue(new Error('HTTP 503'));
    getAllTypeOperationsStatic
      .mockReturnValueOnce(oldOperations.promise)
      .mockResolvedValueOnce([{ id: 29, name: 'Сборка' }]);

    const wrapper = shallowMount(BoardFilters, {
      props: {
        type: OnlineBoardEnum.onlineBoard,
        workingType: StockOrderType.metall,
        tooltipTextDate: '',
        initialFilters: {
          employeIds: [17],
          typeOperationIds: [29],
          userByProductioinTask: {
            filterIt: true,
            userId: 17,
            productionTaskIds: []
          }
        }
      }
    });

    await wrapper.setProps({ workingType: StockOrderType.ass });
    await flushPromises();
    oldOperations.resolve([{ id: 29, name: 'Токарная' }]);
    await flushPromises();

    expect(
      wrapper.getComponent('#board-filter-operations').props('modelValue')
    ).toEqual(['Сборка']);
    expect(
      wrapper.getComponent('#board-filter-employees').props('modelValue')
    ).toEqual(['employee']);
    expect(showMessage).toHaveBeenCalledOnce();
    expect(wrapper.emitted('unmount')).toHaveLength(1);
    wrapper.unmount();
  });
});
