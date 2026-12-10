import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, reactive } from 'vue';
import type { IGetByOperation } from '@pksep/zod-shared';
import type { IExecutiveTableItemNew } from '@/components/ProductionTask/interface';
import type { IProductionTaskOperationResponse } from '@/api/interface/production-task-operation-response';
import type { IOperationTaskPaginationState } from '@/views/Production/ProductionTask/interface/operation-task-pagination';
import { useOperationTaskPagination } from '@/views/Production/ProductionTask/extensions/use-operation-task-pagination';

enableAutoUnmount(afterEach);

/** Создаёт минимальную строку для проверки сохранения и замены страниц. */
const row = (page: number, version: string): IExecutiveTableItemNew =>
  ({
    operationPosId: page + 1,
    name: `${version}-${page}`
  }) as IExecutiveTableItemNew;

/** Создаёт различимый ответ страницы без расчётов представления ячеек. */
const response = (
  page = 0,
  version = 'new'
): IProductionTaskOperationResponse => ({
  positions: [{ operationPosId: page + 1 } as IGetByOperation],
  count: version === 'search' ? 1 : 100,
  queueViolation: { operationPositionId: page + 1 },
  totalData: {
    totalRemaining: version === 'search' ? 1 : 10,
    totalProductionTime: 0,
    totalProductionTaskOrdered: 0
  }
});

/** Монтирует пагинатор с двумя уже показанными страницами и управляемыми ответами. */
const setup = (): {
  state: IOperationTaskPaginationState;
  pagination: ReturnType<typeof useOperationTaskPagination>;
  getPage: ReturnType<
    typeof vi.fn<(page: number) => Promise<IProductionTaskOperationResponse>>
  >;
} => {
  const state = reactive<IOperationTaskPaginationState>({
    data: response(0, 'old'),
    positions: [row(0, 'old'), row(1, 'old')],
    page: 1,
    itemsCount: 100,
    isLoading: false,
    isPaginating: false,
    isScrolling: false
  });
  const getPage =
    vi.fn<(page: number) => Promise<IProductionTaskOperationResponse>>();
  let pagination!: ReturnType<typeof useOperationTaskPagination>;

  mount(
    defineComponent({
      setup(): () => ReturnType<typeof h> {
        pagination = useOperationTaskPagination({
          state,
          getPage,
          mapPosition: item => row(item.operationPosId - 1, 'new'),
          setTotalTime: vi.fn(),
          isNavigating: () => false,
          getContext: () => 'operation-12'
        });

        return (): ReturnType<typeof h> => h('div');
      }
    })
  );

  return { state, pagination, getPage };
};

describe('Фоновое обновление таблиц по операции', (): void => {
  it('сохраняет строки до готовности всех страниц и блокирует параллельную пагинацию', async (): Promise<void> => {
    const { state, pagination, getPage } = setup();
    const first = Promise.withResolvers<IProductionTaskOperationResponse>();
    const second = Promise.withResolvers<IProductionTaskOperationResponse>();
    getPage
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const refresh = pagination.reload(true);

    expect(state.isLoading).toBe(false);
    expect(state.positions.map(item => item.name)).toEqual(['old-0', 'old-1']);
    await pagination.callPagination(new Event('scroll'));
    expect(await pagination.loadTarget()).toBeNull();
    expect(getPage.mock.calls).toEqual([[0], [1]]);

    second.resolve(response(1));
    await flushPromises();
    expect(state.positions.map(item => item.name)).toEqual(['old-0', 'old-1']);
    first.resolve(response(0));
    await refresh;

    expect(state.positions.map(item => item.name)).toEqual(['new-0', 'new-1']);
    expect(state.page).toBe(1);
    expect(state.itemsCount).toBe(100);
    expect(state.data.queueViolation).toEqual({ operationPositionId: 1 });
  });

  it('сохраняет прежние строки при ошибке и допускает повтор обновления', async (): Promise<void> => {
    const { state, pagination, getPage } = setup();
    getPage
      .mockResolvedValueOnce(response())
      .mockRejectedValueOnce(new Error('offline'));

    await expect(pagination.reload(true)).rejects.toThrow('offline');
    expect(state.positions.map(item => item.name)).toEqual(['old-0', 'old-1']);
    expect(state.page).toBe(1);
    expect(state.isLoading).toBe(false);

    getPage.mockImplementation(async page => response(page));
    await pagination.reload(true);
    expect(state.positions.map(item => item.name)).toEqual(['new-0', 'new-1']);
  });

  it('обычная загрузка очищает строки, включает скелетон и возвращает первую страницу', async (): Promise<void> => {
    const { state, pagination, getPage } = setup();
    const pending = Promise.withResolvers<IProductionTaskOperationResponse>();
    getPage.mockReturnValueOnce(pending.promise);
    const loading = pagination.reload();

    expect(state.isLoading).toBe(true);
    expect(state.positions).toEqual([]);
    expect(state.page).toBe(0);
    pending.resolve(response());
    await loading;

    expect(state.positions.map(item => item.name)).toEqual(['new-0']);
    expect(state.isLoading).toBe(false);
  });

  it('не применяет старое обновление поверх результата нового фильтра', async (): Promise<void> => {
    const { state, pagination, getPage } = setup();
    const old = Promise.withResolvers<IProductionTaskOperationResponse>();
    getPage.mockReturnValueOnce(old.promise).mockResolvedValueOnce(response(1));
    const refresh = pagination.reload(true);
    getPage.mockResolvedValueOnce(response(0, 'search'));
    await pagination.reload();
    old.resolve(response());
    await refresh;

    expect(state.positions).toHaveLength(1);
    expect(state.itemsCount).toBe(1);
    expect(state.data.totalData?.totalRemaining).toBe(1);
    expect(state.page).toBe(0);
  });
});
