import useDetalApi from '@/api/detal';
import {
  DetalPaginationDtoType,
  GetRemainsDetalDtoType,
  IPaginationReturnData,
  ModelDetal
} from '@pksep/zod-shared';
import { debounce } from 'lodash';
import type { PaginationApplyGuard } from '@/stores/interfaces/tables';
import { ref, reactive, getCurrentScope, onScopeDispose } from 'vue';
import type { IDetalTable } from './interface/detal-table';

/** Хранит выборку каталога или остатков только текущей таблицы. */
export function useDetalTable(): IDetalTable {
  const allDetal = ref<ModelDetal[]>([]);
  const allDetalCount = ref(0);
  // Debounce создаётся для конкретной таблицы, без общей очереди запросов.
  const debouncedFetch = debounce(_getAllDetalPagination, 300);
  if (getCurrentScope()) onScopeDispose(() => debouncedFetch.cancel());

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function _getAllDetalPagination(
    data: DetalPaginationDtoType,
    deleteOlds = false,
    shouldApply?: PaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelDetal> | null> {
    const res = await useDetalApi().fetchAllDetalPagination(data);
    if (!res) return null;

    // Устаревший ответ не должен заменять результат более нового поиска.
    if (shouldApply && !shouldApply()) return res;

    if (deleteOlds || data.page === 0) {
      setDetalPagination(res);
    } else {
      addDetalPagination(res);
    }

    return res;
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function fetchAllDetalPagination(
    data: DetalPaginationDtoType,
    deleteOlds = false,
    shouldApply?: PaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelDetal> | null> {
    // Применяем ответ к локальной выборке без задержки debounce.
    return await _getAllDetalPagination(data, deleteOlds, shouldApply);
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  function getAllDetalPagination(
    data: DetalPaginationDtoType,
    deleteOlds = false
  ): void {
    debouncedFetch(data, deleteOlds);
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function getDetalRemains(
    data: GetRemainsDetalDtoType
  ): Promise<IPaginationReturnData<ModelDetal> | null> {
    const res = await useDetalApi().fetchDetalRemains(data);
    if (!res) return null;

    if (data.page === 0) {
      setDetalPagination(res);
    } else {
      addDetalPagination(res);
    }
    return res;
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  function clearDetal(): void {
    allDetalCount.value = 0;
    allDetal.value = [];
  }

  /** Применяет страницу к локальным строкам. */
  function setDetalPagination(res: IPaginationReturnData<ModelDetal>): void {
    allDetal.value = res.rows;
    allDetalCount.value = res.count;
  }

  /** Применяет страницу к локальным строкам. */
  function addDetalPagination(res: IPaginationReturnData<ModelDetal>): void {
    allDetal.value = allDetal.value.concat(res.rows);
    allDetalCount.value = res.count;
  }

  return reactive({
    allDetal,
    allDetalCount,
    fetchAllDetalPagination,
    getAllDetalPagination,
    getDetalRemains,
    clearDetal
  });
}
