import {
  DetalWorkpieceCharacteristics,
  MetalloworkingStatus,
  ModelDetal,
  ModelDocuments,
  ModelMarks,
  ModelMaterial,
  ModelOperation,
  ModelShipments,
  OrderTypeEnum,
  ProductionPlanSortField,
  tablesEnumConfig
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import type {
  IExtensionDecorators,
  IExtenstionOptions
} from '@/utils/extensions/interface';
import type { LocationQueryValue } from 'vue-router';
import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSelectEmit,
  ITableSelectProps,
  ITableSortEmit,
  ITableSortProps,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import { TOrderedCalculatedCreatedAndNeedTimeSortField } from '@/utils/interface/sorting';
import { IShortOperationItem } from '@/components/ProductionTask/interface';

export interface IMetalloworkingTableFilters {
  q?: string;
  parentIds?: string;
  ordersIds?: number[];
  orderType?: OrderTypeEnum;
  userId?: LocationQueryValue;
}

export interface IMetalloworkingTableOptions extends IExtenstionOptions {
  decorators?: IExtensionDecorators & {
    archive?: <T extends () => any>(calle: T) => () => Promise<void>;
  };
  filters?: IMetalloworkingTableFilters;
}

export interface IMetalloworkingRouteProps {
  q?: string;
  parentIds?: string;
  ordersIds?: string[] | string;
  orderType?: OrderTypeEnum;
  userId?: LocationQueryValue;
}

export type TMetalloworkingTableOperationSortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.calculatedCreateTime
  | ProductionPlanSortField.orderedByProduction
  | ProductionPlanSortField.productionDelay
>;

export interface IModalOperationPathMetaloworkingProps
  extends IYModal,
    IDataTestidProp {
  metaloworkingId: number | null | undefined;
  detal?: ModelDetal;
  operationId?: number | null;
  productionTaskId?: number | null;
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
  childrenCalculateNeedsTime?: string | Date | null;
  calculatedCreateTime?: string | Date | null;
  calculateNeedsTime?: string | Date | null;
  productionDelay: number | null;
  dateShipment: string;
  parametrs: DetalWorkpieceCharacteristics;
  workpiece: string;
  material?: ModelMaterial;
  operations: number;
  operationsArr: ModelOperation[];
  prevOperation?: IShortOperationItem | null;
  status: string;
  complited: number;
  remaining: number;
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
}

export interface IMetalloworkinTableOperationEmit
  extends ITableEmit,
    ITableRefreshEmit,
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
  startTime: string | Date | null;
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay: number | null;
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
  shipment?: ModelShipments | null;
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
    IDataTestidProp,
    ITableLoadProps {
  items: IMetalloworkingExtensionTableItem[];
  isErrorFetch?: boolean;
}

export interface IMetalloworkingTableEmit
  extends ITableEmit,
    ITableSortEmit<TOrderedCalculatedCreatedAndNeedTimeSortField>,
    ITableRefreshEmit {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-update', detalId: number): void;
}
