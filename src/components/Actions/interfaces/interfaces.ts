import { IUser } from '@/stores/interfaces/users';
import type { IDataBaseEntity, IDataTestidProp } from '@/utils/types/types';
import { ActionEntityTypes, ModelActions } from '@sep-erp-server/zod-shared';
export interface ITableActionProps extends IDataTestidProp {
  typeObjects: any;
  type: string | null;
  responsibleUserId: number | null;
}

export interface ITooltipProps extends IDataTestidProp {
  entityId: number;
  dataTestid?: string;
}

export type TChooseActionEntityTypes = ActionEntityTypes | 'all';

export interface ICategoriesFiltersEmit {
  (e: 'unmount-choose', value: TChooseActionEntityTypes): void;
}

export interface ITableActionNewProps extends IDataTestidProp {
  actions: IAction[];
}

export interface ITableActionNewEmits {
  (e: 'unmount-scroll', event: Event): void;
}

export interface IAction
  extends Omit<ModelActions, 'action'>,
    Omit<IDataBaseEntity, 'updatedAt'> {
  action?: string[];
  user?: Pick<IUser, 'id' | 'login'>;
}
