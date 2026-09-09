import { IModalShComplitUpdateEmitTemplate } from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { ModelShComplit, ModelShipments } from '@pksep/zod-shared';

export interface IOrderComplitTableProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  shComplits: ModelShComplit[];
  selectedColumns?: ReadonlySet<string>;
}

export interface IOrderComplitTableEmit
  extends IModalShComplitUpdateEmitTemplate,
    ITableRefreshEmit {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', value: string): void;
}

interface IPopoverOption {
  value: string;
  function: () => void;
}

export interface ITableOrderShipment extends ModelShipments {
  popovers: IPopoverOption[];
}

export interface ITableOrderComplit extends ModelShComplit {
  popovers: IPopoverOption[];
  shipments: ITableOrderShipment[];
  actualShipmentDate: string;
}

export interface IPrintableOrderComplit
  extends Pick<ModelShComplit, 'number_complit'>,
    Pick<ModelShipments, 'number_order'> {
  idx: number | string;
  actualShipmentDate: string;
  buyerName: string;
  productArticle: string;
  productName: string;
}
