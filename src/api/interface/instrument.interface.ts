import {
  CheckNameInstrumentUniqueDtoZodType,
  CreateInstrumentDtoType,
  CreateNameInstrumentDtoType,
  CreatePTInstrumentDtoType,
  IGetArchiveEntities,
  InstansTypeInstrument,
  InstrumentPaginationDtoType,
  IPaginationReturnData,
  ModelInstrument,
  ModelNameInstrument,
  ModelPInstrument,
  UpdatePTInstrumentDtoType,
  UpdateTInstrumentDtoType,
  UpdateNameInstrumentDtoType
} from '@pksep/zod-shared';

export type TInstrumentPaginationRequest = InstrumentPaginationDtoType & {
  instans?: InstansTypeInstrument;
};

/** Карточка инструмента приходит из форм как multipart или как DTO. */
export type TCreateNameInstrumentPayload =
  | FormData
  | CreateNameInstrumentDtoType;

/** Обновление карточки сохраняет поддержку multipart и DTO. */
export type TUpdateNameInstrumentPayload =
  | FormData
  | UpdateNameInstrumentDtoType;

/** Короткая запись инструмента, которую возвращает архивный маршрут. */
export interface IArchivedNameInstrument {
  id: number;
  name: string;
  attention: boolean;
  instrumentType?: {
    id: number;
    instance_type: InstansTypeInstrument;
    name: string;
  };
}

/** Публичные методы единого API справочника инструмента. */
export interface IInstrumentApi {
  fetchAllInstrumentTypes(): Promise<ModelInstrument[]>;
  fetchCheckNameInstrument(name: string): Promise<number>;
  fetchInstrumentPagination(
    data: TInstrumentPaginationRequest
  ): Promise<IPaginationReturnData<ModelNameInstrument>>;
  fetchAllInstrumentSubtypes(): Promise<ModelPInstrument[]>;
  fetchCreateNameInstrument(
    data: TCreateNameInstrumentPayload
  ): Promise<ModelNameInstrument>;
  fetchNameInstrumentById(id: number): Promise<ModelNameInstrument>;
  fetchUpdateNameInstrument(
    data: TUpdateNameInstrumentPayload
  ): Promise<ModelNameInstrument>;
  fetchArchiveNameInstrument(id: number): Promise<ModelNameInstrument>;
  fetchAllNameInstruments(): Promise<ModelNameInstrument[]>;
  fetchArchivedNameInstruments(
    data: IGetArchiveEntities
  ): Promise<IArchivedNameInstrument[]>;
  fetchTypeInstrumentPagination(
    data: TInstrumentPaginationRequest
  ): Promise<IPaginationReturnData<ModelInstrument>>;
  fetchSubtypeInstrumentPagination(
    data: TInstrumentPaginationRequest
  ): Promise<IPaginationReturnData<ModelPInstrument>>;
  fetchOneInstrumentType(id: number): Promise<ModelInstrument>;
  fetchOneInstrumentSubtype(id: number): Promise<ModelPInstrument>;
  fetchCreateInstrumentType(
    data: CreateInstrumentDtoType
  ): Promise<ModelInstrument>;
  fetchUpdateInstrumentType(
    data: UpdateTInstrumentDtoType
  ): Promise<ModelInstrument>;
  fetchCreateInstrumentSubtype(
    data: CreatePTInstrumentDtoType
  ): Promise<ModelPInstrument>;
  fetchUpdateInstrumentSubtype(
    data: UpdatePTInstrumentDtoType
  ): Promise<ModelPInstrument>;
  fetchDeleteInstrumentType(id: number): Promise<ModelInstrument>;
  fetchDeleteInstrumentSubtype(id: number): Promise<ModelPInstrument>;
  fetchCheckInstrumentNameExisting(
    data: CheckNameInstrumentUniqueDtoZodType
  ): Promise<number>;
  fetchUnarchiveInstrument(id: number): Promise<ModelNameInstrument>;
}
