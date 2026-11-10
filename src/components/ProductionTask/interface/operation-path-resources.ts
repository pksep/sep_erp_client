import type { IOperationPathStartTimeOperation } from './operation-path-start-time';

export interface IOperationPathResourceProps {
  operation: IOperationPathStartTimeOperation;
  productionTaskId?: number | null;
  entityId: number;
  equipment?: boolean;
  /** Обозначение или наименование сущности с учётом настроенных исключений. */
  searchQuery?: string;
  /** Количество у ресурса показывается только при нескольких строках назначения. */
  split?: boolean;
  /** Полный контекст нужен для запрета повторного ресурса в соседних долях. */
  operations?: IOperationPathStartTimeOperation[];
  isAssembly?: boolean;
}

export interface IOperationPathResourceEmit {
  (event: 'unmount-refresh'): void;
}

/** Назначенный ресурс конкретной доли либо всей операции. */
export interface IOperationPathResourceItem {
  assignmentId?: number;
  id: number | null;
  label: string;
  assigned: boolean;
}
