import {
  GetMaterialsPaginateDtoZodType,
  IPaginationReturnData,
  ModelMaterial,
  ModelSubtypeMaterial,
  ModelTypeMaterial
} from '@pksep/zod-shared';

/** UI-фильтры материалов до прежней нормализации полей для API. */
export type TMaterialTablePagination = Omit<
  GetMaterialsPaginateDtoZodType,
  | 'filterByTime'
  | 'filterByAttention'
  | 'typeMaterialId'
  | 'subtypeMaterialId'
  | 'searchString'
> & {
  subTypeId?: number;
  typeId?: number;
  searchString?: string | null | undefined;
  subtypeMaterialId?: number | null | undefined;
  typeMaterialId?: number | null | undefined;
  filterByAttention?: boolean | undefined;
  filterByTime?: boolean | undefined;
};

export interface IMaterialTable {
  allTypeMaterials: ModelTypeMaterial[];
  allSubTypeMaterial: ModelSubtypeMaterial[];
  getAllMaterials: ModelMaterial[];
  getMaterialTypesCount: number;
  getSubtypeMaterialsCount: number;
  getMaterialCount: number;
  fetchAllTypeMaterialPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<ModelTypeMaterial>>;
  fetchAllSubtypeMaterialPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<ModelSubtypeMaterial>>;
  fetchGetAllMaterialsPagination(
    data: TMaterialTablePagination
  ): Promise<IPaginationReturnData<ModelMaterial>>;
  clearTypeMaterial(): void;
  clearSubtypeMaterial(): void;
  clearMaterial(): void;
}
