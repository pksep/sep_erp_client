import type { IOperationPathStartTimeOperation } from './operation-path-start-time';

export interface IOperationPathResourceProps {
  operation: IOperationPathStartTimeOperation;
  productionTaskId?: number | null;
  entityId: number;
  equipment?: boolean;
}

export interface IOperationPathResourceEmit {
  (event: 'unmount-refresh'): void;
}

/** Назначенный ресурс конкретной доли либо всей операции. */
export interface IOperationPathResourceItem {
  id: number | null;
  label: string;
  assigned: boolean;
}
