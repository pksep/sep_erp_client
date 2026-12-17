import { IEquipmentSortItem } from '@/utils/types/types';
import {
  CreateTypeOperationDto,
  EnumSubdivision,
  UpdateTypeOperationDto
} from '@pksep/zod-shared';

/** Новое поле API до обновления установленной версии общих контрактов. */
export type ICreateTypeOperationRequest = CreateTypeOperationDto & {
  subdivisions?: EnumSubdivision[];
  hourlyCost?: number;
};

export interface IUpdateTypeOperationRequest extends UpdateTypeOperationDto {
  equipmentSort?: IEquipmentSortItem[];
  subdivisions?: EnumSubdivision[];
  hourlyCost?: number;
}
