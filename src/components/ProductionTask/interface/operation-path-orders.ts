import type { EntityTypes } from '@pksep/zod-shared';

export interface IOperationPathOrdersProps {
  entityId: number;
  entityType: EntityTypes;
  productionTaskId?: number | null;
  loading?: boolean;
}

/** Количество строк, занимающих место загружаемого раздела таблицы ПП. */
export interface IOperationPathOrdersSkeletonProps {
  count: number;
}

export interface IOperationPathOrderRow {
  key: string;
  orderId: number | null;
  group: 'stock' | 'shipment';
  label: string;
  createdAt: Date | string | null;
  date: Date | string | null;
  quantity: number;
  ready: boolean;
}

/** Разделы единой таблицы связанных заказов производственного пути. */
export interface IOperationPathOrderGroup {
  key: IOperationPathOrderRow['group'];
  title: string;
  rows: IOperationPathOrderRow[];
}

export interface IOperationPathOrdersEmit {
  (event: 'unmount-refresh'): void;
  (event: 'unmount-select-stock'): void;
}
