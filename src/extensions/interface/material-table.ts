import {
  IPaginationReturnData,
  ModelMaterial,
  ModelSubtypeMaterial,
  ModelTypeMaterial
} from '@pksep/zod-shared';
import type {
  IMaterialCatalogCounts,
  TMaterialPaginationRequest
} from '@/api/interface/material.interface';

/** UI-фильтры материалов до прежней нормализации полей для API. */
export type TMaterialTablePagination = TMaterialPaginationRequest & {
  subTypeId?: number;
  typeId?: number;
};

export type TMaterialTypeWithCounts = ModelTypeMaterial & {
  materialCounts?: IMaterialCatalogCounts;
};

export type TMaterialSubtypeWithCounts = ModelSubtypeMaterial & {
  materialCounts?: IMaterialCatalogCounts;
  typeMaterials?: Pick<ModelTypeMaterial, 'id'>[];
};

export interface IMaterialTable {
  allTypeMaterials: TMaterialTypeWithCounts[];
  allSubTypeMaterial: TMaterialSubtypeWithCounts[];
  getAllMaterials: ModelMaterial[];
  getMaterialTypesCount: number;
  getSubtypeMaterialsCount: number;
  getMaterialCount: number;
  fetchAllTypeMaterialPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<TMaterialTypeWithCounts>>;
  fetchAllSubtypeMaterialPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<TMaterialSubtypeWithCounts>>;
  fetchGetAllMaterialsPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<ModelMaterial>>;
  clearTypeMaterial(): void;
  clearSubtypeMaterial(): void;
  clearMaterial(): void;
}
