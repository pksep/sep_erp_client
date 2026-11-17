import {
  ProductPaginationDtoZodType,
  GetRemainsProductDtoZodType,
  ModelProduct,
  IPaginationReturnData
} from '@pksep/zod-shared';
import type { PaginationApplyGuard } from '@/stores/interfaces/tables';

export interface IProductTable {
  allProduct: ModelProduct[];
  allProductsCount: number;
  fetchAllProductPagination(
    data: ProductPaginationDtoZodType,
    deleteOlds?: boolean,
    shouldApply?: PaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelProduct> | null>;
  getAllProductPagination(
    data: ProductPaginationDtoZodType,
    deleteOlds?: boolean
  ): void;
  getProductRemains(
    data: GetRemainsProductDtoZodType
  ): Promise<IPaginationReturnData<ModelProduct> | null>;
  clearProduct(): void;
}
