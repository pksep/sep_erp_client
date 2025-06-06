import { GetMetaloworkingComingDto } from '@/stores/dto/metalloworking/metaloworking-coming.dto';
import type {
  ActionEntityTypes,
  IProductList,
  ModelAssembleKit,
  ModelDocuments,
  ModelMetaloworking,
  ModelWaybill,
  ParentType,
  WaybilTypeComingEnums
} from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ITableEmit,
  ITableItemSelected,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';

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

export interface IModalKitsListProps extends IDataTestidProp, IYModal {
  assemblyId: number | null;
  maxCreateQuantity?: number;
}

export interface IModalKitsListEmit extends IYModalEmit {
  (e: 'unmount-save', kit: IKitAssemble[]): void;
}

export interface IKitAssemble extends ModelAssembleKit {
  countToReceived: number | string;
  user: string;
}

export interface ITableKitAssemble extends IKitAssemble, ITableItemSelected {}

export interface IKitTableProps {
  kits: IKitAssemble[];
}

export interface IKitTableEmit {
  (e: 'unmount-change', kits: IKitAssemble[]): void;
}

export interface IWaybillTemplateModalProps extends IDataTestidProp, IYModal {
  description: string;
  documents: ModelDocuments[];
  isEdit?: boolean;
}

export interface IWaybillTamplateModalEmit extends IYModalEmit {
  (e: 'unmount-description', value: string): void;
  (e: 'unmount-documents', documents: ModelDocuments): void;
}

export interface IModalUpComingProps extends IDataTestidProp, IYModal {
  order?: any;
  waybill_id?: number;
  dataTestid?: string;
}

export interface IModalUpComingEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-save', waybill: ModelWaybill): void;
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
  arrivalDate: string;
  provider: string;
  providerType: TComingToScladWaybillProvider;
  titleFile: ModelDocuments | null;
  sum: string;
}

export interface IComingToScladWaybillWithActions
  extends IComingToScladWaybill {
  popover: {
    value: string;
    function: () => void;
  }[];
}

export interface IComingToScladTooltipProps {
  product: IProductList[];
}

export interface IUpComingTableProps extends IDataTestidProp {
  items: IProductList[];
}

export interface IModalComingNewProps extends IYModal {}
export interface IModalComingNewEmit extends IYModalEmit {}

export interface IModalAddNewWaybillProps extends IYModal {
  type: WaybilTypeComingEnums;
}
export interface IModalAddNewWaybillEmit extends IYModalEmit {
  (e: 'unmount-create', waybill: ModelWaybill): void;
}

/**
 * TODO Icoming может наследоваться не только от ModelMetaloworkin, но и от ModelAssemble, продумать
 */

export interface IComing extends ModelMetaloworking {
  isSelected: boolean;
  countParish: number;
}

export interface IComingWithPopover extends IComing {
  isSelected: boolean;
  popover: {
    value: string;
    function: () => void;
  }[];
}

export interface IComingTableProps {
  comings: IComing[];
  hideIds?: number[];
  type: WaybilTypeComingEnums.metal | WaybilTypeComingEnums.cbed;
}

export interface IComingTableEmit extends ITableEmit {
  (e: 'unmount-select', coming: IComing[]): void;
  (e: 'unmount-select-kits', id: number): void;
}

export interface IComingSelectedTableProps {
  comings: IComing[];
  type: WaybilTypeComingEnums;
}

export interface IComingSelectedTableEmit extends ITableEmit {
  (e: 'unmount-delete', id: number): void;
  (e: 'unmount-select-kits', assembleId: number): void;
}

// table provider

// TODO при разработке бэка поменять на extends ModelProvider
export interface IProviderItem {
  id: number;
  name: string;
  unitType: string;
  countParish: number;
  sum: number;
  note: string;
  type: 'Материал' | 'Инструмент' | 'Техника';
}

export type TProviderEntityEnum =
  | ActionEntityTypes.material
  | ActionEntityTypes.instrument
  | ActionEntityTypes.equipment
  | ActionEntityTypes.inventary;

export type TProviderDirectionType =
  | 'all'
  | 'forDetal'
  | 'buying'
  | 'consumables';

export interface IComingProviderItemWithSelect extends IProviderItem {
  isSelected: boolean;
}

export interface IComingProviderTableProps {
  items: IProviderItem[];
  hideIds?: number[];
  provider?: number | null;
}

export interface IComingProviderTableEmit extends ITableEmit {
  (e: 'unmount-select', coming: IProviderItem[]): void;
}
export interface IComingProviderSelectedTableProps {
  comings: IProviderItem[];
}

export interface IComingProviderSelectedTableEmit extends ITableEmit {
  (e: 'unmount-delete', id: number): void;
}
