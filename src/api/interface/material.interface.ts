import type {
  GetMaterialsPaginateDtoZodType,
  ModelMaterial
} from '@pksep/zod-shared';

/** Короткая запись материала, которую возвращает архивный маршрут. */
export interface TArchivedMaterial
  extends Pick<ModelMaterial, 'id' | 'name' | 'attention'> {
  aliases?: { id: number; alias: string; default: boolean }[];
  typeMaterial?: { id: number; name: string; instance_type: number };
  subtypeMaterial?: { id: number; instance_type: number };
}

/** Параметры страницы материалов до серверной проверки и установки значений по умолчанию. */
export type TMaterialPaginationRequest = Pick<
  GetMaterialsPaginateDtoZodType,
  'page' | 'instans'
> & {
  searchString?: string | null;
  subtypeMaterialId?: number | null;
  typeMaterialId?: number | null;
  filterByAttention?: boolean;
  filterByTime?: boolean;
};
