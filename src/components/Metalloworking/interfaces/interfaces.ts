import {
  DetalWorkpieceCharacteristics,
  MetalloworkingStatus,
  ModelDetal,
  ModelDocuments,
  ModelMarks,
  ModelMaterial,
  ModelOperation,
  OrderTypeEnum,
  ProductionPlanSortField,
  tablesEnumConfig
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState,
  ITableLoadProps,
  ITableProps,
  ITableSelectEmit,
  ITableSelectProps,
  ITableSortEmit,
  ITableSortProps,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import { TOrderedCalculatedCreatedAndNeedTimeSortField } from '@/utils/interface/sorting';
import { IShortOperationItem } from '@/components/ProductionTask/interface';

export type TMetalloworkingTableOperationSortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.calculatedCreateTime
  | ProductionPlanSortField.orderedByProduction
  | ProductionPlanSortField.startTimeDelay
>;

export interface IModalOperationPathMetaloworkingProps
  extends IYModal,
    IDataTestidProp {
  metaloworkingId: number | null | undefined;
  detal?: ModelDetal;
}

export interface IModalOperationPathMetaloworkingEmit extends IYModalEmit {
  (e: 'unmount-mark-ban', mark: ModelMarks): void;
  (e: 'unmount-change-operations', newOperations: ModelOperation[]): void;
}

export interface ITableOperationProps extends IDataTestidProp {
  parentData?: {
    parentType: string | null;
    parentId: number | null;
  };
  selectStatusOperation?: MetalloworkingStatus;
  starting_print?: boolean;
  type_operation_id: string;
  name_operaiton: string;
  filterByIds?: number[];
}

export interface ITableZagProps extends IDataTestidProp {
  characteristics: any;
  isLoading?: boolean;
  loadingCountRow?: number;
}

export type TTableZagCharacteristicKey =
  | 'length'
  | 'width'
  | 'height'
  | 'wallThickness'
  | 'outsideDiameter'
  | 'thickness'
  | 'areaCrossSectional';

export interface ITableZagRow {
  key: TTableZagCharacteristicKey;
  label: string;
  unit: string;
  value: string;
}

export interface ITableZagMaterialProps extends IDataTestidProp {
  square: number;
  mass: number;
  len: number;
}

export interface ITableOperationBodyProps extends IDataTestidProp {
  type_operation_id: string;
  name_operaiton?: string;
  filterByIds?: number[];
  setResponsibleUsers?: boolean;
}

export interface IMetalloworkingTableOperationItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  count: number;
  orderedByProduction: number;
  calculatedCreateTime?: string | Date | null;
  calculateNeedsTime?: string | Date | null;
  childrenCalculateNeedsTime?: string | Date | null;
  dateShipment: string;
  parametrs: DetalWorkpieceCharacteristics;
  material?: ModelMaterial;
  operations: number;
  operationsArr: ModelOperation[];
  prevOperation?: IShortOperationItem | null;
  status: string;
  complited: number;
  remaining: number;
  currentPlanReadyDate?: string | Date | null;
  startTimeDelay?: number | null;
  standartTime: string;
  dataExecution: string;
  executer: string;
  worked: string;
  nextOperation?: IShortOperationItem | null;
}

export interface IMetalloworkingTableOperationItemExtenasion
  extends Omit<IMetalloworkingTableOperationItem, 'number'> {
  id: number;
  detalId: number;
  shipmentId: number;
  currentId: number;
  currentTypeId: number;
  descriptions: string;
  attention: boolean;
  discontinued: boolean;
  isOrderedByStockOrder?: boolean;
  documents: ModelDocuments[];
  statusBadgesType: 'blue' | 'orange' | 'green';
}

export interface IMetalloworkingTableOperationBodyProps
  extends IDataTestidProp {
  typeOperationId: number | null;
  q?: string;
  status?: string;
  parentIds?: string;
  ordersIds?: string[] | string;
  orderType?: OrderTypeEnum;
}

export interface IMetalloworkingTableOperationItemWithAction
  extends IMetalloworkingTableOperationItemExtenasion,
    ITableItemSelected,
    ITableItemPopover {}

export interface IMetalloworkinTableOperationProps
  extends ITableProps,
    ITableSelectProps<keyof IMetalloworkingTableOperationItem>,
    IDataTestidProp,
    ITableLoadProps {
  items: IMetalloworkingTableOperationItemExtenasion[];
  searchValue?: string;
}

export interface IMetalloworkinTableOperationEmit
  extends ITableEmit,
    ITableSelectEmit,
    ITableSortEmit<TMetalloworkingTableOperationSortField> {}

export interface IMetalloworkingTableItem {
  designation: string;
  name: string;
  image: string;
  orderedByProduction: number;
  ordered: number;
  workpieceParameters: DetalWorkpieceCharacteristics;
  material: string;
  readness: number;
  operations: number;
  timeToProduction: string;
  productionDelay: number;
  waste: number;
  calculateNeedsTime: string;
  calculatedCreateTime: string;
  operationsArr: ModelOperation[];
}

export interface IMetalloworkingExtensionTableItem
  extends Omit<IMetalloworkingTableItem, 'number'>,
    ITableItemState {
  id: number;
  isOrderedByStockOrder?: boolean;
  entityId: number;
  description: string;
  documents: ModelDocuments[];
}

export interface IMetalloworkingTableItemWithActions
  extends IMetalloworkingExtensionTableItem {
  isSelected: boolean;
  popovers: { value: string; function: () => void }[];
}

export interface IMetalloworkingTableProps
  extends ITableProps,
    ITableSelectProps<tablesEnumConfig>,
    ITableSortProps<tablesEnumConfig>,
    IDataTestidProp {
  items: IMetalloworkingExtensionTableItem[];
}

export interface IMetalloworkingTableEmit
  extends ITableEmit,
    ITableSortEmit<TOrderedCalculatedCreatedAndNeedTimeSortField> {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-update', detalId: number): void;
}
