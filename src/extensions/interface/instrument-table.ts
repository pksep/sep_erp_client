import {
  InstansTypeInstrument,
  InstrumentPaginationDtoType,
  ModelInstrument,
  ModelNameInstrument,
  ModelPInstrument
} from '@pksep/zod-shared';

/** Фильтр инструмента с UI-полем instance до нормализации для API. */
export type TInstrumentTablePagination = InstrumentPaginationDtoType & {
  instans: InstansTypeInstrument;
};

export interface IInstrumentTable {
  allTypeInstrument: ModelInstrument[];
  allSubtypeInstrument: ModelPInstrument[];
  allInstruments: ModelNameInstrument[];
  allTypeInstrumentCount: number;
  allSubtypeInstrumentCount: number;
  allInstrumentCount: number;
  fetchAllTypeInstrumentPagination(
    data: TInstrumentTablePagination
  ): Promise<void>;
  fetchAllSubtypeInstrumentPagination(
    data: TInstrumentTablePagination
  ): Promise<void>;
  fetchAllInstrumentPagination(data: TInstrumentTablePagination): Promise<void>;
  clearTypeInstrument(): void;
  clearSubtypeInstrument(): void;
  clearInstrument(): void;
  clearCascheInstrument(): void;
}
