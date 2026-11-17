import useInventaryApi from '@/api/inventary';
import {
  InventaryPaginationDtoType,
  ModelInventary,
  ModelPInventary,
  ModelPTInventary
} from '@pksep/zod-shared';
import { ref, reactive } from 'vue';
import { useInventaryStore } from '@/stores/inventary';
import type { IInventaryTable } from './interface/inventary-table';
import type { IPaginationReturnData } from '@pksep/zod-shared';

/** Хранит независимые выборки типов, подтипов и ресурсов одной таблицы. */
export function useInventaryTable(): IInventaryTable {
  const store = useInventaryStore();
  const inventaryApi = useInventaryApi();
  const getTypeInventary = ref<ModelPInventary[]>([]);
  const getSubtypeInventary = ref<ModelPTInventary[]>([]);
  const getInventary = ref<ModelInventary[]>([]);
  const getTypeInventaryCount = ref(0);
  const getSubtypeInventaryCount = ref(0);
  const getInventaryCount = ref(0);

  /** Загружает страницу только текущей таблицы. */
  async function fetchInventaryTypePagination(
    data: InventaryPaginationDtoType
  ): Promise<void> {
    // Сохраняем прежнюю замену или добавление страницы.
    const res = await inventaryApi.fetchInventaryTypePagination(data);

    if (!res) return null;

    if (data.page === 0) {
      setAllInventaryTypePagination(res);
    } else {
      pushAllInventaryTypePagination(res);
    }
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchInventarySubypePagination(
    data: InventaryPaginationDtoType
  ): Promise<void> {
    // Список обновляется после успешной загрузки страницы.
    const res = await inventaryApi.fetchInventarySubtypePagination(data);

    if (!res) return null;

    if (data.page === 0) {
      setAllInventarySubtypePagination(res);
    } else {
      pushAllInventarySubtypePagination(res);
    }
  }

  /** Загружает страницу только текущей таблицы. */
  async function fetchInventaryPagination(
    data: InventaryPaginationDtoType
  ): Promise<void> {
    // Сохраняем сброс выбранной карточки для первой страницы.
    const res = await inventaryApi.fetchInventaryPagination(data);

    if (!res) return null;

    if (data.page === 0) {
      setAllInventaryPagination(res);
      store.addOneInventaryMytation(null);
    } else {
      pushAllInventaryPagination(res);
    }
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllInventaryTypePagination(
    data: IPaginationReturnData<ModelPInventary>
  ): void {
    getTypeInventary.value = data.rows;
    getTypeInventaryCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllInventaryTypePagination(
    data: IPaginationReturnData<ModelPInventary>
  ): void {
    getTypeInventary.value = getTypeInventary.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllInventarySubtypePagination(
    data: IPaginationReturnData<ModelPTInventary>
  ): void {
    getSubtypeInventary.value = data.rows;
    getSubtypeInventaryCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllInventarySubtypePagination(
    data: IPaginationReturnData<ModelPTInventary>
  ): void {
    getSubtypeInventary.value = getSubtypeInventary.value.concat(data.rows);
  }

  /** Обновляет локальные строки по прежним правилам. */
  function setAllInventaryPagination(
    data: IPaginationReturnData<ModelInventary>
  ): void {
    getInventary.value = data.rows;
    getInventaryCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function pushAllInventaryPagination(
    data: IPaginationReturnData<ModelInventary>
  ): void {
    getInventary.value = getInventary.value.concat(data.rows);
    getInventaryCount.value = data.count;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearInventaryType(): void {
    getTypeInventary.value = [];
    getTypeInventaryCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearInventarySubtype(): void {
    getSubtypeInventary.value = [];
    getSubtypeInventaryCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearInventary(): void {
    getInventary.value = [];
    getInventaryCount.value = 0;
  }

  /** Обновляет локальные строки по прежним правилам. */
  function clearCacheInventary(): void {
    getInventary.value = [];
    getTypeInventary.value = [];
    getSubtypeInventary.value = [];
  }

  return reactive({
    getTypeInventary,
    getSubtypeInventary,
    getInventary,
    getTypeInventaryCount,
    getSubtypeInventaryCount,
    getInventaryCount,
    fetchInventaryTypePagination,
    fetchInventarySubypePagination,
    fetchInventaryPagination,
    clearInventaryType,
    clearInventarySubtype,
    clearInventary,
    clearCacheInventary
  });
}
