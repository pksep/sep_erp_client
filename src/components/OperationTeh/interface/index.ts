import { IUser } from '@/stores/interfaces/users';
import { IYModal } from '@/UI/interfaces/interfaces';
import { OperationTehTypeEntity } from '@/views/Settings/enum';
import {
  IOperationTehOption,
  IOperationTehTableItem
} from '@/views/Settings/interface';
import { EnumSubdivision, WorkStartCalcType } from '@pksep/zod-shared';
import { IEquipmentSortItem } from '@/utils/types/types';

export interface IModalOperationTehProps extends IYModal {
  users: IUser[];
  typeEntity: OperationTehTypeEntity;
  typeOperation: IOperationTehTableItem | null;
}

export interface IModalOperationTehForm
  extends Omit<
    IOperationTehOption,
    'id' | 'usersId' | 'workStartCalcTypeLabel'
  > {
  usersId: string[];
  subdivisions: EnumSubdivision[];
  workStartCalcType: WorkStartCalcType;
  equipmentSort: IEquipmentSortItem[];
}
export interface IModalOperationTehEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-save', data: IModalOperationTehForm): void;
}
