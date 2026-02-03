import type { IDataBaseEntity, IDataTestidProp } from '@/utils/types/types';
import {
  ModelActions,
  ActionWithParsedTextType,
  ModelUser
} from '@pksep/zod-shared';

export interface ITableActionProps extends IDataTestidProp {
  actions: ActionWithParsedTextType[];
}

export interface ITooltipProps extends IDataTestidProp {
  entityId: number;
}

export interface IModalChainProps extends IDataTestidProp {
  actionId?: number | null;
  open?: boolean;
}

export interface ITableActionEmits {
  (e: 'unmount-scroll', event: Event): void;
}

export interface IAction
  extends Omit<ModelActions, 'action' | 'user'>,
    Omit<IDataBaseEntity, 'updatedAt'> {
  action?: string[];
  user?: Pick<ModelUser, 'id' | 'login'>;
}
