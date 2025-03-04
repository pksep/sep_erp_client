import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  IzdType,
  ModelShipments,
  statusShipment
} from '@sep-erp-server/zod-shared';

type SHIPMENTS_LIST_SPETIFICATION_CBED = {
  type: IzdType.cbed | IzdType.detal;
  obj: {
    id: number;
    name: string;
    designation: string;
  };
  kol: number;
};

export type modelsInclude = IzdType.cbed | IzdType.product | IzdType.detal;

export interface IComplectIzdProps {
  show?: boolean;
  list_cbed_detal?: SHIPMENTS_LIST_SPETIFICATION_CBED[];
}

export interface IModalKomplectProps {
  parametrs: any;
  change_complect?: any;
  is_change_komplit?: boolean;
  shipments?: any;
}

export interface IModalComplectProps {
  shipment: ModelShipments | { productId: number };
  inEditor?: boolean;
}

export interface IModalShipmentsProps {
  id_shipments: number;
  shipment_sclad?: boolean;
}

export interface IModalShipmentsListProps {
  modelsInclude?: modelsInclude[];
  byCustomer?: OrderTypeEnum[];
  showProductName?: boolean;
  showBuyerName?: boolean;
  musiltiselect?: boolean;
}

export interface IPrintComplectProps {
  shipments?: any;
}

export interface IShComplitProps {
  sh_complit_id: number;
}

export interface IShipmentsListTableProps {
  modelsInclude?: modelsInclude[];
  byCustomer?: OrderTypeEnum[];
  showProductName?: boolean;
  showBuyerName?: boolean;
  width?: string;
  musiltiselect?: boolean;
}

export interface IShipmentsTableProps {
  range?: {
    start: string;
    end: string;
  } | null;
  shipment_sclad?: any;
  is_print?: boolean;
  isShowKitRemnants?: boolean;
  shipmentStatus?: statusShipment[];
  buyer_id?: number | null;
  shipments?: ModelShipments[];
  inModal?: boolean;
}

export interface IShipmentsTableBlockProps {
  is_print?: boolean;
  isShowKitRemnants?: boolean;
  isShowPlus?: boolean;
}

export interface ISortStatusProps {
  status_on?: statusShipment[];
}

export interface ITableComplectScladProps {
  shipmentsArr?: any[];
  shipment_sclad?: boolean;
  is_print?: boolean;
}

export interface ITableKomplectProps {
  shipmentsArr?: any[];
  no_set: boolean;
  fixed_table?: string;
  cheked_show?: boolean;
  remove_show?: boolean;
  select_sh?: number;
  return_dbclick?: boolean;
  is_print?: boolean;
  is_search?: boolean;
  pagination_offset?: number;
}

export interface IUrgencyCalendar {
  date: string;
  shipmentId: number;
}
