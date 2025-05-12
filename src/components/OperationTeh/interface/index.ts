import { ITypeOperation } from '@/stores/interfaces/operation';
import { IUser } from '@/stores/interfaces/users';
import { IYModal } from '@/UI/interfaces/interfaces';
import { OperationTehTypeEntity } from '@/views/Settings/enum';
import { IOperationTehOption } from '@/views/Settings/interface';

export interface IModalOperationTehProps extends IYModal {
  users: IUser[];
  typeEntity: OperationTehTypeEntity;
  typeOperation: ITypeOperation | null;
}

export interface IModalOperationTehForm
  extends Omit<IOperationTehOption, 'id' | 'usersId'> {
  usersId: string[];
}
export interface IModalOperationTehEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-save', data: IModalOperationTehForm): void;
}
