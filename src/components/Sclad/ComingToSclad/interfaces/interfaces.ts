import { GetMetaloworkingComingDto } from '@/stores/dto/metalloworking/metaloworking-coming.dto';
import type { ModelWaybill, ParentType } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalComingProps extends IDataTestidProp {
  parametrs?: number;
  kolNeed?: { id: number; kolForIzd: number }[];
  serch_in_array_detals?: any[];
  serch_in_array_cbeds?: any[];
  serch_in_array_materials?: any[];
  parentData?: {
    parentType: ParentType;
    parentId: number | null;
  };
}

export interface IModalKitsListProps extends IDataTestidProp {
  assemblyId: number | null;
  maxCreateQuantity?: number;
}

export interface IModalUpComingProps extends IDataTestidProp {
  order?: any;
  waybill_id?: number;
  dataTestid?: string;
}

export interface IModalComingTableProps extends IDataTestidProp {
  fetchFunction: (data: GetMetaloworkingComingDto) => Promise<void>;
  kolNeed?: { id: number; kolForIzd: number }[];
  items: any[];
  count: number;
  typeComing: 'Поставщики' | 'Сборка' | 'Металлообработка';
  parentData?: {
    parentType: ParentType;
    parentId: number | null;
  };
}

export interface IComingToScladTable {
  waybills: ModelWaybill[];
}

export interface IComingToScladTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-scroll', event: Event): void;
}

export type TComingToScladWaybillProvider =
  | 'green'
  | 'blue'
  | 'violet'
  | 'default';

export interface IComingToScladWaybill extends ModelWaybill {
  popover: {
    value: string;
    function: () => void;
  }[];
  arrivalDate: string;
  provider: string;
  providerType: TComingToScladWaybillProvider;
  cause: string;
  sum: string;
}

export interface IComingToScladTooltipProps {
  product: {
    art?: string;
    name?: string;
    units_type?: number;
    kol?: number;
    sum?: number;
    description?: string;
  }[];
}
