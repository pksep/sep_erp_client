import type {
  CheckNameUniqueEquipmentDtoZodType,
  CreateEquipmentTypeDtoType,
  EquipmentPaginationDtoType,
  IGetArchiveEntities,
  IPaginationReturnData,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType,
  UpdateEquipmentTypeDtoType
} from '@pksep/zod-shared';

/** Данные создания типа оборудования. */
export interface IEquipmentTypeName {
  name: string;
}

/** Короткая строка архива, которую возвращает сервер. */
export type TArchivedEquipment = Pick<ModelEquipment, 'id' | 'name'>;

/** Публичный контракт единого API для справочника оборудования. */
export interface IEquipmentApi {
  fetchAllEquipment(light?: boolean): Promise<ModelEquipment[]>;
  fetchEquipmentPaginate(
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipment>>;
  fetchCheckEquipmentNameExisting(
    data: CheckNameUniqueEquipmentDtoZodType
  ): Promise<number>;
  fetchUnarchiveEquipment(id: number): Promise<ModelEquipment>;
  fetchEquipmentTypePaginate(
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipmentType>>;
  fetchEquipmentSubtypePaginate(
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipmentPType>>;
  checkEquipmentName(name: string): Promise<number>;
  fetchAllEquipmentTypes(): Promise<ModelEquipmentType[]>;
  createEquipmentType(data: IEquipmentTypeName): Promise<ModelEquipmentType>;
  archiveEquipmentType(id: number): Promise<ModelEquipmentType>;
  updateEquipmentType(
    data: UpdateEquipmentTypeDtoType
  ): Promise<ModelEquipmentType>;
  createEquipmentSubtype(
    data: CreateEquipmentTypeDtoType
  ): Promise<ModelEquipmentPType>;
  archiveEquipmentSubtype(id: number): Promise<ModelEquipmentPType>;
  updateEquipmentSubtype(
    data: UpdateEquipmentTypeDtoType
  ): Promise<ModelEquipmentPType>;
  fetchEquipmentSubtype(id: number): Promise<ModelEquipmentPType>;
  fetchEquipmentType(id: number): Promise<ModelEquipmentType>;
  fetchAllEquipmentSubtypes(): Promise<ModelEquipmentPType[]>;
  createEquipment(data: FormData): Promise<ModelEquipment>;
  fetchEquipment(id: number): Promise<ModelEquipment>;
  fetchByTypeOperation(typeOperationId: number): Promise<ModelEquipment[]>;
  fetchEquipmentArchive(
    data: IGetArchiveEntities
  ): Promise<TArchivedEquipment[]>;
  updateEquipment(data: FormData): Promise<ModelEquipment>;
  archiveEquipment(id: number): Promise<ModelEquipment>;
}
