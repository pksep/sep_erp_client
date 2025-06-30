import {
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@sep-erp-server/zod-shared';

export type TResource =
  | ModelInventary
  | ModelMaterial
  | ModelEquipment
  | ModelInstrument;
