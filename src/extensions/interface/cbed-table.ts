import {
  CbedPaginationDtoZodType,
  GetRemainsCbedDtoZodType,
  IPaginationReturnData,
  ModelCbed
} from '@pksep/zod-shared';
import type { CbedPaginationApplyGuard } from '@/stores/interfaces/cbed';

export interface ICbedTable {
  allCbed: ModelCbed[];
  totalCbedCount: number;
  fetchAllCbedPagination(
    data: CbedPaginationDtoZodType,
    deleteOlds?: boolean,
    shouldApply?: CbedPaginationApplyGuard
  ): Promise<IPaginationReturnData<ModelCbed> | null>;
  getAllCbedPagination(
    data: CbedPaginationDtoZodType,
    deleteOlds?: boolean
  ): void;
  getCbedRemains(
    data: GetRemainsCbedDtoZodType
  ): Promise<IPaginationReturnData<ModelCbed> | null>;
  clearAllCbed(): void;
}
