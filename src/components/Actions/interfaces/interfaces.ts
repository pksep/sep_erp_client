import type { IDataBaseEntity, IDataTestidProp } from '@/utils/types/types';
import type { Node } from '@vue-flow/core';
import type {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';
import { ModelActions, ModelUser } from '@pksep/zod-shared';
import type { ActionHistoryRow } from '@/extensions/actions/interface';

export interface ITableActionProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  actions: ActionHistoryRow[];
}

export interface ITooltipProps extends IDataTestidProp {
  entityId: number;
}

export interface IModalChainProps extends IDataTestidProp {
  actionId?: number | null;
  open?: boolean;
}

/** Данные блока цепочки; used управляет его непрозрачностью. */
export interface IActionChainNodeData {
  label: string;
  createdAt?: ModelActions['createdAt'];
  used: boolean;
}

/** Поля узла, которыми управляет модалка, без внутреннего состояния Vue Flow. */
export type IActionChainNode = Pick<
  Node<IActionChainNodeData>,
  'id' | 'type' | 'data' | 'position'
>;

export interface ITableActionEmits extends ITableRefreshEmit {
  (e: 'unmount-scroll', event: Event): void;
}

export interface IAction
  extends Omit<ModelActions, 'action' | 'user'>,
    Omit<IDataBaseEntity, 'updatedAt'> {
  action?: string[];
  user?: Pick<ModelUser, 'id' | 'login'>;
}
