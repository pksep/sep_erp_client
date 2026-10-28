import {
  CbedPaginationDtoZodType,
  GetRemainsCbedDtoZodType,
  IPaginationReturnData,
  ModelCbed
} from '@pksep/zod-shared';
import { debounce } from 'lodash';
import useCbed from '@/api/cbed';
import type { CbedPaginationApplyGuard } from '@/stores/interfaces/cbed';
import { ref, reactive, getCurrentScope, onScopeDispose } from 'vue';
import type { ICbedTable } from './interface/cbed-table';

/** Хранит выборку каталога или остатков только текущей таблицы. */
export function useCbedTable(): ICbedTable {
  const allCbed = ref<ModelCbed[]>([]);
  const totalCbedCount = ref(0);
  // Debounce создаётся для конкретной таблицы, без общей очереди запросов.
  const debouncedFetch = debounce(_getAllCbedPagination, 300);
  if (getCurrentScope()) onScopeDispose(() => debouncedFetch.cancel());

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function _getAllCbedPagination(
    data: CbedPaginationDtoZodType,
    deleteOlds = false,
    shouldApply?: CbedPaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelCbed> | null> {
    const res = await useCbed().fetchCbedWithPagination(data);
    if (!res) return null;

    // Не записываем ответ, если после его отправки параметры поиска изменились.
    if (shouldApply && !shouldApply()) return res;

    if (deleteOlds || data.page === 0) {
      setCbedPagination(res);
    } else {
      addAllCbedPagination(res);
    }

    return res;
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function fetchAllCbedPagination(
    data: CbedPaginationDtoZodType,
    deleteOlds = false,
    shouldApply?: CbedPaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelCbed> | null> {
    // Применяем ответ к локальной выборке без задержки debounce.
    return await _getAllCbedPagination(data, deleteOlds, shouldApply);
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  function getAllCbedPagination(
    data: CbedPaginationDtoZodType,
    deleteOlds = false
  ): void {
    debouncedFetch(data, deleteOlds);
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function getCbedRemains(
    data: GetRemainsCbedDtoZodType
  ): Promise<IPaginationReturnData<ModelCbed> | null> {
    const res = await useCbed().fetchCbedRemainsWithPagination(data);
    if (!res) return null;

    if (data.page === 0) {
      setCbedPagination(res);
    } else {
      addAllCbedPagination(res);
    }
    return res;
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  function clearAllCbed(): void {
    totalCbedCount.value = 0;
    allCbed.value = [];
  }

  /** Применяет страницу к локальным строкам. */
  function setCbedPagination(res: IPaginationReturnData<ModelCbed>): void {
    allCbed.value = res.rows;
    totalCbedCount.value = res.count;
  }

  /** Применяет страницу к локальным строкам. */
  function addAllCbedPagination(cbed: IPaginationReturnData<ModelCbed>): void {
    allCbed.value = allCbed.value.concat(cbed.rows);
    totalCbedCount.value = cbed.count;
  }

  return reactive({
    allCbed,
    totalCbedCount,
    fetchAllCbedPagination,
    getAllCbedPagination,
    getCbedRemains,
    clearAllCbed
  });
}
