import {
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState
} from '@/UI/interfaces/interfaces';
import {
  detalParametrsField,
  ModelDetalDeficit,
  ModelDocuments,
  ModelTechProcess,
  statusWorkingsDeficit
} from '@pksep/zod-shared';

export interface IDeficitDetalTableItem extends ITableItemState {
  id: number;
  designation: string;
  name: string;
  dateUrgency: string;
  datePlane: string;
  deficit: number;
  demand: number;
  quantity: number;
  isActualDeficit: boolean;
  isDeficit: boolean;
  quantityWithCbedAndProduct: number;
  status: string;
  statusType: TDetalDeficitStatus;
  minRemaining: number;
  recommendedRemaining: number;
  cnc: string;
  normalTime: string;
  myQuantity: number;
  productionOrdered: number;
  deficitTakeIntoAccount: number;
  realRemaining: number;
  techProcess: ModelTechProcess;
  document: ModelDocuments[];
  parametrs: detalParametrsField;
}

export interface IDeficitDetalTableItemWithAction
  extends ITableItemPopover,
    ITableItemSelected {}

export interface IDeficitDetalTableProps {
  detals: ModelDetalDeficit[];
}

export interface IDeficitDetalTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', items: ModelDetalDeficit[]): void;
  (e: 'unmount-open-description', description: string): void;
  (e: 'unmount-open-order', id: number): void;
  (e: 'unmount-open-detal', id: number): void;
  (e: 'unmount-open-tech-process', detal: ModelDetalDeficit): void;
}

export type TDetalDeficitStatus = 'green' | 'red';

export interface IDetalDeficitWithProps extends ModelDetalDeficit {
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
