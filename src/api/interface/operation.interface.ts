import { IEquipmentSortItem } from '@/utils/types/types';
import { UpdateTypeOperationDto } from '@pksep/zod-shared';

export interface IUpdateTypeOperationRequest extends UpdateTypeOperationDto {
  equipmentSort?: IEquipmentSortItem[];
}
