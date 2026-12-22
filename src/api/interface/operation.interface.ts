import { IEquipmentSortItem } from '@/utils/types/types';
import {
  CreateTypeOperationDto,
  EnumSubdivision,
  UpdateTypeOperationDto
} from '@pksep/zod-shared';

/** Поля запроса справочника до обновления установленной версии общих контрактов. */
export type ICreateTypeOperationRequest = Omit<
  CreateTypeOperationDto,
  'cpu'
> & {
  subdivisions?: EnumSubdivision[];
  hourlyCost?: number;
};

export interface IUpdateTypeOperationRequest
  extends Omit<UpdateTypeOperationDto, 'cpu'> {
  equipmentSort?: IEquipmentSortItem[];
  subdivisions?: EnumSubdivision[];
  hourlyCost?: number;
}
