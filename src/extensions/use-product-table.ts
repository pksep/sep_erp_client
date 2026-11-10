import useProductApi from '@/api/product';
import {
  ProductPaginationDtoZodType,
  GetRemainsProductDtoZodType,
  ModelProduct,
  IPaginationReturnData
} from '@pksep/zod-shared';
import { debounce } from 'lodash';
import type { PaginationApplyGuard } from '@/stores/interfaces/tables';
import { ref, reactive, getCurrentScope, onScopeDispose } from 'vue';
import type { IProductTable } from './interface/product-table';

/** Хранит выборку каталога или остатков только текущей таблицы. */
export function useProductTable(): IProductTable {
  const allProduct = ref<ModelProduct[]>([]);
  const allProductsCount = ref(0);
  // Debounce создаётся для конкретной таблицы, без общей очереди запросов.
  const debouncedFetch = debounce(_getAllProductPagination, 300);
  if (getCurrentScope()) onScopeDispose(() => debouncedFetch.cancel());

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function _getAllProductPagination(
    data: ProductPaginationDtoZodType,
    deleteOlds = false,
    shouldApply?: PaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelProduct> | null> {
    const res = await useProductApi().fetchAllProductPagination(data);
    if (!res) return null;

    // Устаревший ответ не должен заменять результат более нового поиска.
    if (shouldApply && !shouldApply()) return res;

    if (deleteOlds || data.page === 0) {
      setProductsPagination(res);
    } else {
      addProductsPagination(res);
    }

    return res;
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function fetchAllProductPagination(
    data: ProductPaginationDtoZodType,
    deleteOlds = false,
    shouldApply?: PaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelProduct> | null> {
    // Применяем ответ к локальной выборке без задержки debounce.
    return await _getAllProductPagination(data, deleteOlds, shouldApply);
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  function getAllProductPagination(
    data: ProductPaginationDtoZodType,
    deleteOlds = false
  ): void {
    debouncedFetch(data, deleteOlds);
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  async function getProductRemains(
    data: GetRemainsProductDtoZodType
  ): Promise<IPaginationReturnData<ModelProduct> | null> {
    const res = await useProductApi().fetchProductRemains(data);
    if (!res) return null;

    if (data.page === 0) {
      setProductsPagination(res);
    } else {
      addProductsPagination(res);
    }

    return res;
  }

  /** Сохраняет прежнюю загрузку и пагинацию текущей таблицы. */
  function clearProduct(): void {
    allProductsCount.value = 0;
    allProduct.value = [];
  }

  /** Применяет страницу к локальным строкам. */
  function setProductsPagination(
    res: IPaginationReturnData<ModelProduct>
  ): void {
    allProduct.value = res.rows;
    allProductsCount.value = res.count;
  }

  /** Применяет страницу к локальным строкам. */
  function addProductsPagination(
    res: IPaginationReturnData<ModelProduct>
  ): void {
    allProduct.value = allProduct.value.concat(res.rows);
    allProductsCount.value = res.count;
  }

  return reactive({
    allProduct,
    allProductsCount,
    fetchAllProductPagination,
    getAllProductPagination,
    getProductRemains,
    clearProduct
  });
}
