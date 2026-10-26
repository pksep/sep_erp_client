import type {
  CheckNameUniqueInventaryDtoZodType,
  CreateInventaryDtoType,
  CreatePTInventaryDtoType,
  IGetArchiveEntities,
  InventaryPaginationDtoType,
  IPaginationReturnData,
  ModelInventary,
  ModelPInventary,
  ModelPTInventary,
  UpdateInventaryDtoType
} from '@pksep/zod-shared';

/** Тело карточки инвентаря может содержать файлы из формы. */
export type TInventaryPayload = FormData | CreateInventaryDtoType;

/** Архив возвращает только идентификатор и наименование. */
export interface IArchivedInventary {
  id: number;
  name: string;
}

/** Методы единого API справочника инвентаря. */
export interface IInventaryApi {
  fetchInventaryTypePagination(
    data: InventaryPaginationDtoType
  ): Promise<IPaginationReturnData<ModelPInventary>>;
  fetchCheckNameExisting(
    data: CheckNameUniqueInventaryDtoZodType
  ): Promise<number>;
  fetchCheckNameInventary(name: string): Promise<number>;
  fetchInventarySubtypePagination(
    data: InventaryPaginationDtoType
  ): Promise<IPaginationReturnData<ModelPTInventary>>;
  fetchInventaryPagination(
    data: InventaryPaginationDtoType
  ): Promise<IPaginationReturnData<ModelInventary>>;
  fetchAllInventaryTypes(): Promise<ModelPInventary[]>;
  fetchCreateInventaryType(
    data: Pick<UpdateInventaryDtoType, 'name'>
  ): Promise<ModelPInventary>;
  fetchDeleteInventaryType(id: number): Promise<ModelPInventary>;
  fetchUpdateInventaryType(
    data: UpdateInventaryDtoType
  ): Promise<ModelPInventary>;
  fetchAllInventarySubtypes(): Promise<ModelPTInventary[]>;
  fetchCreateInventarySubtype(
    data: CreatePTInventaryDtoType
  ): Promise<ModelPTInventary>;
  fetchDeleteInventarySubtype(id: number): Promise<ModelPTInventary>;
  fetchUpdateInventarySubtype(
    data: UpdateInventaryDtoType
  ): Promise<ModelPTInventary>;
  fetchInventaryById(id: number): Promise<ModelInventary>;
  fetchInventaryTypeById(id: number): Promise<ModelPInventary>;
  fetchInventarySubtypeById(id: number): Promise<ModelPTInventary>;
  fetchAllNameInventary(): Promise<ModelInventary[]>;
  fetchArchivedInventary(
    data: IGetArchiveEntities
  ): Promise<IArchivedInventary[]>;
  fetchCreateInventary(data: TInventaryPayload): Promise<ModelInventary>;
  fetchUpdateInventary(data: TInventaryPayload): Promise<ModelInventary>;
  fetchArchiveInventary(id: number): Promise<ModelInventary>;
  fetchUnarchiveInventary(id: number): Promise<ModelInventary>;
}
