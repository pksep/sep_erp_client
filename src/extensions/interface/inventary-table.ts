import {
  InventaryPaginationDtoType,
  ModelInventary,
  ModelPInventary,
  ModelPTInventary
} from '@pksep/zod-shared';

export interface IInventaryTable {
  getTypeInventary: ModelPInventary[];
  getSubtypeInventary: ModelPTInventary[];
  getInventary: ModelInventary[];
  getTypeInventaryCount: number;
  getSubtypeInventaryCount: number;
  getInventaryCount: number;
  fetchInventaryTypePagination(data: InventaryPaginationDtoType): Promise<void>;
  fetchInventarySubypePagination(
    data: InventaryPaginationDtoType
  ): Promise<void>;
  fetchInventaryPagination(data: InventaryPaginationDtoType): Promise<void>;
  clearInventaryType(): void;
  clearInventarySubtype(): void;
  clearInventary(): void;
  clearCacheInventary(): void;
}
