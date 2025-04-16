import {
  InstansTypeInstrument,
  ModelNameInstrument,
  ModelPInstrument
} from '@sep-erp-server/zod-shared';

export interface ITypeInstrument {
  id: number;
  name: string;
  instance_type: InstansTypeInstrument;
  pInstruments: ModelPInstrument;
  nameInstruments: ModelNameInstrument;
}
