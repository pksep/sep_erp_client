import { ItemTypeEnum, ProductTypeEnum } from '@/utils/enums';
import {
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@pksep/zod-shared';

export type TResource =
  | ModelInventary
  | ModelMaterial
  | ModelEquipment
  | ModelInstrument;

export type TEntityTypeName = ItemTypeEnum | ProductTypeEnum;

export interface IRangeForDatePicker {
  end: Date | null;
  start: Date | null;
}
