import { ItemTypeEnum, ProductTypeEnum } from '@/utils/enums';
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

export interface IAttentionEntity {
  attention?: boolean;
  description?: string;
}

export interface IDiscontinuedEntity {
  discontinued?: boolean;
}

export interface IStateEntity extends IAttentionEntity, IDiscontinuedEntity {}

export type TEntityTypeName = ItemTypeEnum | ProductTypeEnum;
