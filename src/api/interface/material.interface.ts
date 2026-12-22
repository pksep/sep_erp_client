import type {
  GetMaterialsPaginateDtoZodType,
  ModelMaterial,
  ModelProviders
} from '@pksep/zod-shared';

export type TMaterialWithCost = ModelMaterial & { costPrice?: number };

export interface IMaterialCatalogCounts {
  total: number;
  deficit: number;
}

export interface IMaterialCatalogCountFilters {
  includeMaterialCounts?: boolean;
  materialSearchString?: string;
  excludedMaterialIds?: number[];
}

export type TMaterialIncludes = ModelMaterial & {
  companies?: (ModelProviders & {
    id: number;
    CompaniesMaterials?: { unitPrice?: number | null };
  })[];
};

/** Короткая запись материала, которую возвращает архивный маршрут. */
export interface TArchivedMaterial
  extends Pick<ModelMaterial, 'id' | 'name' | 'attention'> {
  aliases?: { id: number; alias: string; default: boolean }[];
  typeMaterial?: { id: number; name: string; instance_type: number };
  subtypeMaterial?: { id: number; instance_type: number };
}

/** Параметры страницы материалов до серверной проверки и установки значений по умолчанию. */
export type TMaterialPaginationRequest = IMaterialCatalogCountFilters &
  Pick<GetMaterialsPaginateDtoZodType, 'page' | 'instans'> & {
    searchString?: string | null;
    subtypeMaterialId?: number | null;
    typeMaterialId?: number | null;
    filterByAttention?: boolean;
    filterByTime?: boolean;
    filterByDeficit?: boolean;
  };
