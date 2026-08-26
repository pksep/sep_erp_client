import {
  InstansTypeInstrument,
  InstrumentPaginationDtoType
} from '@pksep/zod-shared';

export type TInstrumentPaginationRequest = InstrumentPaginationDtoType & {
  instans?: InstansTypeInstrument;
};
