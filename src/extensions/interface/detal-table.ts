import {
  DetalPaginationDtoType,
  GetRemainsDetalDtoType,
  IPaginationReturnData,
  ModelDetal
} from '@pksep/zod-shared';
import type { PaginationApplyGuard } from '@/stores/interfaces/tables';

export interface IDetalTable {
  allDetal: ModelDetal[];
  allDetalCount: number;
  fetchAllDetalPagination(
    data: DetalPaginationDtoType,
    deleteOlds?: boolean,
    shouldApply?: PaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelDetal> | null>;
  getAllDetalPagination(
    data: DetalPaginationDtoType,
    deleteOlds?: boolean
  ): void;
  getDetalRemains(
    data: GetRemainsDetalDtoType
  ): Promise<IPaginationReturnData<ModelDetal> | null>;
  clearDetal(): void;
}
