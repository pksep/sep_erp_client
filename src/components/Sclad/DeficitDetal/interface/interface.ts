import { ModelDetal, statusWorkingsDeficit } from '@sep-erp-server/zod-shared';

export interface IDeficitDetalTableProps {
  detals: ModelDetal[];
}

export interface IDeficitDetalTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', items: ModelDetal[]): void;
  (e: 'unmount-open-description', description: string): void;
  (e: 'unmount-open-order', id: number): void;
  (e: 'unmount-open-detal', id: number): void;
}

export type TDetalDeficitStatus = 'green' | 'red';

export interface IDetalDeficitWithProps extends ModelDetal {
  isSelect: boolean;
  isDeficit: boolean;
  isActualDeficit: boolean;
  status: statusWorkingsDeficit.notOrder | statusWorkingsDeficit.order;
  statusColor: TDetalDeficitStatus;
  cnc: string;
  normalTime: string;
  deficitTakeIntoAccount: number;
  dateUrgency: string;
  datePlane: string;
  popoverOptions: { value: string; function: () => void }[];
}
